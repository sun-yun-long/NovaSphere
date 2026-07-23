import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SceneManager } from './SceneManager';
import { CameraManager } from './CameraManager';
import { CelestialData, EngineStats } from '../types';

export class Engine {
  public canvas: HTMLCanvasElement;
  public renderer: THREE.WebGLRenderer;
  public composer: EffectComposer;
  public sceneManager: SceneManager;
  public cameraManager: CameraManager;

  private clock: THREE.Clock;
  private isRunning: boolean = false;

  // Simulation Controls
  public isPlaying: boolean = true;
  public speedMultiplier: number = 1;

  // Stats calculation
  public fps: number = 60;
  public drawCalls: number = 0;
  public triangles: number = 0;
  private frameCount: number = 0;
  private lastFpsTime: number = performance.now();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.clock = new THREE.Clock();

    // 1. Setup WebGL Renderer with ACES Filmic Tone Mapping
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x020208, 1.0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;

    // 2. Setup Scene & Camera Managers
    this.sceneManager = new SceneManager();
    this.cameraManager = new CameraManager(canvas);

    // 3. Official Three.js Post-Processing Pipeline (Native Unreal Bloom)
    this.composer = new EffectComposer(this.renderer);
    
    const renderPass = new RenderPass(this.sceneManager.scene, this.cameraManager.camera);
    this.composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.4,  // strength
      0.3,  // radius
      0.8   // threshold
    );
    this.composer.addPass(bloomPass);

    const outputPass = new OutputPass();
    this.composer.addPass(outputPass);

    // 4. Window Resize Listener
    window.addEventListener('resize', this.onWindowResize.bind(this));
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.clock.start();
    this.loop();
  }

  public stop() {
    this.isRunning = false;
  }

  private loop = () => {
    if (!this.isRunning) return;

    requestAnimationFrame(this.loop);

    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    // Update Managers
    this.sceneManager.update(delta, elapsed, this.isPlaying, this.speedMultiplier);
    this.cameraManager.update();

    // Render Scene with Postprocessing
    this.composer.render();

    // Performance Metrics
    this.frameCount++;
    const now = performance.now();
    if (now - this.lastFpsTime >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / (now - this.lastFpsTime));
      this.frameCount = 0;
      this.lastFpsTime = now;
      this.drawCalls = this.renderer.info.render.calls;
      this.triangles = this.renderer.info.render.triangles;
    }
  };

  public selectCelestialBody(body: CelestialData, onComplete?: () => void) {
    const item = this.sceneManager.celestialItems.get(body.id);
    if (item) {
      this.cameraManager.flyToCelestialBody(body, item.mesh, onComplete);
    }
  }

  public returnToUniverse(onComplete?: () => void) {
    this.cameraManager.returnToUniverseView(onComplete);
  }

  private onWindowResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
    this.cameraManager.handleResize(width, height);
  }

  public getStats(): EngineStats {
    return {
      fps: this.fps,
      drawCalls: this.drawCalls,
      triangles: this.triangles,
      gpuMemory: `${(this.renderer.info.memory.geometries + this.renderer.info.memory.textures)} assets`
    };
  }
}
