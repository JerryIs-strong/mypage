<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useHkoWeather } from '../../composables/useHkoWeather'
import { useI18n } from '../../composables/useI18n'
import { useSiteConfig } from '../../composables/useSiteConfig'
import { useTiltSpotlight } from '../../composables/useTiltSpotlight'
import type { ProfileTag } from '../../types'

const emit = defineEmits<{
  (e: 'selectTag', tagName: string): void
}>()

const { setting, normalizeAssetPath } = useSiteConfig()
const { locale, currentMessages } = useI18n()
const { hkTime } = useHkoWeather()
const { onPointerMove, onPointerLeave } = useTiltSpotlight()

const avatarLoadFailed = ref(false)

const avatarUrl = computed(() => {
  const raw = setting.value?.profile?.icon?.url ?? './img/96361414.webp'
  return normalizeAssetPath(raw)
})

watch(avatarUrl, () => {
  avatarLoadFailed.value = false
})

const currentHkHour = computed<number>(() => {
  const match = /^(\d{2}):/.exec(hkTime.value)
  if (match) {
    const parsed = Number(match[1])
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 23) {
      return parsed
    }
  }
  try {
    const hourStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Hong_Kong',
      hour: '2-digit',
      hour12: false,
    }).format(new Date())
    const parsed = Number(hourStr)
    if (!Number.isNaN(parsed)) return parsed % 24
  } catch {
    // Fallback to local clock
  }
  return new Date().getHours()
})

const greetingPeriod = computed<'morning' | 'afternoon' | 'evening' | 'night'>(() => {
  const h = currentHkHour.value
  if (h >= 0 && h < 12) return 'morning'
  if (h >= 12 && h < 18) return 'afternoon'
  if (h >= 18 && h < 21) return 'evening'
  return 'night'
})

const greetingText = computed(() => {
  const titleCfg = setting.value?.display?.title
  if (titleCfg && titleCfg.method && titleCfg.method !== 'greeting') {
    const profileName = setting.value?.profile?.name || setting.value?.profile?.website_name || 'Friend'
    return `HEY! ${profileName}`
  }

  const period = greetingPeriod.value
  const localizedGreeting = currentMessages.value.greeting[period]
  const customGreeting = titleCfg?.advanced_setting?.[period]?.trim()

  if (locale.value === 'mixed' && customGreeting) {
    return customGreeting
  }
  return localizedGreeting
})

const subtitleText = computed(() => {
  return setting.value?.profile?.subtitle?.trim() || currentMessages.value.profile.subtitleFallback
})

interface NormalizedTag {
  id: string
  displayLabel: string
  icon: string
}

const profileTags = computed<NormalizedTag[]>(() => {
  const rawTags = setting.value?.profile?.tags
  if (!Array.isArray(rawTags)) return []

  return rawTags
    .map((tag: ProfileTag): NormalizedTag | null => {
      if (typeof tag === 'string') {
        const name = tag.trim()
        if (!name) return null
        return {
          id: name,
          displayLabel: name === '852' ? '+852' : name,
          icon: 'tag',
        }
      }

      if (tag && typeof tag.name === 'string') {
        const name = tag.name.trim()
        if (!name) return null
        const icon = typeof tag.icon === 'string' && tag.icon.trim() ? tag.icon.trim() : 'tag'
        const isPlus852 = icon === 'add' && name === '852'
        return {
          id: name,
          displayLabel: isPlus852 ? '+852' : name,
          icon: isPlus852 ? '' : icon,
        }
      }

      return null
    })
    .filter((item): item is NormalizedTag => item !== null)
})

function handleSelectTag(tagName: string): void {
  emit('selectTag', tagName)
}
</script>

<template>
  <section
    class="bento-card bento-enter flex flex-col justify-between p-6 sm:p-7"
    style="--stagger: 0"
    aria-labelledby="profile-greeting-heading"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
  >
    <div class="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
      <!-- Avatar -->
      <div class="relative shrink-0 self-start sm:self-center">
        <div
          class="relative h-20 w-20 overflow-hidden rounded-2xl border sm:h-24 sm:w-24"
          style="border-color: var(--border-strong); background-color: var(--bg-secondary)"
        >
          <img
            v-if="avatarUrl && !avatarLoadFailed"
            :src="avatarUrl"
            :alt="setting?.profile?.website_name || 'Profile avatar'"
            class="h-full w-full object-cover"
            @error="avatarLoadFailed = true"
          />
          <div
            v-else
            class="flex h-full w-full items-center justify-center text-2xl font-bold"
            style="color: var(--accent)"
          >
            J
          </div>
        </div>
        <span
          class="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2"
          style="background-color: var(--bg-secondary); border-color: var(--bg-primary)"
          aria-hidden="true"
        >
          <span class="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
        </span>
      </div>

      <!-- Greeting & Identity -->
      <div class="min-w-0 flex-1 space-y-2">
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
            style="
              background-color: var(--accent-soft);
              border-color: var(--accent-ring);
              color: var(--accent);
            "
          >
            <span class="relative flex h-2 w-2" aria-hidden="true">
              <span
                class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"
              ></span>
              <span class="relative inline-flex h-2 w-2 rounded-full bg-emerald-400"></span>
            </span>
            {{ currentMessages.profile.onlineStatus }}
          </span>
          <span
            v-if="setting?.profile?.website_name"
            class="rounded-full border px-2.5 py-0.5 font-mono text-[11px]"
            style="
              background-color: var(--pill-bg);
              border-color: var(--border);
              color: var(--text-secondary);
            "
          >
            {{ setting.profile.website_name }}
          </span>
        </div>

        <h1
          id="profile-greeting-heading"
          class="text-2xl font-bold tracking-tight sm:text-3xl"
          style="color: var(--text-primary)"
        >
          {{ greetingText }}
        </h1>

        <p class="text-sm leading-relaxed sm:text-base" style="color: var(--text-secondary)">
          {{ subtitleText }}
        </p>
      </div>
    </div>

    <!-- Interactive Profile Tags -->
    <div class="mt-6 border-t pt-4" style="border-color: var(--border)">
      <div class="mb-2.5 flex items-center justify-between gap-2">
        <span class="text-xs font-medium tracking-wide" style="color: var(--text-secondary)">
          {{ currentMessages.profile.tagHint }}
        </span>
      </div>

      <div class="flex flex-wrap gap-2" role="list">
        <div
          v-for="tag in profileTags"
          :key="tag.id"
          role="listitem"
        >
          <button
            type="button"
            class="group inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 sm:text-sm"
            style="
              background-color: var(--pill-bg);
              border-color: var(--border);
              color: var(--text-primary);
              --tw-ring-color: var(--accent);
            "
            @click="handleSelectTag(tag.id)"
          >
            <span
              v-if="tag.icon"
              class="material-symbols-outlined text-[16px] transition-colors"
              style="color: var(--accent)"
              aria-hidden="true"
            >
              {{ tag.icon }}
            </span>
            <span>{{ tag.displayLabel }}</span>
            <span
              class="material-symbols-outlined text-[14px] opacity-55 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
              aria-hidden="true"
            >
              arrow_outward
            </span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
