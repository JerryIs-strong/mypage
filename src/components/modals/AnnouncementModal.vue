<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useExternalLink } from '../../composables/useExternalLink'
import { useI18n } from '../../composables/useI18n'
import { useSiteConfig } from '../../composables/useSiteConfig'

const { announcement, showAnnouncement, dismissAnnouncement, normalizeAssetPath } = useSiteConfig()
const { isOpen: isExternalLinkModalOpen, openExternalLink } = useExternalLink()
const { currentMessages } = useI18n()

const pictureUrl = computed(() =>
  announcement.value?.picture ? normalizeAssetPath(announcement.value.picture) : '',
)

const expireLabel = computed(() => {
  const expire = announcement.value?.expireDate
  if (typeof expire === 'string' && expire.trim()) {
    return `${currentMessages.value.announcement.expirePrefix} ${expire}`
  }
  return `${currentMessages.value.announcement.expirePrefix} ${currentMessages.value.announcement.noExpire}`
})

function handleButtonClick(): void {
  const link = announcement.value?.button?.link
  if (!link) return
  openExternalLink(link)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && showAnnouncement.value && !isExternalLinkModalOpen.value) {
    dismissAnnouncement()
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
      v-if="showAnnouncement && announcement"
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
      style="background-color: rgba(0, 0, 0, 0.65); backdrop-filter: blur(8px)"
      role="dialog"
      aria-modal="true"
      aria-labelledby="announcement-modal-title"
      @click.self="dismissAnnouncement"
    >
      <div
        class="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-strong)] p-5 shadow-2xl sm:p-6"
        style="background-color: var(--bg-elevated)"
      >
        <!-- Header Badges & Close -->
        <div class="flex items-start justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]"
              style="background-color: var(--accent-soft)"
            >
              <span class="material-symbols-outlined text-[14px]">campaign</span>
              <span>{{ currentMessages.announcement.badge }}</span>
            </span>
            <span
              class="rounded-full border border-[var(--border)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
              style="background-color: var(--pill-bg)"
            >
              {{ expireLabel }}
            </span>
          </div>

          <button
            type="button"
            class="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border)] text-base leading-none text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            :aria-label="currentMessages.announcement.close"
            @click="dismissAnnouncement"
          >
            ×
          </button>
        </div>

        <!-- Title -->
        <h2
          id="announcement-modal-title"
          class="mt-3 text-lg font-bold tracking-tight text-[var(--text-primary)]"
        >
          {{ announcement.title }}
        </h2>

        <!-- Optional Image -->
        <div
          v-if="pictureUrl"
          class="mt-3.5 overflow-hidden rounded-xl border border-[var(--border)]"
        >
          <img
            :src="pictureUrl"
            :alt="announcement.title"
            class="max-h-56 w-full object-cover"
          />
        </div>

        <!-- Content -->
        <p class="mt-3.5 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
          {{ announcement.content }}
        </p>

        <!-- Footer Actions -->
        <div class="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            class="rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            @click="dismissAnnouncement"
          >
            {{ currentMessages.announcement.close }}
          </button>

          <button
            v-if="announcement.button?.text && announcement.button?.link"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition hover:opacity-90"
            :style="{
              backgroundColor: announcement.button.color || 'var(--accent)',
              color: announcement.button.color ? '#ffffff' : 'var(--accent-fg)',
            }"
            @click="handleButtonClick"
          >
            <span>{{ announcement.button.text }}</span>
            <span class="material-symbols-outlined text-[15px]">open_in_new</span>
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>
