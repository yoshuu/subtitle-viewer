<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    room: string
  }>(),
  {
    subtitle: undefined,
  },
)
</script>

<template>
  <header class="header">
    <div class="header__title">
      <p v-if="subtitle" class="header__eyebrow">
        {{ subtitle }}
      </p>
      <h1>{{ title }}</h1>
    </div>
    <div class="header__room">
      <span class="header__room-label">Room</span>
      <span class="header__room-value">{{ room }}</span>
    </div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding: 1.5rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  gap: 1rem;
}

.header__title h1 {
  margin: 0.25rem 0 0;
  font-size: 1.75rem;
  font-weight: 600;
}

.header__eyebrow {
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.85rem;
  color: rgba(229, 231, 235, 0.8);
}

.header__room {
  text-align: right;
}

.header__room-label {
  font-size: 0.8rem;
  color: rgba(229, 231, 235, 0.65);
}

.header__room-value {
  display: block;
  font-size: 1.5rem;
  font-weight: 600;
}

@media (max-width: 640px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
  }

  .header__room {
    text-align: left;
  }
}
</style>
