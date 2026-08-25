import * as THREE from 'three';

export const SunShader = {
  uniforms: {
    uTime: { value: 0 },
    uColorA: { value: new THREE.Color('#ff2a00') },
    uColorB: { value: new THREE.Color('#ffaa00') },
    uColorC: { value: new THREE.Color('#ffffff') }
  },

  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPosition;

    void main() {
      vUv = uv;
      vNormal = normalize(mat3(modelMatrix) * normal);
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPos.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `,

  fragmentShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPosition;

    uniform float uTime;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    uniform vec3 uColorC;

    // High-performance, mathematically bounded multi-octave plasma turbulence
    float plasmaTurbulence(vec2 uv, float t) {
      float v = 0.0;
      vec2 p = uv * 8.0;
      
      v += sin(p.x + t * 0.7) * 0.5;
      v += sin((p.y + t * 0.5) * 1.5) * 0.3;
      v += sin((p.x + p.y + t * 0.9) * 2.0) * 0.2;
      
      // Secondary fine detail octave
      vec2 p2 = uv * 24.0;
      v += sin(p2.x - t * 1.1) * cos(p2.y + t * 0.8) * 0.15;
      
      return clamp(v * 0.65 + 0.5, 0.0, 1.0);
    }

    void main() {
      vec3 normalDir = normalize(vNormal);
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);

      float n = plasmaTurbulence(vUv, uTime);

      // Multi-tier solar thermal color grading
      vec3 baseSun = mix(uColorA, uColorB, n);
      vec3 plasmaCore = mix(baseSun, uColorC, pow(n, 3.2) * 0.9);

      // Solar Corona Fresnel Limb Glow
      float fresnel = pow(1.0 - max(dot(viewDir, normalDir), 0.0), 2.2);
      vec3 finalColor = plasmaCore + uColorB * fresnel * 1.8;

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};
