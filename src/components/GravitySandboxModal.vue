<template>
  <div class="modal-backdrop" @click.self="close">
    <div class="modal-container glass-panel sandbox-panel">
      <div class="hud-corner-tl"></div>
      <div class="hud-corner-tr"></div>
      <div class="hud-corner-bl"></div>
      <div class="hud-corner-br"></div>

      <!-- Modal Header -->
      <div class="modal-header">
        <div class="header-left">
          <span class="modal-icon">🧪</span>
          <div class="modal-title-group">
            <h2 class="modal-title">SURFACE GRAVITY & FREE-FALL PHYSICS SANDBOX</h2>
            <span class="modal-subtitle">行星表面引力与真空自由落体物理实验室</span>
          </div>
        </div>
        <button class="sci-btn close-btn" @click="close">✕</button>
      </div>

      <!-- Sandbox Content -->
      <div class="sandbox-content-grid">
        <!-- Left: Configuration & Controls -->
        <div class="controls-column">
          <div class="param-group">
            <label class="param-label">TARGET CELESTIAL ENVIRONMENT (测试天体环境)</label>
            <select v-model="selectedPlanetId" class="sci-select" :disabled="isDropping">
              <option v-for="p in gravityPresets" :key="p.id" :value="p.id">
                {{ p.name }} (g = {{ p.g }} m/s²)
              </option>
            </select>
          </div>

          <div class="param-group">
            <label class="param-label">TEST OBJECT (投放测试物体)</label>
            <div class="object-options">
              <button
                v-for="obj in testObjects"
                :key="obj.id"
                class="obj-btn"
                :class="{ active: selectedObj.id === obj.id }"
                :disabled="isDropping"
                @click="selectedObj = obj"
              >
                <span class="obj-emoji">{{ obj.icon }}</span>
                <span class="obj-name">{{ obj.name }}</span>
                <span class="obj-mass">{{ obj.mass }}</span>
              </button>
            </div>
          </div>

          <div class="param-group">
            <div class="slider-header">
              <label class="param-label">DROP HEIGHT (释放高度)</label>
              <span class="slider-val cyan">{{ dropHeight }} METERS</span>
            </div>
            <input
              v-model.number="dropHeight"
              type="range"
              min="10"
              max="200"
              step="10"
              class="sci-slider"
              :disabled="isDropping"
            />
          </div>

          <!-- Theoretical Calculations -->
          <div class="telemetry-box">
            <span class="t-title">THEORETICAL VACUUM KINEMATICS (理论物理学计算)</span>
            <div class="t-grid">
              <div class="t-item">
                <span class="t-key">LOCAL ACCELERATION (g):</span>
                <span class="t-val cyan">{{ currentPreset.g }} m/s²</span>
              </div>
              <div class="t-item">
                <span class="t-key">EST. FALL DURATION (t):</span>
                <span class="t-val gold">{{ theoreticalTime.toFixed(3) }} s</span>
              </div>
              <div class="t-item">
                <span class="t-key">TERMINAL IMPACT VELOCITY (v):</span>
                <span class="t-val">{{ (theoreticalVelocity * 3.6).toFixed(1) }} km/h</span>
              </div>
              <div class="t-item">
                <span class="t-key">KINETIC ENERGY (Ek):</span>
                <span class="t-val warn">{{ (0.5 * selectedObj.rawMass * Math.pow(theoreticalVelocity, 2)).toLocaleString() }} J</span>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="action-buttons">
            <button
              class="sci-btn drop-btn"
              :class="{ active: !isDropping }"
              :disabled="isDropping"
              @click="startDrop"
            >
              <span>🚀 RELEASE PROBE (开始自由落体)</span>
            </button>
            <button class="sci-btn reset-btn" @click="resetDrop">
              <span>🔄 RESET</span>
            </button>
          </div>
        </div>

        <!-- Right: 2D Physics Canvas Visualizer -->
        <div class="visualizer-column">
          <div class="sim-header">
            <span class="sim-badge">REAL-TIME SIMULATION</span>
            <span class="sim-timer" :class="{ running: isDropping }">
              TIMER: {{ elapsedTime.toFixed(3) }}s
            </span>
          </div>

          <div class="canvas-chamber">
            <div class="height-ruler">
              <span class="ruler-mark top">{{ dropHeight }}m</span>
              <span class="ruler-mark mid">{{ Math.round(dropHeight / 2) }}m</span>
              <span class="ruler-mark btm">0m (Surface)</span>
            </div>

            <!-- Falling Item Node -->
            <div
              class="falling-item"
              :style="{
                top: `${(currentY / dropHeight) * 82 + 8}%`,
                transform: `scale(${isLanded ? 1.3 : 1})`
              }"
            >
              <div class="item-visual">
                <span class="item-icon-big">{{ selectedObj.icon }}</span>
                <div v-if="isDropping" class="drop-flame"></div>
              </div>
              <div class="item-metrics">
                <span class="m-speed">{{ currentSpeedKmh.toFixed(1) }} km/h</span>
                <span class="m-alt">{{ (dropHeight - currentY).toFixed(1) }}m</span>
              </div>
            </div>

            <!-- Impact Ground -->
            <div class="surface-ground" :class="{ 'impact-shake': isLanded }">
              <div class="ground-line" :style="{ backgroundColor: currentPreset.color }"></div>
              <span class="ground-label">{{ currentPreset.name }} SURFACE TERRAIN</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue';
