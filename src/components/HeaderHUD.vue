<template>
  <header class="header-hud glass-panel">
    <div class="hud-corner-tl"></div>
    <div class="hud-corner-tr"></div>

    <!-- Left Logo & Branding -->
    <div class="brand-section">
      <div class="glow-orb"></div>
      <div class="title-group">
        <h1 class="brand-title">NOVASPHERE</h1>
        <span class="brand-sub">COSMIC EXPLORATION ENGINE v3.0</span>
      </div>

      <!-- Real-time Audio Spectrum Equalizer -->
      <div class="audio-spectrum-container" title="Audio Spectrum Visualizer">
        <div
          v-for="(barHeight, i) in spectrumBars"
          :key="i"
          class="spectrum-bar"
          :style="{ height: `${barHeight}%` }"
        ></div>
      </div>
    </div>

    <!-- Center Search Bar -->
    <div class="search-section">
      <div class="search-wrapper">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="SEARCH CELESTIAL BODY (E.G. EARTH, JUPITER)..."
          class="search-input"
          @focus="isSearchOpen = true"
          @blur="onSearchBlur"
        />
        <div class="search-icon">🔍</div>

        <!-- Search Autocomplete Dropdown -->
        <div v-if="isSearchOpen && filteredBodies.length > 0" class="search-results glass-panel">
          <div
            v-for="body in filteredBodies"
            :key="body.id"
            class="search-item"
            @mousedown="selectBody(body)"
          >
            <span class="item-color" :style="{ backgroundColor: body.color, boxShadow: `0 0 8px ${body.color}` }"></span>
            <span class="item-name">{{ body.name }} ({{ body.nameEn }})</span>
            <span class="item-type">{{ body.type.toUpperCase() }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Quick Tools & Telemetry Actions -->
    <div class="telemetry-section">
      <!-- FPS & Status -->
      <div class="telemetry-item">
        <span class="label">ENGINE FPS</span>
        <span class="value cyan">{{ fps }}</span>
      </div>

      <div class="telemetry-divider"></div>

      <!-- Quick Action Buttons -->
      <div class="toolbar-actions">
        <button class="sci-btn icon-tool-btn" title="3D 天体多维对比实验室" @click="emitTool('open-comparator')">
          <span>🪐 对比</span>
        </button>
        <button class="sci-btn icon-tool-btn" title="人类深空航天器与轨迹" @click="emitTool('open-spacecrafts')">
          <span>🛰️ 航天器</span>
        </button>
        <button class="sci-btn icon-tool-btn" title="表面引力落体物理沙盒" @click="emitTool('open-sandbox')">
          <span>🧪 沙盒</span>
        </button>
        <button class="sci-btn icon-tool-btn photo-btn" title="捕获 4K 高清壁纸截图 (P)" @click="emitTool('capture-photo')">
          <span>📸 拍照</span>
        </button>
        <button class="sci-btn icon-tool-btn" title="快捷键指南 (?)" @click="emitTool('open-help')">
          <span>⌨️ 帮助</span>
        </button>
        <button class="sci-btn icon-tool-btn" title="画质与着色器设置" @click="emitTool('open-settings')">
          <span>⚙️ 设置</span>
        </button>
      </div>

      <!-- Audio Mute Switch -->
      <button class="sci-btn audio-btn" :class="{ active: !isMuted }" @click="toggleSound">
        <span>{{ isMuted ? '🔇 MUTED' : '🔊 LIVE' }}</span>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { CELESTIAL_BODIES } from '../data/planets';
import { CelestialData } from '../types';
import { soundSynth } from '../audio/SoundSynthesizer';

const props = defineProps<{
  fps: number;
}>();

const emit = defineEmits<{
  (e: 'select-body', body: CelestialData): void;
  (e: 'open-comparator'): void;
  (e: 'open-spacecrafts'): void;
  (e: 'open-sandbox'): void;
  (e: 'capture-photo'): void;
  (e: 'open-help'): void;
  (e: 'open-settings'): void;
}>();

const searchQuery = ref('');
const isSearchOpen = ref(false);
const isMuted = ref(false);
const spectrumBars = ref<number[]>([14, 28, 45, 70, 52, 36, 60, 20]);

let spectrumInterval: number | null = null;

onMounted(() => {
  spectrumInterval = window.setInterval(() => {
    spectrumBars.value = soundSynth.getSpectrumData();
  }, 100);
});

onUnmounted(() => {
  if (spectrumInterval) clearInterval(spectrumInterval);
});

const filteredBodies = computed(() => {
  if (!searchQuery.value.trim()) return CELESTIAL_BODIES;
  const q = searchQuery.value.toLowerCase();
  return CELESTIAL_BODIES.filter(
    (b) => b.name.includes(q) || b.nameEn.toLowerCase().includes(q)
  );
});

function selectBody(body: CelestialData) {
  soundSynth.playUIClick();
  emit('select-body', body);
  searchQuery.value = '';
  isSearchOpen.value = false;
}

function onSearchBlur() {
  setTimeout(() => {
    isSearchOpen.value = false;
  }, 200);
}

function toggleSound() {
  soundSynth.playUIClick();
  isMuted.value = soundSynth.toggleMute();
}

function emitTool(toolName: 'open-comparator' | 'open-spacecrafts' | 'open-sandbox' | 'capture-photo' | 'open-help' | 'open-settings') {
  soundSynth.playUIClick();
  if (toolName === 'open-comparator') emit('open-comparator');
  else if (toolName === 'open-spacecrafts') emit('open-spacecrafts');
  else if (toolName === 'open-sandbox') emit('open-sandbox');
  else if (toolName === 'capture-photo') emit('capture-photo');
  else if (toolName === 'open-help') emit('open-help');
  else if (toolName === 'open-settings') emit('open-settings');
}
</script>

<style scoped>
.header-hud {
  position: absolute;
  top: 16px;
  left: 20px;
  right: 20px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 100;
}

.brand-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.glow-orb {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--accent-cyan);
  box-shadow: 0 0 12px var(--accent-cyan), 0 0 24px var(--accent-cyan);
  animation: pulse 2s infinite ease-in-out;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.8; }
  50% { transform: scale(1.3); opacity: 1; }
}

