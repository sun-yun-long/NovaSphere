import * as THREE from 'three';

export const AtmosphereShader = {
  uniforms: {
    uAtmosphereColor: { value: new THREE.Color('#00d2ff') },
    uGlowIntensity: { value: 1.2 },
    uPower: { value: 3.5 }
  },

  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,

  fragmentShader: `
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    uniform vec3 uAtmosphereColor;
    uniform float uGlowIntensity;
    uniform float uPower;

    void main() {
      vec3 normalDir = normalize(vNormal);
      vec3 viewDir = normalize(-vViewPosition);

      float dotProd = dot(viewDir, normalDir);
      float intensity = pow(1.0 - abs(dotProd), uPower);
      vec3 atmosphere = uAtmosphereColor * intensity * uGlowIntensity;

      gl_FragColor = vec4(atmosphere, clamp(intensity * 0.85, 0.0, 1.0));
    }
  `
};