import { soundSynth } from '../audio/SoundSynthesizer';

const emit = defineEmits<{
  (e: 'close'): void;
}>();

interface GravityPreset {
  id: string;
  name: string;
  g: number;
  color: string;
}

const gravityPresets: GravityPreset[] = [
  { id: 'earth', name: '地球 (Earth)', g: 9.81, color: '#00b4d8' },
  { id: 'moon', name: '月球 (Moon)', g: 1.62, color: '#c2c2c2' },
  { id: 'mars', name: '火星 (Mars)', g: 3.72, color: '#ff6b35' },
  { id: 'jupiter', name: '木星 (Jupiter)', g: 24.79, color: '#d4a373' },
  { id: 'sun', name: '太阳表面 (Sun)', g: 274.0, color: '#ffaa00' },
  { id: 'pluto', name: '冥王星 (Pluto)', g: 0.62, color: '#c9ada7' }
];

const testObjects = [
  { id: 'ball', name: '钛合金重球', mass: '10 kg', rawMass: 10, icon: '🎳' },
  { id: 'lander', name: '深空着陆舱', mass: '500 kg', rawMass: 500, icon: '🛰️' },
  { id: 'feather', name: '太空实验羽毛', mass: '5 g', rawMass: 0.005, icon: '🪶' },
  { id: 'gold', name: '黄金能量立方', mass: '50 kg', rawMass: 50, icon: '🪙' }
];

const selectedPlanetId = ref('earth');
const selectedObj = ref(testObjects[0]);
const dropHeight = ref(100);

const currentPreset = computed(() => gravityPresets.find((p) => p.id === selectedPlanetId.value) || gravityPresets[0]);

const theoreticalTime = computed(() => {
  return Math.sqrt((2 * dropHeight.value) / currentPreset.value.g);
});

const theoreticalVelocity = computed(() => {
  return Math.sqrt(2 * currentPreset.value.g * dropHeight.value);
});

// Simulation States
const isDropping = ref(false);
const isLanded = ref(false);
const currentY = ref(0);
const currentSpeedKmh = ref(0);
const elapsedTime = ref(0);

let animFrameId: number | null = null;
let startTime = 0;

function startDrop() {
  soundSynth.playUIClick();
  resetDrop();

  isDropping.value = true;
  isLanded.value = false;
  startTime = performance.now();

  const g = currentPreset.value.g;
  const H = dropHeight.value;

  const loop = (now: number) => {
    const dt = (now - startTime) / 1000;
    elapsedTime.value = dt;

    // Kinematic formula: y = 0.5 * g * t^2
    const y = 0.5 * g * dt * dt;
    const v = g * dt;

    if (y >= H) {
      currentY.value = H;
      currentSpeedKmh.value = theoreticalVelocity.value * 3.6;
      elapsedTime.value = theoreticalTime.value;
      isDropping.value = false;
      isLanded.value = true;
      soundSynth.playImpact(g / 9.8);
      return;
    }

    currentY.value = y;
    currentSpeedKmh.value = v * 3.6;
    animFrameId = requestAnimationFrame(loop);
  };

  animFrameId = requestAnimationFrame(loop);
}

function resetDrop() {
  if (animFrameId) cancelAnimationFrame(animFrameId);
  isDropping.value = false;
  isLanded.value = false;
  currentY.value = 0;
  currentSpeedKmh.value = 0;
  elapsedTime.value = 0;
}

function close() {
  resetDrop();
  soundSynth.playUIClick();
  emit('close');
}

onUnmounted(() => {
  if (animFrameId) cancelAnimationFrame(animFrameId);
});
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(1, 3, 10, 0.75);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  animation: fadeIn 0.25s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.sandbox-panel {
  width: 960px;
  max-width: 95vw;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  padding: 24px;
  background: rgba(10, 16, 32, 0.9);
  border: 1px solid var(--accent-cyan);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.8), 0 0 30px rgba(0, 240, 255, 0.2);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(0, 240, 255, 0.2);
  padding-bottom: 16px;
  margin-bottom: 16px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.modal-icon {
  font-size: 1.8rem;
}

