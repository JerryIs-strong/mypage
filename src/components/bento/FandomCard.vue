<script setup lang="ts">
import { computed, ref } from 'vue'
import { useExternalLink } from '../../composables/useExternalLink'
import { useI18n } from '../../composables/useI18n'
import { useSiteConfig } from '../../composables/useSiteConfig'
import { useTiltSpotlight } from '../../composables/useTiltSpotlight'
import type { NavExternalLink } from '../../types'

const { setting, normalizeAssetPath } = useSiteConfig()
const { openExternalLink } = useExternalLink()
const { currentMessages } = useI18n()
const { onPointerMove, onPointerLeave } = useTiltSpotlight()

const failedIcons = ref<Record<string, boolean>>({})
const lightstickCount = ref(0)
const burstVisible = ref(false)
const cheerIndex = ref(0)

let burstTimer: ReturnType<typeof setTimeout> | null = null

interface FandomLinkView {
  key: string
  title: string
  description: string
  url: string
  iconPath: string
  iconSymbol: string
  isImageIcon: boolean
  badgeColor: string
}

const fandomLinks = computed<FandomLinkView[]>(() => {
  const rawLinks: NavExternalLink[] = setting.value?.display?.nav?.external_link ?? [
    {
      name: 'IDLE',
      url: 'https://www.instagram.com/i_dle_official/',
      icon: './img/1000009888_dark.webp',
    },
    {
      name: '=Love',
      url: 'https://equal-love.jp/',
      icon: 'favorite',
    },
  ]

  return rawLinks.map((link, idx) => {
    const cleanName = link.name.includes('I: ') ? link.name.split('I: ')[1] : link.name
    const upper = cleanName.trim().toUpperCase()
    const isIdle = upper.includes('IDLE') || upper.includes('I-DLE')
    const isEqualLove = upper.includes('LOVE')

    const rawIcon = link.icon?.trim() ?? ''
    const isPath = rawIcon.includes('/') || rawIcon.includes('.')
    const normalized = isPath ? normalizeAssetPath(rawIcon) : ''
    const isKnownMissingIcon = /(?:^|\/)1000009888_dark\.webp$/i.test(normalized)

    return {
      key: `${cleanName}-${idx}`,
      title: isIdle
        ? currentMessages.value.fandom.idleLabel
        : isEqualLove
          ? currentMessages.value.fandom.equalLoveLabel
          : cleanName,
      description: isIdle
        ? currentMessages.value.fandom.idleDesc
        : isEqualLove
          ? currentMessages.value.fandom.equalLoveDesc
          : currentMessages.value.fandom.openExternal,
      url: link.url,
      iconPath: normalized,
      iconSymbol: !isPath && rawIcon ? rawIcon : isIdle ? 'music_note' : 'auto_awesome',
      isImageIcon: Boolean(
        isPath && normalized && !isKnownMissingIcon && !failedIcons.value[`${cleanName}-${idx}`],
      ),
      badgeColor: isIdle ? '#c084fc' : '#f472b6',
    }
  })
})

const currentCheer = computed(() => {
  const cheers = currentMessages.value.fandom.cheers
  return cheers[cheerIndex.value % cheers.length] ?? cheers[0]
})

function handleImageError(key: string): void {
  failedIcons.value[key] = true
}

function triggerLightstick(): void {
  lightstickCount.value += 1
  burstVisible.value = true
  if (burstTimer) clearTimeout(burstTimer)
  burstTimer = setTimeout(() => {
    burstVisible.value = false
  }, 450)
}

function cycleCheer(): void {
  const len = currentMessages.value.fandom.cheers.length
  if (len <= 1) return
  let next = Math.floor(Math.random() * len)
  if (next === cheerIndex.value) {
    next = (cheerIndex.value + 1) % len
  }
  cheerIndex.value = next
}
</script>

