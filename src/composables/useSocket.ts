/* eslint-disable no-unused-vars */
import { io, type Socket } from 'socket.io-client'

export interface SubtitleSegment {
  lang: string
  text: string
  timestamp?: number
}

export interface SubtitleEvent {
  timestamp: number
  segments: SubtitleSegment[]
}

export interface SummaryEvent {
  summary: string
  updatedAt?: number
}

export type SubtitleHandler = (payload: SubtitleEvent) => void
export type SummaryHandler = (payload: SummaryEvent) => void

export interface SocketService {
  onSubtitle: (handler: SubtitleHandler) => () => void
  onSummary: (handler: SummaryHandler) => () => void
  disconnect: () => void
}

const FALLBACK_LANGS = ['en', 'zh-TW', 'ja']
const FALLBACK_SENTENCES = [
  'Welcome to our session on AI-driven workflows.',
  '即時字幕是由 AI 自動產生，可能包含錯誤。',
  'リアルタイム字幕は機械生成のため誤りを含む可能性があります。',
]

export function useSocket(room: string): SocketService {
  const socketUrl = import.meta.env.VITE_SOCKET_URL

  if (socketUrl) {
    const socket: Socket = io(socketUrl, {
      transports: ['websocket'],
      query: { room },
    })

    const register = <T>(event: string, handler: (payload: T) => void): (() => void) => {
      const typedHandler = (payload: T) => handler(payload)
      socket.on(event, typedHandler)
      return () => socket.off(event, typedHandler)
    }

    const onSubtitle = (handler: SubtitleHandler) => {
      const wrapped = (payload: any) => {
        if (!payload) return

        // 如果有 state，就只處理已經辨識完成的
        // 但如果沒有 state 欄位，也允許通過（可能是不同格式的 payload）
        if (payload.state !== undefined && typeof payload.state === 'string') {
          if (payload.state.toLowerCase() !== 'recognized') {
            return
          }
        }

        const now = Date.now()
        const segments: SubtitleSegment[] = []

        // 判斷原文語言
        const sourceLang = String(payload.language || '').toLowerCase()
        const sourceText = String(payload.text || '').trim()

        if (!sourceText) return

        // 判斷原文是中文還是英文
        const isSourceZh = sourceLang === 'zh-tw' || sourceLang === 'zh' || sourceLang === 'zh-cn'
        const isSourceEn = sourceLang === 'en'

        // 加入原文（優先處理中文和英文）
        if (isSourceZh) {
          segments.push({
            lang: 'zh-TW',
            text: sourceText,
            timestamp: now,
          })
        } else if (isSourceEn) {
          segments.push({
            lang: 'en',
            text: sourceText,
            timestamp: now,
          })
        } else if (sourceLang) {
          // 如果無法判斷，但至少知道語言代碼，嘗試標準化
          // 可能是其他格式的中文或英文
          if (sourceLang.includes('zh')) {
            segments.push({
              lang: 'zh-TW',
              text: sourceText,
              timestamp: now,
            })
          } else if (sourceLang.includes('en')) {
            segments.push({
              lang: 'en',
              text: sourceText,
              timestamp: now,
            })
          }
        }

        // 從 translations 中提取中英文翻譯（不管原文是哪一種）
        if (payload.translations && typeof payload.translations === 'object') {
          const translations = payload.translations as Record<string, string>

          for (const [rawLang, rawText] of Object.entries(translations)) {
            if (!rawText) continue
            const trimmed = String(rawText).trim()
            if (!trimmed) continue

            const lang = rawLang.toLowerCase()

            // 任何含 zh 的 key 都視為中文
            if (lang.includes('zh')) {
              segments.push({
                lang: 'zh-TW',
                text: trimmed,
                timestamp: now,
              })
              continue
            }

            // 任何含 en 的 key 都視為英文
            if (lang.includes('en')) {
              segments.push({
                lang: 'en',
                text: trimmed,
                timestamp: now,
              })
            }
          }
        }

        // 標準化語言代碼並過濾：只保留中文和英文
        const normalizedSegments = segments
          .map((s) => {
            const lang = s.lang.toLowerCase()
            // 標準化語言代碼
            if (lang === 'zh' || lang === 'zh-tw' || lang === 'zh-cn') {
              return { ...s, lang: 'zh-TW' }
            }
            if (lang === 'en' || lang === 'en-us' || lang === 'en-gb') {
              return { ...s, lang: 'en' }
            }
            return null
          })
          .filter((s): s is SubtitleSegment => s !== null)

        // 去重：如果同一個語言有多個，只保留第一個
        const uniqueSegments: SubtitleSegment[] = []
        const seenLangs = new Set<string>()
        for (const seg of normalizedSegments) {
          if (!seenLangs.has(seg.lang)) {
            seenLangs.add(seg.lang)
            uniqueSegments.push(seg)
          }
        }

        // 排序：中文在前，英文在後
        const sortedSegments = uniqueSegments.sort((a, b) => {
          if (a.lang === 'zh-TW' && b.lang === 'en') return -1
          if (a.lang === 'en' && b.lang === 'zh-TW') return 1
          return 0
        })

        if (!sortedSegments.length) return

        const event: SubtitleEvent = {
          timestamp: now,
          segments: sortedSegments,
        }

        handler(event)
      }

      // 👇 live_translation 目前是用 roomid 當事件名，所以這裡聽 'hall'
      socket.on('hall', wrapped)
      return () => socket.off('hall', wrapped)
    }

    return {
      onSubtitle,
      onSummary: (handler) => register<SummaryEvent>('summary', handler),
      disconnect: () => socket.disconnect(),
    }
  }

  // 沒有設定 VITE_SOCKET_URL 時，用假資料
  return createMockSocket(room)
}

function createMockSocket(room: string): SocketService {
  const subtitleHandlers = new Set<SubtitleHandler>()
  const summaryHandlers = new Set<SummaryHandler>()

  const subtitleInterval = setInterval(() => {
    const payload: SubtitleEvent = {
      timestamp: Date.now(),
      segments: FALLBACK_LANGS.map((lang, idx) => ({
        lang,
        text: FALLBACK_SENTENCES[idx],
        timestamp: Date.now(),
      })),
    }
    subtitleHandlers.forEach((handler) => handler(payload))
  }, 4000)

  const summaryInterval = setInterval(() => {
    const payload: SummaryEvent = {
      summary: `Room ${room} highlights:\n• Speaker introduced the live subtitle system.\n• Audience questions are handled via Slido.\n• AI summary will refresh once the session finishes.`,
      updatedAt: Date.now(),
    }
    summaryHandlers.forEach((handler) => handler(payload))
  }, 20000)

  return {
    onSubtitle: (handler) => {
      subtitleHandlers.add(handler)
      return () => subtitleHandlers.delete(handler)
    },
    onSummary: (handler) => {
      summaryHandlers.add(handler)
      return () => summaryHandlers.delete(handler)
    },
    disconnect: () => {
      clearInterval(subtitleInterval)
      clearInterval(summaryInterval)
      subtitleHandlers.clear()
      summaryHandlers.clear()
    },
  }
}
