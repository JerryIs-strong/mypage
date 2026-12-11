import type { HkoWarningCode, LocaleCode } from '../types'

export interface WarningFallbackText {
  name: string
  description: string
}

export interface SiteMessages {
  controls: {
    themeLabel: string
    modeDark: string
    modeLight: string
    accentClassic: string
    accentIdlePurple: string
    accentFintechBlue: string
    langLabel: string
    langMixed: string
    langZhHk: string
  }
  greeting: {
    morning: string
    afternoon: string
    evening: string
    night: string
  }
  profile: {
    onlineStatus: string
    tagHint: string
    subtitleFallback: string
  }
  tagModal: {
    badge: string
    close: string
    hksyu: {
      title: string
      subtitle: string
      description: string
      locationLabel: string
      locationValue: string
      mottoLabel: string
      toggleMotto: string
      mottos: string[]
    }
    fintech: {
      title: string
      subtitle: string
      description: string
      tickerLabel: string
      simulateBtn: string
      stackTitle: string
      stackChips: string[]
    }
    isfp: {
      title: string
      subtitle: string
      description: string
      moodLabel: string
      paletteHint: string
      palettes: Array<{ name: string; hex: string; vibe: string }>
    }
    hk852: {
      title: string
      subtitle: string
      description: string
      phraseLabel: string
      nextPhraseBtn: string
      phrases: Array<{ cantonese: string; meaning: string }>
    }
    fallback: {
      subtitle: string
      description: string
    }
  }
  hk: {
    cardTitle: string
    timezoneBadge: string
    loading: string
    error: string
    retry: string
    tempLabel: string
    humidityLabel: string
    stationName: string
    allClear: string
    activeWarnings: string
    detailsPrompt: string
    updatedAt: string
    sourceNote: string
    modalTitle: string
    signStyleLabel: string
    styleMorden: string
    styleOriginal: string
    previewSampleBtn: string
    previewActiveBadge: string
    exitPreviewBtn: string
    issuedAt: string
    updatedLabel: string
    noActiveDetail: string
    close: string
    warnings: Record<HkoWarningCode, WarningFallbackText>
  }
  music: {
    cardTitle: string
    nowPlaying: string
    paused: string
    shuffled: string
    prev: string
    play: string
    pause: string
    next: string
    shuffle: string
    openYtMusic: string
    playlistBtn: string
    hidePlaylist: string
    trackCount: string
    emptyTitle: string
    emptyDesc: string
    disabledDesc: string
  }
  fandom: {
    cardTitle: string
    subtitle: string
    idleLabel: string
    idleDesc: string
    equalLoveLabel: string
    equalLoveDesc: string
    openExternal: string
    lightstickBtn: string
    lightstickCountLabel: string
    cheerBtn: string
    cheers: Array<{ group: string; line: string; note: string }>
  }
  social: {
    cardTitle: string
    subtitle: string
    openHint: string
    empty: string
  }
  dcount: {
    cardTitle: string
    subtitle: string
    todayLabel: string
    todaySub: string
    closedLabel: string
    closedHint: string
    annualBadge: string
    progressLabel: string
    empty: string
  }
  externalLink: {
    title: string
    message: string
    urlLabel: string
    virusTotal: string
    continue: string
    cancel: string
    close: string
  }
  announcement: {
    badge: string
    expirePrefix: string
    noExpire: string
    close: string
  }
  footer: {
    text: string
    bentoBadge: string
  }
}

