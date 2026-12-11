import { ref } from 'vue'
import type {
  AnnouncementConfig,
  AnnouncementFile,
  DCountComputed,
  DCountEvent,
  DCountResponse,
  SiteSetting,
} from '../types'

const setting = ref<SiteSetting | null>(null)
const dcountItems = ref<DCountComputed[]>([])
const announcement = ref<AnnouncementConfig | null>(null)
const showAnnouncement = ref(false)
const loading = ref(false)
const loaded = ref(false)
const error = ref<string | null>(null)

let inflightLoad: Promise<void> | null = null

export function normalizeAssetPath(rawPath: string): string {
  if (!rawPath) return ''
  const trimmed = rawPath.trim()
  if (!trimmed) return ''

  if (
    /^(https?:)?\/\//i.test(trimmed) ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  ) {
    return trimmed
  }

  // Plain Material Symbol icon names (e.g. "favorite", "school", "candlestick_chart")
  if (!trimmed.includes('/') && !trimmed.includes('.')) {
    return trimmed
  }

  const normalized = trimmed
    .replace(/^\.\/src\/(img|data|fonts)\//, './$1/')
    .replace(/^\/src\/(img|data|fonts)\//, './$1/')
    .replace(/^src\/(img|data|fonts)\//, './$1/')
    .replace(/^\/(img|data|fonts)\//, './$1/')
    .replace(/^(img|data|fonts)\//, './$1/')

  return normalized
}

export function getTodayHKDateString(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Hong_Kong',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date())
  } catch {
    const now = new Date()
    const y = now.getFullYear()
    const m = String(now.getMonth() + 1).padStart(2, '0')
    const d = String(now.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
}

export function parseYMD(dateStr: string | undefined | null): Date | null {
  if (typeof dateStr !== 'string') return null
  const trimmed = dateStr.trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null
  const [y, m, d] = trimmed.split('-').map(Number)
  const parsed = new Date(y, m - 1, d)
  if (
    parsed.getFullYear() !== y ||
    parsed.getMonth() !== m - 1 ||
    parsed.getDate() !== d
  ) {
    return null
  }
  parsed.setHours(0, 0, 0, 0)
  return parsed
}

function parseMonthDay(dateStr: string): { month: number; day: number } | null {
  const trimmed = dateStr.trim()
  const mdMatch = /^(\d{1,2})-(\d{1,2})$/.exec(trimmed)
  if (mdMatch) {
    const month = Number(mdMatch[1])
    const day = Number(mdMatch[2])
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return { month, day }
    }
    return null
  }
  const full = parseYMD(trimmed)
  if (full) {
    return { month: full.getMonth() + 1, day: full.getDate() }
  }
  return null
}

function computeDCountItem(event: DCountEvent, todayHKStr: string): DCountComputed {
  const todayMidnight = parseYMD(todayHKStr) ?? new Date(new Date().setHours(0, 0, 0, 0))
  const isAnnual = event.type === 'Annually'
  const msPerDay = 1000 * 60 * 60 * 24

  let dayCount = 0
  if (isAnnual) {
    const md = parseMonthDay(event.start_date)
    if (md) {
      let target = new Date(todayMidnight.getFullYear(), md.month - 1, md.day)
      target.setHours(0, 0, 0, 0)
      if (target.getTime() < todayMidnight.getTime()) {
        target = new Date(todayMidnight.getFullYear() + 1, md.month - 1, md.day)
        target.setHours(0, 0, 0, 0)
      }
      dayCount = Math.round((target.getTime() - todayMidnight.getTime()) / msPerDay)
    }
  } else {
    const startDate = parseYMD(event.start_date)
    if (startDate) {
      dayCount = Math.round((startDate.getTime() - todayMidnight.getTime()) / msPerDay)
    }
  }

  const endDate = parseYMD(event.end_date)
  const isClosed = Boolean(!isAnnual && endDate && todayMidnight.getTime() > endDate.getTime())
  const isToday = !isClosed && dayCount === 0

  let progress: number | null = null
  if (!isClosed && endDate) {
    let startForProgress: Date | null = null
    if (isAnnual) {
      const md = parseMonthDay(event.start_date)
      if (md) {
        startForProgress = new Date(todayMidnight.getFullYear(), md.month - 1, md.day)
        if (startForProgress.getTime() > todayMidnight.getTime()) {
          startForProgress = new Date(todayMidnight.getFullYear() - 1, md.month - 1, md.day)
        }
      }
    } else {
      startForProgress = parseYMD(event.start_date)
    }

    if (startForProgress && endDate.getTime() > startForProgress.getTime()) {
      if (todayMidnight.getTime() <= startForProgress.getTime()) {
        progress = 0
      } else if (todayMidnight.getTime() >= endDate.getTime()) {
        progress = 100
      } else {
        const total = endDate.getTime() - startForProgress.getTime()
        const elapsed = todayMidnight.getTime() - startForProgress.getTime()
        progress = Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)))
      }
    }
  }

  const label = isClosed
    ? 'Closed'
    : isToday
      ? 'Today!'
      : dayCount > 0
        ? `D-${dayCount}`
        : `D+${Math.abs(dayCount)}`

  const dateRangeText = event.end_date
    ? `${event.start_date} - ${event.end_date}`
    : event.start_date

  return {
    raw: event,
    label,
    isAnnual,
    isClosed,
    isToday,
    dayCount,
    progress,
    dateRangeText,
  }
}

function syncDocumentHead(nextSetting: SiteSetting): void {
  if (typeof document === 'undefined') return
  if (nextSetting.profile?.website_name) {
    document.title = nextSetting.profile.website_name
  }
  const faviconRaw = nextSetting.profile?.favicon?.default
  if (faviconRaw) {
    const faviconUrl = normalizeAssetPath(faviconRaw)
    document
      .querySelectorAll<HTMLLinkElement>(
        "link[rel='icon'], link[rel='shortcut icon'], link[rel='apple-touch-icon']",
      )
      .forEach((linkEl) => {
        linkEl.href = faviconUrl
      })
  }
}

async function fetchJsonSafe<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, { cache: 'no-cache' })
    if (!response.ok) return null
    return (await response.json()) as T
  } catch {
    return null
  }
}

