<script setup lang="ts">
import { useI18n } from '../../composables/useI18n'
import { useSiteConfig } from '../../composables/useSiteConfig'
import { useTiltSpotlight } from '../../composables/useTiltSpotlight'
import type { DCountComputed } from '../../types'

const { dcountItems } = useSiteConfig()
const { currentMessages } = useI18n()
const { onPointerMove, onPointerLeave } = useTiltSpotlight()

function getDisplayCounter(item: DCountComputed): string {
  if (item.isClosed) return currentMessages.value.dcount.closedLabel
  if (item.isToday) return currentMessages.value.dcount.todayLabel
  return item.label
}
</script>

<template>
  <section
    class="bento-card bento-enter flex flex-col justify-between p-6"
    style="--stagger: 5"
    aria-labelledby="day-counter-title"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
  >
    <div>
      <!-- Header -->
      <div class="flex items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2">
            <span
              class="material-symbols-outlined text-[20px]"
              style="color: var(--accent)"
              aria-hidden="true"
            >
              event
            </span>
            <h2 id="day-counter-title" class="text-base font-bold">
              {{ currentMessages.dcount.cardTitle }}
            </h2>
          </div>
          <p class="mt-0.5 text-xs" style="color: var(--text-secondary)">
            {{ currentMessages.dcount.subtitle }}
          </p>
        </div>

        <span
          class="rounded-full border px-2.5 py-0.5 font-mono text-[11px]"
          style="
            background-color: var(--pill-bg);
            border-color: var(--border);
            color: var(--text-secondary);
          "
        >
          {{ dcountItems.length }}
        </span>
      </div>

      <!-- Milestone Cards -->
      <div v-if="dcountItems.length > 0" class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <article
          v-for="item in dcountItems"
          :key="`${item.raw.name}-${item.raw.start_date}`"
          class="relative flex flex-col justify-between overflow-hidden rounded-2xl border p-4 transition-colors"
          :class="{
            'dcount-today-card': item.isToday,
            'opacity-80': item.isClosed && !item.isAnnual,
          }"
          :style="
            item.isToday
              ? undefined
              : {
                  backgroundColor: 'var(--pill-bg)',
                  borderColor: 'var(--border)',
                }
          "
        >
          <!-- Top Row: Title & Badges -->
          <div class="flex items-start justify-between gap-2">
            <h3 class="text-sm font-bold leading-snug">
              {{ item.raw.name }}
            </h3>

            <span
              v-if="item.isAnnual"
              class="shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold"
              style="
                background-color: var(--accent-soft);
                border-color: var(--accent-ring);
                color: var(--accent);
              "
            >
              {{ currentMessages.dcount.annualBadge }}
            </span>

            <span
              v-else-if="item.isClosed && !item.isAnnual"
              class="shrink-0 rounded-full border border-rose-400/40 bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300"
            >
              {{ currentMessages.dcount.closedLabel }}
            </span>
          </div>

          <!-- Center LED Counter -->
          <div class="mt-3 flex items-baseline justify-between gap-2">
            <div
              class="led-font text-2xl font-bold tracking-wider sm:text-3xl"
              :class="item.isToday ? 'text-fuchsia-600 dark:text-fuchsia-400' : ''"
              :style="
                item.isClosed && !item.isAnnual
                  ? { color: 'var(--text-secondary)' }
                  : item.isToday
                    ? undefined
                    : { color: 'var(--accent)' }
              "
            >
              {{ getDisplayCounter(item) }}
            </div>

            <span
              v-if="item.isToday"
              class="rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-fuchsia-600 dark:text-fuchsia-300"
            >
              {{ currentMessages.dcount.todaySub }}
            </span>
            <span
              v-else-if="item.isClosed && !item.isAnnual"
              class="text-[11px]"
              style="color: var(--text-secondary)"
            >
              {{ currentMessages.dcount.closedHint }}
            </span>
          </div>

          <!-- Progress Bar (when end_date active and not closed) -->
          <div v-if="item.progress !== null" class="mt-3 space-y-1">
            <div
              class="flex items-center justify-between text-[10px]"
              style="color: var(--text-secondary)"
            >
              <span>{{ currentMessages.dcount.progressLabel }}</span>
              <span class="font-mono">{{ item.progress }}%</span>
            </div>
            <div
              class="h-1.5 w-full overflow-hidden rounded-full"
              style="background-color: var(--bg-secondary)"
            >
              <div
                class="h-full rounded-full transition-all duration-500"
                :style="{
                  width: `${item.progress}%`,
                  backgroundColor: 'var(--accent)',
                }"
              ></div>
            </div>
          </div>

          <!-- Date Range Footer -->
          <div
            class="led-font mt-3 border-t pt-2 text-xs tracking-wide"
            style="border-color: var(--border); color: var(--text-secondary)"
          >
            {{ item.dateRangeText }}
          </div>
        </article>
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
        {{ currentMessages.dcount.empty }}
      </div>
    </div>
  </section>
</template>
