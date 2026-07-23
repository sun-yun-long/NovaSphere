<template>
  <footer class="bottom-hud glass-panel">
    <div class="hud-corner-bl"></div>
    <div class="hud-corner-br"></div>

    <!-- Play/Pause & Speed Controls -->
    <div class="playback-group">
      <button class="sci-btn play-btn" :class="{ active: isPlaying }" @click="togglePlay">
        <span>{{ isPlaying ? '⏸ PAUSE ORBITS' : '▶ RESUME ORBITS' }}</span>
      </button>

      <div class="speed-group">
        <span class="speed-label">TIME WARP:</span>
        <button
          v-for="s in [1, 10, 100, 1000]"
          :key="s"
          class="speed-btn"
          :class="{ active: speedMultiplier === s }"
          @click="setSpeed(s)"
        >
          {{ s }}X
        </button>
      </div>
    </div>

    <!-- Center Epoch Calendar Display -->
    <div class="epoch-group">
      <span class="epoch-label">EPHEMERIS SIMULATOR TIMESTAMP</span>
      <div class="epoch-display">
        <span class="date-str">{{ formattedDate }}</span>
        <span class="time-str">{{ formattedTime }}</span>
      </div>
    </div>

    <!-- Reset Timeline Action -->
    <div class="action-group">
      <button class="sci-btn reset-btn" @click="resetTime">
        <span>🔄 RESET EPOCH</span>
      </button>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { soundSynth } from '../audio/SoundSynthesizer';

const props = defineProps<{
  isPlaying: boolean;
  speedMultiplier: number;
}>();

const emit = defineEmits<{
  (e: 'toggle-play'): void;
  (e: 'change-speed', speed: number): void;
}>();

const simulatedDate = ref(new Date());
let timerId: number | null = null;

onMounted(() => {
  timerId = window.setInterval(() => {
    if (props.isPlaying) {
      // Advance simulated time according to speed multiplier
      const addSeconds = (1 * props.speedMultiplier);
      simulatedDate.value = new Date(simulatedDate.value.getTime() + addSeconds * 1000);
    }
  }, 100);
});

onUnmounted(() => {
  if (timerId) clearInterval(timerId);
});

const formattedDate = computed(() => {
  return simulatedDate.value.toISOString().split('T')[0];
});

const formattedTime = computed(() => {
  return simulatedDate.value.toTimeString().split(' ')[0] + ' UTC';
});

function togglePlay() {
  soundSynth.playUIClick();
  emit('toggle-play');
}

function setSpeed(speed: number) {
  soundSynth.playUIClick();
  emit('change-speed', speed);
}

function resetTime() {
  soundSynth.playUIClick();
  simulatedDate.value = new Date();
}
</script>

<style scoped>
.bottom-hud {
  position: absolute;
  bottom: 16px;
  left: 20px;
  right: 20px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  z-index: 100;
}

.playback-group {
  display: flex;
  align-items: center;
  gap: 20px;
}

.play-btn {
  font-size: 0.75rem;
  padding: 8px 16px;
}

.speed-group {
  display: flex;
  align-items: center;
  gap: 6px;
}

.speed-label {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-muted);
  margin-right: 4px;
}

.speed-btn {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(0, 240, 255, 0.2);
  color: var(--text-main);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  padding: 4px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.speed-btn:hover {
  border-color: var(--accent-cyan);
}

.speed-btn.active {
  background: var(--accent-cyan);
  color: var(--bg-dark);
  font-weight: 700;
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.4);
}

.epoch-group {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.epoch-label {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  color: var(--text-muted);
  letter-spacing: 1px;
}

.epoch-display {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 2px;
}

.date-str {
  font-family: var(--font-title);
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--accent-cyan);
}

.time-str {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  color: var(--accent-gold);
}

.reset-btn {
  font-size: 0.7rem;
  padding: 6px 12px;
}
</style>
