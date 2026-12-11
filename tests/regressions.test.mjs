import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'
import vm from 'node:vm'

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

const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const COMPOSABLES_DIR = new URL('../src/composables/', import.meta.url)

function loadFresh(file, tag) {
  return import(new URL(`${file}?t=${tag}`, COMPOSABLES_DIR).href)
}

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

test('Regression: useSoundwave preserves default playing state when tracks load asynchronously (0 -> N)', async () => {
  const { ref, nextTick } = await import('vue')
  const { useSoundwave } = await loadFresh('useSoundwave.ts', 'reg-soundwave-async')

  const trackCount = ref(0)
  const player = useSoundwave(trackCount, 12)

  try {
    // Before setting.json finishes loading, count is 0 so playback cannot run yet
    assert.equal(player.isPlaying.value, false)

    // Once setting.json resolves and tracks populate, vinyl player should auto-start ("live vinyl vibe")
    trackCount.value = 8
    await nextTick()
    assert.equal(player.isPlaying.value, true)

    // Explicit user pause must still work and stay paused
    player.togglePlay()
    assert.equal(player.isPlaying.value, false)
  } finally {
    if (player.isPlaying.value) player.togglePlay()
  }
})

test('Regression: useHkoWeather keeps loading=true while newer request is in-flight after aborting older request', async () => {
  const originalFetch = globalThis.fetch
  let callNum = 0
  let resolveSecondRhr = null

  globalThis.fetch = (url, opts = {}) => {
    callNum += 1
    const idx = callNum
    return new Promise((resolve, reject) => {
      if (opts.signal) {
        if (opts.signal.aborted) {
          reject(new DOMException('Aborted', 'AbortError'))
          return
        }
        opts.signal.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'))
        })
      }
      if (idx > 3) {
        if (String(url).includes('dataType=rhrread')) {
          resolveSecondRhr = () =>
            resolve({
              ok: true,
              json: async () => ({
                temperature: { data: [{ place: 'Hong Kong Observatory', value: 25, unit: 'C' }] },
                humidity: { data: [{ place: 'Hong Kong Observatory', value: 72, unit: 'percent' }] },
                warningMessage: ['Thunderstorm Warning'],
              }),
            })
        } else {
          resolve({ ok: true, json: async () => ({}) })
        }
      }
    })
  }

  try {
    const { useHkoWeather } = await loadFresh('useHkoWeather.ts', 'reg-hko-abort')
    const hko = useHkoWeather()

    const first = hko.fetchWeatherData()
    const second = hko.fetchWeatherData()
    await first

    // Second request is still pending; aborted first request's finally must NOT clear loading
    assert.equal(hko.loading.value, true)

    resolveSecondRhr?.()
    await second
    assert.equal(hko.loading.value, false)
    assert.equal(hko.temperature.value, 25)
    assert.deepEqual(hko.warningMessages.value, ['Thunderstorm Warning'])
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('Regression: public/404.html resolves Back to Home out of multi-segment subpaths like /mypage/foo/bar', async () => {
  const html = readFileSync(resolve(ROOT_DIR, 'public/404.html'), 'utf8')
  const scriptMatches = [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)]
  assert.ok(scriptMatches.length >= 1, 'Expected inline script in public/404.html')
  const inlineScript = scriptMatches[scriptMatches.length - 1][1]

  const attrs = { href: './' }
  const homeEl = {
    getAttribute(k) {
      return attrs[k] ?? null
    },
    setAttribute(k, v) {
      attrs[k] = String(v)
    },
  }

  const sandbox = {
    window: {
      location: {
        origin: 'https://jerryis-strong.github.io',
        hostname: 'jerryis-strong.github.io',
        pathname: '/mypage/foo/bar',
        href: 'https://jerryis-strong.github.io/mypage/foo/bar',
      },
    },
    document: {
      getElementById(id) {
        return id === 'home-link' ? homeEl : null
      },
      querySelector() {
        return null
      },
    },
    fetch: async (url) => {
      const resolved = new URL(String(url), 'https://jerryis-strong.github.io/mypage/foo/bar')
      const isAppRoot =
        resolved.pathname === '/mypage/' ||
        resolved.pathname === '/mypage/index.html' ||
        resolved.pathname === '/mypage/data/setting.json'
      return { ok: isAppRoot, status: isAppRoot ? 200 : 404 }
    },
    setInterval,
    clearInterval,
    URL,
  }
  sandbox.globalThis = sandbox

  vm.runInNewContext(inlineScript, sandbox)
  await new Promise((r) => setTimeout(r, 30))

  const targetPath = new URL(
    homeEl.getAttribute('href'),
    'https://jerryis-strong.github.io/mypage/foo/bar',
  ).pathname
  assert.equal(targetPath, '/mypage/')
})

