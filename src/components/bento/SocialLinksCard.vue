<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useExternalLink } from '../../composables/useExternalLink'
import { useI18n } from '../../composables/useI18n'
import { useSiteConfig } from '../../composables/useSiteConfig'
import { useTiltSpotlight } from '../../composables/useTiltSpotlight'
import type { SocialLink } from '../../types'

const { setting } = useSiteConfig()
const { openExternalLink } = useExternalLink()
const { currentMessages } = useI18n()
const { onPointerMove, onPointerLeave } = useTiltSpotlight()

const iconRefs = ref<Record<string, HTMLElement | null>>({})
const faFallbackMap = ref<Record<string, boolean>>({})
let faCheckTimer: ReturnType<typeof setTimeout> | null = null

const excludedMedia = computed<string | null>(() => {
  if (typeof window === 'undefined') return null
  return new URLSearchParams(window.location.search).get('media')
})

const visibleLinks = computed<SocialLink[]>(() => {
  const links = setting.value?.links
  if (!Array.isArray(links)) return []
  return links.filter((link) => {
    if (!link?.enable) return false
    if (excludedMedia.value && link.name === excludedMedia.value) return false
    return true
  })
})

function setIconRef(name: string, el: unknown): void {
  iconRefs.value[name] = el instanceof HTMLElement ? el : null
}

function getBrandKey(name: string): 'instagram' | 'github' | 'threads' | 'other' {
  const lower = name.trim().toLowerCase()
  if (lower.includes('instagram')) return 'instagram'
  if (lower.includes('github')) return 'github'
  if (lower.includes('threads')) return 'threads'
  return 'other'
}

function getDisplayHandle(link: SocialLink): string {
  try {
    const parsed = new URL(link.url)
    const path = parsed.pathname.replace(/^\/+|\/+$/g, '')
    if (!path) return parsed.hostname
    return path.startsWith('@') ? path : `@${path}`
  } catch {
    return link.url
  }
}

function checkFontAwesomeAvailability(): void {
  if (typeof window === 'undefined') return
  const next: Record<string, boolean> = {}
  for (const link of visibleLinks.value) {
    const slot = iconRefs.value[link.name]
    if (!slot) continue
    const hasInjectedSvg = Boolean(slot.querySelector('svg.svg-inline--fa'))
    const iconEl = slot.querySelector('i')
    let hasPseudoGlyph = false
    if (iconEl) {
      const beforeContent = window.getComputedStyle(iconEl, '::before').content
      hasPseudoGlyph = Boolean(beforeContent && beforeContent !== 'none' && beforeContent !== '""')
    }
    if (!hasInjectedSvg && !hasPseudoGlyph) {
      next[link.name] = true
    }
  }
  faFallbackMap.value = next
}

onMounted(() => {
  faCheckTimer = setTimeout(checkFontAwesomeAvailability, 1200)
})

onUnmounted(() => {
  if (faCheckTimer) {
    clearTimeout(faCheckTimer)
    faCheckTimer = null
  }
})
</script>

<template>
  <section
    class="bento-card bento-enter flex flex-col justify-between p-6"
    style="--stagger: 4"
    aria-labelledby="social-links-title"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
  >
    <div>
      <div class="flex items-start justify-between gap-3">
        <div>
          <div class="flex items-center gap-2">
            <span
              class="material-symbols-outlined text-[20px]"
              style="color: var(--accent)"
              aria-hidden="true"
            >
              link
            </span>
            <h2 id="social-links-title" class="text-base font-bold">
              {{ currentMessages.social.cardTitle }}
            </h2>
          </div>
          <p class="mt-0.5 text-xs" style="color: var(--text-secondary)">
            {{ currentMessages.social.subtitle }}
          </p>
        </div>

        <span
          class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px]"
          style="
            background-color: var(--pill-bg);
            border-color: var(--border);
            color: var(--text-secondary);
          "
        >
          <span class="material-symbols-outlined text-[13px]" aria-hidden="true">
            verified_user
          </span>
          {{ currentMessages.social.openHint }}
        </span>
      </div>

      <div v-if="visibleLinks.length > 0" class="mt-4 space-y-2.5">
        <button
          v-for="link in visibleLinks"
          :key="link.name"
          type="button"
          class="group flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2"
          style="
            background-color: var(--pill-bg);
            border-color: var(--border);
            --tw-ring-color: var(--accent);
          "
          @click="openExternalLink(link.url)"
        >
          <div class="flex min-w-0 items-center gap-3">
            <span
              :ref="(el) => setIconRef(link.name, el)"
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg"
              style="
                background-color: var(--bg-secondary);
                border-color: var(--border);
                color: var(--accent);
              "
            >
              <!-- Inline SVG Fallback when FontAwesome kit is slow or offline -->
              <template v-if="faFallbackMap[link.name] || !link.icon?.fontawesome">
                <svg
                  v-if="getBrandKey(link.name) === 'instagram'"
                  viewBox="0 0 24 24"
                  class="h-5 w-5 fill-none stroke-current"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>

                <svg
                  v-else-if="getBrandKey(link.name) === 'github'"
                  viewBox="0 0 24 24"
                  class="h-5 w-5 fill-current"
                  aria-hidden="true"
                >
                  <path
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"
                  />
                </svg>

                <svg
                  v-else-if="getBrandKey(link.name) === 'threads'"
                  viewBox="0 0 24 24"
                  class="h-5 w-5 fill-none stroke-current"
                  stroke-width="1.9"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path
                    d="M19 12a7 7 0 1 0-2.5 5.36M15.5 11.5c-.2-2.2-1.7-3.5-3.7-3.5-2.1 0-3.6 1.5-3.6 3.7 0 2.1 1.4 3.6 3.4 3.6 1.7 0 2.9-.9 3.3-2.3.3-1 .3-2.3-.1-3.3-.6-1.5-1.9-2.2-3.5-2.2"
                  />
                </svg>

                <span v-else class="text-sm font-bold">
                  {{ link.name.charAt(0).toUpperCase() }}
                </span>
              </template>

              <i
                v-else
                :class="link.icon.fontawesome"
                aria-hidden="true"
              ></i>
            </span>

            <div class="min-w-0">
              <div class="truncate text-sm font-semibold">{{ link.name }}</div>
              <div class="truncate font-mono text-[11px]" style="color: var(--text-secondary)">
                {{ getDisplayHandle(link) }}
              </div>
            </div>
          </div>

          <span
            class="material-symbols-outlined shrink-0 text-[18px] opacity-55 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
            aria-hidden="true"
          >
            arrow_outward
          </span>
        </button>
      </div>

      <div
        v-else
        class="mt-4 rounded-2xl border p-4 text-xs"
        style="
          background-color: var(--pill-bg);
          border-color: var(--border);
          color: var(--text-secondary);
        "
      >
        {{ currentMessages.social.empty }}
      </div>
    </div>
  </section>
</template>
