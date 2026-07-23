import * as THREE from 'three';

export const SaturnRingShader = {
  uniforms: {
    uInnerRadius: { value: 9.0 },
    uOuterRadius: { value: 17.5 },
    uColor: { value: new THREE.Color('#d4b77e') }
  },

  vertexShader: `
    varying vec3 vLocalPosition;
    varying vec2 vUv;

    void main() {
      vUv = uv;
      vLocalPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: `
    varying vec3 vLocalPosition;
    varying vec2 vUv;

    uniform float uInnerRadius;
    uniform float uOuterRadius;
    uniform vec3 uColor;

    void main() {
      // RotateX transformed Y to Z, so radial distance in Ring plane is length(xz)
      float dist = length(vLocalPosition.xz);
      
      float ringPattern = sin(dist * 4.0) * 0.3 + sin(dist * 12.0) * 0.2 + 0.5;
      
      // Cassini Division gap simulation
      float cassiniGap = smoothstep(12.5, 12.8, dist) - smoothstep(13.2, 13.5, dist);
      ringPattern *= (1.0 - cassiniGap * 0.9);

      float alpha = smoothstep(uInnerRadius, uInnerRadius + 0.5, dist) * 
                    (1.0 - smoothstep(uOuterRadius - 0.8, uOuterRadius, dist));

      vec3 finalColor = uColor * ringPattern;
      gl_FragColor = vec4(finalColor, clamp(alpha * 0.85, 0.0, 1.0));
    }
  `
};
