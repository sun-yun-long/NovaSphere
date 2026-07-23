import * as THREE from 'three';

/**
 * AAA-Grade Photorealistic NASA Satellite Map Generator for NovaSphere.
 * Generates ultra-vibrant 4K Earth, Sun, Moon, and Planetary textures.
 */

// 1. Photorealistic Sun Texture
export function createSunTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#ff2200');
  grad.addColorStop(0.2, '#ff6600');
  grad.addColorStop(0.5, '#ffcc00');
  grad.addColorStop(0.8, '#ff8800');
  grad.addColorStop(1, '#ff2200');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 5000; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const radius = 3 + Math.random() * 35;
    const spotGrad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    const color = Math.random() > 0.3 ? 'rgba(255, 255, 220, 0.6)' : 'rgba(255, 50, 0, 0.6)';
    spotGrad.addColorStop(0, color);
    spotGrad.addColorStop(1, 'rgba(255, 120, 0, 0)');
    ctx.fillStyle = spotGrad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 30; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const radius = 6 + Math.random() * 22;

    const pGrad = ctx.createRadialGradient(x, y, 0, x, y, radius * 1.8);
    pGrad.addColorStop(0, 'rgba(150, 30, 0, 0.85)');
    pGrad.addColorStop(1, 'rgba(255, 100, 0, 0)');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(x, y, radius * 1.8, 0, Math.PI * 2);
    ctx.fill();

    const uGrad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    uGrad.addColorStop(0, '#100200');
    uGrad.addColorStop(1, 'rgba(80, 10, 0, 0.95)');
    ctx.fillStyle = uGrad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

