<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useDailyStore } from '@/stores/daily';
import { useFormatters } from '@/composables/useFormatters';
import { useCountdown } from '@/composables/useCountdown';
import { toast } from 'vue-sonner';

const router = useRouter();
const daily = useDailyStore();
const { formatCoins } = useFormatters();
const submitting = ref(false);
const selected = ref<number[]>([]);

onMounted(() => daily.fetchCombo());

const { formatted: countdown } = useCountdown(() => daily.comboStatus?.resetsAt ?? null);

const items = computed(() => daily.comboStatus?.items ?? []);
const alreadyAttempted = computed(() => daily.comboStatus?.alreadyAttempted ?? false);

function toggle(id: number) {
  if (alreadyAttempted.value) return;
  const idx = selected.value.indexOf(id);
  if (idx >= 0) {
    selected.value.splice(idx, 1);
  } else if (selected.value.length < 3) {
    selected.value.push(id);
  }
}

async function submit() {
  if (selected.value.length !== 3) {
    toast.error('Select exactly 3 items');
    return;
  }
  submitting.value = true;
  try {
    const result = await daily.submitCombo([...selected.value]);
    toast.success(`${result.correctCount}/3 correct! +${formatCoins(result.reward)} 🪙`);
  } catch (e: any) {
    toast.error(e.response?.data?.error?.message || 'Submit failed');
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen" style="background:#1a0f05;">
    <div class="flex items-center gap-3 px-4 py-3 safe-top" style="border-bottom:1px solid #552A0F;">
      <button @click="router.back()" class="text-xl">←</button>
      <h1 class="text-lg font-bold" style="color:#FBE166;">🧩 Daily Combo</h1>
    </div>

    <div class="px-4 py-4 space-y-4">
      <div class="text-center">
        <p class="text-sm" style="color:#8B7355;">Pick the correct 3 items</p>
        <p class="text-xs" style="color:#8B7355;">Resets in: {{ countdown }}</p>
      </div>

      <!-- Already attempted result -->
      <div v-if="alreadyAttempted && daily.comboStatus" class="rounded-xl p-4 text-center"
        :style="(daily.comboStatus.lastResult ?? 0) > 0
          ? 'background:#1C8B1A33;border:2px solid #1C8B1A;'
          : 'background:#2a1508;border:2px solid #552A0F;'">
        <p class="text-sm font-bold" style="color:#FBE166;">Already attempted today</p>
        <p v-if="daily.lastComboResult" class="text-sm mt-1" style="color:#C17E23;">
          {{ daily.lastComboResult.correctCount }}/3 correct
          · +{{ formatCoins(daily.lastComboResult.reward) }} 🪙
        </p>
      </div>

      <!-- Items grid -->
      <div v-if="items.length" class="grid grid-cols-3 gap-3">
        <button
          v-for="item in items"
          :key="item.id"
          @click="toggle(item.id)"
          :disabled="alreadyAttempted"
          class="rounded-xl p-3 text-center transition-all"
          :style="selected.includes(item.id)
            ? 'background:#FDA109;border:2px solid #C66A27;'
            : 'background:#2a1508;border:2px solid #552A0F;'"
        >
          <div class="text-3xl mb-1">{{ item.icon }}</div>
          <p class="text-xs font-bold truncate" style="color:#552A0F;">{{ item.name }}</p>
          <span v-if="selected.includes(item.id)"
            class="text-xs font-bold" style="color:#410200;">
            #{{ selected.indexOf(item.id) + 1 }}
          </span>
        </button>
      </div>

      <p class="text-center text-xs" style="color:#8B7355;">
        Selected: {{ selected.length }} / 3
      </p>

      <button
        v-if="!alreadyAttempted"
        @click="submit"
        :disabled="selected.length !== 3 || submitting"
        class="w-full py-4 rounded-xl font-bold upgrade-button-style text-white disabled:opacity-40"
      >
        {{ submitting ? 'Submitting...' : 'Submit' }}
      </button>
    </div>
  </div>
</template>
