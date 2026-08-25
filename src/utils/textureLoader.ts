import * as THREE from 'three';
import {
  createSunTexture,
  createEarthTexture,
  createEarthSpecularMap,
  createEarthNightLightsMap,
  createEarthCloudsTexture,
  createGasGiantTexture,
  createSaturnRingTexture,
  createRockyTexture
} from './textureGenerator';

/**
 * Bulletproof NASA Satellite Texture Loader for NovaSphere.
 * Synchronously initializes local procedural textures on frame 1, seamlessly swapping remote NASA textures if available.
 */

const textureLoader = new THREE.TextureLoader();

const NASA_TEXTURES = {
  sun: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/sun.jpg',
  mercury: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/mercury.jpg',
  venus: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/venus_atmosphere.jpg',
  earthDay: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg',
  earthSpecular: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_specular_2048.jpg',
  earthClouds: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_clouds_1024.png',
  earthNight: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_lights_2048.png',
  moon: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/moon_1024.jpg',
  mars: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/mars_1024.jpg',
  jupiter: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/jupiter_2048.jpg',
  saturn: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/saturn.jpg',
  saturnRing: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/saturn_ring.png',
  uranus: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/uranus.jpg',
  neptune: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/neptune.jpg',
  pluto: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/pluto.jpg'
};

export class PlanetTextureManager {
  private cache: Map<string, THREE.Texture> = new Map();

  public getSunTexture() {
    return this.loadWithFallback(NASA_TEXTURES.sun, createSunTexture);
  }

  public getMercuryTexture() {
    return this.loadWithFallback(NASA_TEXTURES.mercury, () => createRockyTexture('#a5a5a5', '#606060'));
  }

  public getVenusTexture() {
    return this.loadWithFallback(NASA_TEXTURES.venus, () => createGasGiantTexture('#e0a96d', '#f3c285', '#b88628'));
  }

  public getEarthTextures() {
    const dayTex = this.loadWithFallback(NASA_TEXTURES.earthDay, createEarthTexture);
    const specTex = this.loadWithFallback(NASA_TEXTURES.earthSpecular, createEarthSpecularMap);
    const cloudsTex = this.loadWithFallback(NASA_TEXTURES.earthClouds, createEarthCloudsTexture);
    const nightTex = this.loadWithFallback(NASA_TEXTURES.earthNight, createEarthNightLightsMap);

    return { dayTex, specTex, cloudsTex, nightTex };
  }

  public getMoonTexture() {
    return this.loadWithFallback(NASA_TEXTURES.moon, () => createRockyTexture('#d0d0d0', '#858585'));
  }

  public getMarsTexture() {
    return this.loadWithFallback(NASA_TEXTURES.mars, () => createRockyTexture('#d14e1f', '#892c08'));
  }

  public getJupiterTexture() {
    return this.loadWithFallback(NASA_TEXTURES.jupiter, () => createGasGiantTexture('#d4a373', '#a67c52', '#f4e0c5', true));
  }

  public getSaturnTextures() {
    const bodyTex = this.loadWithFallback(NASA_TEXTURES.saturn, () => createGasGiantTexture('#e2c589', '#bfa063', '#f2d59e'));
    const ringTex = this.loadWithFallback(NASA_TEXTURES.saturnRing, createSaturnRingTexture);
    return { bodyTex, ringTex };
  }

  public getUranusTexture() {
    return this.loadWithFallback(NASA_TEXTURES.uranus, () => createGasGiantTexture('#70d6ff', '#4cc9f0', '#b8f2ff'));
  }

  public getNeptuneTexture() {
    return this.loadWithFallback(NASA_TEXTURES.neptune, () => createGasGiantTexture('#3a0ca3', '#4361ee', '#4895ef', true));
  }

  public getPlutoTexture() {
    return this.loadWithFallback(NASA_TEXTURES.pluto, () => createRockyTexture('#c2b29d', '#705c4c'));
  }

  private loadWithFallback(url: string, fallbackGenerator: (() => THREE.CanvasTexture) | null): THREE.Texture {
    if (this.cache.has(url)) {
      return this.cache.get(url)!;
    }

    // Instantly create local procedural fallback canvas texture synchronously
    const baseTex = fallbackGenerator ? fallbackGenerator() : new THREE.CanvasTexture(document.createElement('canvas'));
    baseTex.wrapS = THREE.RepeatWrapping;
    baseTex.wrapT = THREE.ClampToEdgeWrapping;
    baseTex.colorSpace = THREE.SRGBColorSpace;
    baseTex.needsUpdate = true;

    this.cache.set(url, baseTex);

    // Attempt async remote texture load
    textureLoader.load(
      url,
      (remoteTex) => {
        if (remoteTex && remoteTex.image) {
          baseTex.image = remoteTex.image;
          baseTex.needsUpdate = true;
        }
      },
      undefined,
      () => {
        // Silently keep baseTex
      }
    );

    return baseTex;
  }
}

export const planetTextures = new PlanetTextureManager();
