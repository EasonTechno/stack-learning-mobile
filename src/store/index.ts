import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  AppState,
  KnowledgePoint,
  PracticeBatch,
  StudyEvent,
  PlanningMode,
  Difficulty,
  KnowledgeStatus,
  TimerPhase,
  PomodoroSettings,
} from '../types'

const generateId = () => Math.random().toString(36).substring(2, 11)

const createInitialBatch = (): PracticeBatch => ({
  id: generateId(),
  name: '练习批次 1',
  status: 'active',
  createdAt: new Date().toISOString(),
  knowledgePointIds: [],
})

const DEFAULT_POMODORO_SETTINGS: PomodoroSettings = {
  focusDuration: 25 * 60,
  shortBreakDuration: 5 * 60,
  longBreakDuration: 15 * 60,
  longBreakInterval: 4,
}

interface StoreActions {
  addKnowledgePoint: (data: {
    title: string
    subject: string
    sourceQuestion?: string
    difficulty: Difficulty
    note?: string
  }) => void
  markMastered: (id: string) => void
  markLearning: (id: string) => void
  deferKnowledgePoint: (id: string) => void
  deleteKnowledgePoint: (id: string) => void
  restoreKnowledgePoint: (id: string) => void
  setPlanningMode: (mode: PlanningMode) => void
  endBatch: () => void
  startNewSession: (batchName: string) => void
  endSession: () => void
  getRecommended: () => KnowledgePoint | undefined
  getPendingCount: () => number
  getMasteredCount: () => number
  getTodayMasteredCount: () => number
  getActiveBatch: () => PracticeBatch | undefined
  getBatchById: (id: string) => PracticeBatch | undefined
  addThought: (id: string, thought: string) => void
  getThoughts: () => KnowledgePoint[]
  getTotalStudyTime: () => number
  getCurrentKnowledgePoint: () => KnowledgePoint | undefined

  startTimer: (knowledgePointId?: string) => void
  pauseTimer: () => void
  resetTimer: () => void
  skipPhase: () => void
  tickTimer: () => void
  syncTimer: () => void
  setTimerPhase: (phase: TimerPhase) => void
  updatePomodoroSettings: (settings: Partial<PomodoroSettings>) => void
  getCurrentFocusElapsed: () => number
  setCurrentKnowledgePoint: (id: string | null) => void
  addStudyTimeToPoint: (pointId: string, seconds: number) => void

  setOpenaiApiKey: (key: string | null) => void
  setAiApiUrl: (url: string | null) => void
  setAiModel: (model: string | null) => void
}

const initialState: AppState = {
  planningMode: 'DFS',
  knowledgeStack: [],
  batches: [createInitialBatch()],
  activeBatchId: '',
  events: [],
  currentSessionId: null,
  studyStartTime: null,
  totalStudyTimeToday: 0,
  currentKnowledgePointId: null,

  timerPhase: 'focus',
  timerStatus: 'idle',
  timeRemaining: DEFAULT_POMODORO_SETTINGS.focusDuration,
  completedPomodorosToday: 0,
  pomodoroSettings: DEFAULT_POMODORO_SETTINGS,
  lastTimerTickAt: null,
  accumulatedFocusTime: 0,

  openaiApiKey: null,
  aiApiUrl: null,
  aiModel: null,
}

const initializeWithBatch = (): AppState => {
  const batch = createInitialBatch()
  return {
    ...initialState,
    batches: [batch],
    activeBatchId: batch.id,
  }
}

