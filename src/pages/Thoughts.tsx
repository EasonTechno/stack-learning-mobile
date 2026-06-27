import { useState } from 'react'
import { Lightbulb, Search, Plus, X, Sparkles, Loader2, Settings } from 'lucide-react'
import { useStore } from '../store'
import { formatDate } from '../utils/format'
import { searchThoughtsWithAI, API_ENDPOINTS } from '../utils/ai'
import type { KnowledgePoint } from '../types'

interface AISearchResult {
  point: KnowledgePoint
  relevance: number
  reason: string
}

const Thoughts = () => {
  const {
    knowledgeStack,
    addThought,
    openaiApiKey,
    setOpenaiApiKey,
    aiApiUrl,
    setAiApiUrl,
    aiModel,
    setAiModel,
  } = useStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [selectedPoint, setSelectedPoint] = useState<KnowledgePoint | null>(null)
  const [thoughtText, setThoughtText] = useState('')

  const [aiMode, setAiMode] = useState(false)
  const [aiQuery, setAiQuery] = useState('')
  const [aiResults, setAiResults] = useState<AISearchResult[]>([])
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [showApiKeyModal, setShowApiKeyModal] = useState(false)
  const [tempApiKey, setTempApiKey] = useState('')
  const [tempApiUrl, setTempApiUrl] = useState('')
  const [tempModel, setTempModel] = useState('')
  const [selectedEndpoint, setSelectedEndpoint] = useState(0)

  const thoughts = knowledgeStack.filter(
    (p) => p.thought && p.thought.length > 0
  )

  const filteredThoughts = thoughts.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.thought && p.thought.toLowerCase().includes(searchQuery.toLowerCase())) ||
      p.subject.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAddThought = (point: KnowledgePoint) => {
    setSelectedPoint(point)
    setThoughtText(point.thought || '')
    setShowModal(true)
  }

  const handleSaveThought = () => {
    if (selectedPoint && thoughtText.trim()) {
      addThought(selectedPoint.id, thoughtText.trim())
    }
    setShowModal(false)
    setSelectedPoint(null)
    setThoughtText('')
  }

  const handleSaveApiKey = () => {
    if (tempApiKey.trim()) {
      setOpenaiApiKey(tempApiKey.trim())
    }
    if (tempApiUrl.trim()) {
      setAiApiUrl(tempApiUrl.trim())
    }
    if (tempModel.trim()) {
      setAiModel(tempModel.trim())
    } else if (API_ENDPOINTS[selectedEndpoint]?.model) {
      setAiModel(API_ENDPOINTS[selectedEndpoint].model)
    }
    setShowApiKeyModal(false)
    setTempApiKey('')
    setTempApiUrl('')
    setTempModel('')
  }

  const handleEndpointSelect = (index: number) => {
    setSelectedEndpoint(index)
    const endpoint = API_ENDPOINTS[index]
    if (endpoint.name !== 'Custom (自定义)') {
      setTempApiUrl(endpoint.baseUrl)
      setTempModel(endpoint.model || '')
    }
  }

  const handleAiSearch = async () => {
    if (!aiQuery.trim()) return

    if (!openaiApiKey) {
      setTempApiKey('')
      setTempApiUrl(aiApiUrl || '')
      setTempModel(aiModel || '')
      setSelectedEndpoint(aiApiUrl ? 3 : 0)
      setShowApiKeyModal(true)
      return
    }

    setAiLoading(true)
    setAiError('')
    setAiResults([])

    try {
      const results = await searchThoughtsWithAI(
        openaiApiKey,
        aiQuery,
        thoughts,
        aiApiUrl || undefined,
        aiModel || undefined
      )
      setAiResults(results)
    } catch (err) {
      setAiError(err instanceof Error ? err.message : '搜索失败')
    } finally {
      setAiLoading(false)
    }
  }

  const pointsWithoutThought = knowledgeStack.filter(
    (p) => !p.thought || p.thought.length === 0
  )

  return (
    <main className="pb-[120px]">
      <section className="px-4 safe-top pb-3">
        <h1
          className="font-heading font-bold leading-[1.12] text-foreground mb-4 tracking-[-0.035em]"
          style={{ fontSize: '34px' }}
        >
          思路记录
        </h1>
        <div className="flex items-center gap-2 mb-2">
          <div className="ds-input flex-1">
            <Search size={16} style={{ color: 'var(--icon-tertiary)' }} />
            <input
              type="text"
              placeholder="搜索思路记录..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            className={`ds-btn ${aiMode ? 'ds-btn--brand' : 'ds-btn--secondary'}`}
            onClick={() => setAiMode(!aiMode)}
            title="AI智能搜索"
          >
            <Sparkles size={16} />
          </button>
        </div>

        {aiMode && (
          <div className="mt-3 p-4 rounded-[24px]" style={{ background: 'var(--bg-brand-popup)', border: '1px solid rgba(0,122,255,0.12)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={14} style={{ color: 'var(--text-brand)' }} />
              <span className="text-xs font-medium flex-1" style={{ color: 'var(--text-brand)' }}>
                AI智能搜索
              </span>
              <button
                className="ds-btn ds-btn--ghost ds-btn--icon ds-btn--sm"
                onClick={() => {
                  setTempApiKey(openaiApiKey || '')
                  setTempApiUrl(aiApiUrl || API_ENDPOINTS[0].baseUrl)
                  setTempModel(aiModel || API_ENDPOINTS[0].model || '')
                  setSelectedEndpoint(aiApiUrl ? 4 : 0)
                  setShowApiKeyModal(true)
                }}
                title="API设置"
              >
                <Settings size={14} style={{ color: 'var(--text-brand)' }} />
              </button>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <div className="ds-input flex-1">
                <input
                  type="text"
                  placeholder="用自然语言描述你想找什么..."
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAiSearch()}
                  disabled={aiLoading}
                />
              </div>
              <button
                className="ds-btn ds-btn--brand"
                onClick={handleAiSearch}
                disabled={aiLoading || !aiQuery.trim()}
              >
                {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
              </button>
            </div>
            {aiError && (
              <p className="text-xs text-red-500 mb-2">{aiError}</p>
            )}
            {openaiApiKey ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-text-tertiary flex-1 truncate">
                  {aiModel || 'gpt-3.5-turbo'}
                </span>
                <span className="w-2 h-2 rounded-full bg-[var(--accent-teal)]" />
              </div>
            ) : (
              <button
                className="text-xs text-[var(--text-brand)]"
                onClick={() => {
                  setTempApiKey('')
                  setTempApiUrl('')
                  setTempModel('')
                  setSelectedEndpoint(0)
                  setShowApiKeyModal(true)
                }}
              >
                点击配置 API Key
              </button>
            )}
          </div>
        )}
      </section>

      {aiMode && aiResults.length > 0 && (
        <section className="px-4 pb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="heading-xs">AI搜索结果</span>
            <span className="body-xs">{aiResults.length} 条相关</span>
          </div>
          <div className="flex flex-col gap-3">
            {aiResults.map((result, index) => (
              <div
                key={result.point.id}
                className="ds-card py-3 px-4 cursor-pointer"
                onClick={() => handleAddThought(result.point)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="body-xs" style={{ color: 'var(--text-tertiary)' }}>
                      #{index + 1}
                    </span>
                    <span className="ds-tag ds-tag--brand">{result.point.subject}</span>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{ background: 'var(--bg-brand-popup)', color: 'var(--text-brand)' }}
                    >
                      {result.relevance}%相关
                    </span>
                  </div>
                  <Sparkles size={14} style={{ color: 'var(--accent-amber)' }} />
                </div>
                <h3 className="font-medium text-sm text-foreground mb-1">
                  {result.point.title}
                </h3>
                <p className="text-xs text-text-secondary line-clamp-2 mb-2">
                  {result.point.thought}
                </p>
                <p className="text-xs italic" style={{ color: 'var(--text-brand)' }}>
                  {result.reason}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {pointsWithoutThought.length > 0 && (
        <section className="px-4 pb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="heading-xs">快速记录</span>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {pointsWithoutThought.slice(0, 5).map((point) => (
              <button
                key={point.id}
                className="ds-btn ds-btn--secondary ds-btn--sm flex-shrink-0"
                onClick={() => handleAddThought(point)}
              >
                <Plus size={12} />
                <span className="truncate max-w-[100px]">{point.title}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="px-4 pb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="heading-xs">全部思路</span>
          <span className="body-xs">{filteredThoughts.length} 条记录</span>
        </div>

        {filteredThoughts.length > 0 ? (
          <div className="flex flex-col gap-3">
            {filteredThoughts.map((point) => (
              <div
                key={point.id}
                className="ds-card py-3 px-4 cursor-pointer"
                onClick={() => handleAddThought(point)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="body-xs" style={{ color: 'var(--text-tertiary)' }}>
                      {formatDate(point.updatedAt)}
                    </span>
                    <span className="ds-tag ds-tag--brand">{point.subject}</span>
                  </div>
                  <Lightbulb size={14} style={{ color: 'var(--accent-amber)' }} />
                </div>
                <h3 className="font-medium text-sm text-foreground mb-2">
                  {point.title}
                </h3>
                <p
                  className="text-sm text-text-secondary"
                  style={{ lineHeight: '20px' }}
                >
                  {point.thought}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="ds-card py-12 text-center">
            <Lightbulb
              size={32}
              className="mx-auto mb-3"
              style={{ color: 'var(--text-tertiary)' }}
            />
            <p className="text-text-secondary text-sm mb-1">还没有思路记录</p>
            <p className="body-xs">学习过程中随时记录你的思考和灵感</p>
          </div>
        )}
      </section>

      {showApiKeyModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowApiKeyModal(false)}
          />
          <div className="relative w-full bg-white rounded-t-xl p-4 pb-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="heading-sm">配置 AI</h2>
              <button
                className="ds-btn ds-btn--ghost ds-btn--icon"
                onClick={() => setShowApiKeyModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="mb-4">
              <label className="text-sm font-medium text-foreground mb-2 block">
                API 地址
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {API_ENDPOINTS.map((endpoint, index) => (
                  <button
                    key={index}
                    className={`ds-btn ds-btn--sm ${
                      selectedEndpoint === index
                        ? 'ds-btn--brand'
                        : 'ds-btn--secondary'
                    }`}
                    onClick={() => handleEndpointSelect(index)}
                  >
                    {endpoint.name}
                  </button>
                ))}
              </div>
              <div className="ds-input">
                <input
                  type="text"
                  placeholder="输入 API 地址..."
                  value={tempApiUrl}
                  onChange={(e) => {
                    setTempApiUrl(e.target.value)
                    setSelectedEndpoint(4)
                  }}
                />
              </div>
              <p className="text-xs text-text-tertiary mt-1">
                {selectedEndpoint < 3
                  ? `将使用: ${tempApiUrl || API_ENDPOINTS[selectedEndpoint].baseUrl}/v1/chat/completions`
                  : '自动追加 /v1/chat/completions'}
              </p>
            </div>

            <div className="mb-4">
              <label className="text-sm font-medium text-foreground mb-2 block">
                API Key
              </label>
              <div className="ds-input">
                <input
                  type="password"
                  placeholder="sk-..."
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="text-sm font-medium text-foreground mb-2 block">
                模型名称
              </label>
              <div className="ds-input">
                <input
                  type="text"
                  placeholder={API_ENDPOINTS[selectedEndpoint]?.model || 'gpt-3.5-turbo'}
                  value={tempModel}
                  onChange={(e) => setTempModel(e.target.value)}
                />
              </div>
              <p className="text-xs text-text-tertiary mt-1">
                留空则使用默认模型 gpt-3.5-turbo
              </p>
            </div>

            <div className="flex gap-3">
              <button
                className="ds-btn ds-btn--secondary flex-1"
                onClick={() => setShowApiKeyModal(false)}
              >
                取消
              </button>
              <button
                className="ds-btn ds-btn--brand flex-1 min-h-[52px]"
                onClick={handleSaveApiKey}
                disabled={!tempApiKey.trim() || !tempApiUrl.trim()}
              >
                保存
              </button>
            </div>

            <p className="text-xs text-text-tertiary mt-3 text-center">
              没有 API Key？前往{' '}
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text-brand)]"
              >
                OpenAI 官网
              </a>{' '}
              申请
            </p>
          </div>
        </div>
      )}

      {showModal && selectedPoint && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowModal(false)}
          />
          <div className="relative w-full bg-white rounded-t-[28px] p-4 pb-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="heading-sm">记录思路</h2>
              <button
                className="ds-btn ds-btn--ghost ds-btn--icon"
                onClick={() => setShowModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="mb-4">
              <p className="font-medium text-sm text-foreground mb-1">
                {selectedPoint.title}
              </p>
              <span className="ds-tag ds-tag--brand">{selectedPoint.subject}</span>
            </div>

            <div className="mb-4">
              <label className="text-sm font-medium text-foreground mb-2 block">
                思路内容
              </label>
              <textarea
                className="ds-textarea"
                placeholder="记录你的思考过程、解题思路、灵感..."
                rows={8}
                value={thoughtText}
                onChange={(e) => setThoughtText(e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              <button
                className="ds-btn ds-btn--secondary flex-1"
                onClick={() => setShowModal(false)}
              >
                取消
              </button>
              <button
                className="ds-btn ds-btn--brand flex-1"
                onClick={handleSaveThought}
                disabled={!thoughtText.trim()}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default Thoughts
