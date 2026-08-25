<template>
  <div class="modal-backdrop" @click.self="close">
    <div class="modal-container glass-panel settings-panel">
      <div class="hud-corner-tl"></div>
      <div class="hud-corner-tr"></div>
      <div class="hud-corner-bl"></div>
      <div class="hud-corner-br"></div>

      <!-- Modal Header -->
      <div class="modal-header">
        <div class="header-left">
          <span class="modal-icon">⚙️</span>
          <div class="modal-title-group">
            <h2 class="modal-title">GRAPHICS & AUDIO PREFERENCES</h2>
            <span class="modal-subtitle">渲染着色器质量、后处理光影与声学配置</span>
          </div>
        </div>
        <button class="sci-btn close-btn" @click="close">✕</button>
      </div>

      <!-- Settings Sections -->
      <div class="settings-body">
        <!-- 1. Post-Processing FX -->
        <div class="settings-section">
          <span class="section-title">POST-PROCESSING & TONEMAPPING (后处理与光照)</span>
          
          <div class="setting-item">
            <div class="s-header">
              <span class="s-name">UNREAL BLOOM STRENGTH (辉光光晕强度)</span>
              <span class="s-val cyan">{{ (bloomStrength * 100).toFixed(0) }}%</span>
            </div>
            <input
              v-model.number="bloomStrength"
              type="range"
              min="0"
              max="1.5"
              step="0.05"
              class="sci-slider"
              @input="onBloomChange"
            />
          </div>

          <div class="setting-item">
            <div class="s-header">
              <span class="s-name">ACES FILMIC EXPOSURE (胶片色调曝光度)</span>
              <span class="s-val gold">{{ exposure.toFixed(2) }}x</span>
            </div>
            <input
              v-model.number="exposure"
              type="range"
              min="0.6"
              max="2.2"
              step="0.05"
              class="sci-slider"
              @input="onExposureChange"
            />
          </div>
        </div>

        <!-- 2. Visual Layer Toggles -->
        <div class="settings-section">
          <span class="section-title">VISUAL ENVIRONMENT LAYERS (环境渲染图层)</span>
          <div class="toggles-grid">
            <div class="toggle-card" :class="{ active: asteroidsOn }" @click="toggleAsteroids">
              <div class="t-icon">☄️</div>
              <div class="t-text">
                <span class="t-name">ASTEROID BELTS</span>
                <span class="t-desc">小行星带与柯伊伯带 (3600+ 实体)</span>
              </div>
              <span class="t-state">{{ asteroidsOn ? 'ON' : 'OFF' }}</span>
            </div>

            <div class="toggle-card" :class="{ active: lensFlareOn }" @click="toggleLensFlare">
              <div class="t-icon">☀️</div>
              <div class="t-text">
                <span class="t-name">SOLAR LENS FLARE</span>
                <span class="t-desc">太阳光学镜头光晕与衍射光斑</span>
              </div>
              <span class="t-state">{{ lensFlareOn ? 'ON' : 'OFF' }}</span>
            </div>

            <div class="toggle-card" :class="{ active: spacecraftsOn }" @click="toggleSpacecrafts">
              <div class="t-icon">🛰️</div>
              <div class="t-text">
                <span class="t-name">SPACECRAFT ORBITS</span>
                <span class="t-desc">人类深空航天器 3D 轨迹</span>
              </div>
              <span class="t-state">{{ spacecraftsOn ? 'ON' : 'OFF' }}</span>
            </div>

            <div class="toggle-card" :class="{ active: spatialPinsOn }" @click="toggleSpatialPins">
              <div class="t-icon">🏷️</div>
              <div class="t-text">
                <span class="t-name">3D SPATIAL PINS</span>
                <span class="t-desc">3D 全息空间天体标牌与距离引线</span>
              </div>
              <span class="t-state">{{ spatialPinsOn ? 'ON' : 'OFF' }}</span>
            </div>
          </div>
        </div>

        <!-- 3. Audio Synth Master -->
        <div class="settings-section">
          <span class="section-title">WEB AUDIO SYNTHESIZER (程序化声学合成器)</span>
          <div class="setting-item">
            <div class="s-header">
              <span class="s-name">MASTER SOUND VOLUME (主音量)</span>
              <span class="s-val cyan">{{ (audioVolume * 100).toFixed(0) }}%</span>
            </div>
            <input
              v-model.number="audioVolume"
              type="range"
              min="0"
              max="1"
              step="0.05"
              class="sci-slider"
              @input="onVolumeChange"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { soundSynth } from '../audio/SoundSynthesizer';

