import * as THREE from 'three';
import { CelestialData } from '../types';
import { CELESTIAL_BODIES } from '../data/planets';
import { AtmosphereShader } from '../shaders/AtmosphereShader';
import { StarfieldShader } from '../shaders/StarfieldShader';
import { SunShader } from '../shaders/SunShader';
import { EarthShader } from '../shaders/EarthShader';
import { SaturnRingShader } from '../shaders/SaturnRingShader';
import { planetTextures } from '../utils/textureLoader';
import { LensFlareSystem } from './LensFlare';
import { SpacecraftManager } from './SpacecraftManager';

export interface CelestialMeshItem {
  data: CelestialData;
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  cloudsMesh?: THREE.Mesh;
  atmosphereMesh?: THREE.Mesh;
  orbitLine?: THREE.Line;
  moons?: CelestialMeshItem[];
}

export class SceneManager {
  public scene: THREE.Scene;
  public celestialItems: Map<string, CelestialMeshItem> = new Map();
  public starfieldPoints: THREE.Points | null = null;
  public orbitsVisible: boolean = true;
  public asteroidsVisible: boolean = true;

  // Visual Enhancement Systems
  public lensFlare: LensFlareSystem;
  public spacecraftManager: SpacecraftManager;

  // Asteroid Belts (Instanced for 60fps performance)
  private mainAsteroidBelt: THREE.InstancedMesh | null = null;
  private kuiperBelt: THREE.InstancedMesh | null = null;
  private asteroidData: Array<{
    radius: number;
    angle: number;
    speed: number;
    rotSpeedX: number;
    rotSpeedY: number;
    yOffset: number;
    scale: number;
  }> = [];
  private kuiperData: Array<{
    radius: number;
    angle: number;
    speed: number;
    rotSpeedX: number;
    rotSpeedY: number;
    yOffset: number;
    scale: number;
  }> = [];

