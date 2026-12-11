<script setup lang="ts">
import { useI18n } from '../../composables/useI18n'

const { currentMessages } = useI18n()
</script>

<template>
  <footer class="mx-auto w-full max-w-[1200px] px-4 pb-8 pt-2 sm:px-6">
    <div
      class="flex flex-col items-center justify-between gap-2 rounded-2xl border border-[var(--border)] px-4 py-3 text-xs text-[var(--text-secondary)] backdrop-blur-md sm:flex-row"
      style="background-color: var(--bg-tertiary)"
    >
      <p class="font-medium text-[var(--text-primary)]">
        {{ currentMessages.footer.text }}
      </p>
      <span
        class="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
        style="background-color: var(--pill-bg)"
      >
        <span class="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
        <span>{{ currentMessages.footer.bentoBadge }}</span>
      </span>
    </div>
  </footer>
</template>