.modal-title {
  font-family: var(--font-title);
  font-size: 1.15rem;
  font-weight: 900;
  letter-spacing: 1.5px;
  color: #ffffff;
}

.modal-subtitle {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--accent-cyan);
}

.close-btn {
  font-size: 1rem;
  padding: 4px 10px;
}

.sandbox-content-grid {
  display: grid;
  grid-template-columns: 420px 1fr;
  gap: 24px;
  flex: 1;
  overflow: hidden;
}

.controls-column {
  display: flex;
  flex-direction: column;
  gap: 14px;
  overflow-y: auto;
  padding-right: 6px;
}

.param-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.param-label {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--accent-cyan);
  font-weight: 700;
  letter-spacing: 0.5px;
}

.sci-select {
  background: rgba(3, 7, 18, 0.85);
  border: 1px solid var(--accent-cyan);
  color: #ffffff;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  padding: 8px 12px;
  border-radius: 6px;
  outline: none;
}

.object-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.obj-btn {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 8px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #ffffff;
}

.obj-btn:hover {
  background: rgba(0, 240, 255, 0.15);
  border-color: var(--accent-cyan);
}

.obj-btn.active {
  background: rgba(0, 240, 255, 0.25);
  border-color: var(--accent-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.3);
}

.obj-emoji { font-size: 1.2rem; }
.obj-name { font-size: 0.75rem; font-weight: 600; flex: 1; text-align: left; }
.obj-mass { font-family: var(--font-mono); font-size: 0.6rem; color: var(--accent-gold); }

.slider-header {
  display: flex;
  justify-content: space-between;
}

.sci-slider {
  accent-color: var(--accent-cyan);
  width: 100%;
}

.telemetry-box {
  background: rgba(0, 0, 0, 0.35);
  border-left: 2px solid var(--accent-cyan);
  padding: 10px;
  border-radius: 4px;
}

.t-title {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--accent-cyan);
  font-weight: 700;
  display: block;
  margin-bottom: 6px;
}

.t-grid {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.t-item {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

.t-key { color: var(--text-muted); }
.t-val { font-weight: 700; color: #ffffff; }
.t-val.cyan { color: var(--accent-cyan); }
.t-val.gold { color: var(--accent-gold); }
.t-val.warn { color: #ff5e57; }

.action-buttons {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}

.drop-btn {
  flex: 1;
  justify-content: center;
  padding: 10px;
}

.reset-btn {
  padding: 10px 16px;
}

.visualizer-column {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(0, 240, 255, 0.2);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  padding: 12px;
  position: relative;
  overflow: hidden;
}

.sim-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.sim-badge {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--accent-cyan);
  letter-spacing: 1px;
}

.sim-timer {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--accent-gold);
}

.sim-timer.running {
  animation: timerBlink 0.5s infinite alternate;
}

@keyframes timerBlink {
  from { opacity: 0.7; }
  to { opacity: 1; }
}

.canvas-chamber {
  flex: 1;
  position: relative;
  border: 1px dashed rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  overflow: hidden;
}

.height-ruler {
  position: absolute;
  left: 12px;
  top: 8%;
  bottom: 8%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-muted);
  border-left: 1px solid rgba(255, 255, 255, 0.2);
  padding-left: 6px;
}

.falling-item {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 12px;
  transition: transform 0.1s ease;
}

.item-visual {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.item-icon-big {
  font-size: 2.2rem;
  filter: drop-shadow(0 0 10px rgba(0, 240, 255, 0.5));
}

.drop-flame {
  position: absolute;
  top: -12px;
  width: 4px;
  height: 20px;
  background: linear-gradient(0deg, var(--accent-cyan), transparent);
  border-radius: 2px;
}

.item-metrics {
  display: flex;
  flex-direction: column;
  background: rgba(3, 7, 18, 0.8);
  border: 1px solid var(--accent-cyan);
  padding: 4px 8px;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 0.65rem;
}

.m-speed { color: var(--accent-gold); font-weight: 700; }
.m-alt { color: #ffffff; }

.surface-ground {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
}

.ground-line {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  box-shadow: 0 0 12px currentColor;
}

.ground-label {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-muted);
}

.impact-shake {
  animation: shake 0.3s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}

@keyframes shake {
  10%, 90% { transform: translateY(-2px); }
  20%, 80% { transform: translateY(3px); }
  30%, 50%, 70% { transform: translateY(-4px); }
  40%, 60% { transform: translateY(4px); }
}
</style>
