import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle,
  Check,
  Clock,
  Target,
  TrendingUp,
  Home,
  RotateCcw,
  Award,
  Zap,
} from 'lucide-react'
import { useStore } from '../store'
import { formatDuration } from '../utils/format'

const Complete = () => {
  const navigate = useNavigate()
  const { batches, knowledgeStack, getMasteredCount, getTotalStudyTime } = useStore()
  const [showCelebration, setShowCelebration] = useState(true)

  const completedBatches = batches.filter((b) => b.status === 'completed')
  const latestBatch = completedBatches[completedBatches.length - 1]
  const batchPoints = latestBatch
    ? knowledgeStack.filter((p) => p.batchId === latestBatch.id)
    : []
  const masteredInBatch = batchPoints.filter((p) => p.status === 'mastered').length
  const totalMastered = getMasteredCount()
  const totalStudyTime = getTotalStudyTime()

  useEffect(() => {
    const timer = setTimeout(() => setShowCelebration(false), 3000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <main className="pb-[90px] min-h-screen">
      <section className="px-4 safe-top pb-6 text-center">
        <div className="relative inline-block mb-5">
          <div
            className={`w-20 h-20 mx-auto rounded-[28px] flex items-center justify-center transition-transform duration-500 ${
              showCelebration ? 'scale-110' : 'scale-100'
            }`}
            style={{
              background: 'var(--status-success-surface-l1)',
              boxShadow: '0 14px 34px rgba(52, 199, 89, 0.14)',
            }}
          >
            <CheckCircle
              size={48}
              style={{ color: 'var(--status-success-default)' }}
            />
          </div>
          {showCelebration && (
            <>
              <div className="absolute -top-2 -left-2 animate-bounce">
                <Award size={24} style={{ color: 'var(--accent-amber)' }} />
              </div>
              <div className="absolute -top-2 -right-2 animate-bounce delay-100">
                <Zap size={24} style={{ color: 'var(--accent-violet)' }} />
              </div>
            </>
          )}
        </div>
        <h1
          className="font-heading font-bold leading-[1.12] text-foreground mb-2 tracking-[-0.035em]"
          style={{ fontSize: '34px' }}
        >
          学习完成！
        </h1>
        <p className="text-text-secondary text-sm">
          {latestBatch?.name || '本回合'} 学习结束
        </p>
      </section>

      <section className="px-4 pb-4">
        <div className="ds-card" style={{ background: 'var(--bg-base-default)' }}>
          <h3 className="heading-xs mb-4">本回合总结</h3>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center">
              <div
                className="metric-num mb-1"
                style={{ fontSize: '30px', lineHeight: '38px', color: 'var(--status-success-default)' }}
              >
                {masteredInBatch}
              </div>
              <p className="body-xs">掌握知识点</p>
            </div>
            <div className="text-center">
              <div
                className="metric-num mb-1"
                style={{ fontSize: '30px', lineHeight: '38px' }}
              >
                {formatDuration(latestBatch?.totalStudyTime || 0)}
              </div>
              <p className="body-xs">学习时长</p>
            </div>
          </div>

          {batchPoints.length > 0 && (
            <div className="pt-4 border-t border-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-foreground">完成率</span>
                <span className="metric-num text-sm">
                  {Math.round((masteredInBatch / batchPoints.length) * 100)}%
                </span>
              </div>
              <div className="ds-progress ds-progress--brand">
                <div
                  className="ds-progress__bar"
                  style={{
                    width: `${Math.round(
                      (masteredInBatch / batchPoints.length) * 100
                    )}%`,
                  }}
                ></div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="px-4 pb-4">
        <h3 className="heading-xs mb-3">累计数据</h3>
        <div className="grid grid-cols-3 gap-3">
          <div className="ds-card flex flex-col items-center py-3 px-2">
            <Target
              size={20}
              className="mb-2"
              style={{ color: 'var(--bg-brand)' }}
            />
            <span
              className="metric-num"
              style={{ fontSize: '16px', lineHeight: '24px' }}
            >
              {completedBatches.length}
            </span>
            <span className="body-xs">学习回合</span>
          </div>
          <div className="ds-card flex flex-col items-center py-3 px-2">
            <TrendingUp
              size={20}
              className="mb-2"
              style={{ color: 'var(--status-success-default)' }}
            />
            <span
              className="metric-num--success"
              style={{ fontSize: '16px', lineHeight: '24px' }}
            >
              {totalMastered}
            </span>
            <span className="body-xs">总掌握</span>
          </div>
          <div className="ds-card flex flex-col items-center py-3 px-2">
            <Clock
              size={20}
              className="mb-2"
              style={{ color: 'var(--accent-amber)' }}
            />
            <span
              className="metric-num"
              style={{ fontSize: '16px', lineHeight: '24px' }}
            >
              {formatDuration(totalStudyTime)}
            </span>
            <span className="body-xs">总时长</span>
          </div>
        </div>
      </section>

      {batchPoints.length > 0 && (
        <section className="px-4 pb-4">
          <h3 className="heading-xs mb-3">本回合知识点</h3>
          <div className="flex flex-col gap-2">
            {batchPoints.map((point) => (
              <div
                key={point.id}
                className="ds-card py-3 px-3 flex items-center gap-3"
              >
                <div
                  className={`w-8 h-8 rounded-[12px] flex items-center justify-center flex-shrink-0 ${
                    point.status === 'mastered'
                      ? 'bg-[var(--status-success-surface-l1)]'
                      : 'bg-[var(--bg-overlay-l2)]'
                  }`}
                >
                  {point.status === 'mastered' ? (
                    <Check
                      size={14}
                      style={{ color: 'var(--status-success-default)' }}
                    />
                  ) : (
                    <Clock size={14} style={{ color: 'var(--text-tertiary)' }} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm truncate ${
                      point.status === 'mastered'
                        ? 'text-text-tertiary line-through'
                        : 'text-foreground'
                    }`}
                  >
                    {point.title}
                  </p>
                </div>
                <span className="ds-tag ds-tag--brand">
                  {point.subject}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="px-4 pb-6 fixed bottom-[70px] left-0 right-0 bg-gradient-to-t from-white to-transparent pt-8">
        <div className="flex gap-3">
          <button
            className="ds-btn ds-btn--brand flex-1 min-h-[52px]"
            onClick={() => navigate('/create-session')}
          >
            <RotateCcw size={16} />
            再来一轮
          </button>
          <button
            className="ds-btn ds-btn--secondary flex-1 min-h-[52px]"
            onClick={() => navigate('/')}
          >
            <Home size={16} />
            返回首页
          </button>
        </div>
      </section>
    </main>
  )
}

export default Complete
