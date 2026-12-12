import { useApp } from '../context/AppContext'
import { expForLevel } from '../types'

interface Props {
  onToast: (msg: string) => void
}

export function MyPage({ onToast }: Props) {
  const { state, updateProfile, resetDemoData } = useApp()
  const { profile } = state
  const need = expForLevel(profile.level)

  return (
    <div className="screen">
      <div className="page-head">
        <h1>마이페이지</h1>
        <p>프로필과 앱 설정을 관리해요</p>
      </div>

      <section className="panel">
        <div className="section-title">내 정보</div>
        <div className="profile-head">
          <div
            className="avatar"
            style={{
              background: `linear-gradient(145deg, hsl(${profile.avatarHue} 45% 42%), hsl(${profile.avatarHue} 50% 28%))`,
            }}
          >
            {profile.nickname.slice(0, 1)}
          </div>
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: '1.1rem' }}>{profile.nickname}</strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: 4 }}>
              Lv.{profile.level} · EXP {profile.exp}/{need} · {profile.points}P
            </div>
          </div>
        </div>
        <div className="field" style={{ marginTop: 16 }}>
          <label htmlFor="nick">닉네임</label>
          <input
            id="nick"
            value={profile.nickname}
            maxLength={12}
            onChange={(e) => updateProfile({ nickname: e.target.value || '집중러' })}
          />
        </div>
        <div className="field">
          <label htmlFor="hue">프로필 색상</label>
          <input
            id="hue"
            type="range"
            min={0}
            max={360}
            value={profile.avatarHue}
            onChange={(e) => updateProfile({ avatarHue: Number(e.target.value) })}
          />
        </div>
      </section>

      <section className="panel">
        <div className="section-title">설정</div>
        <div className="toggle-row">
          <div>
            <strong>알림</strong>
            <span>목표·세션 관련 알림</span>
          </div>
          <button
            type="button"
            className={`switch${profile.notificationsEnabled ? ' on' : ''}`}
            onClick={() =>
              updateProfile({ notificationsEnabled: !profile.notificationsEnabled })
            }
            aria-pressed={profile.notificationsEnabled}
          >
            <i />
          </button>
        </div>
        <div className="toggle-row">
          <div>
            <strong>기본 집중 시간</strong>
            <span>집중 모드 기본값</span>
          </div>
          <select
            value={profile.defaultTimerMinutes}
            onChange={(e) => updateProfile({ defaultTimerMinutes: Number(e.target.value) })}
            style={{
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              background: 'var(--paper)',
            }}
          >
            {[25, 50, 90].map((m) => (
              <option key={m} value={m}>
                {m}분
              </option>
            ))}
          </select>
        </div>
        <div className="toggle-row">
          <div>
            <strong>방해 알림 차단 (기본)</strong>
            <span>집중 모드 시작 시 적용</span>
          </div>
          <button
            type="button"
            className={`switch${profile.blockNotifications ? ' on' : ''}`}
            onClick={() =>
              updateProfile({ blockNotifications: !profile.blockNotifications })
            }
            aria-pressed={profile.blockNotifications}
          >
            <i />
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="section-title">도움말 / 문의</div>
        <p style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--ink-soft)' }}>
          <strong>사용 가이드</strong>
          <br />
          1) 홈에서 오늘 요약과 응원 메시지를 확인해요.
          <br />
          2) 집중 모드에서 타이머를 돌리고 방해 앱을 차단해요.
          <br />
          3) 분석에서 패턴을 보고, 목표·보상에서 성장을 확인해요.
          <br />
          <br />
          문의: support@focusmate.app
        </p>
        <button
          type="button"
          className="btn btn-ghost btn-block"
          style={{ marginTop: 12 }}
          onClick={() => {
            resetDemoData()
            onToast('데모 데이터를 초기화했어요')
          }}
        >
          데모 데이터 초기화
        </button>
      </section>
    </div>
  )
}
