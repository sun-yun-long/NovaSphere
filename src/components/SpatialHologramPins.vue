<template>
  <div v-if="visible" class="spatial-pins-container">
    <div
      v-for="pin in pinList"
      :key="pin.data.id"
      class="spatial-pin"
      :class="{
        'is-active': activeBodyId === pin.data.id,
        'is-hovered': hoveredBodyId === pin.data.id,
        'is-occluded': pin.isBehindCamera
      }"
      :style="{
        transform: `translate3d(${pin.screenX}px, ${pin.screenY}px, 0)`,
        display: pin.isBehindCamera ? 'none' : 'block'
      }"
      @mouseenter="onHover(pin.data.id)"
      @mouseleave="onLeave"
      @click="onClick(pin.data)"
    >
      <!-- Reticle Lead Line & Diamond Indicator -->
      <div class="pin-anchor">
        <div class="diamond-beacon" :style="{ borderColor: pin.data.color, boxShadow: `0 0 12px ${pin.data.color}` }">
          <div class="inner-dot" :style="{ backgroundColor: pin.data.color }"></div>
        </div>
        <div class="lead-line"></div>
      </div>

      <!-- Holographic Name Badge -->
      <div class="pin-badge glass-panel">
        <span class="pin-name">{{ pin.data.name }}</span>
        <span class="pin-dist">{{ pin.distanceLabel }}</span>
      </div>

      <!-- Hover Expanded Mini Dossier Card -->
      <div v-if="hoveredBodyId === pin.data.id" class="pin-hover-card glass-panel">
        <div class="card-header">
          <span class="card-title">{{ pin.data.name }} ({{ pin.data.nameEn }})</span>
          <span class="card-badge">{{ pin.data.type.toUpperCase() }}</span>
        </div>
        <div class="card-stats">
          <div class="c-stat">
            <span class="c-label">TEMP</span>
            <span class="c-val warn">{{ pin.data.nasaFacts.surfaceTemp.split(' ')[0] }}</span>
          </div>
          <div class="c-stat">
            <span class="c-label">GRAVITY</span>
            <span class="c-val cyan">{{ pin.data.nasaFacts.gravity.split(' ')[0] }}</span>
          </div>
          <div class="c-stat">
            <span class="c-label">MOONS</span>
            <span class="c-val">{{ pin.data.nasaFacts.moonsCount }}</span>
          </div>
        </div>
        <div class="card-hint">CLICK TO WARP JUMP ◀</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import * as THREE from 'three';
import { Engine } from '../engine/Engine';
import { CelestialData } from '../types';
import { soundSynth } from '../audio/SoundSynthesizer';

const props = defineProps<{
  engine: Engine | null;
  activeBodyId: string | null;
  visible: boolean;
}>();

const emit = defineEmits<{
  (e: 'select-body', body: CelestialData): void;
}>();

interface ProjectedPin {
  data: CelestialData;
  screenX: number;
  screenY: number;
  distanceLabel: string;
  isBehindCamera: boolean;
}

const pinList = ref<ProjectedPin[]>([]);
const hoveredBodyId = ref<string | null>(null);
let animationFrameId: number | null = null;

function updatePins() {
  if (!props.engine || !props.visible) {
    animationFrameId = requestAnimationFrame(updatePins);
    return;
  }

  const camera = props.engine.cameraManager.camera;
  const items = props.engine.sceneManager.celestialItems;
  const width = window.innerWidth;
  const height = window.innerHeight;

  const results: ProjectedPin[] = [];

  items.forEach((item) => {
    const worldPos = new THREE.Vector3();
    item.mesh.getWorldPosition(worldPos);

    // Apply slight vertical offset so pin hovers just above the planet
    worldPos.y += item.data.radius * 1.3 + 1.5;

    const screenPos = worldPos.clone().project(camera);

    const isBehind = screenPos.z > 1.0;
    const x = (screenPos.x * 0.5 + 0.5) * width;
    const y = (-(screenPos.y * 0.5) + 0.5) * height;

    const camDistance = camera.position.distanceTo(worldPos);
    let distStr = '';
    if (item.data.id === 'sun') {
      distStr = 'SOLAR CORE';
    } else {
      const au = (camDistance / 80).toFixed(1);
      distStr = `${au} AU`;
    }

    results.push({
      data: item.data,
      screenX: Math.round(x),
      screenY: Math.round(y),
      distanceLabel: distStr,
      isBehindCamera: isBehind
    });
  });

  pinList.value = results;
  animationFrameId = requestAnimationFrame(updatePins);
}

