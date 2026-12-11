import { computed, ref, watch } from 'vue'
import type { AccentTheme, ThemeMode } from '../types'

const STORAGE_MODE_KEY = 'mypage:color-mode'
const STORAGE_ACCENT_KEY = 'mypage:accent-theme'

function readInitialMode(): ThemeMode {
  if (typeof window === 'undefined') return 'dark'
  try {
    const saved = window.localStorage.getItem(STORAGE_MODE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Ignore storage access errors
  }
  return 'dark'
}

function readInitialAccent(): AccentTheme {
  if (typeof window === 'undefined') return 'classic'
  try {
    const saved = window.localStorage.getItem(STORAGE_ACCENT_KEY)
    if (saved === 'classic' || saved === 'idle-purple' || saved === 'fintech-blue') {
      return saved
    }
  } catch {
    // Ignore storage access errors
  }
  return 'classic'
}

const mode = ref<ThemeMode>(readInitialMode())
const accent = ref<AccentTheme>(readInitialAccent())

function applyThemeToDom(nextMode: ThemeMode, nextAccent: AccentTheme): void {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.mode = nextMode
  document.documentElement.dataset.theme = nextAccent
}

applyThemeToDom(mode.value, accent.value)

watch(
  [mode, accent],
  ([nextMode, nextAccent]) => {
    applyThemeToDom(nextMode, nextAccent)
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_MODE_KEY, nextMode)
        window.localStorage.setItem(STORAGE_ACCENT_KEY, nextAccent)
      } catch {
        // Ignore storage write errors
      }
    }
  },
  { immediate: false },
)

const isDark = computed(() => mode.value === 'dark')

function toggleMode(): void {
  mode.value = mode.value === 'dark' ? 'light' : 'dark'
}

function setMode(nextMode: ThemeMode): void {
  mode.value = nextMode
}

function setAccent(nextAccent: AccentTheme): void {
  accent.value = nextAccent
}

function cycleAccent(): void {
  const order: AccentTheme[] = ['classic', 'idle-purple', 'fintech-blue']
  const idx = order.indexOf(accent.value)
  accent.value = order[(idx + 1) % order.length]
}

export function useTheme() {
  return {
    mode,
    accent,
    isDark,
    toggleMode,
    setMode,
    setAccent,
    cycleAccent,
  }
}
