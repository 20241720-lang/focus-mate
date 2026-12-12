import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  applySessionReward,
  loadState,
  saveState,
} from '../data/storage'
import type { AppState, StudySession, UserProfile } from '../types'

interface AppContextValue {
  state: AppState
  updateProfile: (patch: Partial<UserProfile>) => void
  completeOnboarding: (nickname: string, avatarHue?: number) => void
  addSession: (session: Omit<StudySession, 'id'>) => {
    goalReached: boolean
    leveledUp: boolean
  }
  spendPoints: (cost: number, itemId: string, type: 'background' | 'character') => boolean
  equipItem: (itemId: string, type: 'background' | 'character') => void
  toggleAllowedApp: (app: string) => void
  resetDemoData: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState())

  useEffect(() => {
    saveState(state)
  }, [state])

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }))
  }, [])

  const completeOnboarding = useCallback((nickname: string, avatarHue = 168) => {
    const cleaned = nickname.trim().slice(0, 12)
    if (!cleaned) return
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        nickname: cleaned,
        avatarHue,
        onboardingComplete: true,
      },
    }))
  }, [])

  const addSession = useCallback((session: Omit<StudySession, 'id'>) => {
    let result = { goalReached: false, leveledUp: false }
    setState((prev) => {
      const full: StudySession = {
        ...session,
        id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      }
      const reward = applySessionReward(prev.profile, session.focusedSeconds, prev.sessions)
      result = { goalReached: reward.goalReached, leveledUp: reward.leveledUp }
      return {
        ...prev,
        profile: reward.profile,
        sessions: [full, ...prev.sessions],
      }
    })
    return result
  }, [])

  const spendPoints = useCallback(
    (cost: number, itemId: string, type: 'background' | 'character') => {
      let ok = false
      setState((prev) => {
        if (prev.profile.points < cost || prev.profile.ownedItems.includes(itemId)) {
          return prev
        }
        ok = true
        const owned = [...prev.profile.ownedItems, itemId]
        return {
          ...prev,
          profile: {
            ...prev.profile,
            points: prev.profile.points - cost,
            ownedItems: owned,
            equippedBackground:
              type === 'background' ? itemId : prev.profile.equippedBackground,
            equippedCharacter:
              type === 'character' ? itemId : prev.profile.equippedCharacter,
          },
        }
      })
      return ok
    },
    [],
  )

  const equipItem = useCallback((itemId: string, type: 'background' | 'character') => {
    setState((prev) => {
      if (!prev.profile.ownedItems.includes(itemId)) return prev
      return {
        ...prev,
        profile: {
          ...prev.profile,
          equippedBackground:
            type === 'background' ? itemId : prev.profile.equippedBackground,
          equippedCharacter:
            type === 'character' ? itemId : prev.profile.equippedCharacter,
        },
      }
    })
  }, [])

  const toggleAllowedApp = useCallback((app: string) => {
    setState((prev) => {
      const has = prev.profile.allowedApps.includes(app)
      return {
        ...prev,
        profile: {
          ...prev.profile,
          allowedApps: has
            ? prev.profile.allowedApps.filter((a) => a !== app)
            : [...prev.profile.allowedApps, app],
        },
      }
    })
  }, [])

  const resetDemoData = useCallback(() => {
    localStorage.removeItem('focus-mate-v2')
    setState(loadState())
  }, [])

  const value = useMemo(
    () => ({
      state,
      updateProfile,
      completeOnboarding,
      addSession,
      spendPoints,
      equipItem,
      toggleAllowedApp,
      resetDemoData,
    }),
    [
      state,
      updateProfile,
      completeOnboarding,
      addSession,
      spendPoints,
      equipItem,
      toggleAllowedApp,
      resetDemoData,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
