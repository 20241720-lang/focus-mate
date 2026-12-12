import { useCallback, useEffect, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { DISTRACTING_APPS } from '../types'

interface Props {
  onToast: (msg: string) => void
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function FocusPage({ onToast }: Props) {
  const { state, addSession, updateProfile, toggleAllowedApp } = useApp()
  const { profile } = state

  const [planned, setPlanned] = useState(profile.defaultTimerMinutes)
  const [remaining, setRemaining] = useState(profile.defaultTimerMinutes * 60)
  const [running, setRunning] = useState(false)
  const [focusedAccum, setFocusedAccum] = useState(0)
  const [distractAccum, setDistractAccum] = useState(0)
  const [isFocused, setIsFocused] = useState(true)
  const [checking, setChecking] = useState(false)

  const focusedRef = useRef(true)
  const focusedAccumRef = useRef(0)
  const distractAccumRef = useRef(0)
  const remainingRef = useRef(remaining)
  const plannedRef = useRef(planned)
  const blockRef = useRef(profile.blockNotifications)

  useEffect(() => {
    focusedRef.current = isFocused
  }, [isFocused])

  useEffect(() => {
    remainingRef.current = remaining
  }, [remaining])

  useEffect(() => {
    plannedRef.current = planned
  }, [planned])

  useEffect(() => {
    blockRef.current = profile.blockNotifications
  }, [profile.blockNotifications])

  const finishSession = useCallback(
    (auto = false) => {
      setRunning(false)

      const finalFocused = focusedAccumRef.current
      const finalDistract = distractAccumRef.current

      if (finalFocused + finalDistract < 5) {
        setRemaining(plannedRef.current * 60)
        remainingRef.current = plannedRef.current * 60
        focusedAccumRef.current = 0
        distractAccumRef.current = 0
        setFocusedAccum(0)
        setDistractAccum(0)
        onToast('세션이 너무 짧아 저장하지 않았어요')
        return
      }

      const now = new Date()
      const started = new Date(now.getTime() - (finalFocused + finalDistract) * 1000)
      const result = addSession({
        startedAt: started.toISOString(),
        endedAt: now.toISOString(),
        focusedSeconds: Math.max(0, finalFocused),
        distractedSeconds: Math.max(0, finalDistract),
        plannedMinutes: plannedRef.current,
      })

      setRemaining(plannedRef.current * 60)
      remainingRef.current = plannedRef.current * 60
      focusedAccumRef.current = 0
      distractAccumRef.current = 0
      setFocusedAccum(0)
      setDistractAccum(0)
      setIsFocused(true)

      if (result.leveledUp) onToast('레벨업! 보상이 지급됐어요')
      else if (result.goalReached) onToast('오늘의 목표를 달성했어요!')
      else onToast(auto ? '타이머가 종료됐어요. 수고했어요!' : '세션을 저장했어요')
    },
    [addSession, onToast],
  )

  useEffect(() => {
    if (!running) return

    const tick = window.setInterval(() => {
      if (focusedRef.current) {
        focusedAccumRef.current += 1
        setFocusedAccum(focusedAccumRef.current)
      } else {
        distractAccumRef.current += 1
        setDistractAccum(distractAccumRef.current)
      }

      const next = remainingRef.current - 1
      remainingRef.current = next
      setRemaining(next)

      if (next <= 0) {
        window.clearInterval(tick)
        finishSession(true)
      }
    }, 1000)

    const check = window.setInterval(() => {
      setChecking(true)
      const focusChance = blockRef.current ? 0.82 : 0.55
      const nextFocused = Math.random() < focusChance
      focusedRef.current = nextFocused
      setIsFocused(nextFocused)
      window.setTimeout(() => setChecking(false), 600)
    }, 12000)

    return () => {
      window.clearInterval(tick)
      window.clearInterval(check)
    }
  }, [running, finishSession])

  function selectPreset(m: number) {
    if (running) return
    setPlanned(m)
    setRemaining(m * 60)
    remainingRef.current = m * 60
    updateProfile({ defaultTimerMinutes: m })
  }

  function start() {
    if (remaining <= 0) {
      setRemaining(planned * 60)
      remainingRef.current = planned * 60
      focusedAccumRef.current = 0
      distractAccumRef.current = 0
      setFocusedAccum(0)
      setDistractAccum(0)
    }
    setRunning(true)
    setIsFocused(true)
    focusedRef.current = true
    onToast('집중 모드를 시작했어요')
  }

  function pause() {
    setRunning(false)
  }

  const totalPlanned = planned * 60
  const progress = Math.max(0, Math.min(1, 1 - remaining / Math.max(1, totalPlanned)))
  const r = 95
  const c = 2 * Math.PI * r
  const offset = c * (1 - progress)
  const mins = Math.floor(remaining / 60)
  const secs = remaining % 60

  return (
    <div className="screen">
      <div className="page-head">
        <h1>집중 모드</h1>
        <p>시간을 정하고, 방해를 줄이며 몰입하세요</p>
      </div>

      <section className="panel">
        <div className="timer-display">
          <div className="timer-ring">
            <svg viewBox="0 0 220 220">
              <circle className="track" cx="110" cy="110" r={r} />
              <circle
                className="progress"
                cx="110"
                cy="110"
                r={r}
                strokeDasharray={c}
                strokeDashoffset={offset}
              />
            </svg>
            <div className="timer-center">
              <div>
                <strong>
                  {pad(mins)}:{pad(secs)}
                </strong>
                <span className={checking ? 'check-pulse' : undefined}>
                  {running ? (isFocused ? '집중 중' : '주의 분산 감지') : '준비 완료'}
                </span>
              </div>
            </div>
          </div>

          <div className="preset-row">
            {[25, 50, 90].map((m) => (
              <button
                key={m}
                type="button"
                className={`preset${planned === m ? ' active' : ''}`}
                onClick={() => selectPreset(m)}
                disabled={running}
              >
                {m}분
              </button>
            ))}
          </div>

          <div className="btn-row">
            {!running ? (
              <button type="button" className="btn btn-primary" onClick={start}>
                시작
              </button>
            ) : (
              <button type="button" className="btn btn-ghost" onClick={pause}>
                일시정지
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => finishSession(false)}
              disabled={!running && focusedAccum + distractAccum < 5}
            >
              종료
            </button>
          </div>

          <div className="status-bar">
            <div className="status-pill focus">
              <label>집중 시간</label>
              <strong>
                {Math.floor(focusedAccum / 60)}:{pad(focusedAccum % 60)}
              </strong>
            </div>
            <div className="status-pill distract">
              <label>방해 시간</label>
              <strong>
                {Math.floor(distractAccum / 60)}:{pad(distractAccum % 60)}
              </strong>
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-title">방해 앱 알림 차단</div>
        <div className="toggle-row">
          <div>
            <strong>알림 차단</strong>
            <span>SNS·게임 등 방해 알림을 막아요</span>
          </div>
          <button
            type="button"
            className={`switch${profile.blockNotifications ? ' on' : ''}`}
            onClick={() => updateProfile({ blockNotifications: !profile.blockNotifications })}
            aria-pressed={profile.blockNotifications}
          >
            <i />
          </button>
        </div>
        <div className="section-title" style={{ marginTop: 14 }}>
          허용 앱 설정
        </div>
        <div className="chip-wrap">
          {DISTRACTING_APPS.map((app) => (
            <button
              key={app}
              type="button"
              className={`chip${profile.allowedApps.includes(app) ? ' selected' : ''}`}
              onClick={() => toggleAllowedApp(app)}
            >
              {app}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="section-title">집중 상태 점검</div>
        <p style={{ fontSize: '0.88rem', color: 'var(--ink-soft)', lineHeight: 1.55 }}>
          세션 중 주기적으로 집중 여부를 확인해요. 분산이 감지되면 방해 시간으로 기록됩니다.
          {profile.blockNotifications
            ? ' 알림 차단이 켜져 있어 집중 유지에 유리합니다.'
            : ' 알림 차단을 켜면 집중 유지에 도움이 됩니다.'}
        </p>
      </section>
    </div>
  )
}
