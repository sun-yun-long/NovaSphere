<template>
  <div v-if="body" class="explore-overlay" :class="body.id">
    <!-- Vignette FX -->
    <div class="environmental-vignette"></div>

    <!-- Atmospheric Particle Wave Overlay -->
    <div class="hud-scanning-line"></div>
  </div>
</template>

<script setup lang="ts">
import { CelestialData } from '../types';

defineProps<{
  body: CelestialData | null;
}>();
</script>

<style scoped>
.explore-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 50;
}

.environmental-vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, transparent 75%, rgba(0, 0, 0, 0.6) 100%);
}

.sun .environmental-vignette {
  background: radial-gradient(circle, transparent 60%, rgba(255, 60, 0, 0.15) 85%, rgba(0, 0, 0, 0.7) 100%);
}

.hud-scanning-line {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--accent-cyan), transparent);
  opacity: 0.3;
  animation: scan 8s linear infinite;
}

@keyframes scan {
  0% { transform: translateY(0vh); }
  100% { transform: translateY(100vh); }
}
</style>
