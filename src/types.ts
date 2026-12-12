export interface StudySession {
  id: string
  startedAt: string
  endedAt: string
  focusedSeconds: number
  distractedSeconds: number
  plannedMinutes: number
}

export interface UserProfile {
  nickname: string
  avatarHue: number
  level: number
  exp: number
  points: number
  dailyGoalMinutes: number
  defaultTimerMinutes: number
  blockNotifications: boolean
  notificationsEnabled: boolean
  allowedApps: string[]
  ownedItems: string[]
  equippedBackground: string
  equippedCharacter: string
  onboardingComplete: boolean
}

export interface AppUsageStat {
  name: string
  minutes: number
  category: 'sns' | 'game' | 'study' | 'other'
}

export interface AppState {
  profile: UserProfile
  sessions: StudySession[]
  appUsage: AppUsageStat[]
}

export type TabId = 'home' | 'focus' | 'analysis' | 'goals' | 'mypage'

export const DISTRACTING_APPS = [
  'Instagram',
  'YouTube',
  'TikTok',
  '카카오톡',
  '게임',
  'Twitter',
] as const

export const SHOP_ITEMS = [
  { id: 'bg-forest', name: '숲 배경', type: 'background' as const, cost: 80 },
  { id: 'bg-ocean', name: '바다 배경', type: 'background' as const, cost: 100 },
  { id: 'bg-night', name: '밤하늘 배경', type: 'background' as const, cost: 120 },
  { id: 'char-owl', name: '올빼미 친구', type: 'character' as const, cost: 150 },
  { id: 'char-fox', name: '여우 친구', type: 'character' as const, cost: 180 },
  { id: 'char-cat', name: '고양이 친구', type: 'character' as const, cost: 200 },
]

export const EXP_PER_MINUTE = 2
export const POINTS_ON_GOAL = 50
export const POINTS_PER_LEVEL = 30

export function expForLevel(level: number): number {
  return 100 + (level - 1) * 40
}
