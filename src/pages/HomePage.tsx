import { format, parseISO } from 'date-fns'
import { ko } from 'date-fns/locale'
import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { getTodayFocusedSeconds, pickCheer } from '../data/storage'

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}시간 ${m}분`
  return `${m}분`
}

export function HomePage() {
  const { state } = useApp()
  const { profile, sessions } = state

  const todaySec = getTodayFocusedSeconds(sessions)
  const goalSec = profile.dailyGoalMinutes * 60
  const rate = Math.min(100, Math.round((todaySec / goalSec) * 100))
  const remain = Math.max(0, goalSec - todaySec)
  const cheer = useMemo(() => pickCheer(new Date().getDate() + profile.level), [profile.level])

  const recent = sessions.slice(0, 5)

  const charLabel =
    profile.equippedCharacter === 'char-owl'
      ? '올빼미 친구'
      : profile.equippedCharacter === 'char-fox'
        ? '여우 친구'
        : profile.equippedCharacter === 'char-cat'
          ? '고양이 친구'
          : null

  return (
    <div className="screen">
      <div className="brand-row">
        <div className="brand">
          집중메이트
          <span>공부 집중 · 습관 관리</span>
        </div>
        <div className="level-chip">Lv.{profile.level}</div>
      </div>

      <section className="panel panel-hero">
        <div className="section-title" style={{ color: 'rgba(255,255,255,0.75)', marginBottom: 6 }}>
          오늘의 요약
        </div>
        <div className="summary-grid">
          <div className="summary-metric">
            <label>오늘 공부 시간</label>
            <strong>{formatDuration(todaySec)}</strong>
          </div>
          <div className="summary-metric">
            <label>목표 달성률</label>
            <strong>{rate}%</strong>
          </div>
          <div className="summary-metric">
            <label>남은 시간</label>
            <strong>{formatDuration(remain)}</strong>
          </div>
          <div className="summary-metric">
            <label>일일 목표</label>
            <strong>{profile.dailyGoalMinutes}분</strong>
          </div>
        </div>
        {charLabel && <div className="character-badge">함께하는 {charLabel}</div>}
      </section>

      <section className="panel">
        <div className="section-title">응원 메시지</div>
        <div className="cheer">
          <div className="cheer-mark">!</div>
          <p>{cheer}</p>
        </div>
      </section>

      <section className="panel">
        <div className="section-title">최근 집중 기록</div>
        <ul className="session-list">
          {recent.length === 0 && <li className="session-item"><strong>아직 기록이 없어요</strong></li>}
          {recent.map((s) => (
            <li key={s.id} className="session-item">
              <div>
                <strong>{formatDuration(s.focusedSeconds)} 집중</strong>
                <span>
                  {format(parseISO(s.startedAt), 'M월 d일 (EEE) HH:mm', { locale: ko })}
                  {s.distractedSeconds > 0 && ` · 방해 ${Math.round(s.distractedSeconds / 60)}분`}
                </span>
              </div>
              <div className="session-mins">{Math.round(s.focusedSeconds / 60)}m</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
