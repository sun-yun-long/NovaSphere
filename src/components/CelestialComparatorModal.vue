<template>
  <div class="modal-backdrop" @click.self="close">
    <div class="modal-container glass-panel comparator-panel">
      <div class="hud-corner-tl"></div>
      <div class="hud-corner-tr"></div>
      <div class="hud-corner-bl"></div>
      <div class="hud-corner-br"></div>

      <!-- Modal Header -->
      <div class="modal-header">
        <div class="header-left">
          <span class="modal-icon">🪐</span>
          <div class="modal-title-group">
            <h2 class="modal-title">CELESTIAL SCALE & METRIC COMPARATOR</h2>
            <span class="modal-subtitle">3D 多天体比例与物理指标对比实验室</span>
          </div>
        </div>
        <div class="header-right">
          <button class="sci-btn scale-toggle-btn" :class="{ active: isTrueScale }" @click="toggleScale">
            <span>{{ isTrueScale ? '📏 TRUE SCALE (真实等比)' : '🔍 NORMALIZED (归一化)' }}</span>
          </button>
          <button class="sci-btn close-btn" @click="close">✕</button>
        </div>
      </div>

      <!-- Main Body -->
      <div class="comparator-body">
        <!-- 3D Mini Viewport -->
        <div class="viewport-wrapper">
          <canvas ref="compareCanvasRef" class="compare-canvas"></canvas>
          <div class="viewport-overlay-labels">
            <div class="planet-select-box left">
              <label class="select-label">BODY A</label>
              <select v-model="selectedIdA" class="sci-select" @change="onSelectionChange">
                <option v-for="b in CELESTIAL_BODIES" :key="b.id" :value="b.id">
                  {{ b.name }} ({{ b.nameEn }})
                </option>
              </select>
            </div>
            <div class="vs-badge">VS</div>
            <div class="planet-select-box right">
              <label class="select-label">BODY B</label>
              <select v-model="selectedIdB" class="sci-select" @change="onSelectionChange">
                <option v-for="b in CELESTIAL_BODIES" :key="b.id" :value="b.id">
                  {{ b.name }} ({{ b.nameEn }})
                </option>
              </select>
            </div>
          </div>
        </div>

        <!-- Comparative Metrics Table / Bars -->
        <div class="metrics-comparison-container">
          <div class="table-header-row">
            <div class="col-a">{{ bodyA.name }}</div>
            <div class="col-metric">PHYSICAL METRIC</div>
            <div class="col-b">{{ bodyB.name }}</div>
          </div>

          <div class="metric-row-item">
            <div class="val-a cyan">{{ bodyA.realRadiusKm.toLocaleString() }} km</div>
            <div class="metric-center">
              <span class="m-title">EQUATORIAL RADIUS (半径)</span>
              <div class="dual-bar">
                <div class="bar bar-a" :style="{ width: getRatio(bodyA.realRadiusKm, bodyB.realRadiusKm, 'a') }"></div>
                <div class="bar bar-b" :style="{ width: getRatio(bodyA.realRadiusKm, bodyB.realRadiusKm, 'b') }"></div>
              </div>
            </div>
            <div class="val-b gold">{{ bodyB.realRadiusKm.toLocaleString() }} km</div>
          </div>

          <div class="metric-row-item">
            <div class="val-a cyan">{{ bodyA.nasaFacts.gravity }}</div>
            <div class="metric-center">
              <span class="m-title">SURFACE GRAVITY (表面重力)</span>
              <div class="dual-bar">
                <div class="bar bar-a" :style="{ width: getGravityRatio('a') }"></div>
                <div class="bar bar-b" :style="{ width: getGravityRatio('b') }"></div>
              </div>
            </div>
            <div class="val-b gold">{{ bodyB.nasaFacts.gravity }}</div>
          </div>

          <div class="metric-row-item">
            <div class="val-a cyan">{{ bodyA.nasaFacts.surfaceTemp }}</div>
            <div class="metric-center">
              <span class="m-title">SURFACE TEMP (平均表面温度)</span>
            </div>
            <div class="val-b gold">{{ bodyB.nasaFacts.surfaceTemp }}</div>
          </div>

          <div class="metric-row-item">
            <div class="val-a cyan">{{ Math.abs(bodyA.rotationPeriodHours) }} h</div>
            <div class="metric-center">
              <span class="m-title">ROTATION DAY (自转周期)</span>
            </div>
            <div class="val-b gold">{{ Math.abs(bodyB.rotationPeriodHours) }} h</div>
          </div>

          <div class="metric-row-item">
            <div class="val-a cyan">{{ bodyA.realDistanceAU === 0 ? '0 AU' : `${bodyA.realDistanceAU} AU` }}</div>
            <div class="metric-center">
              <span class="m-title">SOLAR DISTANCE (日距)</span>
            </div>
            <div class="val-b gold">{{ bodyB.realDistanceAU === 0 ? '0 AU' : `${bodyB.realDistanceAU} AU` }}</div>
          </div>

          <div class="metric-row-item">
            <div class="val-a cyan">{{ bodyA.nasaFacts.moonsCount }}</div>
            <div class="metric-center">
              <span class="m-title">CONFIRMED MOONS (已知卫星数)</span>
            </div>
            <div class="val-b gold">{{ bodyB.nasaFacts.moonsCount }}</div>
          </div>

          <div class="metric-row-item">
            <div class="val-a cyan">{{ bodyA.nasaFacts.escapeVelocity }}</div>
            <div class="metric-center">
              <span class="m-title">ESCAPE VELOCITY (逃逸速度)</span>
            </div>
            <div class="val-b gold">{{ bodyB.nasaFacts.escapeVelocity }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import * as THREE from 'three';
import { CELESTIAL_BODIES } from '../data/planets';
import { CelestialData } from '../types';
import { planetTextures } from '../utils/textureLoader';
import { soundSynth } from '../audio/SoundSynthesizer';

const props = defineProps<{
  initialBodyA?: string;
  initialBodyB?: string;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const selectedIdA = ref(props.initialBodyA || 'earth');
const selectedIdB = ref(props.initialBodyB || 'mars');
const isTrueScale = ref(false);

const bodyA = computed(() => CELESTIAL_BODIES.find((b) => b.id === selectedIdA.value) || CELESTIAL_BODIES[3]);
const bodyB = computed(() => CELESTIAL_BODIES.find((b) => b.id === selectedIdB.value) || CELESTIAL_BODIES[4]);

const compareCanvasRef = ref<HTMLCanvasElement | null>(null);
let miniRenderer: THREE.WebGLRenderer | null = null;
let miniScene: THREE.Scene | null = null;
let miniCamera: THREE.PerspectiveCamera | null = null;
let meshA: THREE.Mesh | null = null;
let meshB: THREE.Mesh | null = null;
let animId: number | null = null;

function getRatio(valA: number, valB: number, target: 'a' | 'b'): string {
  const max = Math.max(valA, valB, 1);
  const percent = target === 'a' ? (valA / max) * 100 : (valB / max) * 100;
  return `${Math.max(5, Math.min(100, percent))}%`;
}

function parseGravity(str: string): number {
  const num = parseFloat(str.replace(/[^0-9.]/g, ''));
  return isNaN(num) ? 1 : num;
}

function getGravityRatio(target: 'a' | 'b'): string {
  const gA = parseGravity(bodyA.value.nasaFacts.gravity);
  const gB = parseGravity(bodyB.value.nasaFacts.gravity);
  return getRatio(gA, gB, target);
}

function createPlanetMesh(body: CelestialData, isSideA: boolean): THREE.Mesh {
  let scaleRadius = 3.5;
  if (isTrueScale.value) {
    // True relative proportion scale
    scaleRadius = Math.max(0.6, Math.min(12, (body.realRadiusKm / 6371) * 3.0));
  }

  const geo = new THREE.SphereGeometry(scaleRadius, 64, 64);
  let mat: THREE.Material;

  if (body.id === 'earth') {
    const { dayTex } = planetTextures.getEarthTextures();
    mat = new THREE.MeshStandardMaterial({ map: dayTex, roughness: 0.5 });
  } else if (body.id === 'sun') {
    const tex = planetTextures.getSunTexture();
    mat = new THREE.MeshStandardMaterial({ map: tex, emissive: new THREE.Color('#ff8800'), emissiveIntensity: 0.8 });
  } else if (body.id === 'mars') {
    const tex = planetTextures.getMarsTexture();
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 });
  } else if (body.id === 'jupiter') {
    const tex = planetTextures.getJupiterTexture();
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 });
  } else if (body.id === 'saturn') {
    const { bodyTex } = planetTextures.getSaturnTextures();
    mat = new THREE.MeshStandardMaterial({ map: bodyTex, roughness: 0.4 });
  } else if (body.id === 'venus') {
    const tex = planetTextures.getVenusTexture();
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
  } else if (body.id === 'mercury') {
    const tex = planetTextures.getMercuryTexture();
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
  } else if (body.id === 'uranus') {
    const tex = planetTextures.getUranusTexture();
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 });
  } else if (body.id === 'neptune') {
    const tex = planetTextures.getNeptuneTexture();
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 });
  } else {
    const tex = planetTextures.getMoonTexture();
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
  }

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(isSideA ? -9 : 9, 0, 0);
  return mesh;
}

