import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, CheckCircle, ChevronRight, Clock, Target, Trophy } from 'lucide-react'
import { useStore } from '../store'
import { formatGreeting, formatTodayDate, formatDuration } from '../utils/format'

const Home = () => {
  const navigate = useNavigate()
  const [quickInput, setQuickInput] = useState('')
  const {
    knowledgeStack,
    getRecommended,
    getPendingCount,
    getMasteredCount,
    getTodayMasteredCount,
    addKnowledgePoint,
    markMastered,
    currentSessionId,
    getActiveBatch,
    getTotalStudyTime,
    completedPomodorosToday,
    planningMode,
  } = useStore()

  const recommended = getRecommended()
  const pendingCount = getPendingCount()
  const masteredCount = getMasteredCount()
  const todayMastered = getTodayMasteredCount()
  const activeBatch = getActiveBatch()
  const totalStudyTime = getTotalStudyTime()

  const activePoints = knowledgeStack.filter(
    (p) => p.status === 'pending' || p.status === 'learning'
  )
  const displayQueue = planningMode === 'FIFO' ? activePoints : [...activePoints].reverse()
  const planningModeLabel = planningMode === 'FIFO' ? 'FIFO队列' : planningMode === 'DFS' ? 'FILO栈式' : 'FILO批次'
  const hasActiveSession = currentSessionId !== null

  const handleQuickAdd = () => {
    if (!quickInput.trim()) return
    addKnowledgePoint({
      title: quickInput.trim(),
      subject: '默认',
      difficulty: 'medium',
    })
    setQuickInput('')
  }

  const handleStartSession = () => {
    navigate('/create-session')
  }

  const progress =
    activePoints.length > 0
      ? Math.round(((activePoints.length - pendingCount + masteredCount) / (activePoints.length + masteredCount)) * 100)
      : 0

  const recentThoughts = knowledgeStack
    .filter((p) => p.thought && p.thought.length > 0)
    .slice(0, 2)

  return (
    <main className="pb-[160px]">
      <section className="px-4 safe-top pb-3">
        <div className="flex items-start justify-between gap-4">
          <h1
            className="font-heading font-bold leading-[1.12] text-foreground tracking-[-0.035em]"
            style={{ fontSize: '34px' }}
          >
            {formatGreeting()}，
            <br />
            开始学习吧
          </h1>
          <img
            src="/stack-icon.png"
            alt="压栈学习"
            className="mt-1 h-16 w-16 rounded-[18px] object-contain shadow-[0_10px_24px_rgba(31,35,47,0.12)]"
          />
        </div>
        <p className="body-sm mt-1">{formatTodayDate()}</p>
      </section>

      <section className="px-4 pb-4">
        <div className="grid grid-cols-3 gap-3">
          <div
            className="rounded-[24px] p-3 flex flex-col gap-2 relative overflow-hidden"
            style={{
              background: 'rgba(0, 122, 255, 0.10)',
              border: '1px solid rgba(0, 122, 255, 0.12)',
            }}
          >
            <div
              className="w-9 h-9 rounded-[14px] flex items-center justify-center"
              style={{ background: 'rgba(0, 122, 255, 0.12)' }}
            >
              <Clock size={18} style={{ color: 'var(--status-primary-default)' }} />
            </div>
            <div>
              <p className="text-[12px] mb-1" style={{ color: 'var(--text-secondary)' }}>学习时长</p>
              <p
                className="metric-num text-lg"
                style={{
                  color: 'var(--status-primary-default)',
                  lineHeight: '1.2',
                }}
              >
                {formatDuration(totalStudyTime)}
              </p>
            </div>
          </div>
          <div
            className="rounded-[24px] p-3 flex flex-col gap-2 relative overflow-hidden"
            style={{
              background: 'rgba(255, 159, 10, 0.12)',
              border: '1px solid rgba(255, 159, 10, 0.14)',
            }}
          >
            <div
              className="w-9 h-9 rounded-[14px] flex items-center justify-center"
              style={{ background: 'rgba(255, 159, 10, 0.14)' }}
            >
              <Target size={18} style={{ color: 'var(--status-alert-default)' }} />
            </div>
            <div>
              <p className="text-[12px] mb-1" style={{ color: 'var(--text-secondary)' }}>今日番茄</p>
              <p
                className="metric-num text-lg"
                style={{
                  color: 'var(--status-alert-default)',
                  lineHeight: '1.2',
                }}
              >
                {completedPomodorosToday}<span className="text-sm font-medium">个</span>
              </p>
            </div>
          </div>
          <div
            className="rounded-[24px] p-3 flex flex-col gap-2 relative overflow-hidden"
            style={{
              background: 'rgba(52, 199, 89, 0.12)',
              border: '1px solid rgba(52, 199, 89, 0.14)',
            }}
          >
            <div
              className="w-9 h-9 rounded-[14px] flex items-center justify-center"
              style={{ background: 'rgba(52, 199, 89, 0.14)' }}
            >
              <Trophy size={18} style={{ color: 'var(--status-success-default)' }} />
            </div>
            <div>
              <p className="text-[12px] mb-1" style={{ color: 'var(--text-secondary)' }}>已掌握</p>
              <p
                className="metric-num text-lg"
                style={{
                  color: 'var(--status-success-default)',
                  lineHeight: '1.2',
                }}
              >
                {masteredCount}<span className="text-sm font-medium">个</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {hasActiveSession || recommended ? (
        <section className="px-4 pb-4">
          <div className="ds-card">
            <div className="flex items-center justify-between mb-3">
              <span className="heading-xs" style={{ color: 'var(--text-tertiary)' }}>
                {hasActiveSession ? '正在学习' : '推荐学习'}
              </span>
              <span className="ds-tag ds-tag--brand">
                {planningModeLabel}
              </span>
            </div>

            {recommended ? (
              <>
                <h2 className="font-medium text-sm text-foreground mb-2 truncate">
                  {recommended.title}
                </h2>

                <div className="flex items-center gap-3 mb-3 body-xs">
                  <span>还剩 {pendingCount} 个待掌握</span>
                  <span style={{ color: 'var(--text-tertiary)' }}>·</span>
                  <span>今日已掌握 {todayMastered} 个</span>
                </div>

                <div className="ds-progress ds-progress--brand mb-4">
                  <div
                    className="ds-progress__bar"
                    style={{ width: `${progress || 33}%` }}
                  ></div>
                </div>

                <div className="flex items-center gap-2 mb-4 overflow-x-auto no-scrollbar pb-1">
                  <div className="queue-item--current">
                    <CheckCircle size={20} style={{ color: 'var(--bg-brand)' }} />
                  </div>
                  {displayQueue.slice(1, 8).map((_, i) => (
                    <div key={i} className="queue-item--pending">
                      <span className="font-metric text-[12px] text-text-tertiary">
                        {i + 2}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2" style={{ minWidth: 0 }}>
                  <div className="ds-input flex-1" style={{ minWidth: 0 }}>
                    <input
                      type="text"
                      placeholder="输入不会的内容..."
                      value={quickInput}
                      onChange={(e) => setQuickInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleQuickAdd()}
                    />
                  </div>
                  <button
                    className="ds-btn ds-btn--brand ds-btn--sm"
                    style={{ flexShrink: 0 }}
                    onClick={handleQuickAdd}
                  >
                    <Plus size={14} />
                    添加
                  </button>
                  <button
                    className="ds-btn ds-btn--secondary ds-btn--sm"
                    style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
                    onClick={() => recommended && markMastered(recommended.id)}
                  >
                    已掌握
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-6">
                <p className="text-text-secondary text-sm mb-3">暂无待学习的知识点</p>
                <button
                  className="ds-btn ds-btn--brand"
                  onClick={handleStartSession}
                >
                  开始添加
                </button>
              </div>
            )}
          </div>
        </section>
      ) : null}



      <section className="px-4 pb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="heading-xs">最近的思考</span>
          <button
            className="ds-btn ds-btn--link text-[13px] text-[var(--text-brand)]"
            onClick={() => navigate('/thoughts')}
          >
            查看全部
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {recentThoughts.length > 0 ? (
            recentThoughts.map((point) => (
              <div
                key={point.id}
                className="ds-card py-3 px-4 cursor-pointer"
                onClick={() => navigate('/thoughts')}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="body-xs" style={{ color: 'var(--text-tertiary)' }}>
                    {new Date(point.updatedAt).toLocaleTimeString('zh-CN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <span className="ds-tag ds-tag--brand">{point.subject}</span>
                </div>
                <p
                  className="text-sm text-text-secondary line-clamp-2"
                  style={{ lineHeight: '20px' }}
                >
                  {point.thought}
                </p>
              </div>
            ))
          ) : (
            <div className="ds-card py-6 text-center">
              <p className="text-text-tertiary text-sm">还没有思考记录</p>
              <p className="body-xs mt-1">学习时随时记录你的想法吧</p>
            </div>
          )}
        </div>
      </section>

      {activeBatch && activeBatch.knowledgePointIds.length > 0 && (
        <section className="px-4 pb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="heading-xs">知识栈</span>
            <span className="body-xs">{pendingCount} 个待学习</span>
          </div>
          <div className="flex flex-col gap-3">
            {displayQueue.slice(0, 3).map((point, index) => (
              <div
                key={point.id}
                className="ds-card py-3 px-4 flex items-center justify-between cursor-pointer"
                onClick={() => navigate('/study')}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-[14px] flex items-center justify-center flex-shrink-0 ${
                      index === 0
                        ? 'bg-[var(--bg-brand-popup)] text-[var(--text-brand)]'
                        : 'bg-[var(--bg-overlay-l1)] text-text-tertiary'
                    }`}
                  >
                    <span className="font-metric text-xs font-semibold">
                      {index + 1}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-foreground truncate">
                      {point.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="ds-tag ds-tag--brand">
                        {point.subject}
                      </span>
                      <span className="body-xs">
                        {formatDuration(point.totalStudyTime || 0)}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight size={16} className="text-text-tertiary flex-shrink-0" />
              </div>
            ))}
          </div>
        </section>
      )}

    </main>
  )
}

export default Home
