<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useHkoWeather } from '../../composables/useHkoWeather'
import { useI18n } from '../../composables/useI18n'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const {
  hkTime,
  hkDate,
  temperature,
  humidity,
  stationName,
  recordTime,
  warningMessages,
  displayedWarnings,
  isPreviewSample,
  loading,
  error,
  lastUpdated,
  signStyle,
  fetchWeatherData,
  setSignStyle,
  getWarningSignUrl,
  getWarningTitle,
  getWarningDescription,
  togglePreviewSample,
} = useHkoWeather()
const { currentMessages } = useI18n()

const failedSigns = ref<Record<string, boolean>>({})

watch([displayedWarnings, signStyle], () => {
  failedSigns.value = {}
})

function markSignFailed(code: string): void {
  failedSigns.value[code] = true
}

function formatHkoTimestamp(ts: string | undefined): string {
  if (!ts) return '—'
  const parsed = new Date(ts)
  if (Number.isNaN(parsed.getTime())) return ts
  try {
    return new Intl.DateTimeFormat('en-HK', {
      timeZone: 'Asia/Hong_Kong',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(parsed)
  } catch {
    return ts
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (props.open && event.key === 'Escape') {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hko-modal-title"
      >
        <!-- Backdrop -->
        <div
          class="absolute inset-0 bg-black/60 backdrop-blur-sm"
          @click="emit('close')"
        ></div>

        <!-- Modal Panel -->
        <div
          class="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border shadow-2xl"
          style="
            background-color: var(--bg-elevated);
            border-color: var(--border-strong);
            color: var(--text-primary);
          "
        >
          <!-- Top Bar -->
          <div
            class="flex items-start justify-between gap-4 border-b px-6 py-5"
            style="border-color: var(--border)"
          >
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span
                  class="rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                  style="
                    background-color: var(--accent-soft);
                    border-color: var(--accent-ring);
                    color: var(--accent);
                  "
                >
                  {{ currentMessages.hk.timezoneBadge }} · {{ hkTime }}
                </span>
                <span
                  v-if="isPreviewSample"
                  class="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300"
                >
                  {{ currentMessages.hk.previewActiveBadge }}
                </span>
              </div>
              <h2 id="hko-modal-title" class="mt-1.5 text-lg font-bold sm:text-xl">
                {{ currentMessages.hk.modalTitle }}
              </h2>
              <p class="text-xs" style="color: var(--text-secondary)">
                {{ stationName || currentMessages.hk.stationName }} · {{ hkDate }}
              </p>
            </div>

            <button
              type="button"
              class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors hover:opacity-80"
              style="
                background-color: var(--pill-bg);
                border-color: var(--border);
                color: var(--text-secondary);
              "
              :aria-label="currentMessages.hk.close"
              @click="emit('close')"
            >
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
            </button>
          </div>

          <!-- Scrollable Content -->
          <div class="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <!-- Temperature, Humidity & Timestamp -->
            <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div
                class="rounded-2xl border p-3.5"
                style="background-color: var(--pill-bg); border-color: var(--border)"
              >
                <div class="text-xs" style="color: var(--text-secondary)">
                  {{ currentMessages.hk.tempLabel }}
                </div>
                <div class="mt-1 font-mono text-2xl font-bold">
                  {{ temperature !== null ? `${temperature}°C` : '--°C' }}
                </div>
              </div>

              <div
                class="rounded-2xl border p-3.5"
                style="background-color: var(--pill-bg); border-color: var(--border)"
              >
                <div class="text-xs" style="color: var(--text-secondary)">
                  {{ currentMessages.hk.humidityLabel }}
                </div>
                <div class="mt-1 font-mono text-2xl font-bold">
                  {{ humidity !== null ? `${humidity}%` : '--%' }}
                </div>
              </div>

              <div
                class="col-span-2 rounded-2xl border p-3.5 sm:col-span-1"
                style="background-color: var(--pill-bg); border-color: var(--border)"
              >
                <div class="text-xs" style="color: var(--text-secondary)">
                  {{ currentMessages.hk.updatedAt }}
                </div>
                <div class="mt-1 font-mono text-sm font-semibold">
                  {{ formatHkoTimestamp(recordTime) }}
                </div>
                <div
                  v-if="lastUpdated"
                  class="mt-0.5 text-[11px]"
                  style="color: var(--text-secondary)"
                >
                  Sync {{ lastUpdated }}
                </div>
              </div>
            </div>

            <!-- API Error Banner (if any) -->
            <div
              v-if="error"
              class="flex items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300"
            >
              <span>{{ currentMessages.hk.error }}</span>
              <button
                type="button"
                class="rounded-full border border-rose-400/40 px-3 py-1 font-medium hover:bg-rose-500/20"
                @click="fetchWeatherData()"
              >
                {{ currentMessages.hk.retry }}
              </button>
            </div>

            <!-- Warning Sign Style Switcher & Preview Toggle -->
            <div
              class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5"
              style="background-color: var(--pill-bg); border-color: var(--border)"
            >
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-medium" style="color: var(--text-secondary)">
                  {{ currentMessages.hk.signStyleLabel }}:
                </span>
                <div
                  class="inline-flex rounded-full border p-0.5"
                  style="background-color: var(--bg-secondary); border-color: var(--border)"
                >
                  <button
                    type="button"
                    class="rounded-full px-3 py-1 text-xs font-medium transition-colors"
                    :style="
                      signStyle === 'morden'
                        ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
                        : { color: 'var(--text-secondary)' }
                    "
                    @click="setSignStyle('morden')"
                  >
                    {{ currentMessages.hk.styleMorden }}
                  </button>
                  <button
                    type="button"
                    class="rounded-full px-3 py-1 text-xs font-medium transition-colors"
                    :style="
                      signStyle === 'original'
                        ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
                        : { color: 'var(--text-secondary)' }
                    "
                    @click="setSignStyle('original')"
                  >
                    {{ currentMessages.hk.styleOriginal }}
                  </button>
                </div>
              </div>

              <button
                type="button"
                class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
                :class="
                  isPreviewSample
                    ? 'border-amber-500/45 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : ''
                "
                :style="
                  isPreviewSample
                    ? undefined
                    : {
                        backgroundColor: 'var(--accent-soft)',
                        borderColor: 'var(--accent-ring)',
                        color: 'var(--accent)',
                      }
                "
                @click="togglePreviewSample()"
              >
                <span class="material-symbols-outlined text-[15px]" aria-hidden="true">
                  {{ isPreviewSample ? 'visibility_off' : 'science' }}
                </span>
                {{
                  isPreviewSample
                    ? currentMessages.hk.exitPreviewBtn
                    : currentMessages.hk.previewSampleBtn
                }}
              </button>
            </div>

            <!-- HKO Warning Messages from rhrread -->
            <div v-if="warningMessages.length > 0 && !isPreviewSample" class="space-y-2">
              <div
                v-for="(msg, index) in warningMessages"
                :key="index"
                class="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200"
              >
                {{ msg }}
              </div>
            </div>

            <!-- Active or Sample Warnings List -->
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="text-xs font-semibold uppercase tracking-wider" style="color: var(--text-secondary)">
                  {{ currentMessages.hk.activeWarnings }} ({{ displayedWarnings.length }})
                </h3>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 text-xs font-medium"
                  style="color: var(--accent)"
                  :disabled="loading"
                  @click="fetchWeatherData()"
                >
                  <span
                    class="material-symbols-outlined text-[15px]"
                    :class="{ 'animate-spin': loading }"
                    aria-hidden="true"
                  >
                    refresh
                  </span>
                  {{ currentMessages.hk.retry }}
                </button>
              </div>

              <div v-if="displayedWarnings.length > 0" class="space-y-3">
                <div
                  v-for="warning in displayedWarnings"
                  :key="warning.code"
                  class="flex gap-4 rounded-2xl border p-4"
                  style="background-color: var(--pill-bg); border-color: var(--border)"
                >
                  <div
                    class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border p-1.5"
                    style="background-color: var(--bg-secondary); border-color: var(--border)"
                  >
                    <img
                      v-if="!failedSigns[warning.code]"
                      :src="getWarningSignUrl(warning.code)"
                      :alt="getWarningTitle(warning)"
                      class="h-full w-full object-contain"
                      @error="markSignFailed(warning.code)"
                    />
                    <span
                      v-else
                      class="font-mono text-xs font-bold"
                      style="color: var(--accent)"
                    >
                      {{ warning.code }}
                    </span>
                  </div>

                  <div class="min-w-0 flex-1 space-y-1.5">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <h4 class="text-sm font-bold">
                        {{ getWarningTitle(warning) }}
                      </h4>
                      <span
                        class="rounded-full border px-2 py-0.5 font-mono text-[10px]"
                        style="
                          background-color: var(--bg-secondary);
                          border-color: var(--border);
                          color: var(--text-secondary);
                        "
                      >
                        {{ warning.code }}
                      </span>
                    </div>

                    <p class="text-xs leading-relaxed" style="color: var(--text-secondary)">
                      {{ getWarningDescription(warning) }}
                    </p>

                    <div
                      class="flex flex-wrap gap-x-4 gap-y-1 pt-0.5 font-mono text-[11px]"
                      style="color: var(--text-secondary)"
                    >
                      <span>
                        {{ currentMessages.hk.issuedAt }}: {{ formatHkoTimestamp(warning.issueTime) }}
                      </span>
                      <span>
                        {{ currentMessages.hk.updatedLabel }}:
                        {{ formatHkoTimestamp(warning.updateTime) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div
                v-else
                class="flex items-center gap-3 rounded-2xl border p-4 text-sm"
                style="background-color: var(--pill-bg); border-color: var(--border)"
              >
                <span class="material-symbols-outlined text-emerald-600 dark:text-emerald-400" aria-hidden="true">
                  check_circle
                </span>
                <span style="color: var(--text-secondary)">
                  {{ currentMessages.hk.noActiveDetail }}
                </span>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div
            class="flex items-center justify-between gap-3 border-t px-6 py-4"
            style="border-color: var(--border)"
          >
            <span class="text-[11px]" style="color: var(--text-secondary)">
              {{ currentMessages.hk.sourceNote }}
            </span>
            <button
              type="button"
              class="rounded-full border px-4 py-1.5 text-xs font-medium transition-colors"
              style="
                background-color: var(--pill-bg);
                border-color: var(--border);
                color: var(--text-primary);
              "
              @click="emit('close')"
            >
              {{ currentMessages.hk.close }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
