<template>
  <aside v-if="body" class="right-hud glass-panel">
    <div class="hud-corner-tr"></div>
    <div class="hud-corner-br"></div>

    <!-- Header Actions -->
    <div class="dossier-top">
      <button class="sci-btn back-btn" @click="returnToUniverse">
        <span>◀ RETURN TO SOLAR SYSTEM</span>
      </button>
    </div>

    <!-- Title & Type Badge -->
    <div class="body-header">
      <div class="title-row">
        <span class="body-dot" :style="{ backgroundColor: body.color, boxShadow: `0 0 16px ${body.color}` }"></span>
        <h2 class="body-title">{{ body.name }}</h2>
        <span class="body-en">{{ body.nameEn }}</span>
      </div>
      <div class="type-badge">{{ body.type.toUpperCase() }} CLASS CELESTIAL</div>
    </div>

    <!-- Tabs Header -->
    <div class="tabs-header">
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'overview' }"
        @click="activeTab = 'overview'"
      >
        OVERVIEW
      </button>
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'nasa' }"
        @click="activeTab = 'nasa'"
      >
        NASA METRICS
      </button>
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'moons' }"
        @click="activeTab = 'moons'"
      >
        MOONS & MISSIONS
      </button>
    </div>

    <!-- Tab 1: Overview -->
    <div v-if="activeTab === 'overview'" class="tab-content">
      <p class="description-text">{{ body.description }}</p>

      <div class="quick-grid">
        <div class="quick-item">
          <span class="q-label">ORBIT DISTANCE</span>
          <span class="q-val">{{ body.nasaFacts.distanceFromSun }}</span>
        </div>
        <div class="quick-item">
          <span class="q-label">SURFACE TEMP</span>
          <span class="q-val warm">{{ body.nasaFacts.surfaceTemp }}</span>
        </div>
        <div class="quick-item">
          <span class="q-label">GRAVITY</span>
          <span class="q-val cyan">{{ body.nasaFacts.gravity }}</span>
        </div>
        <div class="quick-item">
          <span class="q-label">ROTATION PERIOD</span>
          <span class="q-val">{{ Math.abs(body.rotationPeriodHours) }} HOURS</span>
        </div>
      </div>

      <!-- Quick Interactive Action Cards -->
      <div class="quick-action-cards">
        <button class="action-card" @click="openInComparator">
          <span class="a-icon">🪐</span>
          <div class="a-text">
            <span class="a-title">COMPARE WITH OTHER BODIES</span>
            <span class="a-desc">进入 3D 多天体比例对比实验室</span>
          </div>
        </button>

        <button class="action-card" @click="openInGravitySandbox">
          <span class="a-icon">🧪</span>
          <div class="a-text">
            <span class="a-title">TEST SURFACE GRAVITY</span>
            <span class="a-desc">在重力沙盒中模拟该天体表面自由落体</span>
          </div>
        </button>
      </div>
    </div>

    <!-- Tab 2: NASA Metrics -->
    <div v-if="activeTab === 'nasa'" class="tab-content">
      <div class="metrics-list">
        <div class="metric-row">
          <span class="m-key">PLANETARY MASS (质量)</span>
          <span class="m-val">{{ body.nasaFacts.mass }}</span>
        </div>
        <div class="metric-row">
          <span class="m-key">EQUATORIAL DIAMETER (直径)</span>
          <span class="m-val">{{ body.nasaFacts.diameter }}</span>
        </div>
        <div class="metric-row">
          <span class="m-key">ESCAPE VELOCITY (逃逸速度)</span>
          <span class="m-val cyan">{{ body.nasaFacts.escapeVelocity }}</span>
        </div>
        <div class="metric-row">
          <span class="m-key">ATMOSPHERIC COMPOSITION (大气成分)</span>
          <span class="m-val text-wrap">{{ body.nasaFacts.atmosphere }}</span>
        </div>
        <div class="metric-row">
          <span class="m-key">REAL RADIUS (真实半径)</span>
          <span class="m-val">{{ body.realRadiusKm.toLocaleString() }} km</span>
        </div>
        <div class="metric-row">
          <span class="m-key">AXIAL TILT (自转倾角)</span>
          <span class="m-val">{{ body.tiltAngleDegrees }}°</span>
        </div>
      </div>
    </div>

    <!-- Tab 3: Moons & Exploration -->
    <div v-if="activeTab === 'moons'" class="tab-content">
      <div class="moons-box">
        <span class="section-title">NATURAL SATELLITES / MOONS</span>
        <div class="moons-count-big">
          <span class="num">{{ body.nasaFacts.moonsCount }}</span>
          <span class="sub">CONFIRMED MOONS</span>
        </div>
      </div>

      <div class="exploration-box">
        <span class="section-title">EXPLORATION STATUS & MISSIONS</span>
        <p class="mission-status">{{ body.nasaFacts.explorationStatus }}</p>
      </div>
    </div>

    <!-- Bottom Action Button -->
    <div class="dossier-bottom">
      <button class="sci-btn explore-btn" @click="onExploreClick">
        🔍 ENTER DEEP PLANETARY SCANNER MODE
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { CelestialData } from '../types';
import { soundSynth } from '../audio/SoundSynthesizer';

