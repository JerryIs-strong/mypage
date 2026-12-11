import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { existsSync, statSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'

registerHooks({
  resolve(specifier, context, nextResolve) {
    if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL) {
      const [cleanSpec, query = ''] = specifier.split('?')
      const hasExt = /\.[a-z0-9]+$/i.test(cleanSpec)
      if (!hasExt) {
        const parentDir = dirname(fileURLToPath(context.parentURL))
        const tsPath = resolve(parentDir, `${cleanSpec}.ts`)
        const indexTsPath = resolve(parentDir, cleanSpec, 'index.ts')
        if (existsSync(tsPath) && statSync(tsPath).isFile()) {
          return nextResolve(pathToFileURL(tsPath).href + (query ? `?${query}` : ''), context)
        }
        if (existsSync(indexTsPath) && statSync(indexTsPath).isFile()) {
          return nextResolve(pathToFileURL(indexTsPath).href + (query ? `?${query}` : ''), context)
        }
      }
    }
    return nextResolve(specifier, context)
  },
})

const COMPOSABLES_DIR = new URL('../src/composables/', import.meta.url)

function loadFresh(file, tag) {
  return import(new URL(`${file}?t=${tag}`, COMPOSABLES_DIR).href)
}

test('normalizeAssetPath normalizes legacy asset paths and preserves external/icon values', async () => {
  const { normalizeAssetPath } = await loadFresh('useSiteConfig.ts', 'norm')

  assert.equal(normalizeAssetPath('./src/img/96361414.webp'), './img/96361414.webp')
  assert.equal(normalizeAssetPath('/src/img/head_background.png'), './img/head_background.png')
  assert.equal(normalizeAssetPath('src/img/jt_1280x720.png'), './img/jt_1280x720.png')
  assert.equal(normalizeAssetPath('/img/avatar.png'), './img/avatar.png')
  assert.equal(normalizeAssetPath('img/avatar.png'), './img/avatar.png')

  assert.equal(normalizeAssetPath('./src/data/img/KAO.webp'), './data/img/KAO.webp')
  assert.equal(normalizeAssetPath('src/data/dcount.json'), './data/dcount.json')
  assert.equal(normalizeAssetPath('/data/warning_sign/original/TC1.gif'), './data/warning_sign/original/TC1.gif')
  assert.equal(normalizeAssetPath('fonts/TickingTimebombBB.ttf'), './fonts/TickingTimebombBB.ttf')

  assert.equal(normalizeAssetPath('https://example.com/pic.png'), 'https://example.com/pic.png')
  assert.equal(normalizeAssetPath('data:image/png;base64,AAAA'), 'data:image/png;base64,AAAA')
  assert.equal(normalizeAssetPath('favorite'), 'favorite')
  assert.equal(normalizeAssetPath('candlestick_chart'), 'candlestick_chart')
  assert.equal(normalizeAssetPath(''), '')
  assert.equal(normalizeAssetPath('   '), '')
})

test('parseYMD and getTodayHKDateString handle calendar dates safely', async () => {
  const { parseYMD, getTodayHKDateString } = await loadFresh('useSiteConfig.ts', 'dates')

  const valid = parseYMD('2026-04-09')
  assert.ok(valid instanceof Date)
  assert.equal(valid.getFullYear(), 2026)
  assert.equal(valid.getMonth(), 3)
  assert.equal(valid.getDate(), 9)
  assert.equal(valid.getHours(), 0)

  assert.equal(parseYMD('2026-02-30'), null)
  assert.equal(parseYMD('2026-13-01'), null)
  assert.equal(parseYMD('05-02'), null)
  assert.equal(parseYMD(''), null)
  assert.equal(parseYMD(null), null)
  assert.equal(parseYMD(undefined), null)

  const hkToday = getTodayHKDateString()
  assert.match(hkToday, /^\d{4}-\d{2}-\d{2}$/)
  const expectedHK = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
  assert.equal(hkToday, expectedHK)
})

