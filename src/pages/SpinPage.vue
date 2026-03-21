<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useGamesStore } from '@/stores/games';
import { useAuthStore } from '@/stores/auth';
import { useFormatters } from '@/composables/useFormatters';
import { toast } from 'vue-sonner';
import type { SpinTier } from '@/types';

const router = useRouter();
const games = useGamesStore();
const auth = useAuthStore();
const { formatCoins } = useFormatters();

const selectedTier = ref<SpinTier>('TIER_1');
const spinCount = ref(1);
const spinning = ref(false);

onMounted(async () => {
  await Promise.all([games.fetchSpinTiers(), games.fetchSpinLiveWins()]);
});

const currentTier = computed(() => games.spinTiers.find(t => t.tier === selectedTier.value));
const totalCost = computed(() => (currentTier.value?.costStars ?? 0) * spinCount.value);
const canSpin = computed(() => (auth.user?.starsBalance ?? 0) >= totalCost.value);

async function spin() {
  spinning.value = true;
  try {
    const result = await games.playSpin(selectedTier.value, spinCount.value);
    const msg = [];
    if (result.totalCoinsWon) msg.push(`${formatCoins(result.totalCoinsWon)} 🪙`);
    if (result.totalStarsWon) msg.push(`${result.totalStarsWon} ⭐`);
    toast.success(msg.length ? `Won: ${msg.join(', ')}` : 'Better luck next time!');
    await games.fetchSpinLiveWins();
  } catch (e: any) {
    toast.error(e.response?.data?.error?.message || 'Spin failed');
  } finally {
    spinning.value = false;
  }
}

function tierColor(tier: SpinTier) {
  const map: Record<SpinTier, string> = {
    TIER_1: '#552A0F', TIER_2: '#1a5fa8', TIER_3: '#5a1a8a',
    TIER_4: '#8a1a1a', TIER_5: '#1a8a1a',
  };
  return map[tier];
}
</script>

<template>
  <div class="min-h-screen" style="background:#1a0f05;">
    <!-- Header -->
    <div class="flex items-center gap-3 px-4 py-3 safe-top" style="border-bottom:1px solid #552A0F;">
      <button @click="router.back()" class="text-xl">←</button>
      <h1 class="text-lg font-bold" style="color:#FBE166;">🎰 Lucky Spin</h1>
      <div class="ml-auto flex items-center gap-1 gold-pill px-2 py-1">
        <span class="text-xs">⭐</span>
        <span class="text-xs font-bold" style="color:#552A0F;">{{ auth.user?.starsBalance ?? 0 }}</span>
      </div>
    </div>

    <div class="px-4 py-4 space-y-4">
      <!-- Tier selector -->
      <div>
        <p class="text-xs font-bold mb-2" style="color:#8B7355;">SELECT TIER</p>
        <div class="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          <button
            v-for="tier in games.spinTiers"
            :key="tier.tier"
            @click="selectedTier = tier.tier"
            class="flex-shrink-0 px-3 py-2 rounded-xl text-xs font-bold transition-all"
            :style="selectedTier === tier.tier
              ? `background:${tierColor(tier.tier)};color:white;border:2px solid #FBE166;`
              : `background:#2a1508;color:#FBE166;border:2px solid #552A0F;`"
          >
            {{ tier.name }}<br/>
            <span style="color:#C17E23;">{{ tier.costStars }} ⭐</span>
          </button>
        </div>
      </div>

      <!-- Prizes for selected tier -->
      <div v-if="currentTier" class="rounded-xl p-3" style="background:#2a1508;border:1px solid #552A0F;">
        <p class="text-xs font-bold mb-2" style="color:#8B7355;">PRIZES</p>
        <div class="space-y-1">
          <div v-for="(prize, i) in currentTier.prizes" :key="i"
            class="flex items-center justify-between text-xs">
            <span style="color:#FBE166;">{{ prize.label || (prize.type === 'coins' ? '🪙' : '⭐') }} {{ prize.type }}</span>
            <span style="color:#8B7355;">{{ prize.value }}</span>
          </div>
        </div>
      </div>

      <!-- Spin count -->
      <div class="rounded-xl p-3" style="background:#2a1508;border:1px solid #552A0F;">
        <p class="text-xs font-bold mb-2" style="color:#8B7355;">SPINS</p>
        <div class="flex items-center gap-3">
          <button @click="spinCount = Math.max(1, spinCount - 1)"
            class="w-8 h-8 rounded-full flex items-center justify-center font-bold"
            style="background:#552A0F;color:#FBE166;">−</button>
          <span class="flex-1 text-center font-bold text-lg" style="color:#FBE166;">{{ spinCount }}×</span>
          <button @click="spinCount = Math.min(10, spinCount + 1)"
            class="w-8 h-8 rounded-full flex items-center justify-center font-bold"
            style="background:#552A0F;color:#FBE166;">+</button>
        </div>
        <p class="text-center text-xs mt-2" style="color:#8B7355;">
          Cost: {{ totalCost }} ⭐
        </p>
      </div>

      <!-- Spin button -->
      <button
        @click="spin"
        :disabled="spinning || !canSpin"
        class="w-full py-4 rounded-xl font-bold text-base upgrade-button-style text-white disabled:opacity-40 transition-opacity"
      >
        {{ spinning ? 'Spinning...' : canSpin ? `Spin × ${spinCount}` : 'Not enough ⭐' }}
      </button>

      <!-- Last result -->
      <div v-if="games.lastSpinResult" class="rounded-xl p-3" style="background:#1C8B1A33;border:1px solid #1C8B1A;">
        <p class="text-xs font-bold mb-1" style="color:#0FFF00;">LAST RESULT</p>
        <p class="text-sm" style="color:#FBE166;">
          <span v-if="games.lastSpinResult.totalCoinsWon">🪙 {{ formatCoins(games.lastSpinResult.totalCoinsWon) }}</span>
          <span v-if="games.lastSpinResult.totalStarsWon"> ⭐ {{ games.lastSpinResult.totalStarsWon }}</span>
          <span v-if="!games.lastSpinResult.totalCoinsWon && !games.lastSpinResult.totalStarsWon">No win</span>
        </p>
      </div>

      <!-- Live wins -->
      <div v-if="games.spinLiveWins.length">
        <p class="text-xs font-bold mb-2" style="color:#8B7355;">RECENT WINS</p>
        <div class="space-y-1">
          <div v-for="win in games.spinLiveWins.slice(0, 5)" :key="win.id"
            class="flex items-center justify-between text-xs px-3 py-2 rounded-lg"
            style="background:#2a1508;">
            <span style="color:#FBE166;">@{{ win.username || 'Player' }}</span>
            <span style="color:#C17E23;">{{ formatCoins(win.prizeValue) }} {{ win.prizeType === 'coins' ? '🪙' : '⭐' }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
