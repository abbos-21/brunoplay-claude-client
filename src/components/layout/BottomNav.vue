<script setup lang="ts">
import { useRoute } from 'vue-router';

const route = useRoute();

const tabs = [
  { name: 'home', path: '/', label: 'Home', icon: '🎣' },
  { name: 'shop', path: '/shop', label: 'Shop', icon: '🛒' },
  { name: 'games', path: '/games', label: 'Games', icon: '🎮' },
  { name: 'tasks', path: '/tasks', label: 'Tasks', icon: '📋' },
  { name: 'friends', path: '/friends', label: 'Friends', icon: '👥' },
];

function isActive(path: string) {
  if (path === '/') return route.path === '/';
  return route.path.startsWith(path);
}
</script>

<template>
  <nav class="fixed bottom-0 left-0 right-0 z-50 safe-bottom" style="background:#1a0f05;border-top:2px solid #552A0F;">
    <div class="flex items-center justify-around px-2 py-2">
      <RouterLink
        v-for="tab in tabs"
        :key="tab.name"
        :to="tab.path"
        class="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all"
        :class="isActive(tab.path) ? 'tab-button-active' : 'opacity-60'"
      >
        <span class="text-xl leading-none">{{ tab.icon }}</span>
        <span class="text-[10px] font-semibold">{{ tab.label }}</span>
      </RouterLink>
    </div>
  </nav>
</template>
