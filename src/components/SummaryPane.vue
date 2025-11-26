<script setup lang="ts">
defineProps<{
  summary: string | null
}>()
</script>

<template>
  <section class="summary-pane">
    <p v-if="!summary" class="summary-pane__placeholder">
      AI summary will be displayed after the talk.
    </p>
    <article v-else class="summary-pane__content">
      <p v-for="(paragraph, idx) in summary.split('\n').filter(Boolean)" :key="idx">
        {{ paragraph }}
      </p>
    </article>
  </section>
</template>

<style scoped>
.summary-pane {
  min-height: 300px;
  padding: 1.25rem;
  background: rgba(15, 23, 42, 0.8);
  border-radius: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.02);
}

.summary-pane__placeholder {
  margin: 0;
  color: rgba(229, 231, 235, 0.6);
}

.summary-pane__content {
  color: rgba(243, 244, 246, 0.95);
  line-height: 1.8;
  font-size: 1.05rem;
}

.summary-pane__content p {
  margin-top: 0;
  margin-bottom: 1rem;
}
</style>
