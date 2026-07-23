import * as THREE from 'three';

export const StarfieldShader = {
  uniforms: {
    uTime: { value: 0 }
  },

  vertexShader: `
    attribute float size;
    attribute vec3 color;
    attribute float twinkleSpeed;

    varying vec3 vColor;
    varying float vTwinkle;

    uniform float uTime;

    void main() {
      vColor = color;
      vTwinkle = sin(uTime * twinkleSpeed * 3.0) * 0.35 + 0.65;

      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      float depth = max(-mvPosition.z, 0.1);
      gl_PointSize = clamp(size * (250.0 / depth) * vTwinkle, 1.0, 20.0);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,

  fragmentShader: `
    varying vec3 vColor;
    varying float vTwinkle;

    void main() {
      float distToCenter = length(gl_PointCoord - vec2(0.5));
      if (distToCenter > 0.5) discard;

      float alpha = pow(1.0 - distToCenter * 2.0, 2.0) * vTwinkle;
      gl_FragColor = vec4(vColor, alpha);
    }
  `
};
