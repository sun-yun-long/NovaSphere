<template>
  <div class="app-container">
    <!-- WebGL Canvas Host -->
    <canvas ref="canvasRef" class="webgl-canvas"></canvas>

    <!-- Top Header HUD -->
    <HeaderHUD
      :fps="fps"
      @select-body="onSelectBody"
    />

    <!-- Left Navigation HUD -->
    <LeftNavigationHUD
      :selected-body-id="selectedBody?.id || null"
      :orbits-visible="orbitsVisible"
      :active-mode="cameraMode"
      @select-body="onSelectBody"
      @toggle-orbits="onToggleOrbits"
      @change-mode="onChangeCameraMode"
    />

    <!-- Right Dossier HUD -->
    <RightDossierHUD
      :body="selectedBody"
      @return-universe="onReturnToUniverse"
      @deep-explore="onDeepExplore"
    />

    <!-- Bottom Timeline HUD -->
    <BottomTimelineHUD
      :is-playing="isPlaying"
      :speed-multiplier="speedMultiplier"
      @toggle-play="onTogglePlay"
      @change-speed="onChangeSpeed"
    />

    <!-- Planetary Environmental Overlay -->
    <PlanetExploreOverlay :body="selectedBody" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { Engine } from './engine/Engine';
import { CelestialData, CameraMode } from './types';
import { CELESTIAL_BODIES } from './data/planets';
import HeaderHUD from './components/HeaderHUD.vue';
import LeftNavigationHUD from './components/LeftNavigationHUD.vue';
import RightDossierHUD from './components/RightDossierHUD.vue';
import BottomTimelineHUD from './components/BottomTimelineHUD.vue';
import PlanetExploreOverlay from './components/PlanetExploreOverlay.vue';
import { soundSynth } from './audio/SoundSynthesizer';

const canvasRef = ref<HTMLCanvasElement | null>(null);
let engine: Engine | null = null;

// Reactive HUD States
const fps = ref(60);
const selectedBody = ref<CelestialData | null>(null);
const isPlaying = ref(true);
const speedMultiplier = ref(1);
const orbitsVisible = ref(true);
const cameraMode = ref<CameraMode>('universe');

let statsInterval: number | null = null;

onMounted(() => {
  if (canvasRef.value) {
    engine = new Engine(canvasRef.value);
    engine.start();

    canvasRef.value.addEventListener('click', onCanvasClick);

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
});

function onCanvasClick(event: MouseEvent) {
  if (!engine) return;

  const rect = canvasRef.value!.getBoundingClientRect();
  const mouse = {
    x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
    y: -((event.clientY - rect.top) / rect.height) * 2 + 1
  };

  const hitBody = engine.sceneManager.raycastCelestialBody(
    new (window as any).THREE.Vector2(mouse.x, mouse.y),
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
</script>

<style scoped>
.app-container {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.webgl-canvas {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
