<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useGamesStore } from '@/stores/games';
import * as tournamentsApi from '@/api/tournaments';
import { useFormatters } from '@/composables/useFormatters';
import { useCountdown } from '@/composables/useCountdown';
import type { LeaderboardResponse } from '@/types';

const router = useRouter();
const games = useGamesStore();
const { formatCoins } = useFormatters();

const leaderboard = ref<LeaderboardResponse | null>(null);
const page = ref(1);

onMounted(async () => {
  await games.fetchActiveTournament();
  if (games.activeTournament) {
    await loadLeaderboard();
  }
});

async function loadLeaderboard() {
  if (!games.activeTournament) return;
  leaderboard.value = await tournamentsApi.getLeaderboard(games.activeTournament.id, page.value);
}

const { formatted: countdown } = useCountdown(() => {
  if (!games.activeTournament) return null;
  return games.activeTournament.endAt;
});

function rankEmoji(rank: number) {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return `#${rank}`;
}
</script>

<template>
  <div class="min-h-screen" style="background:#1a0f05;">
    <div class="flex items-center gap-3 px-4 py-3 safe-top" style="border-bottom:1px solid #552A0F;">
      <button @click="router.back()" class="text-xl">←</button>
      <h1 class="text-lg font-bold" style="color:#FBE166;">🏆 Leaderboard</h1>
    </div>

    <div class="px-4 py-4 space-y-4">
      <!-- No tournament -->
      <div v-if="!games.activeTournament" class="text-center py-12">
        <p class="text-4xl mb-3">🏆</p>
        <p class="text-sm" style="color:#8B7355;">No active tournament</p>
      </div>

      <template v-else>
        <!-- Tournament info -->
        <div class="rounded-xl p-4" style="background:#2a1508;border:2px solid #C17E23;">
          <p class="font-bold" style="color:#FBE166;">{{ games.activeTournament.name }}</p>
          <p class="text-xs mt-1" style="color:#8B7355;">{{ games.activeTournament.description }}</p>
          <p class="text-xs mt-2" style="color:#C17E23;">Ends in: {{ countdown }}</p>
        </div>

        <!-- User rank -->
        <div v-if="leaderboard?.userRank" class="rounded-xl p-3 text-center"
          style="background:#1C8B1A33;border:1px solid #1C8B1A;">
          <p class="text-xs" style="color:#8B7355;">YOUR RANK</p>
          <p class="text-2xl font-bold" style="color:#0FFF00;">#{{ leaderboard.userRank }}</p>
          <p class="text-xs" style="color:#FBE166;">{{ leaderboard.userStarsSpent ?? 0 }} ⭐ spent</p>
        </div>

        <!-- Leaderboard entries -->
        <div class="space-y-2">
          <div v-for="entry in leaderboard?.entries ?? []" :key="entry.userId"
            class="flex items-center gap-3 rounded-xl p-3"
            style="background:#2a1508;border:1px solid #552A0F;">
            <span class="w-8 text-center font-bold" :style="entry.rank <= 3 ? 'font-size:1.25rem;' : 'color:#FBE166;font-size:0.75rem;'">
              {{ rankEmoji(entry.rank) }}
            </span>
            <div class="flex-1">
              <p class="text-sm font-bold" style="color:#FBE166;">{{ entry.firstName || entry.username || 'User' }}</p>
            </div>
            <span class="text-xs font-bold" style="color:#C17E23;">{{ entry.starsSpent }} ⭐</span>
          </div>

          <p v-if="!leaderboard?.entries?.length" class="text-center text-sm py-4" style="color:#8B7355;">
            No entries yet
          </p>
        </div>

        <!-- Pagination -->
        <div v-if="(leaderboard?.total ?? 0) > 20" class="flex gap-2 justify-center">
          <button v-if="page > 1" @click="page--; loadLeaderboard()" class="tab-button px-3 py-1.5 rounded-lg text-xs">Prev</button>
          <button @click="page++; loadLeaderboard()" class="tab-button px-3 py-1.5 rounded-lg text-xs">Next</button>
        </div>
      </template>
    </div>
  </div>
</template>
