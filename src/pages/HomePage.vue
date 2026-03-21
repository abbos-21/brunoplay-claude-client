<script setup lang="ts">
import { onMounted, computed, ref } from 'vue';
import AppLayout from '@/components/layout/AppLayout.vue';
import { useFishingStore } from '@/stores/fishing';
import { useAuthStore } from '@/stores/auth';
import { useDailyStore } from '@/stores/daily';
import { useFormatters } from '@/composables/useFormatters';
import { usePolling } from '@/composables/usePolling';
import { useRouter } from 'vue-router';
import { toast } from 'vue-sonner';

const fishing = useFishingStore();
const auth = useAuthStore();
const daily = useDailyStore();
const router = useRouter();
const { formatCoins, formatRate } = useFormatters();
const collecting = ref(false);

onMounted(async () => {
  await fishing.fetchStatus();
  await daily.fetchActivity();
  await daily.fetchCombo();
});

usePolling(() => fishing.sync(), 10000);

const tankPercent = computed(() => fishing.tankPercent);
const canCollect = computed(() => (fishing.status?.tankCoins ?? 0) > 0);

async function handleFishing() {
  try {
    if (!fishing.isFishing) {
      await fishing.start();
      toast.success('Fishing started!');
    } else {
      collecting.value = true;
      const result = await fishing.collect();
      toast.success(`Collected ${formatCoins(result.coinsCollected)} coins!`);
    }
  } catch (e: any) {
    toast.error(e.response?.data?.error?.message || 'Action failed');
  } finally {
    collecting.value = false;
  }
}

const canClaimDaily = computed(() => daily.activityStatus?.canClaim ?? false);
const comboAvailable = computed(() => {
  const c = daily.comboStatus;
  return c && !c.alreadyAttempted;
});
</script>

<template>
  <AppLayout>
    <div class="px-4 py-4 space-y-4">
      <!-- Fishing card -->
      <div class="rounded-2xl p-4" style="background:#2a1508;border:2px solid #552A0F;">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-lg font-bold" style="color:#FBE166;">🎣 Fishing</h2>
          <span class="text-xs px-2 py-1 rounded-full font-semibold"
            :style="fishing.isFishing ? 'background:#1C8B1A;color:#0FFF00;' : 'background:#552A0F;color:#FBE166;'">
            {{ fishing.isFishing ? '● Active' : '○ Idle' }}
          </span>
        </div>

        <!-- Tank progress -->
        <div class="mb-3">
          <div class="flex justify-between text-xs mb-1" style="color:#FBE166;">
            <span>Tank</span>
            <span>{{ formatCoins(fishing.status?.tankCoins ?? 0) }} / {{ formatCoins(fishing.status?.tankCapacity ?? 0) }}</span>
          </div>
          <div class="h-4 rounded-full overflow-hidden" style="background:#552A0F;">
            <div
              class="h-full rounded-full transition-all duration-500"
              style="background:linear-gradient(90deg,#FDA109,#F96A07);"
              :style="{ width: tankPercent + '%' }"
            />
          </div>
        </div>

        <!-- Rate info -->
        <div class="flex gap-3 mb-4 text-xs" style="color:#FBE166;">
          <span>⚡ {{ formatRate(fishing.status?.effectiveMiningRate ?? fishing.status?.miningRate ?? 0) }}</span>
          <span v-if="fishing.status?.isComplete" style="color:#0FFF00;">✓ Tank full</span>
        </div>

        <!-- Action button -->
        <button
          @click="handleFishing"
          :disabled="collecting || fishing.isLoading"
          class="w-full py-3 rounded-xl font-bold text-sm transition-opacity disabled:opacity-50"
          :class="fishing.isFishing && canCollect ? 'upgrade-button-style' : 'fishing-button-style'"
          :style="fishing.isFishing && canCollect ? 'color:white;' : 'color:#552A0F;'"
        >
          <span v-if="collecting || fishing.isLoading">...</span>
          <span v-else-if="!fishing.isFishing">Start Fishing</span>
          <span v-else-if="canCollect">Collect {{ formatCoins(fishing.status?.tankCoins ?? 0) }} 🪙</span>
          <span v-else>Fishing... wait for tank to fill</span>
        </button>
      </div>

      <!-- Quick actions -->
      <div class="grid grid-cols-2 gap-3">
        <!-- Daily reward -->
        <RouterLink to="/daily-reward" class="rounded-xl p-3 flex items-center gap-2 relative"
          style="background:#2a1508;border:2px solid #552A0F;">
          <span class="text-2xl">📅</span>
          <div>
            <p class="text-xs font-bold" style="color:#FBE166;">Daily Reward</p>
            <p class="text-xs" style="color:#8B7355;">Streak: {{ auth.user?.loginStreak ?? 0 }}</p>
          </div>
          <span v-if="canClaimDaily"
            class="absolute top-1 right-1 w-2 h-2 rounded-full bg-green-400" />
        </RouterLink>

        <!-- Daily combo -->
        <RouterLink to="/daily-combo" class="rounded-xl p-3 flex items-center gap-2 relative"
          style="background:#2a1508;border:2px solid #552A0F;">
          <span class="text-2xl">🧩</span>
          <div>
            <p class="text-xs font-bold" style="color:#FBE166;">Daily Combo</p>
            <p class="text-xs" style="color:#8B7355;">{{ comboAvailable ? 'Available!' : 'Done' }}</p>
          </div>
          <span v-if="comboAvailable"
            class="absolute top-1 right-1 w-2 h-2 rounded-full bg-green-400" />
        </RouterLink>

        <!-- Wallet -->
        <RouterLink to="/wallet" class="rounded-xl p-3 flex items-center gap-2"
          style="background:#2a1508;border:2px solid #552A0F;">
          <span class="text-2xl">💰</span>
          <div>
            <p class="text-xs font-bold" style="color:#FBE166;">Wallet</p>
            <p class="text-xs" style="color:#8B7355;">Withdraw TON</p>
          </div>
        </RouterLink>

        <!-- Leaderboard -->
        <RouterLink to="/leaderboard" class="rounded-xl p-3 flex items-center gap-2"
          style="background:#2a1508;border:2px solid #552A0F;">
          <span class="text-2xl">🏆</span>
          <div>
            <p class="text-xs font-bold" style="color:#FBE166;">Leaderboard</p>
            <p class="text-xs" style="color:#8B7355;">Tournament</p>
          </div>
        </RouterLink>
      </div>

      <!-- User stats -->
      <div class="rounded-xl p-3" style="background:#2a1508;border:1px solid #552A0F;">
        <h3 class="text-xs font-bold mb-2" style="color:#8B7355;">STATS</h3>
        <div class="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span style="color:#8B7355;">Total earned</span>
            <p class="font-bold" style="color:#FBE166;">{{ formatCoins(auth.user?.totalCoinsEarned ?? 0) }} 🪙</p>
          </div>
          <div>
            <span style="color:#8B7355;">Referral earnings</span>
            <p class="font-bold" style="color:#FBE166;">{{ formatCoins(auth.user?.referralEarnings ?? 0) }} 🪙</p>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>
