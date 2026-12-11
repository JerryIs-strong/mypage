<script setup lang="ts">
import { ref, watch } from 'vue'
import { useHkoWeather } from '../../composables/useHkoWeather'
import { useI18n } from '../../composables/useI18n'
import { useTiltSpotlight } from '../../composables/useTiltSpotlight'

const emit = defineEmits<{
  (e: 'openDetails'): void
}>()

const {
  hkTime,
  hkDate,
  temperature,
  humidity,
  activeWarnings,
  loading,
  error,
  signStyle,
  fetchWeatherData,
  getWarningSignUrl,
  getWarningTitle,
} = useHkoWeather()
const { currentMessages } = useI18n()
const { onPointerMove, onPointerLeave } = useTiltSpotlight()

const failedSigns = ref<Record<string, boolean>>({})

watch([activeWarnings, signStyle], () => {
  failedSigns.value = {}
})

function markSignFailed(code: string): void {
  failedSigns.value[code] = true
}

function handleOpenDetails(): void {
  emit('openDetails')
}
</script>

<template>
  <section
    class="bento-card bento-enter group flex cursor-pointer flex-col justify-between p-6 focus:outline-none focus-visible:ring-2"
    style="--stagger: 1; --tw-ring-color: var(--accent)"
    role="button"
    tabindex="0"
    :aria-label="`${currentMessages.hk.cardTitle} — ${currentMessages.hk.detailsPrompt}`"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
    @click="handleOpenDetails"
    @keydown.enter.prevent="handleOpenDetails"
    @keydown.space.prevent="handleOpenDetails"
  >
    <!-- Header & Live Clock -->
    <div class="space-y-3">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span
            class="material-symbols-outlined text-[20px]"
            style="color: var(--accent)"
            aria-hidden="true"
          >
            schedule
          </span>
          <h2 class="text-sm font-semibold tracking-wide" style="color: var(--text-secondary)">
            {{ currentMessages.hk.cardTitle }}
          </h2>
        </div>

        <span
          class="rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold"
          style="
            background-color: var(--accent-soft);
            border-color: var(--accent-ring);
            color: var(--accent);
          "
        >
          {{ currentMessages.hk.timezoneBadge }}
        </span>
      </div>

      <div>
        <div class="led-font text-3xl font-bold tracking-wider sm:text-4xl">
          {{ hkTime }}
        </div>
        <div class="mt-0.5 text-xs" style="color: var(--text-secondary)">
          {{ hkDate || 'Asia/Hong_Kong' }}
        </div>
      </div>
    </div>

    <!-- HKO Weather Metrics -->
    <div class="mt-4">
      <div
        v-if="loading && temperature === null && humidity === null"
        class="flex items-center gap-2 rounded-2xl border px-3.5 py-3 text-xs"
        style="background-color: var(--pill-bg); border-color: var(--border); color: var(--text-secondary)"
      >
        <span class="material-symbols-outlined animate-spin text-[16px]" aria-hidden="true">
          progress_activity
        </span>
        <span>{{ currentMessages.hk.loading }}</span>
      </div>

      <div
        v-else-if="error && temperature === null"
        class="flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs"
        style="background-color: var(--pill-bg); border-color: var(--border); color: var(--text-secondary)"
      >
        <span class="truncate">{{ currentMessages.hk.error }}</span>
        <button
          type="button"
          class="shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors"
          style="
            background-color: var(--accent-soft);
            border-color: var(--accent-ring);
            color: var(--accent);
          "
          @click.stop="fetchWeatherData()"
        >
          {{ currentMessages.hk.retry }}
        </button>
      </div>

      <div v-else class="grid grid-cols-2 gap-2.5">
        <div
          class="rounded-2xl border px-3.5 py-2.5"
          style="background-color: var(--pill-bg); border-color: var(--border)"
        >
          <div class="text-[11px]" style="color: var(--text-secondary)">
            {{ currentMessages.hk.tempLabel }}
          </div>
          <div class="mt-0.5 font-mono text-xl font-bold">
            {{ temperature !== null ? `${temperature}°C` : '--°C' }}
          </div>
        </div>

        <div
          class="rounded-2xl border px-3.5 py-2.5"
          style="background-color: var(--pill-bg); border-color: var(--border)"
        >
          <div class="text-[11px]" style="color: var(--text-secondary)">
            {{ currentMessages.hk.humidityLabel }}
          </div>
          <div class="mt-0.5 font-mono text-xl font-bold">
            {{ humidity !== null ? `${humidity}%` : '--%' }}
          </div>
        </div>
      </div>
    </div>

    <!-- Active Warning Icons or All Clear + Details Prompt -->
    <div
      class="mt-4 flex items-center justify-between gap-3 border-t pt-3.5"
      style="border-color: var(--border)"
    >
      <div v-if="activeWarnings.length > 0" class="flex min-w-0 flex-wrap items-center gap-1.5">
        <template v-for="warning in activeWarnings" :key="warning.code">
          <img
            v-if="!failedSigns[warning.code]"
            :src="getWarningSignUrl(warning.code)"
            :alt="getWarningTitle(warning)"
            :title="getWarningTitle(warning)"
            class="h-7 w-7 rounded-md object-contain"
            @error="markSignFailed(warning.code)"
          />
          <span
            v-else
            class="rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold"
            style="
              background-color: var(--accent-soft);
              border-color: var(--accent-ring);
              color: var(--accent);
            "
          >
            {{ warning.code }}
          </span>
        </template>
      </div>

      <div
        v-else
        class="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
      >
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">
          verified_user
        </span>
        <span class="truncate">{{ currentMessages.hk.allClear }}</span>
      </div>

      <span
        class="inline-flex shrink-0 items-center gap-1 text-xs font-medium transition-colors"
        style="color: var(--accent)"
      >
        <span>{{ currentMessages.hk.detailsPrompt }}</span>
        <span
          class="material-symbols-outlined text-[15px] transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        >
          chevron_right
        </span>
      </span>
    </div>
  </section>
</template>
