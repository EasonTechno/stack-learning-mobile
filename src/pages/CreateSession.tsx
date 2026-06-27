import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Play, BookOpen, Layers, Zap, ListOrdered } from 'lucide-react'
import { useStore } from '../store'
import type { Difficulty } from '../types'

const CreateSession = () => {
  const navigate = useNavigate()
  const { startNewSession, planningMode, setPlanningMode, addKnowledgePoint } = useStore()

  const [sessionName, setSessionName] = useState('')
  const [quickAdd, setQuickAdd] = useState('')
  const [subject, setSubject] = useState('数据结构')
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [showForm, setShowForm] = useState(false)
  const [pointTitle, setPointTitle] = useState('')
  const [pointNote, setPointNote] = useState('')
  const [pointSource, setPointSource] = useState('')

  const subjects = ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治', '技术']
  const difficulties: { value: Difficulty; label: string }[] = [
    { value: 'easy', label: '简单' },
    { value: 'medium', label: '中等' },
    { value: 'hard', label: '困难' },
  ]

  const handleQuickAdd = () => {
    if (!quickAdd.trim()) return
    addKnowledgePoint({
      title: quickAdd.trim(),
      subject,
      difficulty,
    })
    setQuickAdd('')
  }

  const handleAddPoint = () => {
    if (!pointTitle.trim()) return
    addKnowledgePoint({
      title: pointTitle.trim(),
      subject,
      difficulty,
      sourceQuestion: pointSource.trim() || undefined,
      note: pointNote.trim() || undefined,
    })
    setPointTitle('')
    setPointNote('')
    setPointSource('')
    setShowForm(false)
  }

  const handleStartSession = () => {
    startNewSession(sessionName.trim() || '新的学习回合')
    navigate('/study')
  }

  const activeBatch = useStore.getState().getActiveBatch()
  const batchPoints = useStore
    .getState()
    .knowledgeStack.filter((p) => p.batchId === activeBatch?.id)

  return (
    <main className="pb-[200px]">
      <section className="px-4 safe-top pb-3 flex items-center gap-3">
        <button
          className="ds-btn ds-btn--ghost ds-btn--icon"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={20} />
        </button>
        <h1
          className="font-heading font-semibold text-foreground flex-1"
          style={{ fontSize: '20px' }}
        >
          创建学习回合
        </h1>
      </section>

      <section className="px-4 pb-4">
        <div className="ds-card" style={{ background: 'var(--bg-base-default)' }}>
          <label className="text-sm font-medium text-foreground mb-2 block">
            回合名称
          </label>
          <div className="ds-input">
            <input
              type="text"
              placeholder="例如：数据结构基础复习"
              value={sessionName}
              onChange={(e) => setSessionName(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="px-4 pb-4">
        <h3 className="heading-xs mb-3">学习模式</h3>
        <div className="grid grid-cols-3 gap-2">
          <button
            className={`ds-card text-left p-3 transition-all ${
              planningMode === 'FIFO'
                ? 'ring-2 ring-[var(--bg-brand)]'
                : ''
            }`}
            onClick={() => setPlanningMode('FIFO')}
            style={{
              background:
                planningMode === 'FIFO'
                  ? 'var(--bg-brand-popup)'
                  : 'var(--bg-base-secondary)',
            }}
          >
            <div className="w-9 h-9 rounded-[14px] flex items-center justify-center mb-2" style={{ background: 'var(--accent-amber)', color: 'white' }}>
              <ListOrdered size={16} />
            </div>
            <h4 className="font-semibold text-xs text-foreground mb-1">
              FIFO 队列
            </h4>
            <p className="body-xs">按顺序逐个学习</p>
          </button>
          <button
            className={`ds-card text-left p-3 transition-all ${
              planningMode === 'DFS'
                ? 'ring-2 ring-[var(--bg-brand)]'
                : ''
            }`}
            onClick={() => setPlanningMode('DFS')}
            style={{
              background:
                planningMode === 'DFS'
                  ? 'var(--bg-brand-popup)'
                  : 'var(--bg-base-secondary)',
            }}
          >
            <div className="w-9 h-9 rounded-[14px] bg-[var(--bg-brand)] text-white flex items-center justify-center mb-2">
              <Layers size={16} />
            </div>
            <h4 className="font-semibold text-xs text-foreground mb-1">
              FILO 栈式
            </h4>
            <p className="body-xs">最新知识点优先</p>
          </button>
          <button
            className={`ds-card text-left p-3 transition-all ${
              planningMode === 'BFS'
                ? 'ring-2 ring-[var(--bg-brand)]'
                : ''
            }`}
            onClick={() => setPlanningMode('BFS')}
            style={{
              background:
                planningMode === 'BFS'
                  ? 'var(--bg-brand-popup)'
                  : 'var(--bg-base-secondary)',
            }}
          >
            <div className="w-9 h-9 rounded-[14px] bg-[var(--accent-teal)] text-white flex items-center justify-center mb-2">
              <Zap size={16} />
            </div>
            <h4 className="font-semibold text-xs text-foreground mb-1">
              FILO 批次
            </h4>
            <p className="body-xs">按批次深度覆盖</p>
          </button>
        </div>
      </section>

      <section className="px-4 pb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="heading-xs">快速添加</h3>
          <span className="body-xs">当前回合 {batchPoints.length} 个</span>
        </div>

        <div className="ds-card" style={{ background: 'var(--bg-base-default)' }}>
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <div className="flex-1 min-w-[120px]">
              <label className="text-xs text-text-tertiary mb-1 block">科目</label>
              <select
                className="ds-select"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[120px]">
              <label className="text-[13px] font-medium text-text-secondary mb-2 block">难度</label>
              <div className="flex gap-2">
                {difficulties.map((d) => (
                  <button
                    key={d.value}
                    className={`flex-1 min-h-11 px-3 text-[13px] font-semibold rounded-full transition-colors active:scale-[0.98] ${
                      difficulty === d.value
                        ? 'bg-[var(--bg-brand)] text-white'
                        : 'bg-[var(--bg-overlay-l1)] text-text-secondary'
                    }`}
                    onClick={() => setDifficulty(d.value)}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="ds-input flex-1">
              <BookOpen size={16} style={{ color: 'var(--icon-tertiary)' }} />
              <input
                type="text"
                placeholder="输入不会的知识点..."
                value={quickAdd}
                onChange={(e) => setQuickAdd(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleQuickAdd()}
              />
            </div>
            <button
              className="ds-btn ds-btn--brand"
              onClick={handleQuickAdd}
              disabled={!quickAdd.trim()}
            >
              <Play size={14} />
              添加
            </button>
          </div>

          <button
            className="mt-3 ds-btn ds-btn--link text-[13px]"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? '收起详细表单' : '+ 添加详细信息'}
          </button>

          {showForm && (
            <div className="mt-3 pt-3 border-t border-border space-y-3">
              <div>
                <label className="text-xs text-text-secondary mb-1 block">
                  知识点标题 *
                </label>
                <div className="ds-input">
                  <input
                    type="text"
                    placeholder="例如：栈的应用"
                    value={pointTitle}
                    onChange={(e) => setPointTitle(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-text-secondary mb-1 block">
                  来源题目
                </label>
                <div className="ds-input">
                  <input
                    type="text"
                    placeholder="例如：习题集第3章第5题"
                    value={pointSource}
                    onChange={(e) => setPointSource(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-text-secondary mb-1 block">
                  备注
                </label>
                <textarea
                  className="ds-textarea"
                  placeholder="简要描述问题或卡点..."
                  rows={3}
                  value={pointNote}
                  onChange={(e) => setPointNote(e.target.value)}
                />
              </div>
              <button
                className="ds-btn ds-btn--brand w-full"
                onClick={handleAddPoint}
                disabled={!pointTitle.trim()}
              >
                添加到知识栈
              </button>
            </div>
          )}
        </div>
      </section>

      {batchPoints.length > 0 && (
        <section className="px-4 pb-4">
          <h3 className="heading-xs mb-3">本回合知识点</h3>
          <div className="flex flex-col gap-2">
            {batchPoints.slice(0, 5).map((point, index) => (
              <div
                key={point.id}
                className="ds-card py-3 px-3 flex items-center gap-3"
              >
                <div
                  className={`w-8 h-8 rounded-[12px] flex items-center justify-center text-[12px] font-metric font-semibold flex-shrink-0 ${
                    index === 0
                      ? 'bg-[var(--bg-brand)] text-white'
                      : 'bg-[var(--bg-overlay-l2)] text-text-tertiary'
                  }`}
                >
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{point.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="ds-tag ds-tag--brand">
                      {point.subject}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div
        className="fixed left-4 right-4 z-20"
        style={{ bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))' }}
      >
        <button
          className="ds-btn ds-btn--brand w-full min-h-[56px] rounded-[28px] shadow-[var(--shadow-control)]"
          onClick={handleStartSession}
        >
          <Play size={20} />
          {batchPoints.length > 0
            ? `开始学习 (${batchPoints.length} 个知识点)`
            : '开始学习'}
        </button>
      </div>
    </main>
  )
}

export default CreateSession