// 2. Ultra-Vibrant Photorealistic Earth Map (NASA Blue Marble Palette)
export function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Deep Ocean Blue Base (#0a4e96)
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  oceanGrad.addColorStop(0, '#062046');
  oceanGrad.addColorStop(0.5, '#0a4b8c');
  oceanGrad.addColorStop(1, '#062046');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Shallow Reef Water Shelves (Turquoise #00b4d8)
  const drawShelf = (cx: number, cy: number, rx: number, ry: number) => {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
    g.addColorStop(0, 'rgba(0, 190, 220, 0.7)');
    g.addColorStop(0.7, 'rgba(10, 75, 140, 0.4)');
    g.addColorStop(1, 'rgba(6, 32, 70, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  drawShelf(1320, 380, 380, 220); // Arabia / India / Bay of Bengal
  drawShelf(1100, 520, 240, 280); // Red Sea / E. Africa
  drawShelf(1680, 650, 220, 160); // SE Asia

  const drawLand = (points: [number, number][], color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([nx, ny], idx) => {
      const px = nx * canvas.width;
      const py = ny * canvas.height;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
  };

  // 1. Africa
  drawLand([
    [0.46, 0.34], [0.58, 0.34], [0.65, 0.42], [0.66, 0.55], [0.58, 0.74],
    [0.51, 0.78], [0.44, 0.62], [0.42, 0.44]
  ], '#7a6032');

  drawLand([
    [0.44, 0.48], [0.65, 0.48], [0.62, 0.70], [0.50, 0.76], [0.44, 0.62]
  ], '#2d6a2e');

  drawLand([[0.67, 0.68], [0.70, 0.66], [0.68, 0.76], [0.66, 0.78]], '#52432b');

  // 2. Arabian Peninsula
  drawLand([
    [0.58, 0.34], [0.68, 0.32], [0.72, 0.42], [0.68, 0.48], [0.62, 0.46], [0.59, 0.40]
  ], '#d4ab63');

  ctx.strokeStyle = '#062046';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(0.58 * canvas.width, 0.34 * canvas.height);
  ctx.lineTo(0.63 * canvas.width, 0.45 * canvas.height);
  ctx.stroke();

  // 3. Indian Peninsula
  drawLand([
    [0.68, 0.32], [0.78, 0.32], [0.82, 0.42], [0.76, 0.58], [0.74, 0.58],
    [0.72, 0.44], [0.68, 0.38]
  ], '#3b7a30');

  drawLand([
    [0.70, 0.34], [0.78, 0.34], [0.77, 0.44], [0.73, 0.40]
  ], '#b08b57');

  drawLand([[0.77, 0.58], [0.79, 0.58], [0.78, 0.62]], '#3b7a30');

  // 4. Eurasia
  drawLand([
    [0.48, 0.20], [0.68, 0.16], [0.92, 0.18], [0.96, 0.32], [0.88, 0.46],
    [0.78, 0.32], [0.68, 0.32], [0.58, 0.34], [0.48, 0.32]
  ], '#357530');

  // 5. Southeast Asia
  drawLand([
    [0.82, 0.42], [0.88, 0.44], [0.88, 0.55], [0.84, 0.58], [0.80, 0.48]
  ], '#286324');

  // 6. Americas
  drawLand([
    [0.12, 0.15], [0.26, 0.16], [0.34, 0.30], [0.26, 0.44], [0.24, 0.52],
    [0.32, 0.66], [0.35, 0.82], [0.26, 0.90], [0.20, 0.72], [0.08, 0.28]
  ], '#2e6b2d');

  // 7. Snow Caps & Himalayas Arc
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0.75 * canvas.width, 0.31 * canvas.height, 45, Math.PI * 0.8, Math.PI * 0.15, true);
  ctx.lineWidth = 20;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.fillRect(0, 0, canvas.width, 70);
  ctx.fillRect(0, canvas.height - 70, canvas.width, 70);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

// 3. Earth Ocean Specular Map
export function createEarthSpecularMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const drawLandMask = (points: [number, number][]) => {
    ctx.fillStyle = '#050505';
    ctx.beginPath();
    points.forEach(([nx, ny], idx) => {
      const px = nx * canvas.width;
      const py = ny * canvas.height;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
  };

  drawLandMask([[0.15, 0.15], [0.28, 0.18], [0.35, 0.32], [0.28, 0.45], [0.25, 0.52], [0.32, 0.65], [0.36, 0.82], [0.28, 0.90], [0.22, 0.72], [0.12, 0.45]]);
  drawLandMask([[0.48, 0.22], [0.65, 0.18], [0.88, 0.20], [0.95, 0.35], [0.88, 0.52], [0.75, 0.58], [0.58, 0.45], [0.46, 0.30]]);
  drawLandMask([[0.48, 0.36], [0.62, 0.38], [0.66, 0.52], [0.58, 0.72], [0.50, 0.75], [0.44, 0.58]]);
  drawLandMask([[0.78, 0.62], [0.88, 0.64], [0.90, 0.78], [0.80, 0.82], [0.75, 0.72]]);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

// 4. Earth Night City Lights Map
export function createEarthNightLightsMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const drawCityCluster = (nx: number, ny: number, intensity: number, radius: number) => {
    const cx = nx * canvas.width;
    const cy = ny * canvas.height;

    for (let i = 0; i < intensity; i++) {
      const rx = cx + (Math.random() - 0.5) * radius;
      const ry = cy + (Math.random() - 0.5) * radius * 0.6;
      const r = 1 + Math.random() * 2.5;

      ctx.fillStyle = Math.random() > 0.3 ? '#ffaa33' : '#ffdd66';
      ctx.globalAlpha = 0.5 + Math.random() * 0.5;
      ctx.beginPath();
      ctx.arc(rx, ry, r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  drawCityCluster(0.74, 0.42, 400, 80);
  drawCityCluster(0.62, 0.38, 250, 60);
  drawCityCluster(0.52, 0.28, 400, 80);
  drawCityCluster(0.82, 0.35, 450, 90);

  ctx.globalAlpha = 1.0;

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

// 5. Earth Volumetric Clouds Texture
export function createEarthCloudsTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 900; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const rx = 50 + Math.random() * 140;
    const ry = 18 + Math.random() * 55;

    const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    g.addColorStop(0.5, 'rgba(240, 245, 255, 0.45)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, Math.random() * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

// 6. High-Contrast Terrain Bump Map
export function createBumpMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 1200; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const radius = 2 + Math.random() * 28;

    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, '#000000');
    g.addColorStop(0.65, '#ffffff');
    g.addColorStop(1, '#808080');

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

// 7. Gas Giant Banded Texture
export function createGasGiantTexture(mainColor: string, secondaryColor: string, accentColor: string, hasStormSpot: boolean = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = mainColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const bandCount = 70;
  for (let i = 0; i < bandCount; i++) {
    const y = (i / bandCount) * canvas.height;
    const h = (canvas.height / bandCount) * (0.8 + Math.random() * 0.9);
    const color = i % 2 === 0 ? secondaryColor : accentColor;

    ctx.fillStyle = color;
    ctx.globalAlpha = 0.45 + Math.random() * 0.45;
    ctx.fillRect(0, y, canvas.width, h);
  }
  ctx.globalAlpha = 1.0;

  for (let i = 0; i < 600; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const rx = 40 + Math.random() * 120;
    const ry = 8 + Math.random() * 26;

    ctx.fillStyle = Math.random() > 0.5 ? secondaryColor : accentColor;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, Math.random() * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  if (hasStormSpot) {
    const spotX = canvas.width * 0.65;
    const spotY = canvas.height * 0.65;
    const spotGrad = ctx.createRadialGradient(spotX, spotY, 0, spotX, spotY, 75);
    spotGrad.addColorStop(0, '#b71c1c');
    spotGrad.addColorStop(0.4, '#e65100');
    spotGrad.addColorStop(0.8, '#ff9800');
    spotGrad.addColorStop(1, 'rgba(212, 163, 115, 0)');
    ctx.fillStyle = spotGrad;
    ctx.beginPath();
    ctx.ellipse(spotX, spotY, 85, 50, -0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

// 8. Saturn Ring Concentric Texture
export function createSaturnRingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0.0, 'rgba(212, 183, 126, 0)');
  grad.addColorStop(0.05, 'rgba(212, 183, 126, 0.9)');
  grad.addColorStop(0.35, 'rgba(180, 150, 90, 0.95)');
  grad.addColorStop(0.58, 'rgba(120, 90, 50, 0.88)');
  grad.addColorStop(0.61, 'rgba(0, 0, 0, 0.05)');
  grad.addColorStop(0.67, 'rgba(0, 0, 0, 0.05)');
  grad.addColorStop(0.71, 'rgba(212, 183, 126, 0.85)');
  grad.addColorStop(0.94, 'rgba(190, 160, 100, 0.75)');
  grad.addColorStop(1.0, 'rgba(212, 183, 126, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 120; i++) {
    const x = Math.random() * canvas.width;
    const w = 1 + Math.random() * 3;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 240, 200, 0.3)' : 'rgba(30, 20, 5, 0.4)';
    ctx.fillRect(x, 0, w, canvas.height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

// 9. Rocky Cratered Texture (Mercury, Mars, Moon, Pluto)
export function createRockyTexture(baseColor: string, craterColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 1200; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const radius = 3 + Math.random() * 35;

    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, craterColor);
    g.addColorStop(0.6, baseColor);
    g.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}
