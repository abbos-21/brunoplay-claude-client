<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useWalletStore } from '@/stores/wallet';
import { useAuthStore } from '@/stores/auth';
import { useFormatters } from '@/composables/useFormatters';
import { toast } from 'vue-sonner';

const router = useRouter();
const wallet = useWalletStore();
const auth = useAuthStore();
const { formatCoins, formatTon } = useFormatters();

const tab = ref<'withdraw' | 'stars'>('withdraw');
const address = ref('');
const withdrawAmount = ref('');
const withdrawing = ref(false);

onMounted(() => wallet.init());

const info = computed(() => wallet.withdrawalInfo);
const estimatedTon = computed(() => {
  if (!info.value || !withdrawAmount.value) return 0;
  const coins = parseInt(withdrawAmount.value) || 0;
  return (coins / info.value.coinToTonRate) - info.value.withdrawalFeeTon;
});

async function withdraw() {
  const coins = parseInt(withdrawAmount.value);
  if (!coins || !address.value.trim()) {
    toast.error('Fill all fields');
    return;
  }
  withdrawing.value = true;
  try {
    await wallet.createWithdrawal(address.value.trim(), coins);
    toast.success('Withdrawal submitted!');
    withdrawAmount.value = '';
    address.value = '';
  } catch (e: any) {
    toast.error(e.response?.data?.error?.message || 'Withdrawal failed');
  } finally {
    withdrawing.value = false;
  }
}

function statusColor(status: string) {
  const map: Record<string, string> = {
    COMPLETED: '#0FFF00', PENDING: '#FBE166', PROCESSING: '#00d4ff',
    FAILED: '#ef4444', CANCELLED: '#8B7355',
  };
  return map[status] || '#8B7355';
}

async function buyStars(amountTon: number) {
  try {
    await wallet.topUpWithTon(amountTon);
    toast.success('Stars added!');
  } catch (e: any) {
    toast.error(e.response?.data?.error?.message || 'Failed');
  }
}
</script>

<template>
  <div class="min-h-screen" style="background:#1a0f05;">
    <div class="flex items-center gap-3 px-4 py-3 safe-top" style="border-bottom:1px solid #552A0F;">
      <button @click="router.back()" class="text-xl">←</button>
      <h1 class="text-lg font-bold" style="color:#FBE166;">💰 Wallet</h1>
    </div>

    <div class="px-4 py-4 space-y-4">
      <!-- Balance -->
      <div class="grid grid-cols-2 gap-3">
        <div class="rounded-xl p-3 text-center" style="background:#2a1508;border:1px solid #552A0F;">
          <p class="text-xl font-bold" style="color:#FBE166;">{{ formatCoins(auth.user?.coins ?? 0) }}</p>
          <p class="text-xs" style="color:#8B7355;">Coins 🪙</p>
        </div>
        <div class="rounded-xl p-3 text-center" style="background:#2a1508;border:1px solid #552A0F;">
          <p class="text-xl font-bold" style="color:#FBE166;">{{ auth.user?.starsBalance ?? 0 }}</p>
          <p class="text-xs" style="color:#8B7355;">Stars ⭐</p>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex gap-2">
        <button @click="tab = 'withdraw'" class="flex-1 py-2 rounded-xl text-sm font-bold"
          :class="tab === 'withdraw' ? 'tab-button-active' : 'tab-button'">Withdraw TON</button>
        <button @click="tab = 'stars'" class="flex-1 py-2 rounded-xl text-sm font-bold"
          :class="tab === 'stars' ? 'tab-button-active' : 'tab-button'">Buy Stars</button>
      </div>

      <!-- Withdraw tab -->
      <div v-if="tab === 'withdraw'" class="space-y-3">
        <div v-if="info" class="rounded-xl p-3 text-xs space-y-1" style="background:#2a1508;border:1px solid #552A0F;">
          <div class="flex justify-between"><span style="color:#8B7355;">Rate</span><span style="color:#FBE166;">{{ info.coinToTonRate }} coins = 1 TON</span></div>
          <div class="flex justify-between"><span style="color:#8B7355;">Min</span><span style="color:#FBE166;">{{ formatCoins(info.minimumCoinWithdrawal) }} 🪙</span></div>
          <div class="flex justify-between"><span style="color:#8B7355;">Max</span><span style="color:#FBE166;">{{ formatCoins(info.maximumCoinWithdrawal) }} 🪙</span></div>
          <div class="flex justify-between"><span style="color:#8B7355;">Fee</span><span style="color:#FBE166;">{{ info.withdrawalFeeTon }} TON</span></div>
        </div>

        <input
          v-model="address"
          placeholder="TON wallet address"
          class="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
          style="background:#2a1508;border:1px solid #552A0F;color:#FBE166;"
        />
        <input
          v-model="withdrawAmount"
          type="number"
          placeholder="Amount in coins"
          class="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
          style="background:#2a1508;border:1px solid #552A0F;color:#FBE166;"
        />

        <p v-if="withdrawAmount && estimatedTon > 0" class="text-xs text-center" style="color:#C17E23;">
          ≈ {{ formatTon(estimatedTon) }} TON after fee
        </p>

        <button @click="withdraw" :disabled="withdrawing || wallet.isLoading"
          class="w-full py-3 rounded-xl font-bold text-sm upgrade-button-style text-white disabled:opacity-40">
          {{ withdrawing ? 'Submitting...' : 'Withdraw' }}
        </button>

        <!-- History -->
        <div v-if="wallet.withdrawals.length">
          <p class="text-xs font-bold mb-2" style="color:#8B7355;">HISTORY</p>
          <div class="space-y-2">
            <div v-for="w in wallet.withdrawals" :key="w.id"
              class="rounded-xl p-3 text-xs" style="background:#2a1508;border:1px solid #552A0F;">
              <div class="flex items-center justify-between mb-1">
                <span style="color:#FBE166;">{{ formatCoins(w.amountCoins) }} 🪙 → {{ formatTon(w.amountTon) }} TON</span>
                <span class="font-bold" :style="`color:${statusColor(w.status)}`">{{ w.status }}</span>
              </div>
              <p style="color:#8B7355;" class="truncate">{{ w.targetAddress }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Stars tab -->
      <div v-if="tab === 'stars'" class="space-y-3">
        <div v-if="wallet.starsBalance">
          <p class="text-xs font-bold mb-2" style="color:#8B7355;">TOP UP OPTIONS</p>
          <div class="space-y-2">
            <div v-for="opt in wallet.starsBalance.topUpOptions" :key="opt.amountTon"
              class="rounded-xl p-3 flex items-center justify-between"
              style="background:#2a1508;border:1px solid #552A0F;">
              <div>
                <p class="text-sm font-bold" style="color:#FBE166;">{{ opt.totalStars }} ⭐</p>
                <p class="text-xs" style="color:#8B7355;">
                  {{ opt.baseStars }} base
                  <span v-if="opt.bonusStars" style="color:#0FFF00;"> +{{ opt.bonusStars }} bonus</span>
                </p>
              </div>
              <button @click="buyStars(opt.amountTon)"
                class="upgrade-button-style px-3 py-2 rounded-xl text-xs font-bold text-white">
                {{ opt.amountTon }} TON
              </button>
            </div>
          </div>
        </div>
        <p v-else class="text-center text-sm py-8" style="color:#8B7355;">Loading...</p>
      </div>
    </div>
  </div>
</template>