<template>
  <section
    class="bento-card bento-enter flex flex-col justify-between p-6"
    style="--stagger: 3"
    aria-labelledby="fandom-card-title"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
  >
    <div>
      <!-- Header -->
      <div class="flex items-start justify-between gap-3">
        <div>
          <div class="flex items-center gap-2">
            <span
              class="material-symbols-outlined text-[20px]"
              style="color: var(--accent)"
              aria-hidden="true"
            >
              favorite
            </span>
            <h2 id="fandom-card-title" class="text-base font-bold">
              {{ currentMessages.fandom.cardTitle }}
            </h2>
          </div>
          <p class="mt-0.5 text-xs" style="color: var(--text-secondary)">
            {{ currentMessages.fandom.subtitle }}
          </p>
        </div>

        <span
          v-if="lightstickCount > 0"
          class="rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold"
          style="
            background-color: var(--accent-soft);
            border-color: var(--accent-ring);
            color: var(--accent);
          "
        >
          💜 {{ lightstickCount }}
        </span>
      </div>

      <!-- External Fandom Links -->
      <div class="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <button
          v-for="item in fandomLinks"
          :key="item.key"
          type="button"
          class="group flex items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2"
          style="
            background-color: var(--pill-bg);
            border-color: var(--border);
            --tw-ring-color: var(--accent);
          "
          @click="openExternalLink(item.url)"
        >
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border"
            style="background-color: var(--bg-secondary); border-color: var(--border)"
          >
            <img
              v-if="item.isImageIcon"
              :src="item.iconPath"
              :alt="item.title"
              class="h-6 w-6 object-contain"
              @error="handleImageError(item.key)"
            />
            <span
              v-else
              class="material-symbols-outlined text-[20px]"
              :style="{ color: item.badgeColor }"
              aria-hidden="true"
            >
              {{ item.iconSymbol }}
            </span>
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-1">
              <span class="truncate text-sm font-semibold">{{ item.title }}</span>
              <span
                class="material-symbols-outlined text-[15px] opacity-55 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
                aria-hidden="true"
              >
                open_in_new
              </span>
            </div>
            <p class="truncate text-[11px]" style="color: var(--text-secondary)">
              {{ item.description }}
            </p>
          </div>
        </button>
      </div>
    </div>

    <!-- Interactive Easter Eggs -->
    <div class="mt-4 space-y-3 border-t pt-4" style="border-color: var(--border)">
      <div
        v-if="currentCheer"
        class="rounded-2xl border px-3.5 py-3"
        style="background-color: var(--pill-bg); border-color: var(--border)"
      >
        <div class="flex items-center justify-between gap-2 text-[11px]">
          <span class="font-semibold" style="color: var(--accent)">
            {{ currentCheer.group }}
          </span>
          <span style="color: var(--text-secondary)">
            {{ currentCheer.note }}
          </span>
        </div>
        <p class="mt-1 text-xs leading-relaxed" style="color: var(--text-primary)">
          {{ currentCheer.line }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="relative inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all active:scale-95"
          style="
            background-color: var(--accent-soft);
            border-color: var(--accent-ring);
            color: var(--accent);
          "
          @click="triggerLightstick"
        >
          <span
            class="material-symbols-outlined text-[16px] transition-transform"
            :class="{ 'scale-125': burstVisible }"
            aria-hidden="true"
          >
            celebration
          </span>
          <span>{{ currentMessages.fandom.lightstickBtn }}</span>
          <span v-if="lightstickCount > 0" class="font-mono text-[11px]">
            ({{ lightstickCount }})
          </span>
        </button>

        <button
          type="button"
          class="inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
          style="
            background-color: var(--pill-bg);
            border-color: var(--border);
            color: var(--text-primary);
          "
          @click="cycleCheer"
        >
          <span class="material-symbols-outlined text-[15px]" aria-hidden="true">
            auto_awesome
          </span>
          <span>{{ currentMessages.fandom.cheerBtn }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