function updateMeshes() {
  if (!miniScene) return;

  if (meshA) miniScene.remove(meshA);
  if (meshB) miniScene.remove(meshB);

  meshA = createPlanetMesh(bodyA.value, true);
  meshB = createPlanetMesh(bodyB.value, false);

  miniScene.add(meshA);
  miniScene.add(meshB);
}

function initMiniScene() {
  if (!compareCanvasRef.value) return;

  const width = compareCanvasRef.value.clientWidth || 560;
  const height = compareCanvasRef.value.clientHeight || 260;

  miniRenderer = new THREE.WebGLRenderer({
    canvas: compareCanvasRef.value,
    antialias: true,
    alpha: true
  });
  miniRenderer.setSize(width, height);
  miniRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  miniScene = new THREE.Scene();
  miniCamera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  miniCamera.position.set(0, 0, 26);

  const light1 = new THREE.DirectionalLight(0xffffff, 2.5);
  light1.position.set(10, 15, 20);
  miniScene.add(light1);

  const light2 = new THREE.AmbientLight(0x404858, 1.2);
  miniScene.add(light2);

  updateMeshes();

  const renderLoop = () => {
    animId = requestAnimationFrame(renderLoop);
    if (meshA) meshA.rotation.y += 0.008;
    if (meshB) meshB.rotation.y += 0.008;
    if (miniRenderer && miniScene && miniCamera) {
      miniRenderer.render(miniScene, miniCamera);
    }
  };
  renderLoop();
}

