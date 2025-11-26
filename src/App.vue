<script setup lang="ts">
import { onBeforeUnmount } from 'vue'

import HeaderBar from '@/components/HeaderBar.vue'
import TranscriptionPane from '@/components/TranscriptionPane.vue'
import backgroundImage from '@/assets/background.png'
import { useSocket } from '@/composables/useSocket'

const params = new URLSearchParams(window.location.search)
const room = params.get('room')?.trim() || '國際會議廳'

const socketService = useSocket(room)

onBeforeUnmount(() => {
  socketService.disconnect()
})
</script>

<template>
  <div class="layout">
    <img class="layout__bg" :src="backgroundImage" alt="conference background" />

    <div class="app-shell">
      <HeaderBar title="Live Subtitle Viewer" subtitle="Real-time transcription" :room="room" />

      <section class="content">
        <TranscriptionPane :socket-service="socketService" />
      </section>

      <footer class="app-footer">人工智慧生成的語音字幕。可能存在錯誤。</footer>
    </div>
  </div>
</template>

<style scoped>
.layout {
  position: relative;
  min-height: 100vh;
}

.layout__bg {
  width: 100%;
  display: block;
  pointer-events: none;
}

.app-shell {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: min(900px, 100%);
  padding: 1.5rem;
  color: #e5e7eb;
}

.content {
  min-height: 320px;
  padding-top: 1.5rem;
}

.app-footer {
  margin-top: 2rem;
  text-align: center;
  font-size: 0.9rem;
  color: rgba(229, 231, 235, 0.6);
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  padding-top: 1rem;
}

@media (max-width: 768px) {
  .app-shell {
    padding: 1rem;
  }
}
</style>