test('useSiteConfig computes dcount states (D-, D+, Today!, Closed, progress) and announcement expiry', async () => {
  const originalFetch = globalThis.fetch

  function formatRelativeHK(offsetDays) {
    const nowHK = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Hong_Kong',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date())
    const [y, m, d] = nowHK.split('-').map(Number)
    const dt = new Date(y, m - 1, d + offsetDays)
    const yy = dt.getFullYear()
    const mm = String(dt.getMonth() + 1).padStart(2, '0')
    const dd = String(dt.getDate()).padStart(2, '0')
    return `${yy}-${mm}-${dd}`
  }

  const todayStr = formatRelativeHK(0)
  const futureStr = formatRelativeHK(5)
  const pastStart = formatRelativeHK(-10)
  const pastEnd = formatRelativeHK(-2)
  const activeStart = formatRelativeHK(-2)
  const activeEnd = formatRelativeHK(2)
  const [, todayMM, todayDD] = todayStr.split('-')

  const mockJson = {
    './data/setting.json': {
      profile: {
        website_name: 'Test Page',
        subtitle: 'Sub',
        tags: [],
        icon: { url: './src/img/96361414.webp' },
        favicon: { default: './img/33a3af0456db6757ff0fe195b33b5f20.jpg' },
      },
      display: {},
      links: [],
    },
    './data/dcount.json': {
      data: [
        { name: 'Closed Event', type: 'DC', start_date: pastStart, end_date: pastEnd },
        { name: 'Active Span', type: 'DC', start_date: activeStart, end_date: activeEnd },
        { name: 'Future Event', type: 'DC', start_date: futureStr },
        { name: 'Today Annual', type: 'Annually', start_date: `${todayMM}-${todayDD}` },
      ],
    },
    './data/announcement.json': {
      announce: {
        enable: true,
        expireDate: futureStr,
        title: 'Active Notice',
        content: 'Hello',
        picture: './src/data/img/KAO.webp',
      },
    },
  }

  globalThis.fetch = async (url) => ({
    ok: true,
    json: async () => mockJson[String(url)],
  })

  try {
    const { useSiteConfig } = await loadFresh('useSiteConfig.ts', 'site-active')
    const cfg = useSiteConfig()
    await cfg.loadSiteConfig()

    assert.equal(cfg.dcountItems.value.length, 4)

    const closedItem = cfg.dcountItems.value[0]
    assert.equal(closedItem.isClosed, true)
    assert.equal(closedItem.label, 'Closed')
    assert.equal(closedItem.progress, null)

    const activeSpan = cfg.dcountItems.value[1]
    assert.equal(activeSpan.isClosed, false)
    assert.equal(activeSpan.label, 'D+2')
    assert.equal(activeSpan.progress, 50)

    const futureItem = cfg.dcountItems.value[2]
    assert.equal(futureItem.label, 'D-5')
    assert.equal(futureItem.isToday, false)

    const todayAnnual = cfg.dcountItems.value[3]
    assert.equal(todayAnnual.isToday, true)
    assert.equal(todayAnnual.label, 'Today!')

    assert.equal(cfg.showAnnouncement.value, true)
    assert.equal(cfg.announcement.value?.picture, './data/img/KAO.webp')
    cfg.dismissAnnouncement()
    assert.equal(cfg.showAnnouncement.value, false)

    // Expired announcement should not show
    mockJson['./data/announcement.json'] = {
      announce: {
        enable: true,
        expireDate: pastEnd,
        title: 'Expired Notice',
        content: 'Old',
      },
    }
    const { useSiteConfig: useExpiredConfig } = await loadFresh('useSiteConfig.ts', 'site-expired')
    const expiredCfg = useExpiredConfig()
    await expiredCfg.loadSiteConfig()
    assert.equal(expiredCfg.showAnnouncement.value, false)

    // Disabled announcement with expireDate: false should not show
    mockJson['./data/announcement.json'] = {
      announce: {
        enable: false,
        expireDate: false,
        title: 'Disabled Notice',
        content: 'Hidden',
      },
    }
    const { useSiteConfig: useDisabledConfig } = await loadFresh('useSiteConfig.ts', 'site-disabled')
    const disabledCfg = useDisabledConfig()
    await disabledCfg.loadSiteConfig()
    assert.equal(disabledCfg.showAnnouncement.value, false)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('useHkoWeather handles rhrread/warnsum edge cases, sign styles, and error fallback', async () => {
  const originalFetch = globalThis.fetch

  globalThis.fetch = async (url) => {
    const u = String(url)
    if (u.includes('dataType=rhrread')) {
      return {
        ok: true,
        json: async () => ({
          temperature: {
            data: [
              { place: 'King\'s Park', value: 24, unit: 'C' },
              { place: '香港天文台', value: 26, unit: 'C' },
            ],
            recordTime: '2026-12-11T18:00:00+08:00',
          },
          humidity: {
            data: [{ place: 'Hong Kong Observatory', value: 78, unit: 'percent' }],
          },
          warningMessage: '',
        }),
      }
    }
    if (u.includes('dataType=warnsum')) {
      return {
        ok: true,
        json: async () => ({
          WTCSGNL: {
            name: 'No. 8 Northeast Gale or Storm Signal',
            code: 'TC8NE',
            actionCode: 'ISSUE',
            issueTime: '2026-12-11T16:00:00+08:00',
            updateTime: '2026-12-11T17:00:00+08:00',
          },
          WFIRE: {
            name: 'Yellow Fire Danger Warning',
            code: 'WFIREY',
            actionCode: 'CANCEL',
            issueTime: '2026-12-11T10:00:00+08:00',
            updateTime: '2026-12-11T15:00:00+08:00',
          },
        }),
      }
    }
    return {
      ok: true,
      json: async () => ({
        details: [
          {
            warningStatementCode: 'TC8NE',
            contents: ['Tropical cyclone statement line 1.'],
          },
        ],
      }),
    }
  }

  try {
    const { useHkoWeather } = await loadFresh('useHkoWeather.ts', 'hko-ok')
    const hko = useHkoWeather()
    await hko.fetchWeatherData()

    assert.equal(hko.temperature.value, 26)
    assert.equal(hko.humidity.value, 78)
    assert.deepEqual(hko.warningMessages.value, [])
    assert.equal(hko.activeWarnings.value.length, 1)
    assert.equal(hko.activeWarnings.value[0].code, 'TC8NE')

    hko.setSignStyle('morden')
    assert.equal(hko.getWarningSignUrl('TC8NE'), './data/warning_sign/morden/dark/TC8NE.png')
    hko.setSignStyle('original')
    assert.equal(hko.getWarningSignUrl('TC8NE'), './data/warning_sign/original/TC8NE.gif')
    hko.setSignStyle('morden')

    assert.equal(
      hko.getWarningDescription(hko.activeWarnings.value[0]),
      'Tropical cyclone statement line 1.',
    )

    // Failure case
    globalThis.fetch = async () => ({ ok: false, status: 503 })
    await hko.fetchWeatherData()
    assert.match(hko.error.value ?? '', /503/)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('useSoundwave handles empty tracks, single track, wrap-around, and shuffle safely', async () => {
  const { ref } = await import('vue')
  const { useSoundwave } = await loadFresh('useSoundwave.ts', 'soundwave')

  const emptyCount = ref(0)
  const emptyPlayer = useSoundwave(emptyCount, 12)
  assert.equal(emptyPlayer.isPlaying.value, false)
  emptyPlayer.nextTrack()
  emptyPlayer.prevTrack()
  emptyPlayer.shuffleTrack()
  emptyPlayer.selectTrack(0)
  assert.equal(emptyPlayer.currentIndex.value, 0)
  assert.equal(Number.isNaN(emptyPlayer.currentIndex.value), false)
  assert.equal(emptyPlayer.bars.value.length, 12)

  const singleCount = ref(1)
  const singlePlayer = useSoundwave(singleCount, 8)
  singlePlayer.shuffleTrack()
  assert.equal(singlePlayer.currentIndex.value, 0)
  assert.equal(singlePlayer.isShuffled.value, true)

  const multiCount = ref(4)
  const multiPlayer = useSoundwave(multiCount, 8)
  multiPlayer.prevTrack()
  assert.equal(multiPlayer.currentIndex.value, 3)
  multiPlayer.nextTrack()
  assert.equal(multiPlayer.currentIndex.value, 0)

  const before = multiPlayer.currentIndex.value
  multiPlayer.shuffleTrack()
  assert.notEqual(multiPlayer.currentIndex.value, before)
  assert.ok(multiPlayer.currentIndex.value >= 0 && multiPlayer.currentIndex.value < 4)

  // Clean up visualizer timers so Node exits cleanly
  singlePlayer.togglePlay()
  multiPlayer.togglePlay()
})

test('useExternalLink validates external HTTP(S) URLs and modal state transitions', async () => {
  const { useExternalLink } = await loadFresh('useExternalLink.ts', 'ext')
  const ext = useExternalLink()

  assert.equal(ext.isExternal('https://music.youtube.com/watch?v=t0Dox99MAIc'), true)
  assert.equal(ext.isExternal('mailto:someone@example.com'), false)
  assert.equal(ext.isExternal('javascript:void(0)'), false)

  ext.openExternalLink('https://equal-love.jp/')
  assert.equal(ext.isOpen.value, true)
  assert.equal(ext.pendingUrl.value, 'https://equal-love.jp/')

  ext.close()
  assert.equal(ext.isOpen.value, false)
  assert.equal(ext.pendingUrl.value, null)
})
