<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useDailyStore } from '@/stores/daily';
import { useFormatters } from '@/composables/useFormatters';
import { useCountdown } from '@/composables/useCountdown';
import { toast } from 'vue-sonner';

const router = useRouter();
const daily = useDailyStore();
const { formatCoins } = useFormatters();
const claiming = ref(false);

onMounted(() => daily.fetchActivity());

const { formatted: countdown } = useCountdown(() => daily.activityStatus?.resetsAt ?? null);

async function claim() {
  claiming.value = true;
  try {
    const result = await daily.claimDaily();
    toast.success(`+${formatCoins(result.reward)} 🪙 claimed! Streak: ${result.newStreak}`);
  } catch (e: any) {
    toast.error(e.response?.data?.error?.message || 'Claim failed');
  } finally {
    claiming.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen" style="background:#1a0f05;">
    <div class="flex items-center gap-3 px-4 py-3 safe-top" style="border-bottom:1px solid #552A0F;">
      <button @click="router.back()" class="text-xl">←</button>
      <h1 class="text-lg font-bold" style="color:#FBE166;">📅 Daily Reward</h1>
    </div>

    <div class="px-4 py-4 space-y-4">
      <!-- Streak info -->
      <div class="rounded-xl p-4 text-center" style="background:#2a1508;border:2px solid #552A0F;">
        <p class="text-4xl font-bold" style="color:#FBE166;">🔥 {{ daily.activityStatus?.currentStreak ?? 0 }}</p>
        <p class="text-sm mt-1" style="color:#8B7355;">Day streak</p>
        <p class="text-xs mt-2" style="color:#8B7355;">Resets in: {{ countdown }}</p>
      </div>

      <!-- Day rewards grid -->
      <div v-if="daily.activityStatus" class="grid grid-cols-4 gap-2">
        <div v-for="day in daily.activityStatus.rewards" :key="day.day"
          class="rounded-xl p-2 text-center transition-all"
          :style="day.isToday && !day.claimed
            ? 'background:#FDA109;border:2px solid #C66A27;'
            : day.claimed
            ? 'background:#1C8B1A33;border:1px solid #1C8B1A;'
            : 'background:#2a1508;border:1px solid #552A0F;'">
          <p class="text-xs font-bold" :style="day.claimed ? 'color:#0FFF00;' : 'color:#FBE166;'">
            Day {{ day.day }}
          </p>
          <p class="text-xs mt-0.5" :style="day.claimed ? 'color:#0FFF00;' : 'color:#C17E23;'">
            {{ day.claimed ? '✓' : formatCoins(day.reward) }}
          </p>
          <p v-if="!day.claimed" class="text-xs" style="color:#8B7355;">🪙</p>
        </div>
      </div>

      <!-- Today's reward -->
      <div v-if="daily.activityStatus?.canClaim" class="rounded-xl p-4 text-center"
        style="background:#1C8B1A33;border:2px solid #1C8B1A;">
        <p class="text-sm font-bold mb-1" style="color:#0FFF00;">Today's reward ready!</p>
        <p class="text-2xl font-bold" style="color:#FBE166;">
          +{{ formatCoins(daily.activityStatus.todayReward) }} 🪙
        </p>
      </div>

      <button
        @click="claim"
        :disabled="!daily.activityStatus?.canClaim || claiming"
        class="w-full py-4 rounded-xl font-bold text-base upgrade-button-style text-white disabled:opacity-40"
      >
        {{ claiming ? 'Claiming...' : daily.activityStatus?.canClaim ? 'Claim Reward' : 'Already claimed' }}
      </button>
    </div>
  </div>
</template>
