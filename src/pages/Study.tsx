import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  Lightbulb,
  SkipForward,
  Play,
  Pause,
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  Coffee,
  Brain,
} from 'lucide-react'
import { useStore } from '../store'
import {
  getDifficultyLabel,
  getDifficultyColor,
  formatTimer,
  getTimerPhaseLabel,
  formatDuration,
} from '../utils/format'
import {
  schedulePomodoroNotification,
  cancelPomodoroNotification,
  requestNotificationPermission,
} from '../utils/notification'

const Study = () => {
  const navigate = useNavigate()
  const {
    getRecommended,
    markMastered,
    markLearning,
    deferKnowledgePoint,
    addKnowledgePoint,
    addThought,
    getActiveBatch,
    getPendingCount,
    timerPhase,
    timerStatus,
    timeRemaining,
    completedPomodorosToday,
    pomodoroSettings,
    startTimer,
    pauseTimer,
    resetTimer,
    skipPhase,
    tickTimer,
    syncTimer,
    setTimerPhase,
    currentKnowledgePointId,
    knowledgeStack,
  } = useStore()

  const [showDetails, setShowDetails] = useState(true)
  const [showThoughtInput, setShowThoughtInput] = useState(false)
  const [thoughtText, setThoughtText] = useState('')
  const [quickAdd, setQuickAdd] = useState('')
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [showTimerSettings, setShowTimerSettings] = useState(false)
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false)

  const recommended = getRecommended()
  const pendingCount = getPendingCount()
  const activeBatch = getActiveBatch()
  const tickRef = useRef<number | null>(null)

  const currentPoint = knowledgeStack.find((p) => p.id === currentKnowledgePointId)
    || recommended
  const pointTotalTime = currentPoint?.totalStudyTime || 0
  const pointSessionTime = currentPoint?.currentSessionTime || 0

  useEffect(() => {
    syncTimer()
    requestNotificationPermission()
  }, [syncTimer])

  // 监听键盘显示/隐藏
  useEffect(() => {
    const handleFocus = () => setIsKeyboardVisible(true)
    const handleBlur = () => setIsKeyboardVisible(false)

    const inputs = document.querySelectorAll('input, textarea')
    inputs.forEach(input => {
      input.addEventListener('focus', handleFocus)
      input.addEventListener('blur', handleBlur)
    })

    // 使用 resize 事件检测键盘
    const handleResize = () => {
      const visualViewport = window.visualViewport
      if (visualViewport) {
        setIsKeyboardVisible(visualViewport.height < window.innerHeight - 100)
      }
    }

    window.visualViewport?.addEventListener('resize', handleResize)
    handleResize()

    return () => {
      inputs.forEach(input => {
        input.removeEventListener('focus', handleFocus)
        input.removeEventListener('blur', handleBlur)
      })
      window.visualViewport?.removeEventListener('resize', handleResize)
    }
  }, [])

  useEffect(() => {
    if (timerStatus === 'running') {
      tickRef.current = window.setInterval(() => {
        tickTimer()
      }, 1000)
    }
    return () => {
      if (tickRef.current) {
        clearInterval(tickRef.current)
        tickRef.current = null
      }
    }
  }, [timerStatus, tickTimer])

  useEffect(() => {
    if (recommended && recommended.status === 'pending') {
      markLearning(recommended.id)
    }
  }, [recommended, markLearning])

  const handleMastered = () => {
    if (recommended) {
      if (thoughtText.trim()) {
        addThought(recommended.id, thoughtText.trim())
      }
      markMastered(recommended.id)
      setThoughtText('')
      setShowThoughtInput(false)
    }
  }

  const handleDefer = () => {
    if (recommended) {
      deferKnowledgePoint(recommended.id)
    }
  }

  const handleEndSession = () => {
    if (timerStatus === 'running') {
      pauseTimer()
    }
    useStore.getState().endSession()
    navigate('/complete')
  }

  const handleQuickAdd = () => {
    if (!quickAdd.trim()) return
    addKnowledgePoint({
      title: quickAdd.trim(),
      subject: recommended?.subject || '默认',
      difficulty: recommended?.difficulty || 'medium',
    })
    setQuickAdd('')
    setShowQuickAdd(false)
  }

  const progress = activeBatch
    ? activeBatch.knowledgePointIds.length > 0
      ? Math.round(
          ((activeBatch.knowledgePointIds.length - pendingCount) /
            activeBatch.knowledgePointIds.length) *
            100
        )
      : 0
    : 0

  const handleStartTimer = () => {
    startTimer(recommended?.id)
    schedulePomodoroNotification(timerPhase, timeRemaining)
  }

  const handlePauseTimer = () => {
    pauseTimer()
    cancelPomodoroNotification()
  }

  const handleResetTimer = () => {
    resetTimer()
    cancelPomodoroNotification()
  }

  const handleSkipPhase = () => {
    skipPhase()
    cancelPomodoroNotification()
  }

  const timerProgress = () => {
    const total = timerPhase === 'focus' ? pomodoroSettings.focusDuration
      : timerPhase === 'shortBreak' ? pomodoroSettings.shortBreakDuration
      : pomodoroSettings.longBreakDuration
    return Math.round(((total - timeRemaining) / total) * 100)
  }

  const getPhaseColor = () => {
    if (timerPhase === 'focus') return 'var(--bg-brand)'
    if (timerPhase === 'shortBreak') return 'var(--accent-teal)'
    return 'var(--accent-violet)'
  }

  const getPhaseBgColor = () => {
    if (timerPhase === 'focus') return 'var(--bg-brand-popup)'
    if (timerPhase === 'shortBreak') return 'rgba(0, 185, 131, 0.12)'
    return 'rgba(149, 112, 255, 0.12)'
  }

  if (!recommended) {
    return (
      <main className="pb-[90px] min-h-screen flex flex-col items-center justify-center px-4 safe-top">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-[var(--status-success-surface-l1)] flex items-center justify-center">
            <Check size={40} style={{ color: 'var(--status-success-default)' }} />
          </div>
          <h2 className="heading-sm mb-2">本回合完成！</h2>
          <p className="text-text-secondary text-sm mb-6">
            所有知识点都已处理完毕
          </p>
          <button className="ds-btn ds-btn--brand" onClick={handleEndSession}>
            查看学习总结
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="pb-[90px]">
      <section className="px-4 safe-top pb-3 flex items-center gap-3">
        <button
          className="ds-btn ds-btn--ghost ds-btn--icon"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h1
              className="font-semibold text-foreground"
              style={{ fontSize: '16px' }}
            >
              {activeBatch?.name || '学习中'}
            </h1>
            <div className="flex items-center gap-2 body-xs">
              {timerPhase === 'focus' ? (
                <Brain size={14} style={{ color: getPhaseColor() }} />
              ) : (
                <Coffee size={14} style={{ color: getPhaseColor() }} />
              )}
              {getTimerPhaseLabel(timerPhase)}
            </div>
          </div>
          <div className="ds-progress ds-progress--brand">
            <div
              className="ds-progress__bar"
              style={{ width: `${progress || 0}%` }}
            ></div>
          </div>
        </div>
        <button
          className="ds-btn ds-btn--ghost ds-btn--icon"
          onClick={() => setShowTimerSettings(!showTimerSettings)}
        >
          {showTimerSettings ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </section>

      {showTimerSettings && (
        <section className="px-4 pb-3">
          <div className="ds-card" style={{ background: 'var(--bg-base-default)' }}>
            <div className="flex gap-2 mb-3">
              <button
                className={`flex-1 min-h-11 px-3 text-[13px] font-semibold rounded-full transition-colors active:scale-[0.98] ${
                  timerPhase === 'focus'
                    ? 'bg-[var(--bg-brand)] text-white'
                    : 'bg-[var(--bg-overlay-l1)] text-text-secondary'
                }`}
                onClick={() => setTimerPhase('focus')}
              >
                专注
              </button>
              <button
                className={`flex-1 min-h-11 px-3 text-[13px] font-semibold rounded-full transition-colors active:scale-[0.98] ${
                  timerPhase === 'shortBreak'
                    ? 'bg-[var(--accent-teal)] text-white'
                    : 'bg-[var(--bg-overlay-l1)] text-text-secondary'
                }`}
                onClick={() => setTimerPhase('shortBreak')}
              >
                短休息
              </button>
              <button
                className={`flex-1 min-h-11 px-3 text-[13px] font-semibold rounded-full transition-colors active:scale-[0.98] ${
                  timerPhase === 'longBreak'
                    ? 'bg-[var(--accent-violet)] text-white'
                    : 'bg-[var(--bg-overlay-l1)] text-text-secondary'
                }`}
                onClick={() => setTimerPhase('longBreak')}
              >
                长休息
              </button>
            </div>
            <div className="flex items-center justify-between body-xs">
              <span>今日番茄：{completedPomodorosToday} 个</span>
              <span>
                每 {pomodoroSettings.longBreakInterval} 个番茄长休息
              </span>
            </div>
          </div>
        </section>
      )}

      <section className="px-4 pb-4">
        <div
          className="relative overflow-hidden rounded-[28px] p-5"
          style={{
            background: 'rgba(255,255,255,0.18)',
            backdropFilter: 'blur(22px) saturate(1.4)',
            WebkitBackdropFilter: 'blur(22px) saturate(1.4)',
            border: 'none',
            boxShadow: '0 12px 36px rgba(31,35,47,0.06), inset 0 1px 0 rgba(255,255,255,0.45)',
          }}
        >
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="ds-tag ds-tag--brand" style={{ background: getPhaseBgColor(), color: getPhaseColor() }}>
              {pendingCount} 个待学习
            </span>
          </div>

          <div className="text-center py-6">
            {/* 圆形进度环 */}
            <div className="relative inline-flex items-center justify-center mb-6">
              <svg className="w-52 h-52 transform -rotate-90">
                {/* 背景环 */}
                <circle
                  cx="104"
                  cy="104"
                  r="96"
                  fill="none"
                  stroke="rgba(60,60,67,0.08)"
                  strokeWidth="8"
                />
                {/* 进度环 */}
                <circle
                  cx="104"
                  cy="104"
                  r="96"
                  fill="none"
                  stroke={getPhaseColor()}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 96}`}
                  strokeDashoffset={`${2 * Math.PI * 96 * (1 - timerProgress() / 100)}`}
                  className="transition-all duration-1000 ease-linear"
                  style={{
                    filter: `drop-shadow(0 0 8px ${getPhaseColor()}40)`,
                  }}
                />
              </svg>
              {/* 时间显示 */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className="font-bold"
                  style={{
                    fontSize: '48px',
                    lineHeight: '56px',
                    color: getPhaseColor(),
                    fontVariantNumeric: 'tabular-nums',
                    letterSpacing: '-2px',
                  }}
                >
                  {formatTimer(timeRemaining)}
                </span>
                <span
                  className="text-xs font-medium mt-1"
                  style={{ color: getPhaseColor(), opacity: 0.8 }}
                >
                  {getTimerPhaseLabel(timerPhase)}
                </span>
              </div>
            </div>

            {/* 控制按钮 */}
            <div className="flex items-center justify-center gap-4 mb-6">
              <button
                className="w-11 h-11 rounded-full flex items-center justify-center transition-transform active:scale-95"
                style={{ background: 'rgba(255,255,255,0.22)', backdropFilter: 'blur(12px)' }}
                onClick={handleResetTimer}
                title="重置"
              >
                <RotateCcw size={18} style={{ color: 'var(--text-secondary)' }} />
              </button>
              <button
                className="w-16 h-16 rounded-full flex items-center justify-center transition-transform active:scale-95"
                style={{
                  background: getPhaseColor(),
                  boxShadow: `0 8px 24px ${getPhaseColor()}60`,
                }}
                onClick={() => timerStatus === 'running' ? handlePauseTimer() : handleStartTimer()}
              >
                {timerStatus === 'running' ? (
                  <Pause size={28} className="text-white" />
                ) : (
                  <Play size={28} className="text-white ml-1" />
                )}
              </button>
              <button
                className="w-11 h-11 rounded-full flex items-center justify-center transition-transform active:scale-95"
                style={{ background: 'rgba(255,255,255,0.22)', backdropFilter: 'blur(12px)' }}
                onClick={handleSkipPhase}
                title="跳过"
              >
                <SkipForward size={18} style={{ color: 'var(--text-secondary)' }} />
              </button>
            </div>

            {/* 番茄计数 */}
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className="body-xs">今日番茄</span>
              <div className="flex items-center gap-1.5">
                {Array.from({ length: Math.min(pomodoroSettings.longBreakInterval, 6) }).map((_, i) => (
                  <div
                    key={i}
                    className="w-3 h-3 rounded-full transition-all duration-300"
                    style={{
                      background: i < (completedPomodorosToday % pomodoroSettings.longBreakInterval)
                        ? getPhaseColor()
                        : 'rgba(115, 115, 115, 0.15)',
                      transform: i < (completedPomodorosToday % pomodoroSettings.longBreakInterval)
                        ? 'scale(1)'
                        : 'scale(0.8)',
                    }}
                  />
                ))}
                <span className="body-xs ml-1">
                  {completedPomodorosToday}
                </span>
              </div>
            </div>

            {/* 状态提示 */}
            <div
              className="inline-flex min-h-9 items-center gap-2 px-4 rounded-full text-[13px] font-semibold"
              style={{
                background: 'rgba(255,255,255,0.18)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                color: getPhaseColor(),
              }}
            >
              {timerStatus === 'running' ? (
                <>
                  <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: getPhaseColor() }} />
                  专注中...
                </>
              ) : timerStatus === 'paused' ? (
                <>
                  <span className="w-2 h-2 rounded-full" style={{ background: 'var(--accent-amber)' }} />
                  已暂停
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full" style={{ background: 'var(--text-tertiary)' }} />
                  点击开始
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 pb-3">
        <div className="flex items-center justify-between">
          <span className="body-xs">当前知识点</span>
          <button
            className="min-h-11 px-2 -mr-2 rounded-full body-xs text-[var(--text-brand)] font-semibold flex items-center gap-1"
            onClick={() => setShowDetails(!showDetails)}
          >
            {showDetails ? (
              <>
                收起 <ChevronUp size={14} />
              </>
            ) : (
              <>
                详情 <ChevronDown size={14} />
              </>
            )}
          </button>
        </div>
      </section>

      <section className="px-4 pb-4">
        <div
          className="ds-card relative"
          style={{ background: 'var(--bg-base-default)' }}
        >
          <div className="absolute top-4 right-4">
            <span className={`ds-tag ${getDifficultyColor(recommended.difficulty)}`}>
              {getDifficultyLabel(recommended.difficulty)}
            </span>
          </div>

          <div className="mb-3">
            <span className="ds-tag ds-tag--brand mb-2">
              {recommended.subject}
            </span>
            <h2
              className="font-semibold text-foreground leading-snug"
              style={{ fontSize: '18px' }}
            >
              {recommended.title}
            </h2>
          </div>

          {recommended.sourceQuestion && (
            <p className="body-xs mb-3">
              来源：{recommended.sourceQuestion}
            </p>
          )}

          {showDetails && recommended.note && (
            <div className="mb-4 p-4 rounded-[20px] bg-[var(--bg-overlay-l1)]">
              <p className="text-sm text-text-secondary" style={{ lineHeight: '20px' }}>
                {recommended.note}
              </p>
            </div>
          )}

          {showDetails && (
            <div className="flex flex-col gap-2 mb-4">
              <div className="flex items-center gap-4 body-xs">
                <span>复习第 {recommended.reviewCount + 1} 次</span>
                <span>·</span>
                <span>
                  加入时间：
                  {new Date(recommended.createdAt).toLocaleDateString('zh-CN', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-[20px] bg-[var(--bg-overlay-l1)]">
                <div className="flex-1">
                  <div className="body-xs mb-1">本知识点累计</div>
                  <div className="text-sm font-semibold text-foreground">{formatDuration(pointTotalTime)}</div>
                </div>
                <div className="w-px h-8 bg-[var(--border-divider)]" />
                <div className="flex-1">
                  <div className="body-xs mb-1">本次学习</div>
                  <div className="text-sm font-semibold" style={{ color: 'var(--bg-brand)' }}>{formatDuration(pointSessionTime)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {showThoughtInput && (
        <section className="px-4 pb-4">
          <div className="ds-card" style={{ background: 'var(--bg-base-default)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb
                size={16}
                style={{ color: 'var(--accent-amber)' }}
              />
              <span className="font-medium text-sm text-foreground">记录思路</span>
            </div>
            <textarea
              className="ds-textarea"
              placeholder="记录你的思考过程、解题方法、关键要点..."
              rows={4}
              value={thoughtText}
              onChange={(e) => setThoughtText(e.target.value)}
            />
          </div>
        </section>
      )}

      {showQuickAdd && (
        <section className="px-4 pb-4">
          <div className="ds-card" style={{ background: 'var(--bg-base-default)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Plus size={16} style={{ color: 'var(--bg-brand)' }} />
              <span className="font-medium text-sm text-foreground">
                添加新知识点
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="ds-input flex-1">
                <input
                  type="text"
                  placeholder="遇到新的知识点..."
                  value={quickAdd}
                  onChange={(e) => setQuickAdd(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleQuickAdd()}
                />
              </div>
              <button
                className="ds-btn ds-btn--brand ds-btn--sm"
                onClick={handleQuickAdd}
                disabled={!quickAdd.trim()}
              >
                添加
              </button>
            </div>
          </div>
        </section>
      )}

      <section className="px-4 pb-4">
        <div className="flex gap-2">
          <button
            className="ds-btn ds-btn--secondary flex-1"
            onClick={() => setShowQuickAdd(!showQuickAdd)}
          >
            <Plus size={16} />
            新增
          </button>
          <button
            className="ds-btn ds-btn--secondary flex-1"
            onClick={() => setShowThoughtInput(!showThoughtInput)}
          >
            <Lightbulb size={16} />
            思路
          </button>
          <button
            className="ds-btn ds-btn--secondary flex-1"
            onClick={handleDefer}
          >
            <SkipForward size={16} />
            跳过
          </button>
        </div>
      </section>

      <div
        className={`fixed left-4 right-4 z-20 transition-all duration-300 ${
          isKeyboardVisible ? 'opacity-0 pointer-events-none translate-y-4' : 'opacity-100'
        }`}
        style={{ bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))' }}
      >
        <button
          className="ds-btn ds-btn--brand w-full min-h-[56px] rounded-[28px] shadow-[var(--shadow-control)]"
          onClick={handleMastered}
        >
          <Check size={20} />
          我已掌握
        </button>
      </div>
    </main>
  )
}

export default Study
