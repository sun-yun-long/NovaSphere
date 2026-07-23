import * as THREE from 'three';
import { CelestialData } from '../types';
import { CELESTIAL_BODIES } from '../data/planets';
import { AtmosphereShader } from '../shaders/AtmosphereShader';
import { StarfieldShader } from '../shaders/StarfieldShader';
import { planetTextures } from '../utils/textureLoader';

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
  private sunMesh: THREE.Mesh | null = null;
  private earthCloudsMesh: THREE.Mesh | null = null;

  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x010206);
    this.scene.fog = new THREE.FogExp2(0x010206, 0.0003);

    this.setupLights();
    this.setupStarfield();
    this.buildSolarSystem();
  }

  private setupLights() {
    // Sun Central Point Light (High Intensity, Bright Illumination)
    const sunLight = new THREE.PointLight(0xffffff, 3.5, 5000, 0.0);
    sunLight.position.set(0, 0, 0);
    this.scene.add(sunLight);

    // Deep Space Ambient Light (Sufficient brightness to ensure all planets are clear and visible)
    const ambientLight = new THREE.AmbientLight(0x4a5d7c, 0.55);
    this.scene.add(ambientLight);
  }

  private setupStarfield() {
    const starCount = 12000;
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
      const radius = 500 + Math.random() * 2200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      sizes[i] = 1.8 + Math.random() * 4.2;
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

  private buildSolarSystem() {
    CELESTIAL_BODIES.forEach((data) => {
      const item = this.createCelestialMesh(data);
      this.celestialItems.set(data.id, item);
    });
  }

  private createCelestialMesh(data: CelestialData): CelestialMeshItem {
    const pivot = new THREE.Group();
    pivot.rotation.x = THREE.MathUtils.degToRad(data.tiltAngleDegrees);
    this.scene.add(pivot);

    let mesh: THREE.Mesh;
    let cloudsMesh: THREE.Mesh | undefined;
    let atmosphereMesh: THREE.Mesh | undefined;

    const geometry = new THREE.SphereGeometry(data.radius, 128, 128);

    if (data.id === 'sun') {
      const sunTex = planetTextures.getSunTexture();
      const material = new THREE.MeshStandardMaterial({
        map: sunTex,
        emissiveMap: sunTex,
        emissive: new THREE.Color('#ffaa00'),
        emissiveIntensity: 1.5,
        roughness: 0.1
      });
      mesh = new THREE.Mesh(geometry, material);
      this.sunMesh = mesh;

      const coronaGeo = new THREE.SphereGeometry(data.radius * 1.15, 32, 32);
      const coronaMat = new THREE.ShaderMaterial({
        uniforms: {
          uAtmosphereColor: { value: new THREE.Color('#ffaa00') },
          uGlowIntensity: { value: 1.0 },
          uPower: { value: 3.0 }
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
      const { dayTex, specTex, cloudsTex } = planetTextures.getEarthTextures();

      const earthMat = new THREE.MeshStandardMaterial({
        map: dayTex,
        roughnessMap: specTex,
        roughness: 0.6,
        metalness: 0.1
      });
      mesh = new THREE.Mesh(geometry, earthMat);

      const cloudsGeo = new THREE.SphereGeometry(data.radius * 1.015, 64, 64);
      const cloudsMat = new THREE.MeshStandardMaterial({
        map: cloudsTex,
        transparent: true,
        opacity: 0.8,
        blending: THREE.NormalBlending
      });
      cloudsMesh = new THREE.Mesh(cloudsGeo, cloudsMat);
      mesh.add(cloudsMesh);
      this.earthCloudsMesh = cloudsMesh;

      const atmosGeo = new THREE.SphereGeometry(data.radius * 1.05, 32, 32);
      const atmosMat = new THREE.ShaderMaterial({
        uniforms: {
          uAtmosphereColor: { value: new THREE.Color('#00b4d8') },
          uGlowIntensity: { value: 0.6 },
          uPower: { value: 4.5 }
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
          uGlowIntensity: { value: 0.5 },
          uPower: { value: 4.0 }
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
          uGlowIntensity: { value: 0.4 },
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
      const { bodyTex, ringTex } = planetTextures.getSaturnTextures();
      const material = new THREE.MeshStandardMaterial({
        map: bodyTex,
        roughness: 0.35,
        metalness: 0.05
      });
      mesh = new THREE.Mesh(geometry, material);

      if (data.ring) {
        const ringGeo = new THREE.RingGeometry(data.ring.innerRadius, data.ring.outerRadius, 128);
        ringGeo.rotateX(Math.PI / 2);

        const ringMat = new THREE.MeshStandardMaterial({
          map: ringTex,
          transparent: true,
          opacity: 0.95,
          side: THREE.DoubleSide,
          roughness: 0.3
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
          uGlowIntensity: { value: 0.5 },
          uPower: { value: 4.0 }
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
          uGlowIntensity: { value: 0.5 },
          uPower: { value: 4.0 }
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
    const segments = 128;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      points.push(new THREE.Vector3(radius * Math.cos(theta), 0, radius * Math.sin(theta)));
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color(colorStr),
      transparent: true,
      opacity: 0.35
    });

    return new THREE.Line(geometry, material);
  }

  public update(delta: number, elapsed: number, isPlaying: boolean, speedMultiplier: number) {
    if (StarfieldShader.uniforms) {
      StarfieldShader.uniforms.uTime.value = elapsed;
    }

    if (this.sunMesh) {
      this.sunMesh.rotation.y += delta * 0.05;
    }

    if (this.earthCloudsMesh) {
      this.earthCloudsMesh.rotation.y += delta * 0.08 * (isPlaying ? speedMultiplier : 0);
    }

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
  }

  public setOrbitVisibility(visible: boolean) {
    this.orbitsVisible = visible;
    this.celestialItems.forEach((item) => {
      if (item.orbitLine) {
        item.orbitLine.visible = visible;
      }
    });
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
