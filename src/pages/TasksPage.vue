<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import AppLayout from '@/components/layout/AppLayout.vue';
import { useTasksStore } from '@/stores/tasks';
import { useFormatters } from '@/composables/useFormatters';
import { useTelegram } from '@/composables/useTelegram';
import { toast } from 'vue-sonner';
import type { Task } from '@/types';

const tasks = useTasksStore();
const { formatCoins } = useFormatters();
const { openLink } = useTelegram();
const tab = ref<'MAIN' | 'OTHER'>('MAIN');
const checking = ref<number | null>(null);

onMounted(() => tasks.fetchTasks());

const currentTasks = computed(() => tab.value === 'MAIN' ? tasks.mainTasks : tasks.otherTasks);

async function handleTask(task: Task) {
  if (task.isCompleted) return;

  // For channel join tasks, open the channel first
  if (task.type === 'CHANNEL_JOIN' && task.channelUsername) {
    openLink(`https://t.me/${task.channelUsername}`);
    // Give user time to join, then check
    await new Promise(r => setTimeout(r, 2000));
  }

  checking.value = task.id;
  try {
    const result = await tasks.checkTask(task.id);
    if (result.completed) {
      toast.success(`Task done! +${formatCoins(result.reward)} 🪙`);
    } else {
      toast.error(result.error || 'Task not completed yet');
    }
  } catch (e: any) {
    toast.error(e.response?.data?.error?.message || 'Check failed');
  } finally {
    checking.value = null;
  }
}

function taskIcon(task: Task) {
  if (task.type === 'CHANNEL_JOIN') return '📢';
  if (task.type === 'INVITE_FRIENDS') return '👥';
  return '✅';
}
</script>

<template>
  <AppLayout>
    <div class="px-4 py-4 space-y-4">
      <h1 class="text-xl font-bold" style="color:#FBE166;">📋 Tasks</h1>

      <!-- Tabs -->
      <div class="flex gap-2">
        <button @click="tab = 'MAIN'" class="flex-1 py-2 rounded-xl text-sm font-bold"
          :class="tab === 'MAIN' ? 'tab-button-active' : 'tab-button'">Main</button>
        <button @click="tab = 'OTHER'" class="flex-1 py-2 rounded-xl text-sm font-bold"
          :class="tab === 'OTHER' ? 'tab-button-active' : 'tab-button'">Other</button>
      </div>

      <!-- Task list -->
      <div class="space-y-2">
        <div
          v-for="task in currentTasks"
          :key="task.id"
          class="rounded-xl p-3 flex items-center gap-3"
          style="background:#2a1508;border:1px solid #552A0F;"
        >
          <span class="text-2xl flex-shrink-0">{{ taskIcon(task) }}</span>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-bold truncate" style="color:#FBE166;">{{ task.title }}</p>
            <p class="text-xs" style="color:#8B7355;">{{ task.description }}</p>
            <p class="text-xs font-bold mt-0.5" style="color:#C17E23;">+{{ formatCoins(task.rewardCoins) }} 🪙</p>
            <!-- Progress for invite tasks -->
            <div v-if="task.type === 'INVITE_FRIENDS' && task.requiredInvites && task.progress !== undefined"
              class="mt-1">
              <div class="flex justify-between text-xs mb-0.5" style="color:#8B7355;">
                <span>Progress</span>
                <span>{{ task.progress }} / {{ task.requiredInvites }}</span>
              </div>
              <div class="h-1.5 rounded-full" style="background:#552A0F;">
                <div class="h-full rounded-full" style="background:#FDA109;"
                  :style="{ width: Math.min(100, (task.progress / task.requiredInvites) * 100) + '%' }" />
              </div>
            </div>
          </div>
          <button
            @click="handleTask(task)"
            :disabled="task.isCompleted || checking === task.id"
            class="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-opacity disabled:opacity-40"
            :class="task.isCompleted ? '' : 'upgrade-button-style text-white'"
            :style="task.isCompleted ? 'background:#1C8B1A;color:#0FFF00;' : ''"
          >
            {{ task.isCompleted ? '✓ Done' : checking === task.id ? '...' : 'Go' }}
          </button>
        </div>

        <div v-if="!currentTasks.length" class="text-center py-8 text-sm" style="color:#8B7355;">
          {{ tasks.isLoading ? 'Loading...' : 'No tasks available' }}
        </div>
      </div>
    </div>
  </AppLayout>
</template>
