<template>
  <div class="app-container">
    <!-- WebGL Canvas Host -->
    <canvas ref="canvasRef" class="webgl-canvas"></canvas>

    <!-- 3D Holographic Spatial Pinpoints & Distance Badges -->
    <SpatialHologramPins
      v-if="isHudVisible"
      :engine="engineInstance"
      :active-body-id="selectedBody?.id || null"
      :visible="spatialPinsVisible"
      @select-body="onSelectBody"
    />

    <!-- Top Header HUD -->
    <HeaderHUD
      v-if="isHudVisible"
      :fps="fps"
      @select-body="onSelectBody"
      @open-comparator="openComparator(null)"
      @open-spacecrafts="isSpacecraftModalOpen = true"
      @open-sandbox="openSandbox(null)"
      @capture-photo="onCapturePhoto"
      @open-help="isHelpModalOpen = true"
      @open-settings="isSettingsModalOpen = true"
    />

    <!-- Left Navigation HUD -->
    <LeftNavigationHUD
      v-if="isHudVisible"
      :selected-body-id="selectedBody?.id || null"
      :orbits-visible="orbitsVisible"
      :asteroids-visible="asteroidsVisible"
      :spatial-pins-visible="spatialPinsVisible"
      :active-mode="cameraMode"
      @select-body="onSelectBody"
      @toggle-orbits="onToggleOrbits"
      @toggle-asteroids="onToggleAsteroids"
      @toggle-spatial-pins="onToggleSpatialPins"
      @change-mode="onChangeCameraMode"
    />

    <!-- Right Dossier HUD -->
    <RightDossierHUD
      v-if="isHudVisible"
      :body="selectedBody"
      @return-universe="onReturnToUniverse"
      @deep-explore="onDeepExplore"
      @open-comparator="openComparator"
      @open-sandbox="openSandbox"
    />

    <!-- Bottom Timeline HUD -->
    <BottomTimelineHUD
      v-if="isHudVisible"
      :is-playing="isPlaying"
      :speed-multiplier="speedMultiplier"
      @toggle-play="onTogglePlay"
      @change-speed="onChangeSpeed"
    />

    <!-- Planetary Environmental Overlay -->
    <PlanetExploreOverlay :body="selectedBody" />

    <!-- Screenshot Notification Flash -->
    <transition name="fade">
      <div v-if="screenshotFlash" class="screenshot-flash-overlay">
        <div class="flash-card glass-panel">
          <span class="f-icon">📸</span>
          <span class="f-text">4K ULTRA HD WALLPAPER CAPTURED & SAVED</span>
        </div>
      </div>
    </transition>

    <!-- Modals -->
    <CelestialComparatorModal
      v-if="isComparatorOpen"
      :initial-body-a="comparatorBodyA"
      @close="isComparatorOpen = false"
    />

    <SpacecraftMissionHUD
      v-if="isSpacecraftModalOpen"
      @close="isSpacecraftModalOpen = false"
      @track-spacecraft="onTrackSpacecraft"
    />

    <GravitySandboxModal
      v-if="isSandboxOpen"
      @close="isSandboxOpen = false"
    />

    <QuickHelpModal
      v-if="isHelpModalOpen"
      @close="isHelpModalOpen = false"
    />

    <SettingsModal
      v-if="isSettingsModalOpen"
      :initial-asteroids="asteroidsVisible"
      :initial-spatial-pins="spatialPinsVisible"
      @close="isSettingsModalOpen = false"
      @change-bloom="onBloomChange"
      @change-exposure="onExposureChange"
      @toggle-asteroids="onToggleAsteroidsDirect"
      @toggle-lensflare="onToggleLensFlare"
      @toggle-spacecrafts="onToggleSpacecrafts"
      @toggle-spatial-pins="onToggleSpatialPinsDirect"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, shallowRef, onMounted, onUnmounted } from 'vue';
