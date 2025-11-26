<script setup lang="ts">
export interface TabItem {
  id: string
  label: string
}

const props = defineProps<{
  tabs: TabItem[]
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const handleSelect = (tabId: string) => {
  if (tabId !== props.modelValue) {
    emit('update:modelValue', tabId)
  }
}
</script>

<template>
  <nav class="tabs">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      :class="['tab-button', { 'tab-button--active': modelValue === tab.id }]"
      type="button"
      @click="handleSelect(tab.id)"
    >
      {{ tab.label }}
    </button>
  </nav>
</template>

<style scoped>
.tabs {
  display: inline-flex;
  gap: 0.25rem;
  background-color: rgba(255, 255, 255, 0.05);
  padding: 0.35rem;
  border-radius: 999px;
}

.tab-button {
  border: none;
  background: transparent;
  color: rgba(229, 231, 235, 0.75);
  font-weight: 500;
  padding: 0.5rem 1.25rem;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
}

.tab-button:hover {
  color: #ffffff;
}

.tab-button--active {
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #ffffff;
}

@media (max-width: 480px) {
  .tabs {
    width: 100%;
    justify-content: space-between;
  }

  .tab-button {
    flex: 1;
  }
}
</style>
