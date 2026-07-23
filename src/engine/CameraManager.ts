import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';
import { CameraMode, CelestialData } from '../types';

export class CameraManager {
  public camera: THREE.PerspectiveCamera;
  public controls: OrbitControls;
  public mode: CameraMode = 'universe';
  private targetMesh: THREE.Object3D | null = null;
  private isTransitioning: boolean = false;
  private tourTimeline: gsap.core.Timeline | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      5000
    );
    this.camera.position.set(0, 220, 420);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxDistance = 1500;
    this.controls.minDistance = 2;
    this.controls.target.set(0, 0, 0);
  }

  public update() {
    if (this.mode === 'planet' && this.targetMesh && !this.isTransitioning) {
      const worldPos = new THREE.Vector3();
      this.targetMesh.getWorldPosition(worldPos);

      const offset = this.camera.position.clone().sub(this.controls.target);
      this.controls.target.copy(worldPos);
      this.camera.position.copy(worldPos).add(offset);
    } else if (this.mode === 'cinematic') {
      this.controls.autoRotate = true;
      this.controls.autoRotateSpeed = 1.0;
    } else {
      this.controls.autoRotate = false;
    }

    this.controls.update();
  }

  public flyToCelestialBody(bodyData: CelestialData, mesh: THREE.Object3D, onComplete?: () => void) {
    if (this.tourTimeline) {
      this.tourTimeline.kill();
      this.tourTimeline = null;
    }

    this.isTransitioning = true;
    this.targetMesh = mesh;
    this.mode = 'planet';

    const targetWorldPos = new THREE.Vector3();
    mesh.getWorldPosition(targetWorldPos);

    const distanceOffset = bodyData.radius * 3.8 + 3;

    // Vector from Sun (0,0,0) to Planet
    const sunToPlanet = targetWorldPos.clone().normalize();
    if (sunToPlanet.length() < 0.1) sunToPlanet.set(1, 0, 0);

    // Place camera on the SUNLIT side (facing the sunlit face of the planet!)
    const destinationCamPos = targetWorldPos.clone().sub(
      sunToPlanet.clone().multiplyScalar(distanceOffset * 0.7)
    ).add(new THREE.Vector3(distanceOffset * 0.3, distanceOffset * 0.35, distanceOffset * 0.45));

    this.controls.enabled = false;

    const tl = gsap.timeline({
      onComplete: () => {
        this.controls.enabled = true;
        this.controls.target.copy(targetWorldPos);
        this.isTransitioning = false;
        if (onComplete) onComplete();
      }
    });

    tl.to(this.camera.position, {
      x: destinationCamPos.x,
      y: destinationCamPos.y,
      z: destinationCamPos.z,
      duration: 2.2,
      ease: 'power3.inOut'
    }, 0);

    tl.to(this.controls.target, {
      x: targetWorldPos.x,
      y: targetWorldPos.y,
      z: targetWorldPos.z,
      duration: 2.2,
      ease: 'power3.inOut'
    }, 0);

    tl.to(this.camera, {
      fov: 38,
      duration: 1.1,
      ease: 'power2.in',
      onUpdate: () => this.camera.updateProjectionMatrix()
    }, 0);

    tl.to(this.camera, {
      fov: 45,
      duration: 1.1,
      ease: 'power2.out',
      onUpdate: () => this.camera.updateProjectionMatrix()
    }, 1.1);
  }

  public returnToUniverseView(onComplete?: () => void) {
    if (this.tourTimeline) {
      this.tourTimeline.kill();
      this.tourTimeline = null;
    }

    this.isTransitioning = true;
    this.mode = 'universe';
    this.targetMesh = null;

    const defaultCamPos = new THREE.Vector3(0, 220, 420);
    const defaultTarget = new THREE.Vector3(0, 0, 0);

    this.controls.enabled = false;

    gsap.timeline({
      onComplete: () => {
        this.controls.enabled = true;
        this.controls.target.copy(defaultTarget);
        this.isTransitioning = false;
        if (onComplete) onComplete();
      }
    })
    .to(this.camera.position, {
      x: defaultCamPos.x,
      y: defaultCamPos.y,
      z: defaultCamPos.z,
      duration: 2.0,
      ease: 'power3.inOut'
    }, 0)
    .to(this.controls.target, {
      x: defaultTarget.x,
      y: defaultTarget.y,
      z: defaultTarget.z,
      duration: 2.0,
      ease: 'power3.inOut'
    }, 0);
  }

  public startSolarSystemTour(
    bodies: CelestialData[],
    getMesh: (id: string) => THREE.Object3D | undefined,
    onBodyFocus?: (body: CelestialData) => void
  ) {
    if (this.tourTimeline) this.tourTimeline.kill();

    this.mode = 'cinematic';
    this.controls.enabled = false;

    this.tourTimeline = gsap.timeline({
      repeat: -1,
      onComplete: () => {
        this.controls.enabled = true;
      }
    });

    bodies.forEach((body) => {
      const mesh = getMesh(body.id);
      if (!mesh) return;

      this.tourTimeline?.add(() => {
        if (onBodyFocus) onBodyFocus(body);

        const worldPos = new THREE.Vector3();
        mesh.getWorldPosition(worldPos);

        const sunToPlanet = worldPos.clone().normalize();
        if (sunToPlanet.length() < 0.1) sunToPlanet.set(1, 0, 0);

        const dist = body.radius * 3.8 + 3;
        const camPos = worldPos.clone().sub(
          sunToPlanet.clone().multiplyScalar(dist * 0.7)
        ).add(new THREE.Vector3(dist * 0.3, dist * 0.35, dist * 0.45));

        gsap.to(this.camera.position, {
          x: camPos.x,
          y: camPos.y,
          z: camPos.z,
          duration: 2.5,
          ease: 'power2.inOut'
        });

        gsap.to(this.controls.target, {
          x: worldPos.x,
          y: worldPos.y,
          z: worldPos.z,
          duration: 2.5,
          ease: 'power2.inOut'
        });
      }, '+=4.5');
    });
  }

  public handleResize(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }
}
