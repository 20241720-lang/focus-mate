import { useState, type FormEvent } from 'react'
import { useApp } from '../context/AppContext'

const SUGGESTIONS = ['집중러', '열정러', '공부메이트', '몰입러']

export function OnboardingPage() {
  const { completeOnboarding } = useApp()
  const [nickname, setNickname] = useState('')
  const [hue, setHue] = useState(168)
  const trimmed = nickname.trim()
  const canSubmit = trimmed.length >= 1 && trimmed.length <= 12

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    completeOnboarding(trimmed, hue)
  }

  return (
    <div className="screen onboarding-screen">
      <div className="onboarding-hero">
        <p className="onboarding-eyebrow">Study Focus Companion</p>
        <h1 className="brand onboarding-brand">
          집중메이트
          <span>함께 몰입하는 공부 습관</span>
        </h1>
      </div>

      <form className="panel onboarding-panel" onSubmit={handleSubmit}>
        <div className="section-title">닉네임 설정</div>
        <p className="onboarding-desc">
          앱에서 불릴 이름을 정해 주세요. 나중에 마이페이지에서 바꿀 수 있어요.
        </p>

        <div className="profile-head" style={{ marginBottom: 16 }}>
          <div
            className="avatar"
            style={{
              background: `linear-gradient(145deg, hsl(${hue} 45% 42%), hsl(${hue} 50% 28%))`,
            }}
          >
            {(trimmed || '?').slice(0, 1)}
          </div>
          <div>
            <strong style={{ fontSize: '1.05rem' }}>{trimmed || '닉네임'}</strong>
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: 4 }}>
              프로필 미리보기
            </div>
          </div>
        </div>

        <div className="field">
          <label htmlFor="onboard-nick">닉네임</label>
          <input
            id="onboard-nick"
            value={nickname}
            maxLength={12}
            autoFocus
            placeholder="예: 집중러"
            onChange={(e) => setNickname(e.target.value)}
          />
        </div>

        <div className="chip-wrap" style={{ marginBottom: 14 }}>
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" className="chip" onClick={() => setNickname(s)}>
              {s}
            </button>
          ))}
        </div>

        <div className="field">
          <label htmlFor="onboard-hue">프로필 색상</label>
          <input
            id="onboard-hue"
            type="range"
            min={0}
            max={360}
            value={hue}
            onChange={(e) => setHue(Number(e.target.value))}
          />
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={!canSubmit}>
          시작하기
        </button>
      </form>
    </div>
  )
}
