<script setup lang="ts">
import { computed, ref } from 'vue'
import { useExternalLink } from '../../composables/useExternalLink'
import { useI18n } from '../../composables/useI18n'
import { useSiteConfig } from '../../composables/useSiteConfig'
import { useSoundwave } from '../../composables/useSoundwave'
import { useTiltSpotlight } from '../../composables/useTiltSpotlight'
import type { MusicTrack } from '../../types'

const cardRef = ref<HTMLElement | null>(null)
useTiltSpotlight(cardRef)

const { setting } = useSiteConfig()
const { openExternalLink } = useExternalLink()
const { currentMessages } = useI18n()

const isShareEnabled = computed(() => setting.value?.display?.share?.enable !== false)
const isMusicEnabled = computed(() => setting.value?.display?.share?.music?.enable !== false)
const isFeatureActive = computed(() => isShareEnabled.value && isMusicEnabled.value)

const tracks = computed<MusicTrack[]>(() => {
  if (!isFeatureActive.value) return []
  const list = setting.value?.display?.share?.music?.music_data
  return Array.isArray(list) ? list : []
})

const trackCount = computed(() => tracks.value.length)

const {
  currentIndex,
  isPlaying,
  isShuffled,
  isDrawerOpen,
  bars,
  nextTrack,
  prevTrack,
  shuffleTrack,
  selectTrack,
  togglePlay,
  toggleDrawer,
} = useSoundwave(trackCount)

const currentTrack = computed<MusicTrack | null>(() => {
  if (tracks.value.length === 0) return null
  const idx = currentIndex.value >= 0 && currentIndex.value < tracks.value.length ? currentIndex.value : 0
  return tracks.value[idx] ?? null
})

function handleOpenTrackUrl(): void {
  if (!currentTrack.value?.url) return
  openExternalLink(currentTrack.value.url)
}
</script>

