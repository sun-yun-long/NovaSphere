import * as THREE from 'three';

/**
 * Optical Solar Glow & Anamorphic Lens Flare System for NovaSphere.
 * Renders glowing solar corona, subtle anamorphic flares, and soft halos
 * anchored in 3D world space at the Sun position.
 */
export class LensFlareSystem {
  public group: THREE.Group;
  private glowSprite: THREE.Sprite | null = null;
  private haloSprite: THREE.Sprite | null = null;
  private streakSprite: THREE.Sprite | null = null;
  private visible: boolean = true;

  constructor() {
    this.group = new THREE.Group();
    this.createFlareElements();
  }

  private createCircularGlowTexture(colorInner: string, colorMid: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    const center = 256;

    const grad = ctx.createRadialGradient(center, center, 0, center, center, 250);
    grad.addColorStop(0, colorInner);
    grad.addColorStop(0.2, colorMid);
    grad.addColorStop(0.5, 'rgba(255, 100, 0, 0.25)');
    grad.addColorStop(0.8, 'rgba(255, 50, 0, 0.06)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }

  private createStreakTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createLinearGradient(0, 64, 1024, 64);
    grad.addColorStop(0, 'rgba(0, 200, 255, 0)');
    grad.addColorStop(0.35, 'rgba(0, 240, 255, 0.25)');
    grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.9)');
    grad.addColorStop(0.65, 'rgba(0, 240, 255, 0.25)');
    grad.addColorStop(1, 'rgba(0, 200, 255, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 48, 1024, 32);

    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }

  private createFlareElements() {
    // 1. Core Solar Plasma Glow (Scale ~65)
    const glowTex = this.createCircularGlowTexture('rgba(255, 255, 240, 1.0)', 'rgba(255, 180, 50, 0.7)');
    const glowMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffe2a0,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.glowSprite = new THREE.Sprite(glowMat);
    this.glowSprite.scale.set(68, 68, 1);
    this.group.add(this.glowSprite);

    // 2. Wide Ethereal Solar Corona Halo (Scale ~130)
    const haloTex = this.createCircularGlowTexture('rgba(255, 200, 80, 0.5)', 'rgba(255, 90, 20, 0.2)');
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      color: 0xffaa00,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.haloSprite = new THREE.Sprite(haloMat);
    this.haloSprite.scale.set(130, 130, 1);
    this.group.add(this.haloSprite);

    // 3. Subtle Anamorphic Cinematic Streak (Width ~260, Height ~18)
    const streakTex = this.createStreakTexture();
    const streakMat = new THREE.SpriteMaterial({
      map: streakTex,
      color: 0x90e0ef,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.streakSprite = new THREE.Sprite(streakMat);
    this.streakSprite.scale.set(260, 20, 1);
    this.group.add(this.streakSprite);
  }

  public update(camera: THREE.Camera, occludingMeshes: THREE.Object3D[] = []) {
    if (!this.visible) {
      this.group.visible = false;
      return;
    }

    this.group.visible = true;

    // Pulse corona slightly with time
    const time = performance.now() * 0.001;
    const pulse = 1.0 + Math.sin(time * 1.5) * 0.04;

    if (this.glowSprite) {
      this.glowSprite.scale.set(68 * pulse, 68 * pulse, 1);
    }
    if (this.haloSprite) {
      this.haloSprite.scale.set(130 * pulse, 130 * pulse, 1);
    }
  }

  public setVisible(val: boolean) {
    this.visible = val;
    this.group.visible = val;
  }
}
