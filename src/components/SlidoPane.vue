<script setup lang="ts">
defineProps<{
  src: string
}>()
</script>

<template>
  <section class="slido-pane">
    <iframe
      :src="src"
      title="Slido Q&A"
      loading="lazy"
      referrerpolicy="no-referrer"
      allowfullscreen
    />
  </section>
</template>

<style scoped>
.slido-pane {
  height: calc(100vh - 260px);
  min-height: 320px;
  background: rgba(15, 23, 42, 0.8);
  border-radius: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.05);
  overflow: hidden;
}

.slido-pane iframe {
  width: 100%;
  height: 100%;
  border: none;
  background-color: transparent;
}

@media (max-width: 640px) {
  .slido-pane {
    height: 70vh;
  }
}
</style>