test('Boundary: useSiteConfig handles today-ending dcount spans, invalid/inclusive announcement expiry', async () => {
  const originalFetch = globalThis.fetch
  const todayStr = formatRelativeHK(0)
  const pastStr = formatRelativeHK(-4)

  const mockJson = {
    './data/setting.json': {
      profile: { website_name: 'MY Page', subtitle: 'Sub', tags: [], icon: { url: './img/96361414.webp' }, favicon: { default: './img/33a3af0456db6757ff0fe195b33b5f20.jpg' } },
      display: {},
      links: [],
    },
    './data/dcount.json': {
      data: [
        { name: 'Today Single Day', type: 'DC', start_date: todayStr, end_date: todayStr },
        { name: 'Ending Today Span', type: 'DC', start_date: pastStr, end_date: todayStr },
      ],
    },
    './data/announcement.json': {
      announce: {
        enable: true,
        expireDate: todayStr,
        title: 'Expires Today',
        content: 'Still visible today',
      },
    },
  }

  globalThis.fetch = async (url) => ({
    ok: true,
    json: async () => mockJson[String(url)],
  })

  try {
    const { useSiteConfig } = await loadFresh('useSiteConfig.ts', 'reg-boundary-today')
    const cfg = useSiteConfig()
    await cfg.loadSiteConfig()

    assert.equal(cfg.dcountItems.value[0].isToday, true)
    assert.equal(cfg.dcountItems.value[0].isClosed, false)
    assert.equal(cfg.dcountItems.value[0].label, 'Today!')

    assert.equal(cfg.dcountItems.value[1].isClosed, false)
    assert.equal(cfg.dcountItems.value[1].progress, 100)
    assert.equal(cfg.dcountItems.value[1].label, 'D+4')

    assert.equal(cfg.showAnnouncement.value, true)

    mockJson['./data/announcement.json'] = {
      announce: {
        enable: true,
        expireDate: 'not-a-valid-date',
        title: 'Malformed Expire',
        content: 'Should not show',
      },
    }
    const { useSiteConfig: useMalformed } = await loadFresh('useSiteConfig.ts', 'reg-boundary-malformed')
    const malformedCfg = useMalformed()
    await malformedCfg.loadSiteConfig()
    assert.equal(malformedCfg.showAnnouncement.value, false)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('Boundary: all 21 HKO warning codes resolve to existing icon files across morden (dark/light) and original', async () => {
  const { useTheme } = await loadFresh('useTheme.ts', 'reg-hko-icons-theme')
  const { useHkoWeather } = await loadFresh('useHkoWeather.ts', 'reg-hko-icons')
  const theme = useTheme()
  const hko = useHkoWeather()

  const codes = [
    'TC1', 'TC3', 'TC8NE', 'TC8NW', 'TC8SE', 'TC8SW', 'TC9', 'TC10',
    'WCOLD', 'WFIRER', 'WFIREY', 'WFNTSA', 'WFROST', 'WHOT', 'WL',
    'WMSGNL', 'WRAINA', 'WRAINB', 'WRAINR', 'WTMW', 'WTS',
  ]

  for (const code of codes) {
    hko.setSignStyle('morden')
    theme.setMode('dark')
    const darkRel = hko.getWarningSignUrl(code).replace(/^\.\//, 'public/')
    assert.ok(existsSync(resolve(ROOT_DIR, darkRel)), `Missing dark icon: ${darkRel}`)

    theme.setMode('light')
    const lightRel = hko.getWarningSignUrl(code).replace(/^\.\//, 'public/')
    assert.ok(existsSync(resolve(ROOT_DIR, lightRel)), `Missing light icon: ${lightRel}`)

    hko.setSignStyle('original')
    const origRel = hko.getWarningSignUrl(code).replace(/^\.\//, 'public/')
    assert.ok(existsSync(resolve(ROOT_DIR, origRel)), `Missing original icon: ${origRel}`)
  }

  theme.setMode('dark')
  hko.setSignStyle('morden')
})
