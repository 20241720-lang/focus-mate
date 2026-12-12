import { format, startOfDay, subDays } from 'date-fns'
import type { AppState, StudySession, UserProfile, AppUsageStat } from '../types'
import { EXP_PER_MINUTE, POINTS_ON_GOAL, POINTS_PER_LEVEL, expForLevel } from '../types'

const STORAGE_KEY = 'focus-mate-v2'

const DEFAULT_PROFILE: UserProfile = {
  nickname: '',
  avatarHue: 168,
  level: 1,
  exp: 0,
  points: 40,
  dailyGoalMinutes: 120,
  defaultTimerMinutes: 25,
  blockNotifications: true,
  notificationsEnabled: true,
  allowedApps: ['카카오톡'],
  ownedItems: ['bg-forest'],
  equippedBackground: 'bg-forest',
  equippedCharacter: '',
  onboardingComplete: false,
}

const DEFAULT_USAGE: AppUsageStat[] = [
  { name: 'YouTube', minutes: 48, category: 'sns' },
  { name: 'Instagram', minutes: 32, category: 'sns' },
  { name: '카카오톡', minutes: 25, category: 'other' },
  { name: '게임', minutes: 18, category: 'game' },
  { name: '학습앱', minutes: 12, category: 'study' },
]

function seedSessions(): StudySession[] {
  const now = new Date()
  const sessions: StudySession[] = []
  for (let i = 0; i < 7; i++) {
    const day = subDays(now, i)
    const count = i === 0 ? 2 : 1 + (i % 2)
    for (let j = 0; j < count; j++) {
      const focused = 20 * 60 + ((i * 7 + j * 11) % 40) * 60
      const distracted = (i * 3 + j * 2) % 8 * 60
      const start = new Date(day)
      start.setHours(9 + j * 3, 10 + i, 0, 0)
      const end = new Date(start.getTime() + (focused + distracted) * 1000)
      sessions.push({
        id: `seed-${i}-${j}`,
        startedAt: start.toISOString(),
        endedAt: end.toISOString(),
        focusedSeconds: focused,
        distractedSeconds: distracted,
        plannedMinutes: Math.round(focused / 60),
      })
    }
  }
  return sessions
}

export function createDefaultState(): AppState {
  return {
    profile: { ...DEFAULT_PROFILE },
    sessions: seedSessions(),
    appUsage: DEFAULT_USAGE.map((u) => ({ ...u })),
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultState()
    const parsed = JSON.parse(raw) as AppState
    const hadOnboardingFlag = typeof parsed.profile?.onboardingComplete === 'boolean'
    return {
      profile: {
        ...DEFAULT_PROFILE,
        ...parsed.profile,
        // 기존 저장 데이터는 온보딩을 이미 지난 것으로 간주
        onboardingComplete: hadOnboardingFlag
          ? Boolean(parsed.profile.onboardingComplete)
          : true,
        nickname: parsed.profile?.nickname?.trim() || '집중러',
      },
      sessions: parsed.sessions?.length ? parsed.sessions : seedSessions(),
      appUsage: parsed.appUsage?.length ? parsed.appUsage : DEFAULT_USAGE,
    }
  } catch {
    return createDefaultState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function todayKey(date = new Date()): string {
  return format(startOfDay(date), 'yyyy-MM-dd')
}

export function getTodayFocusedSeconds(sessions: StudySession[]): number {
  const key = todayKey()
  return sessions
    .filter((s) => todayKey(new Date(s.endedAt)) === key)
    .reduce((sum, s) => sum + s.focusedSeconds, 0)
}

export function applySessionReward(
  profile: UserProfile,
  focusedSeconds: number,
  sessions: StudySession[],
): { profile: UserProfile; goalReached: boolean; leveledUp: boolean } {
  const beforeToday = getTodayFocusedSeconds(sessions)
  const afterToday = beforeToday + focusedSeconds
  const goalSeconds = profile.dailyGoalMinutes * 60
  const goalReached = beforeToday < goalSeconds && afterToday >= goalSeconds

  let exp = profile.exp + Math.floor(focusedSeconds / 60) * EXP_PER_MINUTE
  let level = profile.level
  let points = profile.points + Math.floor(focusedSeconds / 60)
  let leveledUp = false

  if (goalReached) points += POINTS_ON_GOAL

  while (exp >= expForLevel(level)) {
    exp -= expForLevel(level)
    level += 1
    points += POINTS_PER_LEVEL
    leveledUp = true
  }

  return {
    profile: { ...profile, exp, level, points },
    goalReached,
    leveledUp,
  }
}

export const CHEERS = [
  '오늘도 한 걸음, 충분히 잘하고 있어요.',
  '집중은 근육처럼 키울 수 있어요. 시작해볼까요?',
  '작은 세션이 모여 큰 변화를 만듭니다.',
  '지금 이 순간이 가장 중요한 공부 시간이에요.',
  '방해는 잠시, 목표는 선명하게.',
  '어제보다 1분만 더, 그게 성장입니다.',
  '집중메이트가 옆에서 응원하고 있어요!',
]

export function pickCheer(seed = Date.now()): string {
  return CHEERS[seed % CHEERS.length]
}
