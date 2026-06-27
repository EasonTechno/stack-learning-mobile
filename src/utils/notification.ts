import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'

export const isCapacitorNative = Capacitor.isNativePlatform()

export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!isCapacitorNative) return true

  try {
    const perm = await LocalNotifications.requestPermissions()
    return perm.display === 'granted'
  } catch {
    return false
  }
}

export const schedulePomodoroNotification = async (
  phase: 'focus' | 'shortBreak' | 'longBreak',
  durationSeconds: number
) => {
  if (!isCapacitorNative) return

  try {
    await LocalNotifications.cancel({ notifications: [{ id: 1001 }] })

    const title = phase === 'focus' ? '专注时间结束！' : '休息时间结束！'
    const body = phase === 'focus'
      ? '该休息一下了，活动活动身体吧～'
      : '休息好了吗？继续加油学习吧！'

    await LocalNotifications.schedule({
      notifications: [
        {
          id: 1001,
          title,
          body,
          schedule: {
            at: new Date(Date.now() + durationSeconds * 1000),
          },
          sound: 'beep.wav',
        },
      ],
    })
  } catch (e) {
    console.warn('Schedule notification failed:', e)
  }
}

export const cancelPomodoroNotification = async () => {
  if (!isCapacitorNative) return

  try {
    await LocalNotifications.cancel({ notifications: [{ id: 1001 }] })
  } catch (e) {
    console.warn('Cancel notification failed:', e)
  }
}
