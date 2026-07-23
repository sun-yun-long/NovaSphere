<template>
  <aside class="left-hud glass-panel">
    <div class="hud-corner-tl"></div>
    <div class="hud-corner-bl"></div>

    <div class="panel-header">
      <span class="panel-title">SYSTEM TARGETS</span>
      <span class="target-count">{{ CELESTIAL_BODIES.length }} BODIES</span>
    </div>

    <!-- View Mode Switcher -->
    <div class="view-mode-group">
      <button
        class="mode-btn"
        :class="{ active: activeMode === 'universe' }"
        @click="switchViewMode('universe')"
      >
        🌌 UNIVERSE VIEW
      </button>
      <button
        class="mode-btn tour-btn"
        :class="{ active: activeMode === 'cinematic' }"
        @click="switchViewMode('cinematic')"
      >
        🚀 AUTOPILOT SOLAR VOYAGE
      </button>
    </div>

    <!-- Orbit Toggle -->
    <div class="control-row">
      <span class="control-label">ORBITAL TRAJECTORIES</span>
      <button class="sci-btn toggle-btn" :class="{ active: orbitsVisible }" @click="toggleOrbits">
        {{ orbitsVisible ? 'VISIBLE' : 'HIDDEN' }}
      </button>
    </div>

    <div class="divider"></div>

    <!-- Planetary Quick Jump List -->
    <div class="planet-list">
      <div
        v-for="body in CELESTIAL_BODIES"
        :key="body.id"
        class="planet-card"
        :class="{ selected: selectedBodyId === body.id }"
        @click="onPlanetClick(body)"
      >
        <div class="card-left">
          <span class="planet-dot" :style="{ backgroundColor: body.color, boxShadow: `0 0 10px ${body.color}` }"></span>
          <div class="planet-info">
            <span class="planet-name">{{ body.name }}</span>
            <span class="planet-en">{{ body.nameEn }}</span>
          </div>
        </div>
        <div class="card-right">
          <span class="distance-tag">{{ body.orbitRadius === 0 ? 'CENTER' : `${body.realDistanceAU} AU` }}</span>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { CELESTIAL_BODIES } from '../data/planets';
import { CelestialData, CameraMode } from '../types';
import { soundSynth } from '../audio/SoundSynthesizer';

const props = defineProps<{
  selectedBodyId: string | null;
  orbitsVisible: boolean;
  activeMode: CameraMode;
}>();

const emit = defineEmits<{
  (e: 'select-body', body: CelestialData): void;
  (e: 'toggle-orbits'): void;
  (e: 'change-mode', mode: CameraMode): void;
}>();

function onPlanetClick(body: CelestialData) {
  soundSynth.playUIClick();
  emit('select-body', body);
}

function toggleOrbits() {
  soundSynth.playUIClick();
  emit('toggle-orbits');
}

function switchViewMode(mode: CameraMode) {
  soundSynth.playUIClick();
  emit('change-mode', mode);
}
</script>

<style scoped>
.left-hud {
  position: absolute;
  top: 96px;
  left: 20px;
  bottom: 96px;
  width: 280px;
  display: flex;
  flex-direction: column;
  padding: 16px;
  z-index: 100;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.panel-title {
  font-family: var(--font-title);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 1px;
  color: var(--accent-cyan);
}

.target-count {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-muted);
}

.view-mode-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}

.mode-btn {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: var(--text-main);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s ease;
}

.mode-btn:hover {
  background: rgba(0, 240, 255, 0.15);
  border-color: var(--accent-cyan);
}

.mode-btn.active {
  background: rgba(0, 240, 255, 0.25);
  border-color: var(--accent-cyan);
  color: var(--accent-cyan);
  font-weight: 700;
  box-shadow: inset 0 0 10px rgba(0, 240, 255, 0.3);
}

.tour-btn.active {
  background: rgba(255, 183, 3, 0.25);
  border-color: var(--accent-gold);
  color: var(--accent-gold);
  box-shadow: 0 0 15px rgba(255, 183, 3, 0.3);
}

.control-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.control-label {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--text-muted);
}

.toggle-btn {
  font-size: 0.7rem;
  padding: 4px 8px;
}

.divider {
  height: 1px;
  background: rgba(0, 240, 255, 0.2);
  margin-bottom: 12px;
}

.planet-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-right: 4px;
}

.planet-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.05);
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.planet-card:hover {
  background: rgba(0, 240, 255, 0.12);
  border-color: rgba(0, 240, 255, 0.4);
  transform: translateX(4px);
}

.planet-card.selected {
  background: rgba(0, 240, 255, 0.2);
  border-color: var(--accent-cyan);
  box-shadow: 0 0 12px rgba(0, 240, 255, 0.25);
}

.card-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.planet-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.planet-info {
  display: flex;
  flex-direction: column;
}

.planet-name {
  font-family: var(--font-body);
  font-size: 0.85rem;
  font-weight: 600;
}

.planet-en {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-muted);
}

.distance-tag {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--accent-cyan);
}
</style>
