export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr)
  const now = new Date()
  const today = now.toDateString()
  const targetDate = date.toDateString()

  if (today === targetDate) {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (yesterday.toDateString() === targetDate) {
    return '昨天'
  }

  return date.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
  })
}

export const formatTimeAgo = (dateStr: string): string => {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`

  return date.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
  })
}

export const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)

  if (hours > 0) {
    return `${hours}h${minutes}m`
  }
  return `${minutes}分钟`
}

export const formatGreeting = (): string => {
  const hour = new Date().getHours()
  if (hour < 6) return '凌晨好'
  if (hour < 12) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  if (hour < 22) return '晚上好'
  return '夜深了'
}

export const formatTodayDate = (): string => {
  const now = new Date()
  const month = now.getMonth() + 1
  const day = now.getDate()
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const weekday = weekdays[now.getDay()]
  return `${month}月${day}日 · ${weekday}`
}

export const getDifficultyLabel = (difficulty: 'easy' | 'medium' | 'hard'): string => {
  const map = {
    easy: '简单',
    medium: '中等',
    hard: '困难',
  }
  return map[difficulty]
}

export const getDifficultyColor = (difficulty: 'easy' | 'medium' | 'hard'): string => {
  const map = {
    easy: 'ds-tag--success',
    medium: 'ds-tag--warning',
    hard: 'ds-tag--danger',
  }
  return map[difficulty]
}

export const getStatusLabel = (status: string): string => {
  const map: Record<string, string> = {
    pending: '待学习',
    learning: '学习中',
    mastered: '已掌握',
    deferred: '已暂缓',
  }
  return map[status] || status
}

export const formatTimer = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export const getTimerPhaseLabel = (phase: string): string => {
  const map: Record<string, string> = {
    focus: '专注中',
    shortBreak: '短休息',
    longBreak: '长休息',
  }
  return map[phase] || phase
}