import * as THREE from 'three';
import { Engine } from './engine/Engine';
import { CelestialData, CameraMode } from './types';
import { CELESTIAL_BODIES } from './data/planets';
import HeaderHUD from './components/HeaderHUD.vue';
import LeftNavigationHUD from './components/LeftNavigationHUD.vue';
import RightDossierHUD from './components/RightDossierHUD.vue';
import BottomTimelineHUD from './components/BottomTimelineHUD.vue';
import PlanetExploreOverlay from './components/PlanetExploreOverlay.vue';
import SpatialHologramPins from './components/SpatialHologramPins.vue';
import CelestialComparatorModal from './components/CelestialComparatorModal.vue';
import SpacecraftMissionHUD from './components/SpacecraftMissionHUD.vue';
import GravitySandboxModal from './components/GravitySandboxModal.vue';
import QuickHelpModal from './components/QuickHelpModal.vue';
import SettingsModal from './components/SettingsModal.vue';
import { soundSynth } from './audio/SoundSynthesizer';

const canvasRef = ref<HTMLCanvasElement | null>(null);
const engineInstance = shallowRef<Engine | null>(null);
let engine: Engine | null = null;

// Reactive HUD States
const fps = ref(60);
const selectedBody = ref<CelestialData | null>(null);
const isPlaying = ref(true);
const speedMultiplier = ref(1);
const orbitsVisible = ref(true);
const asteroidsVisible = ref(true);
const spatialPinsVisible = ref(true);
const isHudVisible = ref(true);
const cameraMode = ref<CameraMode>('universe');

// Modal States
const isComparatorOpen = ref(false);
const comparatorBodyA = ref('earth');
const isSpacecraftModalOpen = ref(false);
const isSandboxOpen = ref(false);
const isHelpModalOpen = ref(false);
const isSettingsModalOpen = ref(false);
const screenshotFlash = ref(false);

let statsInterval: number | null = null;

onMounted(() => {
  if (canvasRef.value) {
    engine = new Engine(canvasRef.value);
    engineInstance.value = engine;
    engine.start();

    canvasRef.value.addEventListener('click', onCanvasClick);
    window.addEventListener('keydown', onGlobalKeyDown);

    statsInterval = window.setInterval(() => {
      if (engine) {
        fps.value = engine.getStats().fps;
      }
    }, 500);
  }
});

onUnmounted(() => {
  if (engine) {
    engine.stop();
  }
  if (statsInterval) {
    clearInterval(statsInterval);
  }
  window.removeEventListener('keydown', onGlobalKeyDown);
});

function onCanvasClick(event: MouseEvent) {
  if (!engine) return;

  const rect = canvasRef.value!.getBoundingClientRect();
  const mouse = {
    x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
    y: -((event.clientY - rect.top) / rect.height) * 2 + 1
  };

  const hitBody = engine.sceneManager.raycastCelestialBody(
    new THREE.Vector2(mouse.x, mouse.y),
    engine.cameraManager.camera
  );

  if (hitBody) {
    onSelectBody(hitBody);
  }
}

function onSelectBody(body: CelestialData) {
  selectedBody.value = body;
  cameraMode.value = 'planet';
  soundSynth.playPlanetTransitionSound(body.id);

  if (engine) {
    engine.selectCelestialBody(body);
  }
}

function onReturnToUniverse() {
  selectedBody.value = null;
  cameraMode.value = 'universe';

  if (engine) {
    engine.returnToUniverse();
  }
}

function onDeepExplore(body: CelestialData) {
  if (engine) {
    engine.selectCelestialBody(body);
  }
}

function onToggleOrbits() {
  orbitsVisible.value = !orbitsVisible.value;
  if (engine) {
    engine.sceneManager.setOrbitVisibility(orbitsVisible.value);
  }
}

function onToggleAsteroids() {
  asteroidsVisible.value = !asteroidsVisible.value;
  if (engine) {
    engine.sceneManager.setAsteroidVisibility(asteroidsVisible.value);
  }
}

function onToggleAsteroidsDirect(val: boolean) {
  asteroidsVisible.value = val;
  if (engine) {
    engine.sceneManager.setAsteroidVisibility(val);
  }
}

function onToggleSpatialPins() {
  spatialPinsVisible.value = !spatialPinsVisible.value;
}

function onToggleSpatialPinsDirect(val: boolean) {
  spatialPinsVisible.value = val;
}

function onToggleLensFlare(val: boolean) {
  if (engine) {
    engine.sceneManager.lensFlare.setVisible(val);
  }
}