  private sunMesh: THREE.Mesh | null = null;
  private sunMaterial: THREE.ShaderMaterial | null = null;
  private earthMaterial: THREE.ShaderMaterial | null = null;

  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x010206);
    this.scene.fog = new THREE.FogExp2(0x010206, 0.00025);

    this.setupLights();
    this.setupStarfield();
    this.buildSolarSystem();
    this.buildAsteroidBelts();

    // Setup Lens Flare & Spacecrafts
    this.lensFlare = new LensFlareSystem();
    this.scene.add(this.lensFlare.group);

    this.spacecraftManager = new SpacecraftManager();
    this.scene.add(this.spacecraftManager.group);
  }

  private setupLights() {
    // Sun Central Point Light (High Intensity, Bright Illumination)
    const sunLight = new THREE.PointLight(0xffffff, 4.0, 6000, 0.0);
    sunLight.position.set(0, 0, 0);
    this.scene.add(sunLight);

    // Deep Space Ambient Light (Sufficient brightness to ensure all planets are clear and visible)
    const ambientLight = new THREE.AmbientLight(0x4a5d7c, 0.65);
    this.scene.add(ambientLight);
  }

  private setupStarfield() {
    const starCount = 14000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const twinkleSpeed = new Float32Array(starCount);

    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#b0d4ff'),
      new THREE.Color('#ffc8ff'),
      new THREE.Color('#ffe2b5'),
      new THREE.Color('#80d6ff')
    ];

    for (let i = 0; i < starCount; i++) {
      const radius = 600 + Math.random() * 2600;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      sizes[i] = 1.8 + Math.random() * 4.5;
      twinkleSpeed[i] = 0.5 + Math.random() * 2.0;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('twinkleSpeed', new THREE.BufferAttribute(twinkleSpeed, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: StarfieldShader.uniforms,
      vertexShader: StarfieldShader.vertexShader,
      fragmentShader: StarfieldShader.fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.starfieldPoints = new THREE.Points(geometry, material);
    this.scene.add(this.starfieldPoints);
  }

  private buildAsteroidBelts() {
    // 1. Main Asteroid Belt (Between Mars at ~110 and Jupiter at ~155)
    const beltCount = 2400;
    const geo = new THREE.DodecahedronGeometry(0.6, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x8a7968,
      roughness: 0.85,
      metalness: 0.15
    });

    this.mainAsteroidBelt = new THREE.InstancedMesh(geo, mat, beltCount);
    this.asteroidData = [];

    const dummy = new THREE.Object3D();
    for (let i = 0; i < beltCount; i++) {
      const radius = 126 + Math.random() * 22 + (Math.random() - 0.5) * 4;
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.2 + Math.random() * 0.3) * 0.008;
      const yOffset = (Math.random() - 0.5) * 7.5;
      const scale = 0.35 + Math.random() * 0.95;

      this.asteroidData.push({
        radius,
        angle,
        speed,
        rotSpeedX: (Math.random() - 0.5) * 2,
        rotSpeedY: (Math.random() - 0.5) * 2,
        yOffset,
        scale
      });

      dummy.position.set(
        radius * Math.cos(angle),
        yOffset,
        radius * Math.sin(angle)
      );
      dummy.scale.set(scale, scale, scale);
      dummy.updateMatrix();
      this.mainAsteroidBelt.setMatrixAt(i, dummy.matrix);
    }
    this.mainAsteroidBelt.instanceMatrix.needsUpdate = true;
    this.scene.add(this.mainAsteroidBelt);

    // 2. Kuiper Belt (Beyond Neptune at 300, span ~320 to 380)
    const kuiperCount = 1200;
    const kuiperGeo = new THREE.IcosahedronGeometry(0.7, 0);
    const kuiperMat = new THREE.MeshStandardMaterial({
      color: 0x9ec1cf,
      roughness: 0.9,
      metalness: 0.1
    });

    this.kuiperBelt = new THREE.InstancedMesh(kuiperGeo, kuiperMat, kuiperCount);
    this.kuiperData = [];

    for (let i = 0; i < kuiperCount; i++) {
      const radius = 320 + Math.random() * 55;
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.1 + Math.random() * 0.15) * 0.003;
      const yOffset = (Math.random() - 0.5) * 14;
      const scale = 0.4 + Math.random() * 1.1;

      this.kuiperData.push({
        radius,
        angle,
        speed,
        rotSpeedX: (Math.random() - 0.5) * 1.5,
        rotSpeedY: (Math.random() - 0.5) * 1.5,
        yOffset,
        scale
      });

      dummy.position.set(
        radius * Math.cos(angle),
        yOffset,
        radius * Math.sin(angle)
      );
      dummy.scale.set(scale, scale, scale);
      dummy.updateMatrix();
      this.kuiperBelt.setMatrixAt(i, dummy.matrix);
    }
    this.kuiperBelt.instanceMatrix.needsUpdate = true;
    this.scene.add(this.kuiperBelt);
  }

  private buildSolarSystem() {
    CELESTIAL_BODIES.forEach((data) => {
      const item = this.createCelestialMesh(data);
      this.celestialItems.set(data.id, item);
    });
  }

  private createCelestialMesh(data: CelestialData): CelestialMeshItem {
    const pivot = new THREE.Group();
    pivot.rotation.x = THREE.MathUtils.degToRad(data.tiltAngleDegrees);

    const initialAngles: Record<string, number> = {
      mercury: 0.95,
      venus: 2.4,
      earth: 3.8,
      mars: 5.1,
      jupiter: 1.4,
      saturn: 2.9,
      uranus: 4.6,
      neptune: 5.8,
      pluto: 0.4
    };
    if (initialAngles[data.id]) {
      pivot.rotation.y = initialAngles[data.id];
    }

    this.scene.add(pivot);

    let mesh: THREE.Mesh;
    let cloudsMesh: THREE.Mesh | undefined;
    let atmosphereMesh: THREE.Mesh | undefined;

    const geometry = new THREE.SphereGeometry(data.radius, 128, 128);

    if (data.id === 'sun') {
      // High-End Simplex 3D Dynamic Animated Plasma SunShader
      this.sunMaterial = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColorA: { value: new THREE.Color('#ff1a00') },
          uColorB: { value: new THREE.Color('#ffaa00') },
          uColorC: { value: new THREE.Color('#ffffff') }
        },
        vertexShader: SunShader.vertexShader,
        fragmentShader: SunShader.fragmentShader
      });
      mesh = new THREE.Mesh(geometry, this.sunMaterial);
      this.sunMesh = mesh;

      // Outer Corona Plasma Aura
      const coronaGeo = new THREE.SphereGeometry(data.radius * 1.25, 32, 32);
      const coronaMat = new THREE.ShaderMaterial({
        uniforms: {
          uAtmosphereColor: { value: new THREE.Color('#ffaa00') },
          uGlowIntensity: { value: 1.5 },
          uPower: { value: 2.8 }
        },
        vertexShader: AtmosphereShader.vertexShader,
        fragmentShader: AtmosphereShader.fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide
      });
      atmosphereMesh = new THREE.Mesh(coronaGeo, coronaMat);
      mesh.add(atmosphereMesh);

    } else if (data.id === 'earth') {
      // Dynamic Day/Night Terminator + Ocean Specular + City Lights Shader
      const { dayTex, specTex, cloudsTex, nightTex } = planetTextures.getEarthTextures();

      this.earthMaterial = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uSunPosition: { value: new THREE.Vector3(0, 0, 0) },
          uDayMap: { value: dayTex },
          uSpecMap: { value: specTex },
          uNightMap: { value: nightTex },
          uCloudsMap: { value: cloudsTex }
        },
        vertexShader: EarthShader.vertexShader,
        fragmentShader: EarthShader.fragmentShader
      });
      mesh = new THREE.Mesh(geometry, this.earthMaterial);

      // Rayleigh Blue Scattering Atmosphere Rim
      const atmosGeo = new THREE.SphereGeometry(data.radius * 1.055, 32, 32);
      const atmosMat = new THREE.ShaderMaterial({
        uniforms: {
          uAtmosphereColor: { value: new THREE.Color('#00b4d8') },
          uGlowIntensity: { value: 0.8 },
          uPower: { value: 4.2 }
        },
        vertexShader: AtmosphereShader.vertexShader,
        fragmentShader: AtmosphereShader.fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide
      });
      atmosphereMesh = new THREE.Mesh(atmosGeo, atmosMat);
      mesh.add(atmosphereMesh);

    } else if (data.id === 'mercury') {
      const mercuryTex = planetTextures.getMercuryTexture();
      const material = new THREE.MeshStandardMaterial({
        map: mercuryTex,
        roughness: 0.75,
        metalness: 0.15
      });
      mesh = new THREE.Mesh(geometry, material);

    } else if (data.id === 'venus') {
      const venusTex = planetTextures.getVenusTexture();
      const material = new THREE.MeshStandardMaterial({
        map: venusTex,
        roughness: 0.4,
        metalness: 0.1
      });
      mesh = new THREE.Mesh(geometry, material);

      const atmosGeo = new THREE.SphereGeometry(data.radius * 1.04, 32, 32);
      const atmosMat = new THREE.ShaderMaterial({
        uniforms: {
          uAtmosphereColor: { value: new THREE.Color('#ffc857') },
          uGlowIntensity: { value: 0.6 },
          uPower: { value: 3.8 }
        },
        vertexShader: AtmosphereShader.vertexShader,
        fragmentShader: AtmosphereShader.fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide
      });
      atmosphereMesh = new THREE.Mesh(atmosGeo, atmosMat);
      mesh.add(atmosphereMesh);

    } else if (data.id === 'mars') {
      const marsTex = planetTextures.getMarsTexture();
      const material = new THREE.MeshStandardMaterial({
        map: marsTex,
        roughness: 0.75,
        metalness: 0.1
      });
      mesh = new THREE.Mesh(geometry, material);

      const atmosGeo = new THREE.SphereGeometry(data.radius * 1.04, 32, 32);
      const atmosMat = new THREE.ShaderMaterial({
        uniforms: {
          uAtmosphereColor: { value: new THREE.Color('#ff6b35') },
          uGlowIntensity: { value: 0.5 },
          uPower: { value: 4.2 }
        },
        vertexShader: AtmosphereShader.vertexShader,
        fragmentShader: AtmosphereShader.fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide
      });
      atmosphereMesh = new THREE.Mesh(atmosGeo, atmosMat);
      mesh.add(atmosphereMesh);

    } else if (data.id === 'jupiter') {
      const jupiterTex = planetTextures.getJupiterTexture();
      const material = new THREE.MeshStandardMaterial({
        map: jupiterTex,
        roughness: 0.35,
        metalness: 0.05
      });
      mesh = new THREE.Mesh(geometry, material);

    } else if (data.id === 'saturn') {
      const { bodyTex } = planetTextures.getSaturnTextures();
      const material = new THREE.MeshStandardMaterial({
        map: bodyTex,
        roughness: 0.35,
        metalness: 0.05
      });
      mesh = new THREE.Mesh(geometry, material);

      if (data.ring) {
        const ringGeo = new THREE.RingGeometry(data.ring.innerRadius, data.ring.outerRadius, 128);
        ringGeo.rotateX(Math.PI / 2);

        const ringMat = new THREE.ShaderMaterial({
          uniforms: {
            uInnerRadius: { value: data.ring.innerRadius },
            uOuterRadius: { value: data.ring.outerRadius },
            uColor: { value: new THREE.Color(data.ring.color) }
          },
          vertexShader: SaturnRingShader.vertexShader,
          fragmentShader: SaturnRingShader.fragmentShader,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false
        });

        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        mesh.add(ringMesh);
      }

    } else if (data.id === 'uranus') {
      const uranusTex = planetTextures.getUranusTexture();
      const material = new THREE.MeshStandardMaterial({
        map: uranusTex,
        roughness: 0.3,
        metalness: 0.05
      });
      mesh = new THREE.Mesh(geometry, material);

      const atmosGeo = new THREE.SphereGeometry(data.radius * 1.05, 32, 32);
      const atmosMat = new THREE.ShaderMaterial({
        uniforms: {
          uAtmosphereColor: { value: new THREE.Color('#70d6ff') },
          uGlowIntensity: { value: 0.55 },
          uPower: { value: 3.8 }
        },
        vertexShader: AtmosphereShader.vertexShader,
        fragmentShader: AtmosphereShader.fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide
      });
      atmosphereMesh = new THREE.Mesh(atmosGeo, atmosMat);
      mesh.add(atmosphereMesh);

    } else if (data.id === 'neptune') {
      const neptuneTex = planetTextures.getNeptuneTexture();
      const material = new THREE.MeshStandardMaterial({
        map: neptuneTex,
        roughness: 0.3,
        metalness: 0.05
      });
      mesh = new THREE.Mesh(geometry, material);

      const atmosGeo = new THREE.SphereGeometry(data.radius * 1.05, 32, 32);
      const atmosMat = new THREE.ShaderMaterial({
        uniforms: {
          uAtmosphereColor: { value: new THREE.Color('#4361ee') },
          uGlowIntensity: { value: 0.6 },
          uPower: { value: 3.8 }
        },
        vertexShader: AtmosphereShader.vertexShader,
        fragmentShader: AtmosphereShader.fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide
      });
      atmosphereMesh = new THREE.Mesh(atmosGeo, atmosMat);
      mesh.add(atmosphereMesh);

    } else if (data.id === 'pluto') {
      const plutoTex = planetTextures.getPlutoTexture();
      const material = new THREE.MeshStandardMaterial({
        map: plutoTex,
        roughness: 0.75,
        metalness: 0.15
      });
      mesh = new THREE.Mesh(geometry, material);

    } else {
      const rockyTex = planetTextures.getMoonTexture();
      const material = new THREE.MeshStandardMaterial({
        map: rockyTex,
        roughness: 0.85
      });
      mesh = new THREE.Mesh(geometry, material);
    }

    mesh.position.set(data.orbitRadius, 0, 0);
    pivot.add(mesh);

    let orbitLine: THREE.Line | undefined;
    if (data.orbitRadius > 0) {
      orbitLine = this.createOrbitLine(data.orbitRadius, data.color);
      this.scene.add(orbitLine);
    }

    const moonItems: CelestialMeshItem[] = [];
    if (data.moons) {
      data.moons.forEach((moonData) => {
        const moonGeo = new THREE.SphereGeometry(moonData.radius, 32, 32);
        const moonTex = planetTextures.getMoonTexture();
        const moonMat = new THREE.MeshStandardMaterial({
          map: moonTex,
          roughness: 0.85
        });
        const moonMesh = new THREE.Mesh(moonGeo, moonMat);

        const moonPivot = new THREE.Group();
        moonPivot.position.copy(mesh.position);
        this.scene.add(moonPivot);

        moonMesh.position.set(moonData.orbitRadius, 0, 0);
        moonPivot.add(moonMesh);

        moonItems.push({
          data: moonData,
          pivot: moonPivot,
          mesh: moonMesh
        });
      });
    }

    return {
      data,
      pivot,
      mesh,
      cloudsMesh,
      atmosphereMesh,
      orbitLine,
      moons: moonItems
    };
  }

  private createOrbitLine(radius: number, colorStr: string): THREE.Line {
    const points: THREE.Vector3[] = [];
    const segments = 180;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      points.push(new THREE.Vector3(radius * Math.cos(theta), 0, radius * Math.sin(theta)));
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color(colorStr),
      transparent: true,
      opacity: 0.4
    });

    return new THREE.Line(geometry, material);
  }

  public update(delta: number, elapsed: number, isPlaying: boolean, speedMultiplier: number, camera?: THREE.Camera) {
    if (StarfieldShader.uniforms) {
      StarfieldShader.uniforms.uTime.value = elapsed;
    }

    if (this.sunMaterial) {
      this.sunMaterial.uniforms.uTime.value = elapsed;
    }

    if (this.earthMaterial) {
      this.earthMaterial.uniforms.uTime.value = elapsed;
    }

    if (this.sunMesh) {
      this.sunMesh.rotation.y += delta * 0.05;
    }

    // Update Celestial Orbits and Spins
    this.celestialItems.forEach((item) => {
      if (item.data.rotationPeriodHours !== 0 && item.data.id !== 'sun') {
        const rotSpeed = (2 * Math.PI) / (item.data.rotationPeriodHours * 3600);
        item.mesh.rotation.y += rotSpeed * delta * 500 * (isPlaying ? speedMultiplier : 0);
      }

      if (isPlaying && item.data.orbitPeriodDays > 0) {
        const revSpeed = (2 * Math.PI) / (item.data.orbitPeriodDays * 86400);
        item.pivot.rotation.y += revSpeed * delta * 80000 * speedMultiplier;
      }

      if (item.moons) {
        const planetWorldPos = new THREE.Vector3();
        item.mesh.getWorldPosition(planetWorldPos);

        item.moons.forEach((moon) => {
          moon.pivot.position.copy(planetWorldPos);
          if (isPlaying) {
            moon.pivot.rotation.y += delta * 0.5 * speedMultiplier;
          }
          moon.mesh.rotation.y += delta * 0.2;
        });
      }
    });

    // Update Instanced Asteroid Belts
    if (this.asteroidsVisible && isPlaying) {
      const dummy = new THREE.Object3D();

      if (this.mainAsteroidBelt) {
        for (let i = 0; i < this.asteroidData.length; i++) {
          const item = this.asteroidData[i];
          item.angle += item.speed * delta * 15 * speedMultiplier;

          dummy.position.set(
            item.radius * Math.cos(item.angle),
            item.yOffset,
            item.radius * Math.sin(item.angle)
          );
          dummy.rotation.x += item.rotSpeedX * delta;
          dummy.rotation.y += item.rotSpeedY * delta;
          dummy.scale.set(item.scale, item.scale, item.scale);
          dummy.updateMatrix();
          this.mainAsteroidBelt.setMatrixAt(i, dummy.matrix);
        }
        this.mainAsteroidBelt.instanceMatrix.needsUpdate = true;
      }

      if (this.kuiperBelt) {
        for (let i = 0; i < this.kuiperData.length; i++) {
          const item = this.kuiperData[i];
          item.angle += item.speed * delta * 15 * speedMultiplier;

          dummy.position.set(
            item.radius * Math.cos(item.angle),
            item.yOffset,
            item.radius * Math.sin(item.angle)
          );
          dummy.rotation.x += item.rotSpeedX * delta;
          dummy.rotation.y += item.rotSpeedY * delta;
          dummy.scale.set(item.scale, item.scale, item.scale);
          dummy.updateMatrix();
          this.kuiperBelt.setMatrixAt(i, dummy.matrix);
        }
        this.kuiperBelt.instanceMatrix.needsUpdate = true;
      }
    }

    // Update Spacecrafts
    this.spacecraftManager.update(delta, isPlaying, speedMultiplier);

    // Update Lens Flare with camera occlusion
    if (camera) {
      const occluders: THREE.Object3D[] = [];
      this.celestialItems.forEach((item) => {
        if (item.data.id !== 'sun') {
          occluders.push(item.mesh);
        }
      });
      this.lensFlare.update(camera, occluders);
    }
  }

  public setOrbitVisibility(visible: boolean) {
    this.orbitsVisible = visible;
    this.celestialItems.forEach((item) => {
      if (item.orbitLine) {
        item.orbitLine.visible = visible;
      }
    });
  }

  public setAsteroidVisibility(visible: boolean) {
    this.asteroidsVisible = visible;
    if (this.mainAsteroidBelt) this.mainAsteroidBelt.visible = visible;
    if (this.kuiperBelt) this.kuiperBelt.visible = visible;
  }

  public setSpacecraftVisibility(visible: boolean) {
    this.spacecraftManager.setVisibility(visible);
  }

  public raycastCelestialBody(mouse: THREE.Vector2, camera: THREE.Camera): CelestialData | null {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);

    const meshesToIntersect: THREE.Mesh[] = [];
    this.celestialItems.forEach((item) => meshesToIntersect.push(item.mesh));

    const intersectsList = raycaster.intersectObjects(meshesToIntersect);
    if (intersectsList.length > 0) {
      const hitMesh = intersectsList[0].object;
      for (const item of this.celestialItems.values()) {
        if (item.mesh === hitMesh) {
          return item.data;
        }
      }
    }
    return null;
  }
}
