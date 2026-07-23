export interface CelestialData {
  id: string;
  name: string;
  nameEn: string;
  type: 'star' | 'planet' | 'dwarf' | 'moon';
  radius: number; // Render radius scale
  realRadiusKm: number;
  orbitRadius: number; // Render orbital distance
  realDistanceAU: number; // AU or Km
  orbitPeriodDays: number; // Days to revolve around Sun
  rotationPeriodHours: number; // Hours for one rotation
  tiltAngleDegrees: number; // Orbital/axial tilt
  color: string;
  secondaryColor?: string;
  atmosphereColor?: string;
  textureType: 'sun' | 'rocky' | 'earth' | 'gas' | 'ringed' | 'ice';
  description: string;
  nasaFacts: {
    mass: string;
    diameter: string;
    gravity: string;
    surfaceTemp: string;
    atmosphere: string;
    moonsCount: number;
    distanceFromSun: string;
    escapeVelocity: string;
    explorationStatus: string;
  };
  moons?: CelestialData[];
  ring?: {
    innerRadius: number;
    outerRadius: number;
    color: string;
  };
}

export type CameraMode = 'universe' | 'planet' | 'cinematic' | 'free';

export interface TimelineState {
  isPlaying: boolean;
  speedMultiplier: number;
  currentDate: Date;
  elapsedSeconds: number;
}

export interface EngineStats {
  fps: number;
  drawCalls: number;
  triangles: number;
  gpuMemory: string;
}
