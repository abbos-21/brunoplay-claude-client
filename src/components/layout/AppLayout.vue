<script setup lang="ts">
import BottomNav from './BottomNav.vue';
import { useAuthStore } from '@/stores/auth';
import { useFormatters } from '@/composables/useFormatters';

const auth = useAuthStore();
const { formatCoins } = useFormatters();
</script>

<template>
  <div class="min-h-screen flex flex-col" style="background:#1a0f05;">
    <!-- Top bar -->
    <header class="flex items-center justify-between px-4 py-2 safe-top" style="background:#1a0f05;border-bottom:1px solid #552A0F;">
      <div class="flex items-center gap-2">
        <span class="text-sm font-bold" style="color:#FBE166;">
          {{ auth.user?.firstName || 'Player' }}
        </span>
        <span class="text-xs px-2 py-0.5 rounded-full font-bold level-badge">
          Lv {{ auth.user?.level ?? 1 }}
        </span>
      </div>
      <div class="flex items-center gap-3">
        <RouterLink to="/wallet" class="flex items-center gap-1 gold-pill px-2 py-1">
          <span class="text-xs">⭐</span>
          <span class="text-xs font-bold" style="color:#552A0F;">{{ auth.user?.starsBalance ?? 0 }}</span>
        </RouterLink>
        <div class="flex items-center gap-1 gold-pill px-2 py-1">
          <span class="text-xs">🪙</span>
          <span class="text-xs font-bold" style="color:#552A0F;">{{ formatCoins(auth.user?.coins ?? 0) }}</span>
        </div>
      </div>
    </header>

    <!-- Main content -->
    <main class="flex-1 overflow-y-auto pb-20">
      <slot />
    </main>

    <BottomNav />
  </div>
</template>
