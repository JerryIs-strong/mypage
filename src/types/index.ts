export type ThemeMode = 'dark' | 'light'
export type AccentTheme = 'classic' | 'idle-purple' | 'fintech-blue'
export type LocaleCode = 'mixed' | 'zh-HK'
export type WarningSignStyle = 'morden' | 'original'

export type ProfileTagItem = {
  name: string
  icon?: string
}

export type ProfileTag = string | ProfileTagItem

export type MusicTrack = {
  name: string
  artist: string
  album?: string
  url: string
}

export type SocialLink = {
  enable: boolean
  name: string
  icon: {
    type: 'fontawesome' | 'auto'
    fontawesome?: string
  }
  url: string
  target?: string
}

export type NavExternalLink = {
  name: string
  url: string
  icon?: string
}

export type GreetingSettings = {
  morning?: string
  afternoon?: string
  evening?: string
  night?: string
}

export interface SiteSetting {
  profile: {
    website_name: string
    name?: string
    subtitle: string
    tags: ProfileTag[]
    icon: {
      url: string
    }
    favicon: {
      default: string
    }
  }
  SEO?: {
    description?: string
    language?: string
    google_verification?: string | boolean
  }
  display: {
    background?: {
      enable?: boolean
      url: string
    }
    title?: {
      method?: 'greeting' | string
      advanced_setting?: GreetingSettings
    }
    nav?: {
      custome_page_icon?: Record<string, string>
      external_link?: NavExternalLink[]
    }
    share?: {
      enable?: boolean
      music?: {
        enable?: boolean
        music_data?: MusicTrack[]
      }
    }
    blur?: boolean
    theme?: string
  }
  links: SocialLink[]
  debug?: boolean
  plugins?: {
    list?: string[]
  }
}

export interface DCountEvent {
  name: string
  type: 'DC' | 'Annually'
  start_date: string
  end_date?: string
}

export interface DCountResponse {
  data: DCountEvent[]
}

export interface DCountComputed {
  raw: DCountEvent
  label: string
  isAnnual: boolean
  isClosed: boolean
  isToday: boolean
  dayCount: number
  progress: number | null
  dateRangeText: string
}

export interface AnnouncementButton {
  text: string
  link: string
  color?: string
}

export interface AnnouncementConfig {
  enable: boolean
  expireDate: string | false
  title: string
  content: string
  button?: AnnouncementButton
  picture?: string
}

export interface AnnouncementFile {
  announce: AnnouncementConfig
}

export interface HkoTemperatureReading {
  place: string
  value: number
  unit: string
}

export interface HkoHumidityReading {
  place: string
  value: number
  unit: string
}

export interface HkoRhrreadResponse {
  temperature?: {
    data: HkoTemperatureReading[]
    recordTime?: string
  }
  humidity?: {
    data: HkoHumidityReading[]
    recordTime?: string
  }
  icon?: number[]
  iconUpdateTime?: string
  warningMessage?: string[] | string
  updateTime?: string
}

export interface HkoWarningItem {
  name: string
  code: string
  actionCode: string
  issueTime: string
  updateTime: string
  subtype?: string
  contents?: string[]
}

export type HkoWarnsumMap = Record<string, HkoWarningItem>

export interface HkoWarningInfoDetail {
  warningStatementCode?: string
  subtype?: string
  contents?: string[]
  updateTime?: string
}

export interface HkoWarningInfoResponse {
  details?: HkoWarningInfoDetail[]
}

export type TagId = 'HKSYU' | 'FinTech' | 'ISFP' | '852' | string

export type HkoWarningCode =
  | 'TC1'
  | 'TC3'
  | 'TC8NE'
  | 'TC8NW'
  | 'TC8SE'
  | 'TC8SW'
  | 'TC9'
  | 'TC10'
  | 'WCOLD'
  | 'WFIRER'
  | 'WFIREY'
  | 'WFNTSA'
  | 'WFROST'
  | 'WHOT'
  | 'WL'
  | 'WMSGNL'
  | 'WRAINA'
  | 'WRAINB'
  | 'WRAINR'
  | 'WTMW'
  | 'WTS'
