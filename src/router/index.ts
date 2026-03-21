import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: () => import('@/pages/HomePage.vue') },
  { path: '/shop', name: 'shop', component: () => import('@/pages/ShopPage.vue') },
  { path: '/games', name: 'games', component: () => import('@/pages/GamesPage.vue') },
  { path: '/games/spin', name: 'spin', component: () => import('@/pages/SpinPage.vue') },
  { path: '/games/roulette', name: 'roulette', component: () => import('@/pages/RoulettePage.vue') },
  { path: '/games/ride', name: 'ride', component: () => import('@/pages/RidePage.vue') },
  { path: '/tasks', name: 'tasks', component: () => import('@/pages/TasksPage.vue') },
  { path: '/friends', name: 'friends', component: () => import('@/pages/FriendsPage.vue') },
  { path: '/wallet', name: 'wallet', component: () => import('@/pages/WalletPage.vue') },
  { path: '/daily-reward', name: 'daily-reward', component: () => import('@/pages/DailyRewardPage.vue') },
  { path: '/daily-combo', name: 'daily-combo', component: () => import('@/pages/DailyComboPage.vue') },
  { path: '/leaderboard', name: 'leaderboard', component: () => import('@/pages/LeaderboardPage.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/' },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
