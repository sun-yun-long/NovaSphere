<template>
  <header class="header-hud glass-panel">
    <div class="hud-corner-tl"></div>
    <div class="hud-corner-tr"></div>

    <!-- Left Logo & Branding -->
    <div class="brand-section">
      <div class="glow-orb"></div>
      <div class="title-group">
        <h1 class="brand-title">NOVASPHERE</h1>
        <span class="brand-sub">COSMIC EXPLORATION ENGINE v2.5</span>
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
            <span class="item-color" :style="{ backgroundColor: body.color }"></span>
            <span class="item-name">{{ body.name }} ({{ body.nameEn }})</span>
            <span class="item-type">{{ body.type.toUpperCase() }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Real-Time System Telemetry -->
    <div class="telemetry-section">
      <div class="telemetry-item">
        <span class="label">FPS</span>
        <span class="value cyan">{{ fps }}</span>
      </div>
      <div class="telemetry-divider"></div>
      <div class="telemetry-item">
        <span class="label">STATUS</span>
        <span class="value green">ONLINE</span>
      </div>
      <div class="telemetry-divider"></div>
      <div class="telemetry-item">
        <span class="label">COORD</span>
        <span class="value mono">[X: 149.6M | Y: 0.0]</span>
      </div>

      <!-- Audio Mute Switch -->
      <button class="sci-btn audio-btn" :class="{ active: !isMuted }" @click="toggleSound">
        <span>{{ isMuted ? '🔇 MUTED' : '🔊 AUDIO LIVE' }}</span>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { CELESTIAL_BODIES } from '../data/planets';
import { CelestialData } from '../types';
import { soundSynth } from '../audio/SoundSynthesizer';

const props = defineProps<{
  fps: number;
}>();

const emit = defineEmits<{
  (e: 'select-body', body: CelestialData): void;
}>();

const searchQuery = ref('');
const isSearchOpen = ref(false);
const isMuted = ref(false);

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
  padding: 0 24px;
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
  font-size: 1.25rem;
  font-weight: 900;
  letter-spacing: 2px;
  color: #ffffff;
  text-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
}

.brand-sub {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--accent-cyan);
  letter-spacing: 1px;
}

.search-section {
  flex: 0 1 420px;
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
  padding: 8px 16px 8px 36px;
  color: #ffffff;
  font-family: var(--font-mono);
  font-size: 0.85rem;
  outline: none;
  transition: all 0.2s ease;
}

.search-input:focus {
  border-color: var(--accent-cyan);
  box-shadow: 0 0 15px rgba(0, 240, 255, 0.3);
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.8rem;
  opacity: 0.6;
}

.search-results {
  position: absolute;
  top: 48px;
  left: 0;
  right: 0;
  max-height: 280px;
  overflow-y: auto;
  padding: 6px;
}

.search-item {
  display: flex;
  align-items: center;
  gap: 12px;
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
  font-size: 0.85rem;
  flex: 1;
}

.item-type {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--accent-cyan);
}

.telemetry-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.telemetry-item {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.label {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  color: var(--text-muted);
}

.value {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 700;
}

.value.cyan { color: var(--accent-cyan); }
.value.green { color: #00ff88; }
.value.mono { color: #cbd5e1; font-size: 0.75rem; }

.telemetry-divider {
  width: 1px;
  height: 24px;
  background: rgba(255, 255, 255, 0.1);
}

.audio-btn {
  font-size: 0.75rem;
  padding: 6px 12px;
}
</style>
