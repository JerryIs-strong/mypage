<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useExternalLink } from '../../composables/useExternalLink'
import { useI18n } from '../../composables/useI18n'

const { pendingUrl, isOpen, openVirusTotal, confirmContinue, close } = useExternalLink()
const { currentMessages } = useI18n()

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && isOpen.value) {
    event.stopPropagation()
    close()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Transition name="modal-fade">
    <div
      v-if="isOpen && pendingUrl"
      class="fixed inset-0 z-[60] flex items-center justify-center p-4"
      style="background-color: rgba(0, 0, 0, 0.68); backdrop-filter: blur(8px)"
      role="dialog"
      aria-modal="true"
      aria-labelledby="external-link-modal-title"
      @click.self="close"
    >
      <div
        class="w-full max-w-md rounded-2xl border border-[var(--border-strong)] p-5 shadow-2xl sm:p-6"
        style="background-color: var(--bg-elevated)"
      >
        <!-- Header -->
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <span
              class="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--accent)]"
              style="background-color: var(--accent-soft)"
            >
              <span class="material-symbols-outlined text-[20px]">shield_lock</span>
            </span>
            <div>
              <h2
                id="external-link-modal-title"
                class="text-base font-bold text-[var(--text-primary)]"
              >
                {{ currentMessages.externalLink.title }}
              </h2>
              <p class="text-xs text-[var(--text-secondary)]">
                {{ currentMessages.externalLink.message }}
              </p>
            </div>
          </div>

          <button
            type="button"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-base leading-none text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            :aria-label="currentMessages.externalLink.close"
            @click="close"
          >
            ×
          </button>
        </div>

        <!-- Target URL Box -->
        <div class="mt-4">
          <p class="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {{ currentMessages.externalLink.urlLabel }}
          </p>
          <div
            class="max-h-24 overflow-y-auto break-all rounded-xl border border-[var(--border)] px-3 py-2.5 font-mono text-xs text-[var(--text-primary)]"
            style="background-color: var(--pill-bg)"
          >
            {{ pendingUrl }}
          </div>
        </div>

        <!-- Actions -->
        <div class="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            class="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            style="background-color: var(--pill-bg)"
            @click="openVirusTotal"
          >
            <span class="material-symbols-outlined text-[16px] text-[var(--accent)]">verified_user</span>
            <span>{{ currentMessages.externalLink.virusTotal }}</span>
          </button>

          <div class="flex items-center justify-end gap-2">
            <button
              type="button"
              class="rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              @click="close"
            >
              {{ currentMessages.externalLink.cancel }}
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-semibold transition hover:opacity-90"
              :style="{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }"
              @click="confirmContinue"
            >
              <span>{{ currentMessages.externalLink.continue }}</span>
              <span class="material-symbols-outlined text-[15px]">open_in_new</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>
