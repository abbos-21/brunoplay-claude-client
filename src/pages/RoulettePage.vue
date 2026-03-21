<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useGamesStore } from '@/stores/games';
import { useAuthStore } from '@/stores/auth';
import { useFormatters } from '@/composables/useFormatters';
import { toast } from 'vue-sonner';

const router = useRouter();
const games = useGamesStore();
const auth = useAuthStore();
const { formatCoins } = useFormatters();
const playing = ref(false);

onMounted(async () => {
  await Promise.all([games.fetchRoulettePrizes(), games.fetchRouletteLiveWins()]);
});

async function play() {
  playing.value = true;
  try {
    const result = await games.playRoulette();
    const parts = [];
    if (result.coinsWon) parts.push(`${formatCoins(result.coinsWon)} 🪙`);
    if (result.starsWon) parts.push(`${result.starsWon} ⭐`);
    toast.success(parts.length ? `Won: ${parts.join(', ')}` : 'Better luck next time!');
    await games.fetchRouletteLiveWins();
  } catch (e: any) {
    toast.error(e.response?.data?.error?.message || 'Play failed');
  } finally {
    playing.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen" style="background:#1a0f05;">
    <div class="flex items-center gap-3 px-4 py-3 safe-top" style="border-bottom:1px solid #552A0F;">
      <button @click="router.back()" class="text-xl">←</button>
      <h1 class="text-lg font-bold" style="color:#FBE166;">🎡 Roulette</h1>
      <div class="ml-auto flex items-center gap-1 gold-pill px-2 py-1">
        <span class="text-xs">🪙</span>
        <span class="text-xs font-bold" style="color:#552A0F;">{{ formatCoins(auth.user?.coins ?? 0) }}</span>
      </div>
    </div>

    <div class="px-4 py-4 space-y-4">
      <!-- Prizes list -->
      <div class="rounded-xl p-3" style="background:#2a1508;border:1px solid #552A0F;">
        <p class="text-xs font-bold mb-2" style="color:#8B7355;">POSSIBLE PRIZES</p>
        <div class="space-y-1.5">
          <div v-for="(prize, i) in games.roulettePrizes" :key="i"
            class="flex items-center justify-between text-xs px-2 py-1.5 rounded-lg"
            style="background:#1a0f05;">
            <span style="color:#FBE166;">{{ prize.label }}</span>
            <span style="color:#C17E23;">{{ prize.type === 'coins' ? formatCoins(prize.value) + ' 🪙' : prize.value + ' ⭐' }}</span>
          </div>
        </div>
        <p v-if="!games.roulettePrizes.length" class="text-xs text-center py-2" style="color:#8B7355;">Loading...</p>
      </div>

      <!-- Play button -->
      <button
        @click="play"
        :disabled="playing"
        class="w-full py-4 rounded-xl font-bold text-base upgrade-button-style text-white disabled:opacity-40"
      >
        {{ playing ? 'Spinning...' : 'Play Roulette' }}
      </button>

      <!-- Last result -->
      <div v-if="games.lastRouletteResult" class="rounded-xl p-3" style="background:#1C8B1A33;border:1px solid #1C8B1A;">
        <p class="text-xs font-bold mb-1" style="color:#0FFF00;">LAST RESULT</p>
        <p class="text-sm" style="color:#FBE166;">
          {{ games.lastRouletteResult.prize.label }}:
          <span v-if="games.lastRouletteResult.coinsWon">🪙 {{ formatCoins(games.lastRouletteResult.coinsWon) }}</span>
          <span v-if="games.lastRouletteResult.starsWon"> ⭐ {{ games.lastRouletteResult.starsWon }}</span>
        </p>
      </div>

      <!-- Live wins -->
      <div v-if="games.rouletteLiveWins.length">
        <p class="text-xs font-bold mb-2" style="color:#8B7355;">RECENT WINS</p>
        <div class="space-y-1">
          <div v-for="win in games.rouletteLiveWins.slice(0, 5)" :key="win.id"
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
