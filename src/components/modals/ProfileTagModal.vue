<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from '../../composables/useI18n'
import type { TagId } from '../../types'

const props = defineProps<{
  open: boolean
  tag: TagId | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const { currentMessages } = useI18n()

const mottoIndex = ref(0)
const selectedPaletteIndex = ref(0)
const phraseIndex = ref(0)
const fintechPulse = ref({
  hkdUsd: '7.7812',
  latencyMs: 14,
  hash: '0x852F...4A9C',
  delta: '+0.42%',
})

const normalizedTag = computed(() => {
  const raw = (props.tag ?? '').trim()
  if (raw === '+852' || raw === '852') return '852'
  return raw
})

const tagCategory = computed<'hksyu' | 'fintech' | 'isfp' | 'hk852' | 'fallback'>(() => {
  const upper = normalizedTag.value.toUpperCase()
  if (upper === 'HKSYU') return 'hksyu'
  if (upper === 'FINTECH') return 'fintech'
  if (upper === 'ISFP') return 'isfp'
  if (upper === '852') return 'hk852'
  return 'fallback'
})

const activeTitle = computed(() => {
  const tm = currentMessages.value.tagModal
  switch (tagCategory.value) {
    case 'hksyu':
      return tm.hksyu.title
    case 'fintech':
      return tm.fintech.title
    case 'isfp':
      return tm.isfp.title
    case 'hk852':
      return tm.hk852.title
    default:
      return props.tag || tm.badge
  }
})

const activeSubtitle = computed(() => {
  const tm = currentMessages.value.tagModal
  switch (tagCategory.value) {
    case 'hksyu':
      return tm.hksyu.subtitle
    case 'fintech':
      return tm.fintech.subtitle
    case 'isfp':
      return tm.isfp.subtitle
    case 'hk852':
      return tm.hk852.subtitle
    default:
      return tm.fallback.subtitle
  }
})

const activeDescription = computed(() => {
  const tm = currentMessages.value.tagModal
  switch (tagCategory.value) {
    case 'hksyu':
      return tm.hksyu.description
    case 'fintech':
      return tm.fintech.description
    case 'isfp':
      return tm.isfp.description
    case 'hk852':
      return tm.hk852.description
    default:
      return tm.fallback.description
  }
})

const activeMotto = computed(() => {
  const mottos = currentMessages.value.tagModal.hksyu.mottos
  return mottos[mottoIndex.value % mottos.length] ?? ''
})

const activePalette = computed(() => {
  const palettes = currentMessages.value.tagModal.isfp.palettes
  return palettes[selectedPaletteIndex.value % palettes.length] ?? palettes[0]
})

const activePhrase = computed(() => {
  const phrases = currentMessages.value.tagModal.hk852.phrases
  return phrases[phraseIndex.value % phrases.length] ?? phrases[0]
})

function toggleMotto(): void {
  const len = currentMessages.value.tagModal.hksyu.mottos.length
  if (len > 0) {
    mottoIndex.value = (mottoIndex.value + 1) % len
  }
}

function pulseFintechTicker(): void {
  const rate = (7.75 + Math.random() * 0.09).toFixed(4)
  const latency = 9 + Math.floor(Math.random() * 19)
  const hex = Math.floor(0x1000 + Math.random() * 0xefff)
    .toString(16)
    .toUpperCase()
  const pct = ((Math.random() - 0.3) * 1.4).toFixed(2)
  const signedPct = Number(pct) >= 0 ? `+${pct}%` : `${pct}%`
  fintechPulse.value = {
    hkdUsd: rate,
    latencyMs: latency,
    hash: `0x852F...${hex}`,
    delta: signedPct,
  }
}

function nextPhrase(): void {
  const len = currentMessages.value.tagModal.hk852.phrases.length
  if (len > 0) {
    phraseIndex.value = (phraseIndex.value + 1) % len
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (props.open && event.key === 'Escape') {
    emit('close')
  }
}

watch(
  () => props.tag,
  () => {
    mottoIndex.value = 0
    selectedPaletteIndex.value = 0
    phraseIndex.value = 0
  },
)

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
        aria-labelledby="profile-tag-modal-title"
      >
        <!-- Backdrop -->
        <div
          class="absolute inset-0 bg-black/60 backdrop-blur-sm"
          @click="emit('close')"
        ></div>

        <!-- Dialog Panel -->
        <div
          class="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border p-6 shadow-2xl"
          style="
            background-color: var(--bg-elevated);
            border-color: var(--border-strong);
            color: var(--text-primary);
          "
        >
          <!-- Header -->
          <div class="flex items-start justify-between gap-4">
            <div class="space-y-1">
              <span
                class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider"
                style="
                  background-color: var(--accent-soft);
                  border-color: var(--accent-ring);
                  color: var(--accent);
                "
              >
                <span class="material-symbols-outlined text-[13px]" aria-hidden="true">
                  auto_awesome
                </span>
                {{ currentMessages.tagModal.badge }}
              </span>
              <h2 id="profile-tag-modal-title" class="text-xl font-bold sm:text-2xl">
                {{ activeTitle }}
              </h2>
              <p class="text-xs font-medium sm:text-sm" style="color: var(--text-secondary)">
                {{ activeSubtitle }}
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
              :aria-label="currentMessages.tagModal.close"
              @click="emit('close')"
            >
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
            </button>
          </div>

          <!-- Description -->
          <p class="mt-4 text-sm leading-relaxed" style="color: var(--text-secondary)">
            {{ activeDescription }}
          </p>

          <!-- HKSYU Interactive Section -->
          <div
            v-if="tagCategory === 'hksyu'"
            class="mt-5 space-y-3 rounded-2xl border p-4"
            style="background-color: var(--pill-bg); border-color: var(--border)"
          >
            <div class="flex items-center justify-between text-xs">
              <span style="color: var(--text-secondary)">
                {{ currentMessages.tagModal.hksyu.locationLabel }}
              </span>
              <span class="font-medium" style="color: var(--text-primary)">
                {{ currentMessages.tagModal.hksyu.locationValue }}
              </span>
            </div>

            <div class="border-t pt-3" style="border-color: var(--border)">
              <div class="mb-1.5 flex items-center justify-between gap-2">
                <span class="text-xs font-medium" style="color: var(--accent)">
                  {{ currentMessages.tagModal.hksyu.mottoLabel }}
                </span>
                <button
                  type="button"
                  class="rounded-full border px-2.5 py-1 text-xs font-medium transition-colors"
                  style="
                    background-color: var(--accent-soft);
                    border-color: var(--accent-ring);
                    color: var(--accent);
                  "
                  @click="toggleMotto"
                >
                  {{ currentMessages.tagModal.hksyu.toggleMotto }}
                </button>
              </div>
              <p class="text-sm font-medium leading-relaxed">
                {{ activeMotto }}
              </p>
            </div>
          </div>

          <!-- FinTech Interactive Section -->
          <div
            v-else-if="tagCategory === 'fintech'"
            class="mt-5 space-y-4 rounded-2xl border p-4"
            style="background-color: var(--pill-bg); border-color: var(--border)"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-medium" style="color: var(--accent)">
                {{ currentMessages.tagModal.fintech.tickerLabel }}
              </span>
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors"
                style="
                  background-color: var(--accent-soft);
                  border-color: var(--accent-ring);
                  color: var(--accent);
                "
                @click="pulseFintechTicker"
              >
                <span class="material-symbols-outlined text-[14px]" aria-hidden="true">
                  bolt
                </span>
                {{ currentMessages.tagModal.fintech.simulateBtn }}
              </button>
            </div>

            <div class="grid grid-cols-3 gap-2 font-mono text-xs">
              <div
                class="rounded-xl border p-2.5"
                style="background-color: var(--bg-secondary); border-color: var(--border)"
              >
                <div class="text-[10px]" style="color: var(--text-secondary)">USD/HKD</div>
                <div class="mt-0.5 font-semibold">{{ fintechPulse.hkdUsd }}</div>
              </div>
              <div
                class="rounded-xl border p-2.5"
                style="background-color: var(--bg-secondary); border-color: var(--border)"
              >
                <div class="text-[10px]" style="color: var(--text-secondary)">DELTA</div>
                <div class="mt-0.5 font-semibold" style="color: var(--accent)">
                  {{ fintechPulse.delta }}
                </div>
              </div>
              <div
                class="rounded-xl border p-2.5"
                style="background-color: var(--bg-secondary); border-color: var(--border)"
              >
                <div class="text-[10px]" style="color: var(--text-secondary)">PING</div>
                <div class="mt-0.5 font-semibold">{{ fintechPulse.latencyMs }}ms</div>
              </div>
            </div>

            <div class="text-[11px] font-mono" style="color: var(--text-secondary)">
              TX: {{ fintechPulse.hash }}
            </div>

            <div class="border-t pt-3" style="border-color: var(--border)">
              <div class="mb-2 text-xs font-medium" style="color: var(--text-secondary)">
                {{ currentMessages.tagModal.fintech.stackTitle }}
              </div>
              <div class="flex flex-wrap gap-1.5">
                <span
                  v-for="chip in currentMessages.tagModal.fintech.stackChips"
                  :key="chip"
                  class="rounded-full border px-2.5 py-0.5 text-xs"
                  style="
                    background-color: var(--bg-secondary);
                    border-color: var(--border);
                    color: var(--text-primary);
                  "
                >
                  {{ chip }}
                </span>
              </div>
            </div>
          </div>

          <!-- ISFP Interactive Section -->
          <div
            v-else-if="tagCategory === 'isfp'"
            class="mt-5 space-y-3 rounded-2xl border p-4"
            style="background-color: var(--pill-bg); border-color: var(--border)"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-medium" style="color: var(--accent)">
                {{ currentMessages.tagModal.isfp.moodLabel }}
              </span>
              <span class="text-[11px]" style="color: var(--text-secondary)">
                {{ currentMessages.tagModal.isfp.paletteHint }}
              </span>
            </div>

            <div class="grid grid-cols-4 gap-2">
              <button
                v-for="(palette, idx) in currentMessages.tagModal.isfp.palettes"
                :key="palette.name"
                type="button"
                class="flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-all"
                :style="{
                  backgroundColor:
                    selectedPaletteIndex === idx ? 'var(--bg-secondary)' : 'transparent',
                  borderColor:
                    selectedPaletteIndex === idx ? palette.hex : 'var(--border)',
                }"
                @click="selectedPaletteIndex = idx"
              >
                <span
                  class="h-6 w-6 rounded-full border border-white/20 shadow-sm"
                  :style="{ backgroundColor: palette.hex }"
                ></span>
                <span class="truncate text-[10px] font-mono" style="color: var(--text-secondary)">
                  {{ palette.hex }}
                </span>
              </button>
            </div>

            <div
              v-if="activePalette"
              class="rounded-xl border p-3"
              style="background-color: var(--bg-secondary); border-color: var(--border)"
            >
              <div class="flex items-center gap-2 text-xs font-semibold">
                <span
                  class="h-2.5 w-2.5 rounded-full"
                  :style="{ backgroundColor: activePalette.hex }"
                ></span>
                <span>{{ activePalette.name }}</span>
              </div>
              <p class="mt-1 text-xs" style="color: var(--text-secondary)">
                {{ activePalette.vibe }}
              </p>
            </div>
          </div>

          <!-- +852 Interactive Section -->
          <div
            v-else-if="tagCategory === 'hk852'"
            class="mt-5 space-y-3 rounded-2xl border p-4"
            style="background-color: var(--pill-bg); border-color: var(--border)"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-medium" style="color: var(--accent)">
                {{ currentMessages.tagModal.hk852.phraseLabel }}
              </span>
              <button
                type="button"
                class="rounded-full border px-2.5 py-1 text-xs font-medium transition-colors"
                style="
                  background-color: var(--accent-soft);
                  border-color: var(--accent-ring);
                  color: var(--accent);
                "
                @click="nextPhrase"
              >
                {{ currentMessages.tagModal.hk852.nextPhraseBtn }}
              </button>
            </div>

            <div
              v-if="activePhrase"
              class="rounded-xl border p-3.5"
              style="background-color: var(--bg-secondary); border-color: var(--border)"
            >
              <p class="text-base font-semibold">「{{ activePhrase.cantonese }}」</p>
              <p class="mt-1 text-xs leading-relaxed" style="color: var(--text-secondary)">
                {{ activePhrase.meaning }}
              </p>
            </div>
          </div>

          <!-- Footer -->
          <div class="mt-6 flex justify-end">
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
              {{ currentMessages.tagModal.close }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
