import { useEffect, useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { AppProvider, useApp } from './context/AppContext'
import { AnalysisPage } from './pages/AnalysisPage'
import { FocusPage } from './pages/FocusPage'
import { GoalsPage } from './pages/GoalsPage'
import { HomePage } from './pages/HomePage'
import { MyPage } from './pages/MyPage'
import { OnboardingPage } from './pages/OnboardingPage'
import type { TabId } from './types'

function Toast({ message }: { message: string }) {
  return <div className="toast">{message}</div>
}

function AppInner() {
  const { state } = useApp()
  const [tab, setTab] = useState<TabId>('home')
  const [toast, setToast] = useState<string | null>(null)
  const onboarded = state.profile.onboardingComplete

  function showToast(msg: string) {
    setToast(msg)
  }

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 2400)
    return () => window.clearTimeout(t)
  }, [toast])

  const bgClass = state.profile.equippedBackground

  return (
    <div className="app-shell">
      <div className="phone">
        <div className={`phone-bg ${bgClass}`} />
        <div className="phone-content">
          {toast && <Toast message={toast} />}
          {!onboarded ? (
            <OnboardingPage />
          ) : (
            <>
              {tab === 'home' && <HomePage />}
              {tab === 'focus' && <FocusPage onToast={showToast} />}
              {tab === 'analysis' && <AnalysisPage />}
              {tab === 'goals' && <GoalsPage onToast={showToast} />}
              {tab === 'mypage' && <MyPage onToast={showToast} />}
              <BottomNav active={tab} onChange={setTab} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  )
}