.brand-title {
  font-family: var(--font-title);
  font-size: 1.2rem;
  font-weight: 900;
  letter-spacing: 2px;
  color: #ffffff;
  text-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
}

.brand-sub {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  color: var(--accent-cyan);
  letter-spacing: 1px;
}

.audio-spectrum-container {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 18px;
  padding: 0 6px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 4px;
  border: 1px solid rgba(0, 240, 255, 0.2);
}

.spectrum-bar {
  width: 3px;
  background: var(--accent-cyan);
  border-radius: 1px;
  min-height: 3px;
  transition: height 0.1s ease;
  box-shadow: 0 0 4px var(--accent-cyan);
}

.search-section {
  flex: 0 1 360px;
  position: relative;
}

.search-wrapper {
  position: relative;
  width: 100%;
}

.search-input {
  width: 100%;
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(0, 240, 255, 0.3);
  border-radius: 8px;
  padding: 7px 14px 7px 34px;
  color: #ffffff;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  outline: none;
  transition: all 0.2s ease;
}

.search-input:focus {
  border-color: var(--accent-cyan);
  box-shadow: 0 0 15px rgba(0, 240, 255, 0.3);
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.75rem;
  opacity: 0.6;
}

.search-results {
  position: absolute;
  top: 44px;
  left: 0;
  right: 0;
  max-height: 280px;
  overflow-y: auto;
  padding: 6px;
}

.search-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.search-item:hover {
  background: rgba(0, 240, 255, 0.2);
}

.item-color {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.item-name {
  font-family: var(--font-body);
  font-size: 0.8rem;
  flex: 1;
}

.item-type {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--accent-cyan);
}

.telemetry-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.telemetry-item {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.label {
  font-family: var(--font-mono);
  font-size: 0.55rem;
  color: var(--text-muted);
}

.value {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 700;
}

.value.cyan { color: var(--accent-cyan); }

.telemetry-divider {
  width: 1px;
  height: 20px;
  background: rgba(255, 255, 255, 0.15);
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.icon-tool-btn {
  font-size: 0.7rem;
  padding: 5px 8px;
  gap: 4px;
}

.photo-btn {
  border-color: var(--accent-gold);
  color: var(--accent-gold);
}

.photo-btn:hover {
  background: rgba(255, 183, 3, 0.2);
  box-shadow: 0 0 10px rgba(255, 183, 3, 0.4);
}

.audio-btn {
  font-size: 0.7rem;
  padding: 5px 10px;
}
</style>