function onToggleSpacecrafts(val: boolean) {
  if (engine) {
    engine.sceneManager.setSpacecraftVisibility(val);
  }
}

function onBloomChange(val: number) {
  if (engine) {
    engine.setBloomStrength(val);
  }
}

function onExposureChange(val: number) {
  if (engine) {
    engine.setExposure(val);
  }
}

function onChangeCameraMode(mode: CameraMode) {
  cameraMode.value = mode;
  if (engine) {
    engine.cameraManager.mode = mode;
    if (mode === 'universe') {
      onReturnToUniverse();
    } else if (mode === 'cinematic') {
      engine.cameraManager.startSolarSystemTour(
        CELESTIAL_BODIES,
        (id) => engine?.sceneManager.celestialItems.get(id)?.mesh,
        (body) => {
          selectedBody.value = body;
          soundSynth.playPlanetTransitionSound(body.id);
        }
      );
    }
  }
}

function onTogglePlay() {
  isPlaying.value = !isPlaying.value;
  if (engine) {
    engine.isPlaying = isPlaying.value;
  }
}

function onChangeSpeed(speed: number) {
  speedMultiplier.value = speed;
  if (engine) {
    engine.speedMultiplier = speed;
  }
}

function openComparator(bodyId?: string | null) {
  if (bodyId) comparatorBodyA.value = bodyId;
  isComparatorOpen.value = true;
}

function openSandbox(bodyId?: string | null) {
  isSandboxOpen.value = true;
}

function onTrackSpacecraft(craftId: string) {
  if (engine) {
    engine.selectSpacecraft(craftId);
  }
}

function onCapturePhoto() {
  if (!engine) return;
  soundSynth.playHoloBlip();

  // Temporarily hide HUD
  const prevHudState = isHudVisible.value;
  isHudVisible.value = false;

  setTimeout(() => {
    if (!engine) return;
    const dataUrl = engine.captureScreenshot();

    // Trigger instant download
    const link = document.createElement('a');
    link.download = `NovaSphere-Cosmic-Wallpaper-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();

    // Restore HUD and show flash banner
    isHudVisible.value = prevHudState;
    screenshotFlash.value = true;
    setTimeout(() => {
      screenshotFlash.value = false;
    }, 2800);
  }, 100);
}

function onGlobalKeyDown(e: KeyboardEvent) {
  // Ignore inputs inside text fields
  if (['input', 'textarea', 'select'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) {
    return;
  }

  const key = e.key.toLowerCase();

  if (e.code === 'Space') {
    e.preventDefault();
    onTogglePlay();
  } else if (key === 'h') {
    isHudVisible.value = !isHudVisible.value;
    soundSynth.playUIClick();
  } else if (key === 'c') {
    onChangeCameraMode(cameraMode.value === 'cinematic' ? 'universe' : 'cinematic');
  } else if (key === 'o') {
    onToggleOrbits();
  } else if (key === 'p') {
    onCapturePhoto();
  } else if (key === 'escape') {
    if (isComparatorOpen.value || isSpacecraftModalOpen.value || isSandboxOpen.value || isHelpModalOpen.value || isSettingsModalOpen.value) {
      isComparatorOpen.value = false;
      isSpacecraftModalOpen.value = false;
      isSandboxOpen.value = false;
      isHelpModalOpen.value = false;
      isSettingsModalOpen.value = false;
    } else {
      onReturnToUniverse();
    }
  } else if (key === '?' || key === '/') {
    isHelpModalOpen.value = !isHelpModalOpen.value;
  } else if (key >= '0' && key <= '9') {
    const idx = parseInt(key, 10);
    if (idx < CELESTIAL_BODIES.length) {
      onSelectBody(CELESTIAL_BODIES[idx]);
    }
  }
}
</script>

<style scoped>
.app-container {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background-color: var(--bg-dark);
}

.webgl-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.screenshot-flash-overlay {
  position: fixed;
  top: 96px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 300;
  pointer-events: none;
}

.flash-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  background: rgba(3, 7, 18, 0.9);
  border: 1px solid var(--accent-gold);
  box-shadow: 0 0 24px rgba(255, 183, 3, 0.4);
}

.f-icon { font-size: 1.4rem; }
.f-text {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--accent-gold);
  letter-spacing: 1px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-10px);
}
</style>
