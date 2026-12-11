<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../../composables/useI18n'
import { useSiteConfig } from '../../composables/useSiteConfig'
import { useTheme } from '../../composables/useTheme'
import type { AccentTheme } from '../../types'

const { mode, accent, toggleMode, setAccent } = useTheme()
const { locale, currentMessages, toggleLocale } = useI18n()
const { setting } = useSiteConfig()

const siteTitle = computed(() => setting.value?.profile?.website_name || 'MY Page')

const accentOptions = computed<Array<{ id: AccentTheme; label: string; dot: string }>>(() => [
  { id: 'classic', label: currentMessages.value.controls.accentClassic, dot: '#58a6ff' },
  { id: 'idle-purple', label: currentMessages.value.controls.accentIdlePurple, dot: '#c084fc' },
  { id: 'fintech-blue', label: currentMessages.value.controls.accentFintechBlue, dot: '#38bdf8' },
])
</script>

<template>
  <header class="mx-auto w-full max-w-[1200px] px-4 pt-4 sm:px-6 sm:pt-6">
    <div
      class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] px-3.5 py-2.5 shadow-sm backdrop-blur-xl sm:px-4"
      style="background-color: var(--bg-tertiary)"
    >
      <!-- Site Brand & HK Status Pill -->
      <div class="flex items-center gap-2.5">
        <span
          class="inline-flex h-8 w-8 items-center justify-center rounded-xl text-[var(--accent)]"
          style="background-color: var(--accent-soft)"
        >
          <span class="material-symbols-outlined text-[18px]">terminal</span>
        </span>
        <div class="flex items-center gap-2">
          <span class="text-sm font-bold tracking-tight text-[var(--text-primary)]">
            {{ siteTitle }}
          </span>
          <span
            class="hidden items-center gap-1.5 rounded-full border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] sm:inline-flex"
            style="background-color: var(--pill-bg)"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>{{ currentMessages.profile.onlineStatus }}</span>
          </span>
        </div>
      </div>

      <!-- Theme, Mode & Bilingual Controls -->
      <div class="flex flex-wrap items-center gap-2">
        <!-- Accent Theme Selector -->
        <div
          class="flex items-center gap-1 rounded-xl border border-[var(--border)] p-1"
          style="background-color: var(--pill-bg)"
          role="group"
          :aria-label="currentMessages.controls.themeLabel"
        >
          <button
            v-for="option in accentOptions"
            :key="option.id"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium transition"
            :class="
              accent === option.id
                ? 'text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            "
            :style="accent === option.id ? { backgroundColor: 'var(--accent-soft)' } : undefined"
            :aria-pressed="accent === option.id"
            :aria-label="option.label"
            :title="option.label"
            :data-accent-option="option.id"
            @click="setAccent(option.id)"
          >
            <span
              class="h-2 w-2 rounded-full"
              :style="{ backgroundColor: option.dot }"
            />
            <span class="hidden sm:inline">{{ option.label }}</span>
          </button>
        </div>

        <!-- Dark / Light Mode Toggle -->
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
          style="background-color: var(--pill-bg)"
          data-testid="mode-toggle"
          :aria-label="mode === 'dark' ? currentMessages.controls.modeDark : currentMessages.controls.modeLight"
          @click="toggleMode"
        >
          <span class="material-symbols-outlined text-[16px] text-[var(--accent)]">
            {{ mode === 'dark' ? 'dark_mode' : 'light_mode' }}
          </span>
          <span>
            {{ mode === 'dark' ? currentMessages.controls.modeDark : currentMessages.controls.modeLight }}
          </span>
        </button>

        <!-- Bilingual Toggle (EN/HK mixed <-> 繁體中文) -->
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
          style="background-color: var(--pill-bg)"
          data-testid="locale-toggle"
          :aria-label="`${currentMessages.controls.langLabel}: ${locale === 'zh-HK' ? currentMessages.controls.langZhHk : currentMessages.controls.langMixed}`"
          :title="currentMessages.controls.langLabel"
          @click="toggleLocale"
        >
          <span class="material-symbols-outlined text-[16px] text-[var(--accent)]">translate</span>
          <span>
            {{ locale === 'zh-HK' ? currentMessages.controls.langZhHk : currentMessages.controls.langMixed }}
          </span>
        </button>
      </div>
    </div>
  </header>
</template>
