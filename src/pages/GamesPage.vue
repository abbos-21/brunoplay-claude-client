<script setup lang="ts">
import AppLayout from '@/components/layout/AppLayout.vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const games = [
  {
    path: '/games/spin',
    icon: '🎰',
    title: 'Lucky Spin',
    description: 'Spin the wheel for coins & stars',
    color: '#2a1508',
    border: '#C17E23',
  },
  {
    path: '/games/roulette',
    icon: '🎡',
    title: 'Roulette',
    description: 'Try your luck on the roulette',
    color: '#0a1a2a',
    border: '#1a5fa8',
  },
  {
    path: '/games/ride',
    icon: '🏍️',
    title: "Bruno's Ride",
    description: 'Ride and earn coins',
    color: '#0a2a0a',
    border: '#1a8a1a',
  },
];
</script>

<template>
  <AppLayout>
    <div class="px-4 py-4 space-y-4">
      <h1 class="text-xl font-bold" style="color:#FBE166;">🎮 Games</h1>

      <div class="space-y-3">
        <button
          v-for="game in games"
          :key="game.path"
          @click="router.push(game.path)"
          class="w-full rounded-2xl p-4 flex items-center gap-4 text-left transition-opacity active:opacity-70"
          :style="`background:${game.color};border:2px solid ${game.border};`"
        >
          <span class="text-4xl">{{ game.icon }}</span>
          <div>
            <p class="font-bold text-base" style="color:#FBE166;">{{ game.title }}</p>
            <p class="text-xs" style="color:#8B7355;">{{ game.description }}</p>
          </div>
          <span class="ml-auto text-lg" style="color:#8B7355;">›</span>
        </button>
      </div>
    </div>
  </AppLayout>
</template>
