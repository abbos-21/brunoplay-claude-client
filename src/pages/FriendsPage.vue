<script setup lang="ts">
import { onMounted } from 'vue';
import AppLayout from '@/components/layout/AppLayout.vue';
import { useFriendsStore } from '@/stores/friends';
import { useFormatters } from '@/composables/useFormatters';
import { useTelegram } from '@/composables/useTelegram';
import { toast } from 'vue-sonner';

const friends = useFriendsStore();
const { formatCoins } = useFormatters();
const { shareUrl } = useTelegram();

onMounted(() => friends.init());

function copyLink() {
  navigator.clipboard.writeText(friends.inviteLink).then(() => {
    toast.success('Link copied!');
  });
}

function share() {
  shareUrl(friends.inviteLink, "Join Bruno's Fishing Adventure! 🎣");
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString();
}
</script>

<template>
  <AppLayout>
    <div class="px-4 py-4 space-y-4">
      <h1 class="text-xl font-bold" style="color:#FBE166;">👥 Friends</h1>

      <!-- Stats -->
      <div class="grid grid-cols-2 gap-3">
        <div class="rounded-xl p-3 text-center" style="background:#2a1508;border:1px solid #552A0F;">
          <p class="text-2xl font-bold" style="color:#FBE166;">{{ friends.stats?.totalReferrals ?? 0 }}</p>
          <p class="text-xs" style="color:#8B7355;">Friends invited</p>
        </div>
        <div class="rounded-xl p-3 text-center" style="background:#2a1508;border:1px solid #552A0F;">
          <p class="text-2xl font-bold" style="color:#FBE166;">{{ formatCoins(friends.stats?.referralEarnings ?? 0) }}</p>
          <p class="text-xs" style="color:#8B7355;">Coins earned 🪙</p>
        </div>
      </div>

      <!-- Invite link -->
      <div class="rounded-xl p-3" style="background:#2a1508;border:1px solid #552A0F;">
        <p class="text-xs font-bold mb-2" style="color:#8B7355;">YOUR INVITE LINK</p>
        <p class="text-xs break-all mb-3" style="color:#FBE166;">{{ friends.inviteLink || 'Loading...' }}</p>
        <div class="flex gap-2">
          <button @click="copyLink" class="flex-1 py-2 rounded-xl text-xs font-bold tab-button">
            📋 Copy
          </button>
          <button @click="share" class="flex-1 py-2 rounded-xl text-xs font-bold upgrade-button-style text-white">
            📤 Share
          </button>
        </div>
      </div>

      <!-- Reward tiers -->
      <div v-if="friends.rewardTiers.length" class="rounded-xl p-3" style="background:#2a1508;border:1px solid #552A0F;">
        <p class="text-xs font-bold mb-2" style="color:#8B7355;">REWARD TIERS</p>
        <div class="space-y-1">
          <div v-for="tier in friends.rewardTiers" :key="tier.level"
            class="flex items-center justify-between text-xs">
            <span style="color:#FBE166;">Level {{ tier.level }} friend</span>
            <span style="color:#C17E23;">+{{ formatCoins(tier.reward) }} 🪙</span>
          </div>
        </div>
      </div>

      <!-- Friends list -->
      <div>
        <p class="text-xs font-bold mb-2" style="color:#8B7355;">
          MY FRIENDS ({{ friends.stats?.totalReferrals ?? 0 }})
        </p>
        <div class="space-y-2">
          <div v-for="friend in friends.friends" :key="friend.id"
            class="flex items-center gap-3 rounded-xl p-3"
            style="background:#2a1508;border:1px solid #552A0F;">
            <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
              style="background:#552A0F;color:#FBE166;">
              {{ (friend.firstName || friend.username || '?')[0].toUpperCase() }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-bold truncate" style="color:#FBE166;">
                {{ friend.firstName || friend.username || 'User' }}
              </p>
              <p class="text-xs" style="color:#8B7355;">Joined {{ formatDate(friend.createdAt) }}</p>
            </div>
            <span class="text-xs px-2 py-0.5 rounded-full font-bold level-badge">Lv {{ friend.level }}</span>
          </div>

          <div v-if="!friends.friends.length" class="text-center py-8 text-sm" style="color:#8B7355;">
            No friends yet. Share your link!
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="friends.friendsTotalPages > 1" class="flex justify-center gap-2 mt-3">
          <button v-for="p in friends.friendsTotalPages" :key="p"
            @click="friends.fetchFriends(p)"
            class="w-8 h-8 rounded-lg text-xs font-bold"
            :class="p === friends.friendsPage ? 'tab-button-active' : 'tab-button'">
            {{ p }}
          </button>
        </div>
      </div>
    </div>
  </AppLayout>
</template>