export const useStore = create<AppState & StoreActions>()(
  persist(
    (set, get) => ({
      ...initializeWithBatch(),

      addKnowledgePoint: (data) => {
        const { activeBatchId, knowledgeStack, batches, events } = get()
        const now = new Date().toISOString()
        const newPoint: KnowledgePoint = {
          id: generateId(),
          title: data.title,
          subject: data.subject,
          sourceQuestion: data.sourceQuestion,
          difficulty: data.difficulty,
          note: data.note,
          status: 'pending',
          batchId: activeBatchId,
          createdAt: now,
          updatedAt: now,
          reviewCount: 0,
          totalStudyTime: 0,
          currentSessionTime: 0,
        }

        const updatedBatches = batches.map((b) =>
          b.id === activeBatchId
            ? { ...b, knowledgePointIds: [...b.knowledgePointIds, newPoint.id] }
            : b
        )

        const newEvent: StudyEvent = {
          id: generateId(),
          type: 'push',
          knowledgePointId: newPoint.id,
          title: newPoint.title,
          createdAt: now,
        }

        set({
          knowledgeStack: [...knowledgeStack, newPoint],
          batches: updatedBatches,
          events: [newEvent, ...events],
        })
      },

      markMastered: (id) => {
        const now = new Date().toISOString()
        const { knowledgeStack, events, currentKnowledgePointId } = get()
        const point = knowledgeStack.find((p) => p.id === id)
        if (!point) return

        const updatedStack = knowledgeStack.map((p) =>
          p.id === id
            ? { ...p, status: 'mastered' as KnowledgeStatus, masteredAt: now, updatedAt: now, lastStudyAt: now }
            : p
        )

        const newEvent: StudyEvent = {
          id: generateId(),
          type: 'master',
          knowledgePointId: id,
          title: point.title,
          createdAt: now,
        }

        const newCurrentId = currentKnowledgePointId === id ? null : currentKnowledgePointId

        set({
          knowledgeStack: updatedStack,
          events: [newEvent, ...events],
          currentKnowledgePointId: newCurrentId,
        })
      },

      markLearning: (id) => {
        const now = new Date().toISOString()
        const { knowledgeStack, events } = get()
        const point = knowledgeStack.find((p) => p.id === id)
        if (!point) return

        const updatedStack = knowledgeStack.map((p) =>
          p.id === id
            ? {
                ...p,
                status: 'learning' as KnowledgeStatus,
                reviewCount: p.reviewCount + 1,
                updatedAt: now,
                lastStudyAt: now,
              }
            : p
        )

        const newEvent: StudyEvent = {
          id: generateId(),
          type: 'review',
          knowledgePointId: id,
          title: point.title,
          createdAt: now,
        }

        set({
          knowledgeStack: updatedStack,
          events: [newEvent, ...events],
          currentKnowledgePointId: id,
        })
      },

      deferKnowledgePoint: (id) => {
        const now = new Date().toISOString()
        const { knowledgeStack, events, currentKnowledgePointId } = get()
        const point = knowledgeStack.find((p) => p.id === id)
        if (!point) return

        const updatedStack = knowledgeStack.map((p) =>
          p.id === id
            ? { ...p, status: 'deferred' as KnowledgeStatus, updatedAt: now, lastStudyAt: now }
            : p
        )

        const newEvent: StudyEvent = {
          id: generateId(),
          type: 'defer',
          knowledgePointId: id,
          title: point.title,
          createdAt: now,
        }

        const newCurrentId = currentKnowledgePointId === id ? null : currentKnowledgePointId

        set({
          knowledgeStack: updatedStack,
          events: [newEvent, ...events],
          currentKnowledgePointId: newCurrentId,
        })
      },

      deleteKnowledgePoint: (id) => {
        const now = new Date().toISOString()
        const { knowledgeStack, batches, events, currentKnowledgePointId } = get()
        const point = knowledgeStack.find((p) => p.id === id)
        if (!point) return

        const updatedStack = knowledgeStack.filter((p) => p.id !== id)
        const updatedBatches = batches.map((b) => ({
          ...b,
          knowledgePointIds: b.knowledgePointIds.filter((pid) => pid !== id),
        }))

        const newEvent: StudyEvent = {
          id: generateId(),
          type: 'delete',
          knowledgePointId: id,
          title: point.title,
          createdAt: now,
        }

        const newCurrentId = currentKnowledgePointId === id ? null : currentKnowledgePointId

        set({
          knowledgeStack: updatedStack,
          batches: updatedBatches,
          events: [newEvent, ...events],
          currentKnowledgePointId: newCurrentId,
        })
      },

      restoreKnowledgePoint: (id) => {
        const now = new Date().toISOString()
        set((state) => ({
          knowledgeStack: state.knowledgeStack.map((p) =>
            p.id === id
              ? { ...p, status: 'pending' as KnowledgeStatus, updatedAt: now }
              : p
          ),
        }))
      },

      setPlanningMode: (mode) => {
        set({ planningMode: mode })
      },

      endBatch: () => {
        const now = new Date().toISOString()
        const { batches, activeBatchId } = get()
        const batchNumber = batches.filter((b) => b.status === 'completed').length + 2

        const updatedBatches = batches.map((b) =>
          b.id === activeBatchId
            ? { ...b, status: 'completed' as const, completedAt: now }
            : b
        )

        const newBatch: PracticeBatch = {
          id: generateId(),
          name: `练习批次 ${batchNumber}`,
          status: 'active',
          createdAt: now,
          knowledgePointIds: [],
        }

        set({
          batches: [...updatedBatches, newBatch],
          activeBatchId: newBatch.id,
        })
      },

      startNewSession: (batchName) => {
        const now = new Date().toISOString()
        const { batches, pomodoroSettings, knowledgeStack } = get()
        const batchNumber = batches.length + 1

        const newBatch: PracticeBatch = {
          id: generateId(),
          name: batchName || `学习回合 ${batchNumber}`,
          status: 'active',
          createdAt: now,
          knowledgePointIds: [],
          totalStudyTime: 0,
        }

        const resetStack = knowledgeStack.map((p) => ({
          ...p,
          currentSessionTime: 0,
          status: p.status === 'mastered' ? p.status : ('pending' as KnowledgeStatus),
        }))

        set({
          batches: [...batches, newBatch],
          activeBatchId: newBatch.id,
          currentSessionId: newBatch.id,
          studyStartTime: now,
          knowledgeStack: resetStack,
          timerPhase: 'focus',
          timerStatus: 'idle',
          timeRemaining: pomodoroSettings.focusDuration,
          lastTimerTickAt: null,
          accumulatedFocusTime: 0,
          currentKnowledgePointId: null,
        })
      },

      endSession: () => {
        const now = new Date().toISOString()
        const { studyStartTime, batches, activeBatchId, totalStudyTimeToday, accumulatedFocusTime, pomodoroSettings, timerStatus } = get()

        let sessionDuration = accumulatedFocusTime
        if (studyStartTime) {
          sessionDuration = accumulatedFocusTime
        }

        if (timerStatus === 'running') {
          const state = get()
          if (state.lastTimerTickAt && state.timerPhase === 'focus') {
            const elapsed = Math.floor((new Date(now).getTime() - new Date(state.lastTimerTickAt).getTime()) / 1000)
            sessionDuration = accumulatedFocusTime + elapsed
          }
        }

        const updatedBatches = batches.map((b) =>
          b.id === activeBatchId
            ? {
                ...b,
                status: 'completed' as const,
                completedAt: now,
                totalStudyTime: (b.totalStudyTime || 0) + sessionDuration,
              }
            : b
        )

        set({
          batches: updatedBatches,
          currentSessionId: null,
          studyStartTime: null,
          totalStudyTimeToday: totalStudyTimeToday + sessionDuration,
          timerStatus: 'idle',
          timerPhase: 'focus',
          timeRemaining: pomodoroSettings.focusDuration,
          lastTimerTickAt: null,
          currentKnowledgePointId: null,
        })
      },

      getRecommended: () => {
        const { knowledgeStack, planningMode, currentKnowledgePointId } = get()

        // 如果有当前正在学习的知识点，返回当前（保持当前任务，完成后再切换）
        if (currentKnowledgePointId) {
          const current = knowledgeStack.find((p) => p.id === currentKnowledgePointId)
          if (current && (current.status === 'pending' || current.status === 'learning')) {
            return current
          }
        }

        const activePoints = knowledgeStack.filter(
          (p) => p.status === 'pending' || p.status === 'learning'
        )

        if (activePoints.length === 0) return undefined

        const stackIndex = new Map(knowledgeStack.map((point, index) => [point.id, index]))

        switch (planningMode) {
          case 'FIFO':
            return activePoints[0]
          case 'DFS':
            return activePoints[activePoints.length - 1]
          case 'BFS': {
            const batchOrder = new Map<string, number>()
            get()
              .batches.filter((b) => b.status === 'active')
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .forEach((b, i) => batchOrder.set(b.id, i))

            return [...activePoints].sort((a, b) => {
              const batchA = batchOrder.get(a.batchId) ?? 999
              const batchB = batchOrder.get(b.batchId) ?? 999
              if (batchA !== batchB) return batchA - batchB
              return (stackIndex.get(b.id) ?? -1) - (stackIndex.get(a.id) ?? -1)
            })[0]
          }
          default:
            return activePoints[0]
        }
      },

      getPendingCount: () => {
        return get().knowledgeStack.filter(
          (p) => p.status === 'pending' || p.status === 'learning'
        ).length
      },

      getMasteredCount: () => {
        return get().knowledgeStack.filter((p) => p.status === 'mastered').length
      },

      getTodayMasteredCount: () => {
        const today = new Date().toDateString()
        return get().knowledgeStack.filter((p) => {
          if (!p.masteredAt) return false
          return new Date(p.masteredAt).toDateString() === today
        }).length
      },

      getActiveBatch: () => {
        return get().batches.find((b) => b.id === get().activeBatchId)
      },

      getBatchById: (id) => {
        return get().batches.find((b) => b.id === id)
      },

      addThought: (id, thought) => {
        const now = new Date().toISOString()
        const { knowledgeStack, events } = get()
        const point = knowledgeStack.find((p) => p.id === id)
        if (!point) return

        const updatedStack = knowledgeStack.map((p) =>
          p.id === id ? { ...p, thought, updatedAt: now } : p
        )

        const newEvent: StudyEvent = {
          id: generateId(),
          type: 'thought',
          knowledgePointId: id,
          title: point.title,
          createdAt: now,
          detail: thought.substring(0, 50),
        }

        set({
          knowledgeStack: updatedStack,
          events: [newEvent, ...events],
        })
      },

      getThoughts: () => {
        return get().knowledgeStack.filter((p) => p.thought && p.thought.length > 0)
      },

      getTotalStudyTime: () => {
        const { knowledgeStack } = get()
        return knowledgeStack.reduce((acc, p) => acc + (p.totalStudyTime || 0), 0)
      },

      getCurrentKnowledgePoint: () => {
        const { currentKnowledgePointId, knowledgeStack } = get()
        if (!currentKnowledgePointId) return undefined
        return knowledgeStack.find((p) => p.id === currentKnowledgePointId)
      },

      setCurrentKnowledgePoint: (id) => {
        set({ currentKnowledgePointId: id })
      },

      addStudyTimeToPoint: (pointId: string, seconds: number) => {
        const now = new Date().toISOString()
        set((state) => ({
          knowledgeStack: state.knowledgeStack.map((p) =>
            p.id === pointId
              ? {
                  ...p,
                  totalStudyTime: (p.totalStudyTime || 0) + seconds,
                  currentSessionTime: (p.currentSessionTime || 0) + seconds,
                  lastStudyAt: now,
                }
              : p
          ),
        }))
      },

      startTimer: (knowledgePointId) => {
        const now = new Date().toISOString()
        const { getRecommended, currentKnowledgePointId } = get()

        let pointId = knowledgePointId || currentKnowledgePointId
        if (!pointId) {
          const recommended = getRecommended()
          if (recommended) {
            pointId = recommended.id
          }
        }

        set({
          timerStatus: 'running',
          lastTimerTickAt: now,
          currentKnowledgePointId: pointId,
        })
      },

      pauseTimer: () => {
        const { lastTimerTickAt, timerPhase, accumulatedFocusTime, currentKnowledgePointId, knowledgeStack } = get()
        const now = new Date().toISOString()

        let newAccumulated = accumulatedFocusTime
        let elapsed = 0
        if (lastTimerTickAt && timerPhase === 'focus') {
          elapsed = Math.floor((new Date(now).getTime() - new Date(lastTimerTickAt).getTime()) / 1000)
          newAccumulated = accumulatedFocusTime + elapsed
        }

        let updatedStack = knowledgeStack
        if (currentKnowledgePointId && timerPhase === 'focus' && elapsed > 0) {
          updatedStack = knowledgeStack.map((p) =>
            p.id === currentKnowledgePointId
              ? {
                  ...p,
                  totalStudyTime: (p.totalStudyTime || 0) + elapsed,
                  currentSessionTime: (p.currentSessionTime || 0) + elapsed,
                  lastStudyAt: now,
                }
              : p
          )
        }

        set({
          timerStatus: 'paused',
          lastTimerTickAt: null,
          accumulatedFocusTime: newAccumulated,
          knowledgeStack: updatedStack,
        })
      },

      resetTimer: () => {
        const { pomodoroSettings, timerPhase } = get()
        const duration = timerPhase === 'focus' ? pomodoroSettings.focusDuration
          : timerPhase === 'shortBreak' ? pomodoroSettings.shortBreakDuration
          : pomodoroSettings.longBreakDuration

        set({
          timerStatus: 'idle',
          timeRemaining: duration,
          lastTimerTickAt: null,
        })
      },

      setTimerPhase: (phase) => {
        const { pomodoroSettings } = get()
        const duration = phase === 'focus' ? pomodoroSettings.focusDuration
          : phase === 'shortBreak' ? pomodoroSettings.shortBreakDuration
          : pomodoroSettings.longBreakDuration

        set({
          timerPhase: phase,
          timerStatus: 'idle',
          timeRemaining: duration,
          lastTimerTickAt: null,
        })
      },

      skipPhase: () => {
        const { timerPhase, completedPomodorosToday, pomodoroSettings } = get()

        if (timerPhase === 'focus') {
          const newCount = completedPomodorosToday + 1
          const nextPhase: TimerPhase = newCount % pomodoroSettings.longBreakInterval === 0
            ? 'longBreak'
            : 'shortBreak'
          const nextDuration = nextPhase === 'longBreak'
            ? pomodoroSettings.longBreakDuration
            : pomodoroSettings.shortBreakDuration

          set({
            timerPhase: nextPhase,
            timerStatus: 'idle',
            timeRemaining: nextDuration,
            completedPomodorosToday: newCount,
            lastTimerTickAt: null,
          })
        } else {
          set({
            timerPhase: 'focus',
            timerStatus: 'idle',
            timeRemaining: pomodoroSettings.focusDuration,
            lastTimerTickAt: null,
          })
        }
      },

      tickTimer: () => {
        const state = get()
        const { timerStatus, timeRemaining, timerPhase, lastTimerTickAt, accumulatedFocusTime, completedPomodorosToday, pomodoroSettings, currentKnowledgePointId, knowledgeStack } = state

        if (timerStatus !== 'running') return

        const now = new Date().toISOString()
        let elapsed = 1
        if (lastTimerTickAt) {
          elapsed = Math.max(1, Math.floor((new Date(now).getTime() - new Date(lastTimerTickAt).getTime()) / 1000))
        }

        const newRemaining = Math.max(0, timeRemaining - elapsed)
        let newAccumulated = accumulatedFocusTime
        let updatedStack = knowledgeStack

        if (timerPhase === 'focus') {
          const focusElapsed = Math.min(elapsed, timeRemaining)
          newAccumulated = accumulatedFocusTime + focusElapsed

          if (currentKnowledgePointId && focusElapsed > 0) {
            updatedStack = knowledgeStack.map((p) =>
              p.id === currentKnowledgePointId
                ? {
                    ...p,
                    totalStudyTime: (p.totalStudyTime || 0) + focusElapsed,
                    currentSessionTime: (p.currentSessionTime || 0) + focusElapsed,
                    lastStudyAt: now,
                  }
                : p
            )
          }
        }

        if (newRemaining <= 0) {
          if (timerPhase === 'focus') {
            const newCount = completedPomodorosToday + 1
            const nextPhase: TimerPhase = newCount % pomodoroSettings.longBreakInterval === 0
              ? 'longBreak'
              : 'shortBreak'
            const nextDuration = nextPhase === 'longBreak'
              ? pomodoroSettings.longBreakDuration
              : pomodoroSettings.shortBreakDuration

            set({
              timerPhase: nextPhase,
              timerStatus: 'idle',
              timeRemaining: nextDuration,
              completedPomodorosToday: newCount,
              lastTimerTickAt: null,
              accumulatedFocusTime: newAccumulated,
              knowledgeStack: updatedStack,
            })
          } else {
            set({
              timerPhase: 'focus',
              timerStatus: 'idle',
              timeRemaining: pomodoroSettings.focusDuration,
              lastTimerTickAt: null,
              accumulatedFocusTime: newAccumulated,
              knowledgeStack: updatedStack,
            })
          }
        } else {
          set({
            timeRemaining: newRemaining,
            lastTimerTickAt: now,
            accumulatedFocusTime: newAccumulated,
            knowledgeStack: updatedStack,
          })
        }
      },

      syncTimer: () => {
        const state = get()
        const { timerStatus, lastTimerTickAt, timeRemaining, timerPhase, accumulatedFocusTime, completedPomodorosToday, pomodoroSettings, currentKnowledgePointId, knowledgeStack } = state

        if (timerStatus !== 'running' || !lastTimerTickAt) return

        const now = new Date()
        const lastTick = new Date(lastTimerTickAt)
        const elapsedSeconds = Math.floor((now.getTime() - lastTick.getTime()) / 1000)

        if (elapsedSeconds <= 0) return

        const newRemaining = Math.max(0, timeRemaining - elapsedSeconds)
        let newAccumulated = accumulatedFocusTime
        let updatedStack = knowledgeStack

        if (timerPhase === 'focus') {
          const focusElapsed = Math.min(elapsedSeconds, timeRemaining)
          newAccumulated = accumulatedFocusTime + focusElapsed

          if (currentKnowledgePointId && focusElapsed > 0) {
            updatedStack = knowledgeStack.map((p) =>
              p.id === currentKnowledgePointId
                ? {
                    ...p,
                    totalStudyTime: (p.totalStudyTime || 0) + focusElapsed,
                    currentSessionTime: (p.currentSessionTime || 0) + focusElapsed,
                    lastStudyAt: now.toISOString(),
                  }
                : p
            )
          }
        }

        if (newRemaining <= 0) {
          if (timerPhase === 'focus') {
            const newCount = completedPomodorosToday + 1
            const nextPhase: TimerPhase = newCount % pomodoroSettings.longBreakInterval === 0
              ? 'longBreak'
              : 'shortBreak'
            const nextDuration = nextPhase === 'longBreak'
              ? pomodoroSettings.longBreakDuration
              : pomodoroSettings.shortBreakDuration

            set({
              timerPhase: nextPhase,
              timerStatus: 'idle',
              timeRemaining: nextDuration,
              completedPomodorosToday: newCount,
              lastTimerTickAt: null,
              accumulatedFocusTime: newAccumulated,
              knowledgeStack: updatedStack,
            })
          } else {
            set({
              timerPhase: 'focus',
              timerStatus: 'idle',
              timeRemaining: pomodoroSettings.focusDuration,
              lastTimerTickAt: null,
              accumulatedFocusTime: newAccumulated,
              knowledgeStack: updatedStack,
            })
          }
        } else {
          set({
            timeRemaining: newRemaining,
            lastTimerTickAt: now.toISOString(),
            accumulatedFocusTime: newAccumulated,
            knowledgeStack: updatedStack,
          })
        }
      },

      updatePomodoroSettings: (settings) => {
        const { pomodoroSettings, timerPhase, timerStatus } = get()
        const newSettings = { ...pomodoroSettings, ...settings }

        if (timerStatus === 'idle') {
          const duration = timerPhase === 'focus' ? newSettings.focusDuration
            : timerPhase === 'shortBreak' ? newSettings.shortBreakDuration
            : newSettings.longBreakDuration
          set({
            pomodoroSettings: newSettings,
            timeRemaining: duration,
          })
        } else {
          set({ pomodoroSettings: newSettings })
        }
      },

      getCurrentFocusElapsed: () => {
        const { pomodoroSettings, timeRemaining, timerPhase } = get()
        const total = timerPhase === 'focus' ? pomodoroSettings.focusDuration
          : timerPhase === 'shortBreak' ? pomodoroSettings.shortBreakDuration
          : pomodoroSettings.longBreakDuration
        return total - timeRemaining
      },

      setOpenaiApiKey: (key) => {
        set({ openaiApiKey: key })
      },

      setAiApiUrl: (url) => {
        set({ aiApiUrl: url })
      },

      setAiModel: (model) => {
        set({ aiModel: model })
      },
    }),
    {
      name: 'stack-learning-state',
      onRehydrateStorage: () => (state) => {
        if (state && !state.activeBatchId) {
          const batch = createInitialBatch()
          state.batches = [batch]
          state.activeBatchId = batch.id
        }
        if (state) {
          const today = new Date().toDateString()
          const todayStr = state.studyStartTime
            ? new Date(state.studyStartTime).toDateString()
            : null
          if (todayStr && todayStr !== today) {
            state.completedPomodorosToday = 0
            state.totalStudyTimeToday = 0
          }
          state.timerStatus = 'idle'
          state.lastTimerTickAt = null
          state.currentKnowledgePointId = null
        }
      },
    }
  )
)