export const messages: Record<LocaleCode, SiteMessages> = {
  mixed: {
    controls: {
      themeLabel: 'Theme',
      modeDark: 'Dark',
      modeLight: 'Light',
      accentClassic: 'Classic',
      accentIdlePurple: 'i-dle Purple',
      accentFintechBlue: 'FinTech Blue',
      langLabel: 'Lang',
      langMixed: 'EN / HK',
      langZhHk: '繁體中文',
    },
    greeting: {
      morning: 'Good morning!',
      afternoon: 'Good afternoon!',
      evening: 'Good evening!',
      night: 'Good night!',
    },
    profile: {
      onlineStatus: 'HK +852 Online',
      tagHint: 'Tap tags for Easter eggs',
      subtitleFallback: 'Hello, Nice to meet you~',
    },
    tagModal: {
      badge: 'Profile Tag',
      close: 'Close',
      hksyu: {
        title: 'HKSYU',
        subtitle: 'Hong Kong Shue Yan University · 香港樹仁大學',
        description:
          'Studying & building projects up on Braemar Hill. Balancing FinTech curiosity, late-night coding, and campus views over Victoria Harbour.',
        locationLabel: 'Campus',
        locationValue: 'Braemar Hill, North Point (+852)',
        mottoLabel: 'Campus Motto',
        toggleMotto: 'Switch Language / 切換校訓',
        mottos: [
          '敦仁博物 · Cultivating Virtue of Benevolence, Broadening Knowledge',
          '「樹德立仁，博學致知」— Always learning, always shipping.',
        ],
      },
      fintech: {
        title: 'FinTech',
        subtitle: 'Financial Technology & Digital Craft',
        description:
          'Interested in quantitative logic, open banking APIs, clean UI systems, and making financial data feel effortless to read.',
        tickerLabel: 'Simulated FinTech Pulse',
        simulateBtn: 'Pulse Ticker',
        stackTitle: 'Focus Stack',
        stackChips: ['TypeScript', 'Vue 3', 'Open Data APIs', 'Risk & UX', 'Clean Architecture'],
      },
      isfp: {
        title: 'ISFP',
        subtitle: 'The Adventurer · Introverted Feeling & Aesthetics',
        description:
          'Quietly observant, detail-driven, and energized by music, visual atmosphere, and authentic creative expression.',
        moodLabel: 'Vibe Palette',
        paletteHint: 'Tap a swatch to feel the mood',
        palettes: [
          { name: 'Midnight Terminal', hex: '#58a6ff', vibe: 'Calm late-night focus & clean code' },
          { name: 'Neverland Violet', hex: '#c084fc', vibe: 'Stage lights & (G)I-DLE replay loop' },
          { name: 'Harbour Mist', hex: '#38bdf8', vibe: 'Braemar Hill breeze after rain' },
          { name: 'Sakura Note', hex: '#f472b6', vibe: '=LOVE upbeat chorus energy' },
        ],
      },
      hk852: {
        title: '+852',
        subtitle: 'Hong Kong · 香港主場',
        description:
          'Born and raised in +852 — iced lemon tea, typhoon signals from HKO, Cantopop late-night playlists, and fast city rhythm.',
        phraseLabel: 'HK Daily Catchphrase',
        nextPhraseBtn: 'Next Phrase 下一句',
        phrases: [
          { cantonese: '唔該凍檸茶少甜少冰！', meaning: 'Iced lemon tea, less sweet, less ice — HK survival fuel.' },
          { cantonese: '今日天文台有冇掛波？', meaning: 'Checking HKO warnsum first thing in the morning.' },
          { cantonese: '世事無絕對，聽多首歌先算。', meaning: 'Stay chill, put on a good track, keep moving.' },
          { cantonese: '加咗油先，慢慢嚟最快。', meaning: 'Steady progress beats rushing every time.' },
        ],
      },
      fallback: {
        subtitle: 'Personal Tag',
        description: 'Part of my story and daily interests.',
      },
    },
    hk: {
      cardTitle: 'Live HK Status',
      timezoneBadge: 'HKT +852',
      loading: 'Syncing HKO data...',
      error: 'Unable to reach HKO Open Data right now.',
      retry: 'Retry',
      tempLabel: 'Temp',
      humidityLabel: 'Humidity',
      stationName: 'Hong Kong Observatory',
      allClear: 'No Warnings in Force',
      activeWarnings: 'Active Warnings',
      detailsPrompt: 'Weather Details & Signs',
      updatedAt: 'Updated',
      sourceNote: 'Data: Hong Kong Observatory Open Data API',
      modalTitle: 'Hong Kong Observatory Weather',
      signStyleLabel: 'Warning Sign Style',
      styleMorden: 'Morden',
      styleOriginal: 'Original',
      previewSampleBtn: 'Preview Sample Warnings',
      previewActiveBadge: 'Sample Preview Mode',
      exitPreviewBtn: 'Exit Preview',
      issuedAt: 'Issued',
      updatedLabel: 'Updated',
      noActiveDetail: 'All weather warning signals are currently lowered across Hong Kong.',
      close: 'Close',
      warnings: {
        TC1: { name: 'Standby Signal, No. 1', description: 'A tropical cyclone is centred within about 800 km of Hong Kong and may affect the territory.' },
        TC3: { name: 'Strong Wind Signal, No. 3', description: 'Strong wind is expected or blowing generally in Hong Kong near sea level, with sustained speed 41–62 km/h.' },
        TC8NE: { name: 'No. 8 Northeast Gale or Storm Signal', description: 'Gale or storm force wind from the northeast is expected or blowing, sustained speed 63–117 km/h.' },
        TC8NW: { name: 'No. 8 Northwest Gale or Storm Signal', description: 'Gale or storm force wind from the northwest is expected or blowing, sustained speed 63–117 km/h.' },
        TC8SE: { name: 'No. 8 Southeast Gale or Storm Signal', description: 'Gale or storm force wind from the southeast is expected or blowing, sustained speed 63–117 km/h.' },
        TC8SW: { name: 'No. 8 Southwest Gale or Storm Signal', description: 'Gale or storm force wind from the southwest is expected or blowing, sustained speed 63–117 km/h.' },
        TC9: { name: 'Increasing Gale or Storm Signal, No. 9', description: 'Gale or storm force wind is increasing or expected to increase significantly in strength.' },
        TC10: { name: 'Hurricane Signal, No. 10', description: 'Hurricane force wind is expected or blowing with sustained speed reaching 118 km/h or above.' },
        WCOLD: { name: 'Cold Weather Warning', description: 'Cold weather is expected in Hong Kong; keep warm and check on elderly or vulnerable neighbours.' },
        WFIRER: { name: 'Red Fire Danger Warning', description: 'Fire danger is extreme due to very dry weather; avoid open flames in countryside areas.' },
        WFIREY: { name: 'Yellow Fire Danger Warning', description: 'Fire danger is high; take extra precautions against hill fires and dry conditions.' },
        WFNTSA: { name: 'Flooding in Northern New Territories', description: 'Heavy rain has occurred or is expected to cause flooding in low-lying areas of the northern New Territories.' },
        WFROST: { name: 'Frost Warning', description: 'Ground frost is expected in the New Territories or on high ground early in the morning.' },
        WHOT: { name: 'Very Hot Weather Warning', description: 'Very hot weather is expected; stay hydrated, wear light clothing, and avoid prolonged sun exposure.' },
        WL: { name: 'Landslip Warning', description: 'Continuous heavy rain makes landslips likely; stay away from steep slopes and retaining walls.' },
        WMSGNL: { name: 'Strong Monsoon Signal', description: 'Monsoon winds affecting Hong Kong are reaching or expected to reach strong force (>40 km/h).' },
        WRAINA: { name: 'Amber Rainstorm Warning Signal', description: 'Heavy rain has fallen or is expected to fall generally over Hong Kong, exceeding 30 mm in an hour.' },
        WRAINB: { name: 'Black Rainstorm Warning Signal', description: 'Very heavy rain has fallen or is expected to exceed 70 mm in an hour; stay indoors in a safe place.' },
        WRAINR: { name: 'Red Rainstorm Warning Signal', description: 'Heavy rain has fallen or is expected to exceed 50 mm in an hour, likely causing serious flooding.' },
        WTMW: { name: 'Tsunami Warning', description: 'A severe earthquake may generate a tsunami affecting Hong Kong; stay away from coastal areas.' },
        WTS: { name: 'Thunderstorm Warning', description: 'Thunderstorms are affecting or expected to affect Hong Kong; avoid exposed outdoor areas.' },
      },
    },
    music: {
      cardTitle: 'Vinyl Share',
      nowPlaying: 'Spinning Vibe',
      paused: 'Paused',
      shuffled: 'Shuffled',
      prev: 'Previous track',
      play: 'Play visual',
      pause: 'Pause visual',
      next: 'Next track',
      shuffle: 'Shuffle track',
      openYtMusic: 'YouTube Music',
      playlistBtn: 'Playlist',
      hidePlaylist: 'Hide List',
      trackCount: 'tracks',
      emptyTitle: 'No tracks configured',
      emptyDesc: 'Add entries to display.share.music.music_data in public/data/setting.json.',
      disabledDesc: 'Music sharing is disabled in setting.json.',
    },
    fandom: {
      cardTitle: 'Fandom & Vibes',
      subtitle: '追星 / 興趣專區',
      idleLabel: '(G)I-DLE / i-dle',
      idleDesc: 'Neverland 💜 Always on replay',
      equalLoveLabel: '=LOVE',
      equalLoveDesc: 'Sparkling J-pop stage energy',
      openExternal: 'Visit Official',
      lightstickBtn: 'Lightstick Boost',
      lightstickCountLabel: 'Cheers sent',
      cheerBtn: 'Random Vibe',
      cheers: [
        { group: '(G)I-DLE', line: 'Neverland forever — from I SWAY to every new era 💜', note: 'i-dle official vibe' },
        { group: '=LOVE', line: '「君の第3ボタン」— pure stage sparkle & chorus magic ✨', note: 'Equal Love playlist pick' },
        { group: '(G)I-DLE', line: 'Last Forever: keep singing, keep shining, never fade.', note: 'I SWAY B-side favorite' },
        { group: 'Cantopop + Idol', line: 'ISFP late-night mix: Gareth.T, Moon Tang & Neverland 💜', note: 'HK +852 late-night loop' },
      ],
    },
    social: {
      cardTitle: 'Social Links',
      subtitle: 'Connect across platforms',
      openHint: 'Verified via link guard',
      empty: 'No active social links configured.',
    },
    dcount: {
      cardTitle: 'Day Counter',
      subtitle: 'Milestones & Countdown',
      todayLabel: 'Today!',
      todaySub: 'D-Day',
      closedLabel: 'Closed',
      closedHint: 'Milestone completed',
      annualBadge: 'Annually',
      progressLabel: 'Progress',
      empty: 'No milestones configured.',
    },
    externalLink: {
      title: 'You are about to leave this site',
      message: 'Are you sure you want to continue?',
      urlLabel: 'Destination URL',
      virusTotal: 'Check on VirusTotal',
      continue: 'Continue',
      cancel: 'Cancel',
      close: 'Close',
    },
    announcement: {
      badge: 'Announcement',
      expirePrefix: '#Expire Date:',
      noExpire: 'N/A',
      close: 'Close',
    },
    footer: {
      text: 'Stay with HK🇭🇰 | Hosted on Github',
      bentoBadge: 'Vue 3 · TypeScript · Bento',
    },
  },
  'zh-HK': {
    controls: {
      themeLabel: '主題',
      modeDark: '深色',
      modeLight: '淺色',
      accentClassic: '經典藍',
      accentIdlePurple: 'i-dle 紫',
      accentFintechBlue: '金融科技藍',
      langLabel: '語言',
      langMixed: 'EN / HK',
      langZhHk: '繁體中文',
    },
    greeting: {
      morning: '早安！',
      afternoon: '午安！',
      evening: '晚上好！',
      night: '夜深了！',
    },
    profile: {
      onlineStatus: '香港 +852 在線',
      tagHint: '點擊標籤解鎖彩蛋',
      subtitleFallback: '你好，好高興認識你～',
    },
    tagModal: {
      badge: '個人標籤',
      close: '關閉',
      hksyu: {
        title: 'HKSYU 香港樹仁大學',
        subtitle: '寶馬山校園 · 樹德立仁',
        description:
          '喺寶馬山學習同開發項目，將金融科技靈感、深夜寫 Code 同維港風景結合埋一齊。',
        locationLabel: '校園位置',
        locationValue: '北角寶馬山（+852）',
        mottoLabel: '校訓切換',
        toggleMotto: '切換顯示',
        mottos: [
          '敦仁博物 — 樹德立仁，博學致知',
          'Cultivating Virtue of Benevolence, Broadening Knowledge · 持續學習與創造',
        ],
      },
      fintech: {
        title: 'FinTech 金融科技',
        subtitle: '數碼金融系統與介面美學',
        description:
          '熱衷量化思維、開放數據 API 同簡潔直覺嘅前端設計，令複雜資訊一眼睇明。',
        tickerLabel: '模擬 FinTech 脈衝數據',
        simulateBtn: '刷新脈衝',
        stackTitle: '關注技術',
        stackChips: ['TypeScript', 'Vue 3', '開放數據 API', '金融數據視覺化', '簡潔架構'],
      },
      isfp: {
        title: 'ISFP 探險家型人格',
        subtitle: '內傾情感 · 細膩美感與音樂靈魂',
        description:
          '安靜觀察世界、重視細節質感，從音樂旋律同色彩氛圍中汲取創作靈感。',
        moodLabel: '靈感色盤',
        paletteHint: '點擊色塊感受氛圍',
        palettes: [
          { name: '深夜終端機藍', hex: '#58a6ff', vibe: '寧靜專注、深夜寫程式時刻' },
          { name: 'Neverland 紫', hex: '#c084fc', vibe: '舞台燈光同 (G)I-DLE 單曲循環' },
          { name: '維港微風藍', hex: '#38bdf8', vibe: '雨後寶馬山清新空氣' },
          { name: '櫻花舞台粉', hex: '#f472b6', vibe: '=LOVE 偶像元氣旋律' },
        ],
      },
      hk852: {
        title: '+852 香港',
        subtitle: '主場節奏 · 茶記凍檸茶與天文台日常',
        description:
          '土生土長 +852 香港人：凍檸茶少甜少冰、起身先睇天文台警告、深夜聽廣東歌同偶像歌曲。',
        phraseLabel: '香港日常金句',
        nextPhraseBtn: '下一句',
        phrases: [
          { cantonese: '唔該凍檸茶少甜少冰！', meaning: '香港人每日必備續命飲品。' },
          { cantonese: '今日天文台有冇掛波？', meaning: '出門前第一時間留意 HKO 天氣警告。' },
          { cantonese: '聽多首好歌，慢慢嚟最快。', meaning: '保持節奏，穩步向前。' },
          { cantonese: 'Stay with HK 🇭🇰 繼續加油！', meaning: '無論幾忙都要保持熱愛。' },
        ],
      },
      fallback: {
        subtitle: '個人標籤',
        description: '記錄生活點滴同日常興趣。',
      },
    },
    hk: {
      cardTitle: '香港即時狀態',
      timezoneBadge: '香港時間 +852',
      loading: '正同步天文台數據...',
      error: '暫時未能連接香港天文台開放數據。',
      retry: '重試',
      tempLabel: '氣溫',
      humidityLabel: '相對濕度',
      stationName: '香港天文台',
      allClear: '現時並無警告生效',
      activeWarnings: '生效中警告',
      detailsPrompt: '天氣詳情與警告圖示',
      updatedAt: '更新時間',
      sourceNote: '資料來源：香港天文台開放數據 API',
      modalTitle: '香港天文台即時天氣',
      signStyleLabel: '警告圖示風格',
      styleMorden: '現代版 (Morden)',
      styleOriginal: '傳統版 (Original)',
      previewSampleBtn: '預覽測試警告圖示',
      previewActiveBadge: '測試預覽模式',
      exitPreviewBtn: '結束預覽',
      issuedAt: '發出時間',
      updatedLabel: '最後更新',
      noActiveDetail: '香港現時沒有任何天氣警告生效。',
      close: '關閉',
      warnings: {
        TC1: { name: '一號戒備信號', description: '有一熱帶氣旋集結於香港約 800 公里內，可能影響本港。' },
        TC3: { name: '三號強風信號', description: '香港近海平面處現正或預料會普遍吹強風，持續風速達每小時 41 至 62 公里。' },
        TC8NE: { name: '八號東北烈風或暴風信號', description: '本港現正或預料吹東北烈風或暴風，持續風速達每小時 63 至 117 公里。' },
        TC8NW: { name: '八號西北烈風或暴風信號', description: '本港現正或預料吹西北烈風或暴風，持續風速達每小時 63 至 117 公里。' },
        TC8SE: { name: '八號東南烈風或暴風信號', description: '本港現正或預料吹東南烈風或暴風，持續風速達每小時 63 至 117 公里。' },
        TC8SW: { name: '八號西南烈風或暴風信號', description: '本港現正或預料吹西南烈風或暴風，持續風速達每小時 63 至 117 公里。' },
        TC9: { name: '九號烈風或暴風風力增強信號', description: '烈風或暴風的風力現正或預料會顯著增強。' },
        TC10: { name: '十號颶風信號', description: '本港風力現正或預料會達到颶風程度，持續風速每小時 118 公里或以上。' },
        WCOLD: { name: '寒冷天氣警告', description: '預料本港天氣寒冷，請注意保暖並關顧長者及有需要人士。' },
        WFIRER: { name: '紅色火災危險警告', description: '火災危險性極高，天氣極度乾燥，切勿在郊野生火。' },
        WFIREY: { name: '黃色火災危險警告', description: '火災危險性頗高，請小心防範山火及注意防火。' },
        WFNTSA: { name: '新界北部水浸特別報告', description: '新界北部預料或已錄得大雨，低窪地區可能出現水浸。' },
        WFROST: { name: '霜凍警告', description: '預料新界內陸或高地清晨可能出現地面霜凍。' },
        WHOT: { name: '酷熱天氣警告', description: '本港受酷熱天氣影響，請多補充水分並避免長時間暴曬。' },
        WL: { name: '山泥傾瀉警告', description: '持續大雨可能引致山泥傾瀉，請遠離斜坡及護土牆。' },
        WMSGNL: { name: '強烈季候風信號', description: '本港受強烈季候風影響，陣風或持續風速達強風程度。' },
        WRAINA: { name: '黃色暴雨警告信號', description: '香港廣泛地區已錄得或預料會有每小時雨量超過 30 毫米的大雨。' },
        WRAINB: { name: '黑色暴雨警告信號', description: '香港廣泛地區已錄得或預料會有每小時雨量超過 70 毫米的豪雨，請留在室內安全地方。' },
        WRAINR: { name: '紅色暴雨警告信號', description: '香港廣泛地區已錄得或預料會有每小時雨量超過 50 毫米的大雨，可能引致嚴重水浸。' },
        WTMW: { name: '海嘯警告', description: '強烈地震可能引發影響香港的海嘯，請遠離岸邊及低窪海濱地區。' },
        WTS: { name: '雷暴警告', description: '本港現正或預料會出現雷暴，請避免逗留在空曠戶外地方。' },
      },
    },
    music: {
      cardTitle: '黑膠音樂分享',
      nowPlaying: '正在播放氛圍',
      paused: '已暫停',
      shuffled: '已隨機切換',
      prev: '上一首',
      play: '播放動效',
      pause: '暫停動效',
      next: '下一首',
      shuffle: '隨機一首',
      openYtMusic: 'YouTube Music',
      playlistBtn: '播放清單',
      hidePlaylist: '收起清單',
      trackCount: '首歌曲',
      emptyTitle: '尚未設定歌單',
      emptyDesc: '請於 public/data/setting.json 加入歌曲資料。',
      disabledDesc: '音樂分享功能已於 setting.json 停用。',
    },
    fandom: {
      cardTitle: '追星 / 興趣專區',
      subtitle: 'Fandom & Vibes',
      idleLabel: '(G)I-DLE / i-dle',
      idleDesc: 'Neverland 💜 單曲無限循環',
      equalLoveLabel: '=LOVE',
      equalLoveDesc: '閃耀舞台感 J-Pop 應援',
      openExternal: '前往官方連結',
      lightstickBtn: '應援棒打氣',
      lightstickCountLabel: '已送出應援',
      cheerBtn: '隨機語錄彩蛋',
      cheers: [
        { group: '(G)I-DLE', line: 'Neverland 永遠應援 — 由 I SWAY 到每一個全新舞台 💜', note: 'i-dle 應援時刻' },
        { group: '=LOVE', line: '「君の第3ボタン」— 滿滿閃耀偶像感與治癒旋律 ✨', note: '=LOVE 私心推薦' },
        { group: '(G)I-DLE', line: 'Last Forever：繼續唱、繼續發光，永不褪色。', note: 'I SWAY 必聽曲目' },
        { group: '廣東歌 × 偶像', line: 'ISFP 深夜歌單：Gareth.T、Moon Tang 同 Neverland 💜', note: '+852 深夜單曲循環' },
      ],
    },
    social: {
      cardTitle: '社交連結',
      subtitle: '各平台個人主頁',
      openHint: '經外連安全確認開啟',
      empty: '暫無啟用的社交連結。',
    },
    dcount: {
      cardTitle: '日子倒數器',
      subtitle: '重要里程碑與倒數',
      todayLabel: '就係今日！',
      todaySub: 'D-Day',
      closedLabel: '已結束',
      closedHint: '里程碑已完成',
      annualBadge: '每年重複',
      progressLabel: '進度',
      empty: '暫無倒數事件。',
    },
    externalLink: {
      title: '你即將離開此網站',
      message: '確定要前往以下外部連結嗎？',
      urlLabel: '目標網址',
      virusTotal: '使用 VirusTotal 檢查',
      continue: '繼續前往',
      cancel: '取消',
      close: '關閉',
    },
    announcement: {
      badge: '網站公告',
      expirePrefix: '#到期日:',
      noExpire: 'N/A',
      close: '關閉',
    },
    footer: {
      text: 'Stay with HK🇭🇰 | Hosted on Github',
      bentoBadge: 'Vue 3 · TypeScript · Bento',
    },
  },
}
