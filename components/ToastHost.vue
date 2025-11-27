<template>
  <div class="toast-container">
    <div
      v-for="t in toasts"
      :key="t.id"
      class="toast"
      :class="`toast--${t.type}`"
    >
      {{ t.message }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToastState } from '~/composables/useToast';

const toasts = useToastState();
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.toast {
  min-width: 200px;
  padding: 8px 12px;
  border-radius: 4px;
  color: #fff;
  font-size: 14px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.toast--success {
  background-color: #16a34a;
}
.toast--error {
  background-color: #dc2626;
}
.toast--warning {
  background-color: #eab308;
}
.toast--info {
  background-color: #3b82f6;
}
</style>
