import { useApp } from '../context/AppContext'
import { getTodayFocusedSeconds } from '../data/storage'
import { SHOP_ITEMS, expForLevel } from '../types'

interface Props {
  onToast: (msg: string) => void
}

export function GoalsPage({ onToast }: Props) {
  const { state, updateProfile, spendPoints, equipItem } = useApp()
  const { profile, sessions } = state

  const todaySec = getTodayFocusedSeconds(sessions)
  const goalSec = profile.dailyGoalMinutes * 60
  const rate = Math.min(100, Math.round((todaySec / goalSec) * 100))
  const need = expForLevel(profile.level)
  const expRate = Math.min(100, Math.round((profile.exp / need) * 100))

  function buy(id: string, type: 'background' | 'character', cost: number, owned: boolean) {
    if (owned) {
      equipItem(id, type)
      onToast('아이템을 장착했어요')
      return
    }
    const ok = spendPoints(cost, id, type)
    onToast(ok ? '교환 완료! 포인트로 보상을 받았어요' : '포인트가 부족해요')
  }

  return (
    <div className="screen">
      <div className="page-head">
        <h1>목표 & 보상</h1>
        <p>목표를 세우고, 성장의 보상을 받아보세요</p>
      </div>

      <section className="panel panel-hero">
        <div className="section-title" style={{ color: 'rgba(255,255,255,0.75)' }}>
          일일 공부 목표
        </div>
        <div className="goal-progress">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span>
              {Math.floor(todaySec / 60)} / {profile.dailyGoalMinutes}분
            </span>
            <strong>{rate}%</strong>
          </div>
          <div className="bar">
            <i style={{ width: `${rate}%` }} />
          </div>
          <span style={{ fontSize: '0.8rem', opacity: 0.85 }}>
            {rate >= 100 ? '오늘 목표 달성! 포인트가 지급됐어요' : '집중 모드로 목표에 가까워지세요'}
          </span>
        </div>
      </section>

      <section className="panel">
        <div className="section-title">목표 시간 설정</div>
        <div className="field">
          <label htmlFor="goal">하루 목표 (분)</label>
          <input
            id="goal"
            type="number"
            min={30}
            max={600}
            step={10}
            value={profile.dailyGoalMinutes}
            onChange={(e) =>
              updateProfile({
                dailyGoalMinutes: Math.max(30, Math.min(600, Number(e.target.value) || 30)),
              })
            }
          />
        </div>
        <div className="preset-row" style={{ justifyContent: 'flex-start' }}>
          {[60, 120, 180, 240].map((m) => (
            <button
              key={m}
              type="button"
              className={`preset${profile.dailyGoalMinutes === m ? ' active' : ''}`}
              onClick={() => updateProfile({ dailyGoalMinutes: m })}
            >
              {m >= 60 ? `${m / 60}시간` : `${m}분`}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="section-title">경험치 & 레벨</div>
        <div className="exp-row">
          <strong>Lv.{profile.level}</strong>
          <span>
            EXP {profile.exp} / {need}
          </span>
        </div>
        <div className="exp-track">
          <div className="exp-fill" style={{ width: `${expRate}%` }} />
        </div>
        <p style={{ marginTop: 10, fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
          공부 1분당 EXP 2 · 레벨업 시 포인트 +30 · 목표 달성 시 +50
        </p>
        <div style={{ marginTop: 12, fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--warm)' }}>
          보유 포인트 {profile.points}P
        </div>
      </section>

      <section className="panel">
        <div className="section-title">목표 달성 보상 상점</div>
        <div className="shop-grid">
          {SHOP_ITEMS.map((item) => {
            const owned = profile.ownedItems.includes(item.id)
            const equipped =
              item.type === 'background'
                ? profile.equippedBackground === item.id
                : profile.equippedCharacter === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`shop-item${owned ? ' owned' : ''}`}
                onClick={() => buy(item.id, item.type, item.cost, owned)}
              >
                <strong>{item.name}</strong>
                <span>
                  {equipped ? '장착 중' : owned ? '보유 · 탭하여 장착' : `${item.cost}P 교환`}
                </span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
