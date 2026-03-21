<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useGamesStore } from '@/stores/games';
import { useAuthStore } from '@/stores/auth';
import { useFormatters } from '@/composables/useFormatters';
import { toast } from 'vue-sonner';

const router = useRouter();
const games = useGamesStore();
const auth = useAuthStore();
const { formatCoins } = useFormatters();

const gameActive = ref(false);
const score = ref(0);
const coinsEarned = ref(0);
const claiming = ref(false);

// Simple score accumulator simulating the game
let scoreTimer: ReturnType<typeof setInterval> | null = null;

onMounted(async () => {
  await games.fetchRideStatus();
  if (games.activeRideSession) {
    gameActive.value = true;
    startScoring();
  }
});

async function startGame() {
  try {
    await games.startRide();
    gameActive.value = true;
    score.value = 0;
    coinsEarned.value = 0;
    startScoring();
    toast.success('Ride started!');
  } catch (e: any) {
    toast.error(e.response?.data?.error?.message || 'Failed to start');
  }
}

function startScoring() {
  scoreTimer = setInterval(() => {
    score.value += Math.floor(Math.random() * 5) + 1;
    coinsEarned.value = Math.floor(score.value * 0.5);
  }, 500);
}

function stopScoring() {
  if (scoreTimer) clearInterval(scoreTimer);
}

async function claimReward() {
  stopScoring();
  claiming.value = true;
  try {
    const result = await games.claimRide(coinsEarned.value, score.value);
    gameActive.value = false;
    toast.success(`Earned ${formatCoins(result.coinsEarned)} coins!`);
  } catch (e: any) {
    toast.error(e.response?.data?.error?.message || 'Claim failed');
  } finally {
    claiming.value = false;
  }
}

const sessionExpiry = computed(() => {
  if (!games.activeRideSession) return null;
  const diff = new Date(games.activeRideSession.expiresAt).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const s = Math.floor(diff / 1000);
  return `${Math.floor(s / 60)}m ${s % 60}s`;
});
</script>

<template>
  <div class="min-h-screen" style="background:#1a0f05;">
    <div class="flex items-center gap-3 px-4 py-3 safe-top" style="border-bottom:1px solid #552A0F;">
      <button @click="router.back()" class="text-xl">←</button>
      <h1 class="text-lg font-bold" style="color:#FBE166;">🏍️ Bruno's Ride</h1>
    </div>

    <div class="px-4 py-6 space-y-6">
      <div v-if="!gameActive" class="text-center space-y-4">
        <div class="text-6xl">🏍️</div>
        <p class="text-sm" style="color:#8B7355;">
          Start a ride session and earn coins based on your score!
        </p>
        <button
          @click="startGame"
          :disabled="games.isLoading"
          class="upgrade-button-style px-8 py-4 rounded-xl font-bold text-white text-base disabled:opacity-40"
        >
          {{ games.isLoading ? 'Starting...' : 'Start Ride' }}
        </button>
      </div>

      <div v-else class="space-y-4">
        <!-- Score display -->
        <div class="rounded-xl p-4 text-center" style="background:#2a1508;border:2px solid #552A0F;">
          <p class="text-xs font-bold mb-2" style="color:#8B7355;">SCORE</p>
          <p class="text-5xl font-bold" style="color:#FBE166;">{{ score }}</p>
          <p class="text-sm mt-2" style="color:#C17E23;">{{ formatCoins(coinsEarned) }} 🪙</p>
          <p v-if="sessionExpiry" class="text-xs mt-1" style="color:#8B7355;">Expires: {{ sessionExpiry }}</p>
        </div>

        <!-- Game area - simple animated display -->
        <div class="rounded-xl p-4 text-center" style="background:#0a2a0a;border:2px solid #1a8a1a;min-height:120px;">
          <div class="flex items-center justify-center gap-4 animate-pulse">
            <span class="text-4xl">🏍️</span>
            <span class="text-2xl">💨</span>
            <span class="text-3xl">🌲</span>
          </div>
          <p class="text-xs mt-2" style="color:#1a8a1a;">Riding...</p>
        </div>

        <!-- Claim button -->
        <button
          @click="claimReward"
          :disabled="claiming || score === 0"
          class="w-full py-4 rounded-xl font-bold text-base upgrade-button-style text-white disabled:opacity-40"
        >
          {{ claiming ? 'Claiming...' : `Claim ${formatCoins(coinsEarned)} 🪙` }}
        </button>
      </div>
    </div>
  </div>
</template>
