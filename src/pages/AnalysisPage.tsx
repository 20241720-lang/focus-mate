import {
  eachDayOfInterval,
  eachMonthOfInterval,
  endOfMonth,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
} from 'date-fns'
import { ko } from 'date-fns/locale'
import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '../context/AppContext'

type Range = 'day' | 'week' | 'month'

export function AnalysisPage() {
  const { state } = useApp()
  const { sessions, appUsage, profile } = state
  const [range, setRange] = useState<Range>('week')

  const chartData = useMemo(() => {
    const now = new Date()
    if (range === 'day') {
      const days = eachDayOfInterval({ start: subDays(now, 6), end: now })
      return days.map((d) => {
        const key = format(d, 'yyyy-MM-dd')
        const mins = sessions
          .filter((s) => format(parseISO(s.endedAt), 'yyyy-MM-dd') === key)
          .reduce((sum, s) => sum + s.focusedSeconds / 60, 0)
        return { label: format(d, 'M/d', { locale: ko }), minutes: Math.round(mins) }
      })
    }
    if (range === 'week') {
      return Array.from({ length: 4 }, (_, i) => {
        const end = subDays(now, i * 7)
        const start = subDays(end, 6)
        const mins = sessions
          .filter((s) => {
            const t = parseISO(s.endedAt)
            return t >= start && t <= end
          })
          .reduce((sum, s) => sum + s.focusedSeconds / 60, 0)
        return {
          label: `${format(startOfWeek(start), 'M/d')}`,
          minutes: Math.round(mins),
        }
      }).reverse()
    }
    const months = eachMonthOfInterval({
      start: startOfMonth(subMonths(now, 5)),
      end: endOfMonth(now),
    })
    return months.map((m) => {
      const key = format(m, 'yyyy-MM')
      const mins = sessions
        .filter((s) => format(parseISO(s.endedAt), 'yyyy-MM') === key)
        .reduce((sum, s) => sum + s.focusedSeconds / 60, 0)
      return { label: format(m, 'M월', { locale: ko }), minutes: Math.round(mins) }
    })
  }, [range, sessions])

  const studyMinsTodayish = useMemo(() => {
    const last7 = subDays(new Date(), 7)
    return Math.round(
      sessions
        .filter((s) => parseISO(s.endedAt) >= last7)
        .reduce((sum, s) => sum + s.focusedSeconds / 60, 0),
    )
  }, [sessions])

  const phoneMins = appUsage.reduce((s, u) => s + u.minutes, 0)
  const maxUsage = Math.max(...appUsage.map((u) => u.minutes), 1)

  const pattern = useMemo(() => {
    const hours = Array.from({ length: 24 }, () => 0)
    const weekdays = Array.from({ length: 7 }, () => 0)
    sessions.forEach((s) => {
      const d = parseISO(s.startedAt)
      hours[d.getHours()] += s.focusedSeconds
      weekdays[d.getDay()] += s.focusedSeconds
    })
    const peakHour = hours.indexOf(Math.max(...hours))
    const dayNames = ['일', '월', '화', '수', '목', '금', '토']
    const weakIdx = weekdays.indexOf(Math.min(...weekdays))
    return { best: peakHour, weak: dayNames[weakIdx] }
  }, [sessions])

  return (
    <div className="screen">
      <div className="page-head">
        <h1>분석</h1>
        <p>공부 기록과 사용 습관을 돌아보세요</p>
      </div>

      <section className="panel">
        <div className="section-title">공부 기록 그래프</div>
        <div className="segment">
          {(
            [
              ['day', '일간'],
              ['week', '주간'],
              ['month', '월간'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={range === id ? 'active' : ''}
              onClick={() => setRange(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(20,32,28,0.06)" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6b7d75' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6b7d75' }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(26,122,109,0.06)' }}
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid rgba(20,32,28,0.08)',
                  fontSize: 12,
                }}
                formatter={(value) => [`${value}분`, '공부']}
              />
              <Bar dataKey="minutes" fill="#1a7a6d" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="panel">
        <div className="section-title">스마트폰 사용 분석</div>
        {appUsage
          .slice()
          .sort((a, b) => b.minutes - a.minutes)
          .map((u) => (
            <div key={u.name} className="usage-row">
              <div className="usage-name">{u.name}</div>
              <div className="usage-track">
                <div
                  className="usage-fill"
                  style={{
                    width: `${(u.minutes / maxUsage) * 100}%`,
                    background:
                      u.category === 'study'
                        ? '#1a7a6d'
                        : u.category === 'game'
                          ? '#c2410c'
                          : u.category === 'sns'
                            ? '#d97706'
                            : '#64748b',
                  }}
                />
              </div>
              <div className="usage-mins">{u.minutes}m</div>
            </div>
          ))}
        <div className="insight">
          최근 7일 공부 {studyMinsTodayish}분 · 앱 사용(샘플) {phoneMins}분
          {studyMinsTodayish >= phoneMins
            ? ' — 공부 비중이 사용 시간보다 높아요. 잘하고 있어요!'
            : ' — 공부 시간보다 앱 사용이 많아요. 집중 모드로 균형을 맞춰보세요.'}
        </div>
      </section>

      <section className="panel">
        <div className="section-title">공부 패턴 분석</div>
        <p style={{ fontSize: '0.9rem', lineHeight: 1.55, color: 'var(--ink-soft)' }}>
          가장 집중이 잘 되는 시간대는{' '}
          <strong style={{ color: 'var(--accent-deep)' }}>{pattern.best}시 전후</strong>예요.
          상대적으로 공부가 부족한 요일은{' '}
          <strong style={{ color: 'var(--warm)' }}>{pattern.weak}요일</strong>입니다.
          일일 목표 {profile.dailyGoalMinutes}분을 기준으로 약한 요일에 짧은 세션을 추가해보세요.
        </p>
      </section>
    </div>
  )
}