const props = defineProps<{
  initialBloom?: number;
  initialExposure?: number;
  initialAsteroids?: boolean;
  initialLensFlare?: boolean;
  initialSpacecrafts?: boolean;
  initialSpatialPins?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'change-bloom', val: number): void;
  (e: 'change-exposure', val: number): void;
  (e: 'toggle-asteroids', val: boolean): void;
  (e: 'toggle-lensflare', val: boolean): void;
  (e: 'toggle-spacecrafts', val: boolean): void;
  (e: 'toggle-spatial-pins', val: boolean): void;
}>();

const bloomStrength = ref(props.initialBloom ?? 0.55);
const exposure = ref(props.initialExposure ?? 1.25);
const asteroidsOn = ref(props.initialAsteroids ?? true);
const lensFlareOn = ref(props.initialLensFlare ?? true);
const spacecraftsOn = ref(props.initialSpacecrafts ?? true);
const spatialPinsOn = ref(props.initialSpatialPins ?? true);
const audioVolume = ref(0.8);

function onBloomChange() {
  emit('change-bloom', bloomStrength.value);
}

function onExposureChange() {
  emit('change-exposure', exposure.value);
}

function toggleAsteroids() {
  soundSynth.playUIClick();
  asteroidsOn.value = !asteroidsOn.value;
  emit('toggle-asteroids', asteroidsOn.value);
}

function toggleLensFlare() {
  soundSynth.playUIClick();
  lensFlareOn.value = !lensFlareOn.value;
  emit('toggle-lensflare', lensFlareOn.value);
}

function toggleSpacecrafts() {
  soundSynth.playUIClick();
  spacecraftsOn.value = !spacecraftsOn.value;
  emit('toggle-spacecrafts', spacecraftsOn.value);
}

function toggleSpatialPins() {
  soundSynth.playUIClick();
  spatialPinsOn.value = !spatialPinsOn.value;
  emit('toggle-spatial-pins', spatialPinsOn.value);
}

function onVolumeChange() {
  soundSynth.setVolume(audioVolume.value);
}

function close() {
  soundSynth.playUIClick();
  emit('close');
}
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

.settings-panel {
  width: 780px;
  max-width: 92vw;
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

.modal-icon { font-size: 1.8rem; }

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

.settings-body {
  display: flex;
  flex-direction: column;
  gap: 18px;
  overflow-y: auto;
}

.settings-section {
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.05);
  padding: 14px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-title {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--accent-cyan);
  letter-spacing: 0.5px;
}

.setting-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.s-header {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

.s-name { color: #ffffff; }
.s-val.cyan { color: var(--accent-cyan); font-weight: 700; }
.s-val.gold { color: var(--accent-gold); font-weight: 700; }

.sci-slider {
  accent-color: var(--accent-cyan);
  width: 100%;
}

.toggles-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.toggle-card {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 10px 14px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.toggle-card:hover {
  background: rgba(0, 240, 255, 0.12);
  border-color: rgba(0, 240, 255, 0.3);
}

.toggle-card.active {
  background: rgba(0, 240, 255, 0.2);
  border-color: var(--accent-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.25);
}

.t-icon { font-size: 1.3rem; }

.t-text {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.t-name {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  color: #ffffff;
}

.t-desc {
  font-size: 0.65rem;
  color: var(--text-muted);
}

.t-state {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 800;
  color: var(--accent-cyan);
}
</style>
