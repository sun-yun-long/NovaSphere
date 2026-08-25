<template>
  <div class="modal-backdrop" @click.self="close">
    <div class="modal-container glass-panel spacecraft-panel">
      <div class="hud-corner-tl"></div>
      <div class="hud-corner-tr"></div>
      <div class="hud-corner-bl"></div>
      <div class="hud-corner-br"></div>

      <!-- Modal Header -->
      <div class="modal-header">
        <div class="header-left">
          <span class="modal-icon">🛰️</span>
          <div class="modal-title-group">
            <h2 class="modal-title">HISTORIC SPACECRAFTS & TRAJECTORIES</h2>
            <span class="modal-subtitle">人类深空探测器与航天工程数据库</span>
          </div>
        </div>
        <button class="sci-btn close-btn" @click="close">✕</button>
      </div>

      <!-- Main Content Grid -->
      <div class="spacecraft-grid-body">
        <!-- Left List -->
        <div class="craft-list">
          <div
            v-for="craft in SPACECRAFTS"
            :key="craft.id"
            class="craft-card"
            :class="{ active: selectedCraft.id === craft.id }"
            @click="selectCraft(craft)"
          >
            <div class="card-top">
              <span class="craft-color-dot" :style="{ backgroundColor: craft.color, boxShadow: `0 0 10px ${craft.color}` }"></span>
              <span class="craft-name">{{ craft.name }}</span>
              <span class="status-pill" :class="craft.status.toLowerCase()">{{ craft.status }}</span>
            </div>
            <div class="card-bottom">
              <span class="craft-type">{{ craft.type }}</span>
              <span class="craft-operator">{{ craft.operator }}</span>
            </div>
          </div>
        </div>

        <!-- Right Detailed Dossier -->
        <div class="craft-detail glass-panel">
          <div class="detail-top">
            <div class="detail-title-group">
              <h3 class="detail-title">{{ selectedCraft.name }}</h3>
              <span class="detail-en">{{ selectedCraft.nameEn }}</span>
            </div>
            <button class="sci-btn fly-btn" @click="flyToCraft(selectedCraft.id)">
              <span>🚀 TRACK IN 3D SPACE</span>
            </button>
          </div>

          <p class="craft-desc">{{ selectedCraft.description }}</p>

          <!-- Telemetry Quick Specs -->
          <div class="specs-grid">
            <div class="spec-item">
              <span class="s-label">LAUNCH DATE</span>
              <span class="s-val">{{ selectedCraft.launchDate }}</span>
            </div>
            <div class="spec-item">
              <span class="s-label">EST. DISTANCE</span>
              <span class="s-val cyan">{{ selectedCraft.distanceDescription }}</span>
            </div>
            <div class="spec-item">
              <span class="s-label">MAX SPEED</span>
              <span class="s-val gold">{{ selectedCraft.specs.maxSpeedKmS }}</span>
            </div>
            <div class="spec-item">
              <span class="s-label">MASS / WEIGHT</span>
              <span class="s-val">{{ selectedCraft.specs.mass }}</span>
            </div>
          </div>

          <!-- Key Achievements -->
          <div class="achieve-box">
            <span class="achieve-title">KEY MISSION ACHIEVEMENTS (重大科学突破)</span>
            <ul class="achieve-list">
              <li v-for="(achieve, idx) in selectedCraft.keyAchievements" :key="idx">
                <span class="bullet">◆</span>
                <span>{{ achieve }}</span>
              </li>
            </ul>
          </div>

          <!-- Instruments -->
          <div class="instrument-box">
            <span class="achieve-title">PRIMARY INSTRUMENT & POWER</span>
            <div class="inst-row">
              <span class="inst-label">INSTRUMENT:</span>
              <span class="inst-val">{{ selectedCraft.specs.primaryInstrument }}</span>
            </div>
            <div class="inst-row">
              <span class="inst-label">POWER SOURCE:</span>
              <span class="inst-val">{{ selectedCraft.specs.powerSource }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { SPACECRAFTS, SpacecraftData } from '../data/spacecrafts';
import { soundSynth } from '../audio/SoundSynthesizer';

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'track-spacecraft', craftId: string): void;
}>();

const selectedCraft = ref<SpacecraftData>(SPACECRAFTS[0]);

function selectCraft(craft: SpacecraftData) {
  soundSynth.playUIClick();
  selectedCraft.value = craft;
}

function flyToCraft(craftId: string) {
  soundSynth.playWarpJump();
  emit('track-spacecraft', craftId);
  emit('close');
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

.spacecraft-panel {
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

.spacecraft-grid-body {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 20px;
  flex: 1;
  overflow: hidden;
}

.craft-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
  padding-right: 6px;
}

.craft-card {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.craft-card:hover {
  background: rgba(0, 240, 255, 0.15);
  border-color: var(--accent-cyan);
  transform: translateX(4px);
}

.craft-card.active {
  background: rgba(0, 240, 255, 0.2);
  border-color: var(--accent-cyan);
  box-shadow: 0 0 12px rgba(0, 240, 255, 0.3);
}

.card-top {
  display: flex;
  align-items: center;
  gap: 8px;
}

.craft-color-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.craft-name {
  font-family: var(--font-body);
  font-size: 0.9rem;
  font-weight: 700;
  color: #ffffff;
  flex: 1;
}

.status-pill {
  font-family: var(--font-mono);
  font-size: 0.55rem;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 700;
}

.status-pill.active { background: rgba(0, 255, 136, 0.2); color: #00ff88; border: 1px solid #00ff88; }
.status-pill.interstellar { background: rgba(0, 240, 255, 0.2); color: #00f0ff; border: 1px solid #00f0ff; }
.status-pill.completed { background: rgba(255, 183, 3, 0.2); color: #ffb703; border: 1px solid #ffb703; }

.card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-muted);
}

.craft-detail {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  overflow-y: auto;
}

.detail-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.detail-title {
  font-family: var(--font-title);
  font-size: 1.3rem;
  font-weight: 800;
  color: #ffffff;
}

.detail-en {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-muted);
}

.fly-btn {
  font-size: 0.75rem;
  padding: 6px 14px;
}

.craft-desc {
  font-size: 0.85rem;
  line-height: 1.6;
  color: #cbd5e1;
}

.specs-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.spec-item {
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.05);
  padding: 8px 12px;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
}

.s-label {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  color: var(--text-muted);
}

.s-val {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 700;
  color: #ffffff;
  margin-top: 2px;
}

.s-val.cyan { color: var(--accent-cyan); }
.s-val.gold { color: var(--accent-gold); }

.achieve-box, .instrument-box {
  background: rgba(0, 0, 0, 0.35);
  border-left: 2px solid var(--accent-cyan);
  padding: 10px 14px;
  border-radius: 4px;
}

.achieve-title {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--accent-cyan);
  margin-bottom: 6px;
  display: block;
}

.achieve-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.achieve-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.8rem;
  color: #e2e8f0;
  line-height: 1.4;
}

.bullet {
  color: var(--accent-cyan);
  font-size: 0.6rem;
  margin-top: 2px;
}

.inst-row {
  display: flex;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  margin-top: 4px;
}

.inst-label {
  color: var(--text-muted);
}

.inst-val {
  color: #ffffff;
}
</style>
