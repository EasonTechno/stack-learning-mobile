import { User, Settings, BarChart3, Clock, Target, Award, ChevronRight, Trash2 } from 'lucide-react'
import { useStore } from '../store'
import { formatDuration } from '../utils/format'

const Profile = () => {
  const {
    knowledgeStack,
    batches,
    getMasteredCount,
    getPendingCount,
    getTotalStudyTime,
    planningMode,
    setPlanningMode,
  } = useStore()

  const masteredCount = getMasteredCount()
  const pendingCount = getPendingCount()
  const totalStudyTime = getTotalStudyTime()
  const totalBatches = batches.filter((b) => b.status === 'completed').length
  const totalPoints = knowledgeStack.length

  const masteryRate =
    totalPoints > 0 ? Math.round((masteredCount / totalPoints) * 100) : 0

  const handleClearData = () => {
    if (confirm('确定要清除所有数据吗？此操作不可恢复。')) {
      localStorage.removeItem('stack-learning-state')
      window.location.reload()
    }
  }

  return (
    <main className="pb-[120px]">
      <section className="px-4 safe-top pb-3">
        <h1
          className="font-heading font-bold leading-[1.12] text-foreground tracking-[-0.035em]"
          style={{ fontSize: '34px' }}
        >
          我的
        </h1>
      </section>

      <section className="px-4 pb-4">
        <div className="ds-card flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-[var(--bg-brand-popup)] flex items-center justify-center flex-shrink-0">
            <User size={28} style={{ color: 'var(--text-brand)' }} />
          </div>
          <div className="flex-1">
            <h2 className="font-semibold text-base text-foreground">学习者</h2>
            <p className="body-sm">坚持学习，每天进步一点点</p>
          </div>
          <ChevronRight size={20} style={{ color: 'var(--text-tertiary)' }} />
        </div>
      </section>

      <section className="px-4 pb-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="ds-card flex flex-col items-center py-4">
            <BarChart3
              size={24}
              className="mb-2"
              style={{ color: 'var(--bg-brand)' }}
            />
            <span
              className="metric-num text-xl mb-1"
              style={{ fontSize: '24px', lineHeight: '32px' }}
            >
              {masteryRate}%
            </span>
            <span className="body-xs">掌握率</span>
          </div>
          <div className="ds-card flex flex-col items-center py-4">
            <Clock
              size={24}
              className="mb-2"
              style={{ color: 'var(--status-success-default)' }}
            />
            <span
              className="metric-num text-xl mb-1"
              style={{ fontSize: '24px', lineHeight: '32px' }}
            >
              {formatDuration(totalStudyTime)}
            </span>
            <span className="body-xs">总学习时长</span>
          </div>
          <div className="ds-card flex flex-col items-center py-4">
            <Target
              size={24}
              className="mb-2"
              style={{ color: 'var(--accent-amber)' }}
            />
            <span
              className="metric-num text-xl mb-1"
              style={{ fontSize: '24px', lineHeight: '32px' }}
            >
              {totalBatches}
            </span>
            <span className="body-xs">完成回合</span>
          </div>
          <div className="ds-card flex flex-col items-center py-4">
            <Award
              size={24}
              className="mb-2"
              style={{ color: 'var(--accent-violet)' }}
            />
            <span
              className="metric-num text-xl mb-1"
              style={{ fontSize: '24px', lineHeight: '32px' }}
            >
              {masteredCount}
            </span>
            <span className="body-xs">掌握知识点</span>
          </div>
        </div>
      </section>

      <section className="px-4 pb-4">
        <h3 className="heading-xs mb-3">学习设置</h3>
        <div className="ds-card p-0 overflow-hidden">
          <div className="px-4 min-h-[56px] border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Settings size={18} style={{ color: 'var(--icon-secondary)' }} />
              <span className="text-sm text-foreground">规划模式</span>
            </div>
            <div className="flex items-center gap-1 bg-[var(--bg-overlay-l1)] rounded-full p-1">
              <button
                className={`min-h-8 px-3 rounded-full text-[12px] font-semibold transition-colors ${
                  planningMode === 'FIFO'
                    ? 'bg-white text-foreground shadow-sm'
                    : 'text-text-tertiary'
                }`}
                onClick={() => setPlanningMode('FIFO')}
              >
                顺序
              </button>
              <button
                className={`min-h-8 px-3 rounded-full text-[12px] font-semibold transition-colors ${
                  planningMode === 'DFS'
                    ? 'bg-white text-foreground shadow-sm'
                    : 'text-text-tertiary'
                }`}
                onClick={() => setPlanningMode('DFS')}
              >
                栈式
              </button>
              <button
                className={`min-h-8 px-3 rounded-full text-[12px] font-semibold transition-colors ${
                  planningMode === 'BFS'
                    ? 'bg-white text-foreground shadow-sm'
                    : 'text-text-tertiary'
                }`}
                onClick={() => setPlanningMode('BFS')}
              >
                批次
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 pb-4">
        <h3 className="heading-xs mb-3">数据统计</h3>
        <div className="ds-card p-0 overflow-hidden">
          <div className="px-4 min-h-[56px] border-b border-border flex items-center justify-between">
            <span className="text-sm text-foreground">总知识点数</span>
            <span className="metric-num text-sm">{totalPoints}</span>
          </div>
          <div className="px-4 min-h-[56px] border-b border-border flex items-center justify-between">
            <span className="text-sm text-foreground">待学习</span>
            <span className="metric-num text-sm text-[var(--status-warning-default)]">
              {pendingCount}
            </span>
          </div>
          <div className="px-4 min-h-[56px] border-b border-border flex items-center justify-between">
            <span className="text-sm text-foreground">已掌握</span>
            <span className="metric-num text-sm text-[var(--status-success-default)]">
              {masteredCount}
            </span>
          </div>
          <div className="px-4 min-h-[56px] flex items-center justify-between">
            <span className="text-sm text-foreground">学习回合</span>
            <span className="metric-num text-sm">{totalBatches} 次</span>
          </div>
        </div>
      </section>

      <section className="px-4 pb-6">
        <h3 className="heading-xs mb-3">关于</h3>
        <div className="ds-card p-0 overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <span className="text-sm text-foreground">版本</span>
            <span className="body-xs">1.0.0</span>
          </div>
          <div className="px-4 min-h-[56px] flex items-center justify-between">
            <span className="text-sm text-foreground">压栈学习法</span>
            <ChevronRight size={16} style={{ color: 'var(--text-tertiary)' }} />
          </div>
        </div>
      </section>

      <section className="px-4 pb-6">
        <button
          className="ds-btn w-full ds-btn--danger-subtle"
          onClick={handleClearData}
        >
          <Trash2 size={16} />
          清除所有数据
        </button>
      </section>
    </main>
  )
}

export default Profile