onMounted(() => {
  initMiniScene();
});

onUnmounted(() => {
  if (animId) cancelAnimationFrame(animId);
  if (miniRenderer) miniRenderer.dispose();
});

function onSelectionChange() {
  soundSynth.playUIClick();
  updateMeshes();
}

function toggleScale() {
  soundSynth.playUIClick();
  isTrueScale.value = !isTrueScale.value;
  updateMeshes();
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

.comparator-panel {
  width: 900px;
  max-width: 94vw;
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

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.scale-toggle-btn {
  font-size: 0.75rem;
  padding: 6px 12px;
}

.close-btn {
  font-size: 1rem;
  padding: 4px 10px;
}

.comparator-body {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.viewport-wrapper {
  position: relative;
  width: 100%;
  height: 240px;
  background: radial-gradient(circle, rgba(0, 240, 255, 0.05) 0%, rgba(3, 7, 18, 0.8) 100%);
  border: 1px solid rgba(0, 240, 255, 0.2);
  border-radius: 8px;
  overflow: hidden;
}

.compare-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.viewport-overlay-labels {
  position: absolute;
  top: 12px;
  left: 20px;
  right: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.planet-select-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.select-label {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--accent-cyan);
  font-weight: 700;
}

.sci-select {
  background: rgba(3, 7, 18, 0.85);
  border: 1px solid var(--accent-cyan);
  color: #ffffff;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  padding: 6px 10px;
  border-radius: 6px;
  outline: none;
  cursor: pointer;
}

.vs-badge {
  font-family: var(--font-title);
  font-size: 1.2rem;
  font-weight: 900;
  color: var(--accent-gold);
  text-shadow: 0 0 10px var(--accent-gold);
}

.metrics-comparison-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.table-header-row {
  display: grid;
  grid-template-columns: 180px 1fr 180px;
  text-align: center;
  font-family: var(--font-title);
  font-size: 0.85rem;
  font-weight: 800;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.col-a { color: var(--accent-cyan); text-align: left; }
.col-b { color: var(--accent-gold); text-align: right; }
.col-metric { color: var(--text-muted); font-size: 0.75rem; }

.metric-row-item {
  display: grid;
  grid-template-columns: 180px 1fr 180px;
  align-items: center;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.05);
  padding: 8px 12px;
  border-radius: 6px;
}

.val-a {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 700;
  text-align: left;
}

.val-b {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 700;
  text-align: right;
}

.val-a.cyan { color: var(--accent-cyan); }
.val-b.gold { color: var(--accent-gold); }

.metric-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.m-title {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-muted);
}

.dual-bar {
  display: flex;
  width: 100%;
  max-width: 240px;
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
  gap: 2px;
}

.bar {
  height: 100%;
  border-radius: 2px;
  transition: width 0.3s ease;
}

.bar-a {
  background: var(--accent-cyan);
}

.bar-b {
  background: var(--accent-gold);
}
</style>
