import type { KnowledgePoint } from '../types'

export const API_ENDPOINTS: Array<{ name: string; baseUrl: string; model?: string }> = [
  { name: 'ArkCoding Plan', baseUrl: 'https://ark.cn-beijing.volces.com/api/coding/v3', model: 'doubao-seed-code-preview-latest' },
  { name: 'OpenAI 官方', baseUrl: 'https://api.openai.com' },
  { name: 'OneAPI', baseUrl: 'https://api.example.com' },
  { name: 'Proxy (代理)', baseUrl: 'http://localhost:3000' },
  { name: 'Custom (自定义)', baseUrl: '' },
]

const buildApiEndpoint = (baseUrl: string): string => {
  const cleanUrl = baseUrl.replace(/\/$/, '')
  if (/\/v\d+$/.test(cleanUrl)) {
    return `${cleanUrl}/chat/completions`
  }
  if (/\/v\d+\/chat\/completions$/.test(cleanUrl)) {
    return cleanUrl
  }
  if (/\/chat\/completions$/.test(cleanUrl)) {
    return cleanUrl
  }
  return `${cleanUrl}/v1/chat/completions`
}

interface AISearchResult {
  point: KnowledgePoint
  relevance: number
  reason: string
}

export const searchThoughtsWithAI = async (
  apiKey: string,
  query: string,
  thoughts: KnowledgePoint[],
  apiUrl?: string,
  model?: string
): Promise<AISearchResult[]> => {
  if (!apiKey || !query.trim() || thoughts.length === 0) {
    return []
  }

  const baseUrl = apiUrl || 'https://api.openai.com'
  const apiEndpoint = buildApiEndpoint(baseUrl)
  const modelName = model || 'gpt-3.5-turbo'

  const thoughtsContext = thoughts
    .map((t, i) => `${i + 1}. 标题: ${t.title}\n科目: ${t.subject}\n思路: ${t.thought || '暂无'}\n`)
    .join('\n')

  const systemPrompt = `你是一个学习助手，帮助用户在他们已有的思考记录中搜索相关内容。

对于用户的问题，你需要：
1. 理解用户想找什么
2. 在思考记录中找到最相关的条目
3. 评估相关性（0-100%）
4. 用中文给出简短的理由

请以JSON数组格式返回结果，格式如下：
[
  {"index": 1, "relevance": 95, "reason": "因为..."},
  {"index": 2, "relevance": 80, "reason": "因为..."}
]

只返回相关的条目，最多5个。如果完全不相关，返回空数组。`

  const userPrompt = `用户问题: ${query}

思考记录:
${thoughtsContext}

请找出与用户问题最相关的思考记录。`

  try {
    const response = await fetch(apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error?.message || 'API请求失败')
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content

    if (!content) {
      return []
    }

    const results = JSON.parse(content)

    return results
      .filter((r: { index: number; relevance: number }) => r.relevance > 30)
      .sort((a: { relevance: number }, b: { relevance: number }) => b.relevance - a.relevance)
      .map((r: { index: number; relevance: number; reason: string }) => ({
        point: thoughts[r.index - 1],
        relevance: r.relevance,
        reason: r.reason,
      }))
      .slice(0, 5)
  } catch (error) {
    console.error('AI搜索失败:', error)
    throw error
  }
}

export const askAIAboutThought = async (
  apiKey: string,
  question: string,
  thought: KnowledgePoint,
  apiUrl?: string,
  model?: string
): Promise<string> => {
  if (!apiKey || !question.trim()) {
    return ''
  }

  const baseUrl = apiUrl || 'https://api.openai.com'
  const apiEndpoint = buildApiEndpoint(baseUrl)
  const modelName = model || 'gpt-3.5-turbo'

  const context = `
知识点标题: ${thought.title}
科目: ${thought.subject}
来源: ${thought.sourceQuestion || '无'}
备注: ${thought.note || '无'}
已有思路: ${thought.thought || '暂无'}
`

  const systemPrompt = `你是一个学习助手，专注于帮助学生理解和深化他们的学习思考。
请用简洁、鼓励性的语言回答问题，结合学生已有的思考内容。`

  const userPrompt = `问题: ${question}

相关知识点信息:
${context}

请回答学生的问题。`

  try {
    const response = await fetch(apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 300,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error?.message || 'API请求失败')
    }

    const data = await response.json()
    return data.choices[0]?.message?.content || ''
  } catch (error) {
    console.error('AI问答失败:', error)
    throw error
  }
}
