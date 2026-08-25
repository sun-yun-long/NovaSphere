import * as THREE from 'three';
import { SpacecraftData, SPACECRAFTS } from '../data/spacecrafts';

export interface SpacecraftRenderItem {
  data: SpacecraftData;
  group: THREE.Group;
  orbitLine: THREE.Line;
  craftMesh: THREE.Mesh;
  glowSprite: THREE.Sprite;
  currentAngle: number;
}

/**
 * 3D Spacecraft Trajectory & Visualizer Manager for NovaSphere.
 * Renders hyperbolic escape curves, halo orbits, and animated spacecraft meshes.
 */
export class SpacecraftManager {
  public group: THREE.Group;
  public craftItems: Map<string, SpacecraftRenderItem> = new Map();
  public isVisible: boolean = true;

  constructor() {
    this.group = new THREE.Group();
    this.buildSpacecrafts();
  }

  private buildSpacecrafts() {
    SPACECRAFTS.forEach((data) => {
      const craftGroup = new THREE.Group();
      const color = new THREE.Color(data.color);

      // 1. Generate 3D trajectory path geometry
      const points: THREE.Vector3[] = [];
      const segments = 180;

      if (data.orbitType === 'hyperbolic') {
        // Interstellar Escape Path (Voyager 1)
        for (let i = 0; i <= segments; i++) {
          const t = i / segments;
          const r = 20 + t * data.orbitRadius;
          const angle = (t * Math.PI * 0.8) - 0.2;
          const zOffset = Math.sin(t * Math.PI * 0.5) * 90;
          points.push(new THREE.Vector3(
            r * Math.cos(angle),
            zOffset,
            r * Math.sin(angle)
          ));
        }
      } else if (data.orbitType === 'lagrange') {
        // Halo Orbit around Earth-Sun L2 (JWST)
        for (let i = 0; i <= segments; i++) {
          const theta = (i / segments) * Math.PI * 2;
          const r = data.orbitRadius + Math.sin(theta * 3) * 2;
          const y = Math.cos(theta * 2) * 3;
          points.push(new THREE.Vector3(r * Math.cos(theta), y, r * Math.sin(theta)));
        }
      } else if (data.orbitType === 'heliocentric') {
        // High-eccentricity solar grazing orbit (Parker Solar Probe)
        const a = data.orbitRadius * 1.5;
        const b = data.orbitRadius * 0.7;
        for (let i = 0; i <= segments; i++) {
          const theta = (i / segments) * Math.PI * 2;
          points.push(new THREE.Vector3(a * Math.cos(theta) - 12, 0, b * Math.sin(theta)));
        }
      } else {
        // Standard Circular / Elliptical Orbit
        for (let i = 0; i <= segments; i++) {
          const theta = (i / segments) * Math.PI * 2;
          points.push(new THREE.Vector3(
            data.orbitRadius * Math.cos(theta),
            0,
            data.orbitRadius * Math.sin(theta)
          ));
        }
      }

      const trajectoryGeo = new THREE.BufferGeometry().setFromPoints(points);
      const trajectoryMat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.65,
        linewidth: 1.5
      });
      const orbitLine = new THREE.Line(trajectoryGeo, trajectoryMat);
      craftGroup.add(orbitLine);

      // 2. Spacecraft Model & Glow Marker
      const craftGeo = new THREE.ConeGeometry(0.8, 1.8, 6);
      craftGeo.rotateX(Math.PI / 2);
      const craftMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: color,
        emissiveIntensity: 0.8,
        metalness: 0.8,
        roughness: 0.2
      });
      const craftMesh = new THREE.Mesh(craftGeo, craftMat);

      // Glowing Aura Sprite
      const spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = 64;
      spriteCanvas.height = 64;
      const sCtx = spriteCanvas.getContext('2d')!;
      const sGrad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 30);
      sGrad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
      sGrad.addColorStop(0.3, data.color);
      sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = sGrad;
      sCtx.fillRect(0, 0, 64, 64);

      const spriteTex = new THREE.CanvasTexture(spriteCanvas);
      const spriteMat = new THREE.SpriteMaterial({
        map: spriteTex,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const glowSprite = new THREE.Sprite(spriteMat);
      glowSprite.scale.set(4, 4, 1);
      craftMesh.add(glowSprite);

      // Set initial position
      if (points.length > 0) {
        craftMesh.position.copy(points[0]);
      }
      craftGroup.add(craftMesh);

      // Apply inclination
      craftGroup.rotation.x = THREE.MathUtils.degToRad(data.inclinationDeg);
      this.group.add(craftGroup);

      this.craftItems.set(data.id, {
        data,
        group: craftGroup,
        orbitLine,
        craftMesh,
        glowSprite,
        currentAngle: Math.random() * Math.PI * 2
      });
    });
  }

  public update(delta: number, isPlaying: boolean, speedMultiplier: number) {
    if (!this.isVisible) return;

    this.craftItems.forEach((item) => {
      if (isPlaying) {
        item.currentAngle += delta * 0.3 * item.data.speedMultiplier * speedMultiplier;
      }

      const { data } = item;
      if (data.orbitType === 'hyperbolic') {
        // Slow cruise along interstellar vector
        const t = (Math.sin(item.currentAngle * 0.1) * 0.5 + 0.5);
        const r = 20 + t * data.orbitRadius;
        const angle = (t * Math.PI * 0.8) - 0.2;
        const zOffset = Math.sin(t * Math.PI * 0.5) * 90;
        item.craftMesh.position.set(r * Math.cos(angle), zOffset, r * Math.sin(angle));
      } else if (data.orbitType === 'heliocentric') {
        const a = data.orbitRadius * 1.5;
        const b = data.orbitRadius * 0.7;
        item.craftMesh.position.set(
          a * Math.cos(item.currentAngle) - 12,
          0,
          b * Math.sin(item.currentAngle)
        );
      } else {
        item.craftMesh.position.set(
          data.orbitRadius * Math.cos(item.currentAngle),
          0,
          data.orbitRadius * Math.sin(item.currentAngle)
        );
      }

      // Rotate craft slightly for alive feeling
      item.craftMesh.rotation.y += delta * 1.5;
    });
  }

  public setVisibility(visible: boolean) {
    this.isVisible = visible;
    this.group.visible = visible;
  }
}
