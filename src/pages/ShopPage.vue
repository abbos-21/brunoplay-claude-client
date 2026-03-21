<script setup lang="ts">
import { onMounted, ref } from 'vue';
import AppLayout from '@/components/layout/AppLayout.vue';
import { useShopStore } from '@/stores/shop';
import { useAuthStore } from '@/stores/auth';
import { useFormatters } from '@/composables/useFormatters';
import { toast } from 'vue-sonner';
import type { CardName, BoosterType } from '@/types';

const shop = useShopStore();
const auth = useAuthStore();
const { formatCoins } = useFormatters();
const tab = ref<'cards' | 'boosters'>('cards');
const upgrading = ref<string | null>(null);
const purchasing = ref<string | null>(null);

onMounted(async () => {
  await Promise.all([shop.fetchCards(), shop.fetchBoosters()]);
});

async function upgrade(cardName: CardName) {
  upgrading.value = cardName;
  try {
    const result = await shop.upgradeCard(cardName);
    toast.success(`Upgraded to level ${result.newLevel}!`);
    await auth.fetchUser();
  } catch (e: any) {
    toast.error(e.response?.data?.error?.message || 'Upgrade failed');
  } finally {
    upgrading.value = null;
  }
}

async function purchase(type: BoosterType) {
  purchasing.value = type;
  try {
    await shop.purchaseBooster(type);
    toast.success('Booster activated!');
    await auth.fetchUser();
  } catch (e: any) {
    toast.error(e.response?.data?.error?.message || 'Purchase failed');
  } finally {
    purchasing.value = null;
  }
}

function cardLabel(cardName: CardName) {
  return cardName === 'COIN_CAPACITY' ? 'Coin Capacity' : 'Mining Rate';
}

function cardIcon(cardName: CardName) {
  return cardName === 'COIN_CAPACITY' ? '🪣' : '⚡';
}

function boosterIcon(type: BoosterType) {
  return type === 'MINING_BOOST_1_5X' ? '🚀' : '🤖';
}

function formatExpiry(expiresAt: string | null) {
  if (!expiresAt) return '';
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const m = Math.floor(diff / 60000);
  const h = Math.floor(m / 60);
  if (h > 0) return `${h}h ${m % 60}m left`;
  return `${m}m left`;
}
</script>

<template>
  <AppLayout>
    <div class="px-4 py-4 space-y-4">
      <h1 class="text-xl font-bold" style="color:#FBE166;">🛒 Shop</h1>

      <!-- Tabs -->
      <div class="flex gap-2">
        <button @click="tab = 'cards'" class="flex-1 py-2 rounded-xl text-sm font-bold transition-all"
          :class="tab === 'cards' ? 'tab-button-active' : 'tab-button'">
          Cards
        </button>
        <button @click="tab = 'boosters'" class="flex-1 py-2 rounded-xl text-sm font-bold transition-all"
          :class="tab === 'boosters' ? 'tab-button-active' : 'tab-button'">
          Boosters
        </button>
      </div>

      <!-- Cards tab -->
      <div v-if="tab === 'cards'" class="space-y-3">
        <div v-for="card in shop.cards" :key="card.cardName" class="shop-card p-4">
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-center gap-2">
              <span class="text-2xl">{{ cardIcon(card.cardName) }}</span>
              <div>
                <p class="font-bold" style="color:#552A0F;">{{ cardLabel(card.cardName) }}</p>
                <p class="text-xs" style="color:#8B7355;">Current: {{ card.currentValue }}</p>
              </div>
            </div>
            <span class="level-badge px-2 py-1 text-xs font-bold">Lv {{ card.currentLevel }}</span>
          </div>

          <!-- Requirements -->
          <div v-if="card.requirements.length" class="mb-3 space-y-1">
            <p v-for="req in card.requirements" :key="req.description"
              class="text-xs flex items-center gap-1"
              :style="req.met ? 'color:#0FFF00;' : 'color:#ef4444;'">
              <span>{{ req.met ? '✓' : '✗' }}</span>
              <span>{{ req.description }}</span>
            </p>
          </div>

          <div v-if="card.nextLevel !== null" class="flex items-center justify-between">
            <span class="text-xs" style="color:#552A0F;">
              Next: {{ card.nextValue }} → <span class="font-bold">{{ formatCoins(card.upgradeCost ?? 0) }} 🪙</span>
            </span>
            <button
              @click="upgrade(card.cardName)"
              :disabled="!card.canUpgrade || upgrading === card.cardName"
              class="upgrade-button-style px-4 py-2 text-sm font-bold text-white rounded-xl disabled:opacity-40 transition-opacity"
            >
              {{ upgrading === card.cardName ? '...' : 'Upgrade' }}
            </button>
          </div>
          <p v-else class="text-xs text-center" style="color:#1C8B1A;">✓ Max level</p>
        </div>

        <div v-if="!shop.cards.length" class="text-center py-8 text-sm" style="color:#8B7355;">
          Loading...
        </div>
      </div>

      <!-- Boosters tab -->
      <div v-if="tab === 'boosters'" class="space-y-3">
        <div v-for="booster in shop.boosters" :key="booster.type"
          class="rounded-xl p-4" style="background:#2a1508;border:2px solid #552A0F;">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-2">
              <span class="text-2xl">{{ boosterIcon(booster.type) }}</span>
              <div>
                <p class="font-bold text-sm" style="color:#FBE166;">{{ booster.name }}</p>
                <p class="text-xs" style="color:#8B7355;">{{ booster.description }}</p>
                <p class="text-xs mt-1" style="color:#8B7355;">
                  {{ booster.durationMinutes }} min · {{ booster.costStars }} ⭐
                </p>
              </div>
            </div>
            <div class="flex flex-col items-end gap-1">
              <span v-if="booster.isActive" class="text-xs font-bold" style="color:#0FFF00;">
                Active
              </span>
              <span v-if="booster.isActive && booster.expiresAt" class="text-xs" style="color:#8B7355;">
                {{ formatExpiry(booster.expiresAt) }}
              </span>
              <button
                v-if="!booster.isActive"
                @click="purchase(booster.type)"
                :disabled="purchasing === booster.type || (auth.user?.starsBalance ?? 0) < booster.costStars"
                class="upgrade-button-style px-3 py-1.5 text-xs font-bold text-white rounded-xl disabled:opacity-40"
              >
                {{ purchasing === booster.type ? '...' : `Buy ${booster.costStars} ⭐` }}
              </button>
            </div>
          </div>
        </div>

        <div v-if="!shop.boosters.length" class="text-center py-8 text-sm" style="color:#8B7355;">
          Loading...
        </div>
      </div>
    </div>
  </AppLayout>
</template>
