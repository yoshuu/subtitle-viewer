<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import type { SocketService, SubtitleEvent, SubtitleSegment } from '@/composables/useSocket'

const MAX_ENTRIES = 250
const DISPLAY_LANGS = ['zh-TW', 'zh', 'en']

const props = defineProps<{
  socketService: SocketService
}>()

type TranscriptionEntry = {
  timestamp: number
  segments: SubtitleSegment[]
}

const entries = ref<TranscriptionEntry[]>([])
const scrollArea = ref<HTMLElement | null>(null)
let unsubscribe: (() => void) | undefined

const handleSubtitle = (payload: SubtitleEvent) => {
  // 只保留中文和英文，並確保順序：中文在前，英文在後
  const filtered = payload.segments
    .filter((segment) => {
      const lang = segment.lang === 'zh' ? 'zh-TW' : segment.lang
      return (lang === 'zh-TW' || lang === 'en') && segment.text.trim()
    })
    .map((segment) => ({
      ...segment,
      lang: segment.lang === 'zh' ? 'zh-TW' : segment.lang,
      text: segment.text.trim(),
    }))
    .sort((a, b) => {
      // 中文在前，英文在後
      if (a.lang === 'zh-TW' && b.lang === 'en') return -1
      if (a.lang === 'en' && b.lang === 'zh-TW') return 1
      return 0
    })

  if (!filtered.length) return

  entries.value.push({
    timestamp: payload.timestamp,
    segments: filtered,
  })

  if (entries.value.length > MAX_ENTRIES) {
    entries.value.splice(0, entries.value.length - MAX_ENTRIES)
  }

  // 自動滾動到底部
  nextTick(() => {
    scrollToBottom()
  })
}

const scrollToBottom = () => {
  if (scrollArea.value) {
    scrollArea.value.scrollTop = scrollArea.value.scrollHeight
  }
}

// 監聽 entries 變化，自動滾動
watch(entries, () => {
  nextTick(() => {
    scrollToBottom()
  })
})

onMounted(() => {
  unsubscribe = props.socketService.onSubtitle(handleSubtitle)
})

onBeforeUnmount(() => {
  unsubscribe?.()
})
</script>

<template>
  <section class="transcription">
    <p v-if="!entries.length" class="transcription__placeholder">正在等待演講者提供即時字幕…</p>

    <div v-else ref="scrollArea" class="transcription__scroll-area">
      <ul class="transcription__list">
        <li v-for="entry in entries" :key="entry.timestamp" class="transcription__item">
          <p
            v-for="segment in entry.segments"
            :key="`${entry.timestamp}-${segment.lang}`"
            :class="['transcription__line', `transcription__line--${segment.lang}`]"
          >
            {{ segment.text }}
          </p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.transcription {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: calc(100vh - 260px);
  min-height: 320px;
  background: rgba(15, 23, 42, 0.85);
  border-radius: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.06);
  padding: 1rem;
}

.transcription__placeholder {
  margin: 0;
  color: rgba(229, 231, 235, 0.6);
}

.transcription__scroll-area {
  flex: 1;
  overflow-y: auto;
  padding-right: 0.25rem;
}

.transcription__scroll-area::-webkit-scrollbar {
  width: 6px;
}

.transcription__scroll-area::-webkit-scrollbar-thumb {
  background-color: rgba(148, 163, 184, 0.4);
  border-radius: 999px;
}

.transcription__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.transcription__item {
  padding: 0.65rem 0.9rem;
  background: rgba(15, 23, 42, 0.65);
  border-radius: 0.6rem;
  border: 1px solid rgba(255, 255, 255, 0.04);
}

.transcription__line {
  margin: 0;
  line-height: 1.5;
}

.transcription__line + .transcription__line {
  margin-top: 0.35rem;
  opacity: 0.9;
}

.transcription__line--zh,
.transcription__line--zh-TW {
  font-size: 1.05rem;
  font-weight: 600;
}

.transcription__line--en {
  font-size: 0.95rem;
  color: rgba(226, 232, 240, 0.9);
}

@media (max-width: 640px) {
  .transcription {
    height: 70vh;
  }
}
</style>
