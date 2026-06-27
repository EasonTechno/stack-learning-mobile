export type PlanningMode = 'FIFO' | 'DFS' | 'BFS'

export type KnowledgeStatus = 'pending' | 'learning' | 'mastered' | 'deferred'

export type Difficulty = 'easy' | 'medium' | 'hard'

export interface KnowledgePoint {
  id: string
  title: string
  subject: string
  sourceQuestion?: string
  difficulty: Difficulty
  note?: string
  status: KnowledgeStatus
  batchId: string
  createdAt: string
  updatedAt: string
  masteredAt?: string
  reviewCount: number
  thought?: string
  totalStudyTime: number
  currentSessionTime: number
  lastStudyAt?: string
}

export interface PracticeBatch {
  id: string
  name: string
  status: 'active' | 'completed'
  createdAt: string
  completedAt?: string
  knowledgePointIds: string[]
  totalStudyTime?: number
}

export interface StudyEvent {
  id: string
  type: 'push' | 'review' | 'master' | 'defer' | 'delete' | 'thought'
  knowledgePointId: string
  title: string
  createdAt: string
  detail?: string
}

export type TimerPhase = 'focus' | 'shortBreak' | 'longBreak'
export type TimerStatus = 'idle' | 'running' | 'paused'

export interface PomodoroSettings {
  focusDuration: number
  shortBreakDuration: number
  longBreakDuration: number
  longBreakInterval: number
}

export interface AppState {
  planningMode: PlanningMode
  knowledgeStack: KnowledgePoint[]
  batches: PracticeBatch[]
  activeBatchId: string
  events: StudyEvent[]
  currentSessionId: string | null
  studyStartTime: string | null
  totalStudyTimeToday: number
  currentKnowledgePointId: string | null

  timerPhase: TimerPhase
  timerStatus: TimerStatus
  timeRemaining: number
  completedPomodorosToday: number
  pomodoroSettings: PomodoroSettings
  lastTimerTickAt: string | null
  accumulatedFocusTime: number

  openaiApiKey: string | null
  aiApiUrl: string | null
  aiModel: string | null
}
