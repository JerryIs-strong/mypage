import { ref } from 'vue'

const pendingUrl = ref<string | null>(null)
const isOpen = ref(false)

function isExternal(url: string): boolean {
  if (!url) return false
  try {
    const base = typeof window !== 'undefined' ? window.location.href : 'https://localhost/'
    const parsed = new URL(url, base)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false
    }
    if (typeof window === 'undefined') return true
    return parsed.hostname !== window.location.hostname
  } catch {
    return false
  }
}

function openExternalLink(url: string): void {
  const trimmed = url?.trim()
  if (!trimmed) return

  let protocol = ''
  try {
    const base = typeof window !== 'undefined' ? window.location.href : 'https://localhost/'
    protocol = new URL(trimmed, base).protocol.toLowerCase()
  } catch {
    return
  }

  if (protocol === 'javascript:' || protocol === 'vbscript:' || protocol === 'data:') {
    return
  }

  if (isExternal(trimmed)) {
    pendingUrl.value = trimmed
    isOpen.value = true
    return
  }

  if (protocol !== 'http:' && protocol !== 'https:' && protocol !== 'mailto:' && protocol !== 'tel:') {
    return
  }

  if (typeof window !== 'undefined') {
    window.open(trimmed, '_blank', 'noopener,noreferrer')
  }
}

function openVirusTotal(): void {
  if (!pendingUrl.value || typeof window === 'undefined') return
  const vtUrl = `https://www.virustotal.com/gui/search?query=${encodeURIComponent(pendingUrl.value)}`
  window.open(vtUrl, '_blank', 'noopener,noreferrer')
}

function confirmContinue(): void {
  if (!pendingUrl.value || typeof window === 'undefined') {
    close()
    return
  }
  window.open(pendingUrl.value, '_blank', 'noopener,noreferrer')
  close()
}

function close(): void {
  isOpen.value = false
  pendingUrl.value = null
}

export function useExternalLink() {
  return {
    pendingUrl,
    isOpen,
    isExternal,
    openExternalLink,
    openVirusTotal,
    confirmContinue,
    close,
  }
}