<template>
  <section
    ref="cardRef"
    class="bento-card flex flex-col justify-between p-5 sm:p-6"
    :aria-label="currentMessages.music.cardTitle"
  >
    <!-- Header Row -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2.5">
        <span
          class="inline-flex h-8 w-8 items-center justify-center rounded-xl text-[var(--accent)]"
          style="background-color: var(--accent-soft)"
        >
          <span class="material-symbols-outlined text-[19px]">album</span>
        </span>
        <div>
          <h2 class="text-sm font-bold tracking-tight text-[var(--text-primary)]">
            {{ currentMessages.music.cardTitle }}
          </h2>
          <p class="text-[11px] text-[var(--text-secondary)]">
            <template v-if="!isFeatureActive">
              {{ currentMessages.music.disabledDesc }}
            </template>
            <template v-else-if="trackCount === 0">
              {{ currentMessages.music.emptyTitle }}
            </template>
            <template v-else>
              {{ isPlaying ? currentMessages.music.nowPlaying : currentMessages.music.paused }}
              <span v-if="isShuffled" class="ml-1 text-[var(--accent)]">
                · {{ currentMessages.music.shuffled }}
              </span>
            </template>
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <span
          v-if="isFeatureActive && trackCount > 0"
          class="rounded-full border border-[var(--border)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
          style="background-color: var(--pill-bg)"
        >
          {{ currentIndex + 1 }} / {{ trackCount }} {{ currentMessages.music.trackCount }}
        </span>
        <button
          v-if="isFeatureActive && trackCount > 0"
          type="button"
          class="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
          style="background-color: var(--pill-bg)"
          :aria-expanded="isDrawerOpen"
          @click="toggleDrawer"
        >
          <span class="material-symbols-outlined text-[15px]">queue_music</span>
          <span>{{ isDrawerOpen ? currentMessages.music.hidePlaylist : currentMessages.music.playlistBtn }}</span>
        </button>
      </div>
    </div>

    <!-- Disabled or Empty State -->
    <div
      v-if="!isFeatureActive || !currentTrack"
      class="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] px-4 py-7 text-center"
      style="background-color: var(--pill-bg)"
    >
      <span class="material-symbols-outlined mb-2 text-3xl text-[var(--text-secondary)]">music_off</span>
      <p class="text-sm font-semibold text-[var(--text-primary)]">
        {{ isFeatureActive ? currentMessages.music.emptyTitle : currentMessages.music.cardTitle }}
      </p>
      <p class="mt-1 max-w-md text-xs text-[var(--text-secondary)]">
        {{ isFeatureActive ? currentMessages.music.emptyDesc : currentMessages.music.disabledDesc }}
      </p>
    </div>

    <!-- Active Vinyl Player -->
    <div v-else class="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
      <!-- Spinning Vinyl Disc -->
      <div class="relative mx-auto flex-shrink-0 sm:mx-0">
        <button
          type="button"
          class="group relative flex h-28 w-28 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:h-32 sm:w-32"
          :aria-label="isPlaying ? currentMessages.music.pause : currentMessages.music.play"
          @click="togglePlay"
        >
          <!-- Outer ambient halo when playing -->
          <span
            class="pointer-events-none absolute -inset-1.5 rounded-full transition-opacity duration-300"
            :class="isPlaying ? 'opacity-80' : 'opacity-20'"
            style="background: radial-gradient(circle, var(--accent-soft) 35%, transparent 72%)"
          />
          <!-- Vinyl disc grooves -->
          <div
            class="vinyl-spin relative flex h-full w-full items-center justify-center rounded-full border border-white/15 shadow-xl"
            :class="{ 'is-playing': isPlaying }"
            style="
              background:
                repeating-radial-gradient(
                  circle at center,
                  #141820 0px,
                  #141820 3px,
                  #1f2633 4px,
                  #11151c 5px
                );
            "
          >
            <!-- Glossy highlight reflection -->
            <div
              class="pointer-events-none absolute inset-0 rounded-full opacity-30"
              style="
                background: conic-gradient(
                  from 45deg,
                  transparent 0deg,
                  rgba(255, 255, 255, 0.35) 35deg,
                  transparent 80deg,
                  transparent 190deg,
                  rgba(255, 255, 255, 0.25) 225deg,
                  transparent 270deg
                );
              "
            />
            <!-- Center label -->
            <div
              class="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/25 shadow-inner sm:h-12 sm:w-12"
              style="background: linear-gradient(135deg, var(--accent), var(--accent-hover))"
            >
              <span class="h-2.5 w-2.5 rounded-full bg-[#0d1117] ring-2 ring-white/40" />
            </div>
          </div>
        </button>
      </div>

      <!-- Track Meta + Soundwave + Controls -->
      <div class="min-w-0 flex-1 space-y-3.5">
        <div>
          <h3 class="truncate text-lg font-bold tracking-tight text-[var(--text-primary)]">
            {{ currentTrack.name }}
          </h3>
          <p class="mt-0.5 truncate text-xs sm:text-sm text-[var(--text-secondary)]">
            <span class="font-medium text-[var(--text-primary)]">{{ currentTrack.artist }}</span>
            <span v-if="currentTrack.album" class="opacity-80"> · {{ currentTrack.album }}</span>
          </p>
        </div>

        <!-- Animated Equalizer Soundwave -->
        <div
          class="flex h-9 items-end gap-1 rounded-xl border border-[var(--border)] px-3 py-1.5"
          style="background-color: var(--pill-bg)"
          aria-hidden="true"
        >
          <span
            v-for="(barHeight, idx) in bars"
            :key="idx"
            class="flex-1 rounded-full transition-[height] duration-150 ease-out"
            :style="{
              height: `${barHeight}%`,
              backgroundColor: idx % 3 === 0 ? 'var(--accent-hover)' : 'var(--accent)',
              opacity: isPlaying ? 0.92 : 0.4,
            }"
          />
        </div>

        <!-- Transport Controls & YouTube Music CTA -->
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              class="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
              style="background-color: var(--pill-bg)"
              :title="currentMessages.music.prev"
              :aria-label="currentMessages.music.prev"
              @click="prevTrack"
            >
              <span class="material-symbols-outlined text-[19px]">skip_previous</span>
            </button>

            <button
              type="button"
              class="inline-flex h-9 w-9 items-center justify-center rounded-xl shadow-sm transition hover:opacity-90"
              :style="{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }"
              :title="isPlaying ? currentMessages.music.pause : currentMessages.music.play"
              :aria-label="isPlaying ? currentMessages.music.pause : currentMessages.music.play"
              @click="togglePlay"
            >
              <span class="material-symbols-outlined text-[20px]">
                {{ isPlaying ? 'pause' : 'play_arrow' }}
              </span>
            </button>

            <button
              type="button"
              class="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
              style="background-color: var(--pill-bg)"
              :title="currentMessages.music.next"
              :aria-label="currentMessages.music.next"
              @click="nextTrack"
            >
              <span class="material-symbols-outlined text-[19px]">skip_next</span>
            </button>

            <button
              type="button"
              class="inline-flex h-9 w-9 items-center justify-center rounded-xl border transition"
              :class="
                isShuffled
                  ? 'border-[var(--accent)] text-[var(--accent)]'
                  : 'border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              "
              :style="{ backgroundColor: isShuffled ? 'var(--accent-soft)' : 'var(--pill-bg)' }"
              :title="currentMessages.music.shuffle"
              :aria-label="currentMessages.music.shuffle"
              :aria-pressed="isShuffled"
              @click="shuffleTrack"
            >
              <span class="material-symbols-outlined text-[18px]">shuffle</span>
            </button>
          </div>

          <button
            v-if="currentTrack.url"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition hover:opacity-90"
            style="background-color: var(--accent-soft)"
            @click="handleOpenTrackUrl"
          >
            <span class="material-symbols-outlined text-[16px]">play_circle</span>
            <span>{{ currentMessages.music.openYtMusic }}</span>
            <span class="material-symbols-outlined text-[14px]">open_in_new</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Expandable Full Playlist Drawer -->
    <div
      v-if="isFeatureActive && trackCount > 0 && isDrawerOpen"
      class="mt-4 max-h-56 overflow-y-auto rounded-2xl border border-[var(--border)] p-2"
      style="background-color: var(--pill-bg)"
    >
      <ul class="space-y-1">
        <li v-for="(track, idx) in tracks" :key="`${track.name}-${idx}`">
          <button
            type="button"
            class="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition"
            :class="
              idx === currentIndex
                ? 'font-semibold text-[var(--accent)]'
                : 'text-[var(--text-primary)] hover:bg-[var(--pill-hover-bg)]'
            "
            :style="idx === currentIndex ? { backgroundColor: 'var(--accent-soft)' } : undefined"
            @click="selectTrack(idx)"
          >
            <div class="flex min-w-0 items-center gap-2.5">
              <span class="w-5 flex-shrink-0 font-mono text-[11px] text-[var(--text-secondary)]">
                {{ String(idx + 1).padStart(2, '0') }}
              </span>
              <div class="min-w-0">
                <p class="truncate">{{ track.name }}</p>
                <p class="truncate text-[11px] text-[var(--text-secondary)]">
                  {{ track.artist }}<span v-if="track.album"> · {{ track.album }}</span>
                </p>
              </div>
            </div>
            <span
              v-if="idx === currentIndex"
              class="material-symbols-outlined flex-shrink-0 text-[16px] text-[var(--accent)]"
            >
              graphic_eq
            </span>
          </button>
        </li>
      </ul>
    </div>
  </section>
</template>