onMounted(() => {
  animationFrameId = requestAnimationFrame(updatePins);
});

onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
});

function onHover(id: string) {
  hoveredBodyId.value = id;
  soundSynth.playHoloBlip();
}

function onLeave() {
  hoveredBodyId.value = null;
}

function onClick(body: CelestialData) {
  soundSynth.playUIClick();
  emit('select-body', body);
}
</script>

<style scoped>
.spatial-pins-container {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 60;
  overflow: hidden;
}

.spatial-pin {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: auto;
  cursor: pointer;
  transform: translate3d(0, 0, 0);
  transition: opacity 0.2s ease;
  will-change: transform;
}

.pin-anchor {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.diamond-beacon {
  width: 14px;
  height: 14px;
  border: 2px solid var(--accent-cyan);
  transform: rotate(45deg);
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(3, 7, 18, 0.7);
  transition: all 0.2s ease;
  animation: beaconPulse 2.5s infinite ease-in-out;
}

@keyframes beaconPulse {
  0%, 100% { transform: rotate(45deg) scale(1); }
  50% { transform: rotate(45deg) scale(1.2); }
}

.spatial-pin:hover .diamond-beacon {
  transform: rotate(45deg) scale(1.4);
  background: var(--accent-cyan);
}

.inner-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
}

.lead-line {
  width: 1px;
  height: 18px;
  background: linear-gradient(180deg, var(--accent-cyan), transparent);
  margin-top: 2px;
}

.pin-badge {
  position: absolute;
  top: -28px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  border-radius: 4px;
  white-space: nowrap;
  pointer-events: none;
  font-family: var(--font-mono);
}

.pin-name {
  font-size: 0.75rem;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 0.5px;
}

.pin-dist {
  font-size: 0.65rem;
  color: var(--accent-cyan);
}

.pin-hover-card {
  position: absolute;
  top: -120px;
  left: 50%;
  transform: translateX(-50%);
  width: 210px;
  padding: 10px;
  border-radius: 8px;
  z-index: 100;
  animation: cardFade 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.8), 0 0 15px rgba(0, 240, 255, 0.3);
}

@keyframes cardFade {
  from { opacity: 0; transform: translateX(-50%) translateY(10px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(0, 240, 255, 0.2);
  padding-bottom: 4px;
  margin-bottom: 6px;
}

.card-title {
  font-family: var(--font-title);
  font-size: 0.75rem;
  font-weight: 700;
  color: #ffffff;
}

.card-badge {
  font-family: var(--font-mono);
  font-size: 0.55rem;
  color: var(--accent-cyan);
  background: rgba(0, 240, 255, 0.15);
  padding: 2px 4px;
  border-radius: 3px;
}

.card-stats {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 4px;
  margin-bottom: 6px;
}

.c-stat {
  display: flex;
  flex-direction: column;
}

.c-label {
  font-family: var(--font-mono);
  font-size: 0.55rem;
  color: var(--text-muted);
}

.c-val {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 700;
  color: #ffffff;
}

.c-val.warn { color: var(--accent-gold); }
.c-val.cyan { color: var(--accent-cyan); }

.card-hint {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  text-align: center;
  color: var(--accent-cyan);
  background: rgba(0, 240, 255, 0.1);
  padding: 3px 0;
  border-radius: 4px;
  font-weight: 700;
  letter-spacing: 0.5px;
}
</style>