async function loadSiteConfig(): Promise<void> {
  if (loaded.value) return
  if (inflightLoad) return inflightLoad

  loading.value = true
  error.value = null

  inflightLoad = (async () => {
    try {
      const [settingData, dcountData, announcementData] = await Promise.all([
        fetchJsonSafe<SiteSetting>('./data/setting.json'),
        fetchJsonSafe<DCountResponse>('./data/dcount.json'),
        fetchJsonSafe<AnnouncementFile>('./data/announcement.json'),
      ])

      if (settingData) {
        setting.value = settingData
        syncDocumentHead(settingData)
      }

      const todayHK = getTodayHKDateString()

      if (dcountData && Array.isArray(dcountData.data)) {
        dcountItems.value = dcountData.data.map((item) => computeDCountItem(item, todayHK))
      } else {
        dcountItems.value = []
      }

      if (announcementData?.announce) {
        const ann = announcementData.announce
        announcement.value = {
          ...ann,
          picture: ann.picture ? normalizeAssetPath(ann.picture) : undefined,
        }
        const hasValidExpire =
          typeof ann.expireDate === 'string' && parseYMD(ann.expireDate) !== null
        showAnnouncement.value =
          ann.enable === true &&
          (ann.expireDate === false ||
            !ann.expireDate ||
            (hasValidExpire && todayHK <= (ann.expireDate as string)))
      } else {
        announcement.value = null
        showAnnouncement.value = false
      }

      loaded.value = true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load site configuration'
    } finally {
      loading.value = false
      inflightLoad = null
    }
  })()

  return inflightLoad
}

function dismissAnnouncement(): void {
  showAnnouncement.value = false
}

export function useSiteConfig() {
  return {
    setting,
    dcountItems,
    announcement,
    showAnnouncement,
    loading,
    loaded,
    error,
    loadSiteConfig,
    dismissAnnouncement,
    normalizeAssetPath,
  }
}
