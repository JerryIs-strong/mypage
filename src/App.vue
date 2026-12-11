<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import DayCounterCard from './components/bento/DayCounterCard.vue'
import FandomCard from './components/bento/FandomCard.vue'
import HkStatusCard from './components/bento/HkStatusCard.vue'
import ProfileHeroCard from './components/bento/ProfileHeroCard.vue'
import SocialLinksCard from './components/bento/SocialLinksCard.vue'
import VinylMusicCard from './components/bento/VinylMusicCard.vue'
import SiteFooter from './components/layout/SiteFooter.vue'
import TopControlsBar from './components/layout/TopControlsBar.vue'
import AnnouncementModal from './components/modals/AnnouncementModal.vue'
import ExternalLinkModal from './components/modals/ExternalLinkModal.vue'
import HkoWeatherModal from './components/modals/HkoWeatherModal.vue'
import ProfileTagModal from './components/modals/ProfileTagModal.vue'
import { useHkoWeather } from './composables/useHkoWeather'
import { useSiteConfig } from './composables/useSiteConfig'

const { setting, loadSiteConfig, normalizeAssetPath } = useSiteConfig()
const { startHkoSync, stopHkoSync } = useHkoWeather()

const tagModalOpen = ref(false)
const selectedTag = ref('')
const weatherModalOpen = ref(false)

function openTagModal(tag: string): void {
  selectedTag.value = tag
  tagModalOpen.value = true
}

const backgroundImageUrl = computed(() => {
  const bg = setting.value?.display?.background
  if (!bg || bg.enable === false || !bg.url) return ''
  return normalizeAssetPath(bg.url)
})

const isBlurEnabled = computed(() => setting.value?.display?.blur !== false)

onMounted(() => {
  void loadSiteConfig()
  startHkoSync()
})

onUnmounted(() => {
  stopHkoSync()
})
</script>

<template>
  <div class="relative flex min-h-screen flex-col overflow-x-hidden">
    <!-- Ambient Background Layer -->
    <div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div
        v-if="backgroundImageUrl"
        class="absolute inset-0 scale-105 bg-cover bg-center bg-no-repeat opacity-35 transition-all duration-500"
        :style="{
          backgroundImage: `url('${backgroundImageUrl}')`,
          filter: isBlurEnabled ? 'blur(24px)' : 'blur(0px)',
        }"
      />
      <!-- Theme-aware contrast scrim -->
      <div
        class="absolute inset-0"
        style="background-color: var(--scrim-bg)"
      />
      <!-- Subtle accent atmospheric glow -->
      <div
        class="absolute -top-40 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full opacity-45 blur-3xl"
        style="background: radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)"
      />
    </div>

    <!-- Top Controls Bar -->
    <TopControlsBar />

    <!-- Responsive Bento Grid -->
    <main class="mx-auto w-full max-w-[1200px] flex-1 px-4 py-5 sm:px-6 sm:py-6">
      <div class="grid grid-cols-1 gap-4 md:grid-cols-6 md:gap-5 lg:grid-cols-12">
        <ProfileHeroCard
          class="bento-enter md:col-span-6 lg:col-span-7"
          style="--stagger: 0"
          @select-tag="openTagModal"
        />

        <HkStatusCard
          class="bento-enter md:col-span-6 lg:col-span-5"
          style="--stagger: 1"
          @open-details="weatherModalOpen = true"
        />

        <VinylMusicCard
          class="bento-enter md:col-span-6 lg:col-span-7"
          style="--stagger: 2"
        />

        <FandomCard
          class="bento-enter md:col-span-6 lg:col-span-5"
          style="--stagger: 3"
        />

        <SocialLinksCard
          class="bento-enter md:col-span-6 lg:col-span-5"
          style="--stagger: 4"
        />

        <DayCounterCard
          class="bento-enter md:col-span-6 lg:col-span-7"
          style="--stagger: 5"
        />
      </div>
    </main>

    <!-- Site Footer -->
    <SiteFooter />

    <!-- Feature & Security Modals -->
    <ProfileTagModal
      :open="tagModalOpen"
      :tag="selectedTag"
      @close="tagModalOpen = false"
    />

    <HkoWeatherModal
      :open="weatherModalOpen"
      @close="weatherModalOpen = false"
    />

    <AnnouncementModal />

    <ExternalLinkModal />
  </div>
</template>