const props = defineProps<{
  body: CelestialData | null;
}>();

const emit = defineEmits<{
  (e: 'return-universe'): void;
  (e: 'deep-explore', body: CelestialData): void;
  (e: 'open-comparator', bodyId: string): void;
  (e: 'open-sandbox', bodyId: string): void;
}>();

const activeTab = ref<'overview' | 'nasa' | 'moons'>('overview');

function returnToUniverse() {
  soundSynth.playUIClick();
  emit('return-universe');
}

function onExploreClick() {
  if (props.body) {
    soundSynth.playUIClick();
    emit('deep-explore', props.body);
  }
}

function openInComparator() {
  if (props.body) {
    soundSynth.playUIClick();
    emit('open-comparator', props.body.id);
  }
}

function openInGravitySandbox() {
  if (props.body) {
    soundSynth.playUIClick();
    emit('open-sandbox', props.body.id);
  }
}
</script>

<style scoped>
.right-hud {
  position: absolute;
  top: 96px;
  right: 20px;
  bottom: 96px;
  width: 370px;
  display: flex;
  flex-direction: column;
  padding: 20px;
  z-index: 100;
  animation: slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideInRight {
  from { transform: translateX(50px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

.dossier-top {
  margin-bottom: 14px;
}

.back-btn {
  width: 100%;
  justify-content: center;
  font-size: 0.75rem;
}

.body-header {
  margin-bottom: 14px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.body-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
}

.body-title {
  font-family: var(--font-title);
  font-size: 1.4rem;
  font-weight: 800;
  color: #ffffff;
}

.body-en {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--text-muted);
}

.type-badge {
  display: inline-block;
  margin-top: 6px;
  padding: 3px 8px;
  background: rgba(0, 240, 255, 0.15);
  border: 1px solid var(--accent-cyan);
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--accent-cyan);
  letter-spacing: 1px;
}

.tabs-header {
  display: flex;
  gap: 4px;
  background: rgba(0, 0, 0, 0.3);
  padding: 4px;
  border-radius: 8px;
  margin-bottom: 14px;
}

.tab-btn {
  flex: 1;
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.65rem;
  font-weight: 600;
  padding: 6px 0;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn.active {
  background: rgba(0, 240, 255, 0.25);
  color: var(--accent-cyan);
}

.tab-content {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-right: 4px;
}

.description-text {
  font-size: 0.85rem;
  line-height: 1.6;
  color: #cbd5e1;
}

.quick-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.quick-item {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.05);
  padding: 8px 10px;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
}

.q-label {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  color: var(--text-muted);
}

.q-val {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  font-weight: 700;
  margin-top: 2px;
}

.q-val.warm { color: #ffb703; }
.q-val.cyan { color: var(--accent-cyan); }

.quick-action-cards {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
}

.action-card {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 10px 12px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
}

.action-card:hover {
  background: rgba(0, 240, 255, 0.15);
  border-color: var(--accent-cyan);
  transform: translateX(3px);
}

.a-icon { font-size: 1.3rem; }

.a-text {
  display: flex;
  flex-direction: column;
}

.a-title {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  color: #ffffff;
}

.a-desc {
  font-size: 0.65rem;
  color: var(--text-muted);
}

.metrics-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metric-row {
  display: flex;
  flex-direction: column;
  padding: 8px;
  background: rgba(0, 0, 0, 0.3);
  border-left: 2px solid var(--accent-cyan);
  border-radius: 4px;
}

.m-key {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-muted);
}

.m-val {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 600;
  margin-top: 2px;
}

.m-val.cyan { color: var(--accent-cyan); }
.text-wrap { word-break: break-word; }

.moons-box, .exploration-box {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 240, 255, 0.2);
  padding: 12px;
  border-radius: 8px;
}

.section-title {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--accent-cyan);
  letter-spacing: 1px;
}

.moons-count-big {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-top: 6px;
}

.num {
  font-family: var(--font-title);
  font-size: 1.8rem;
  color: #ffffff;
}

.sub {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-muted);
}

.mission-status {
  font-size: 0.85rem;
  line-height: 1.5;
  margin-top: 6px;
  color: #e2e8f0;
}

.dossier-bottom {
  margin-top: 14px;
}

.explore-btn {
  width: 100%;
  justify-content: center;
  padding: 10px;
  font-size: 0.75rem;
}
</style>
