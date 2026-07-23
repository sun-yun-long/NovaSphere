import * as THREE from 'three';

export const EarthShader = {
  uniforms: {
    uTime: { value: 0 },
    uSunPosition: { value: new THREE.Vector3(0, 0, 0) },
    uDayMap: { value: { value: null } },
    uSpecMap: { value: { value: null } },
    uNightMap: { value: { value: null } }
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
    uniform vec3 uSunPosition;
    uniform sampler2D uDayMap;
    uniform sampler2D uSpecMap;
    uniform sampler2D uNightMap;

    void main() {
      vec3 normalDir = normalize(vNormal);
      vec3 sunDir = normalize(uSunPosition - vWorldPosition);
      float sunDot = dot(normalDir, sunDir);

      // Day Map Color
      vec3 dayColor = texture2D(uDayMap, vUv).rgb;
      // Ocean Specular Mask (White = Ocean, Black = Land)
      float specMask = texture2D(uSpecMap, vUv).r;
      // Night City Lights
      vec3 nightLights = texture2D(uNightMap, vUv).rgb * 2.2;

      // Specular ocean shine from Sun
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);
      vec3 halfVector = normalize(sunDir + viewDir);
      float specular = pow(max(dot(normalDir, halfVector), 0.0), 45.0) * specMask;
      dayColor += vec3(0.9, 0.95, 1.0) * specular * 1.2;

      // Day/Night Terminator Blend Factor
      float dayFactor = smoothstep(-0.2, 0.25, sunDot);

      // Night Side City Lights (ONLY active when dayFactor < 0.8)
      vec3 nightSide = nightLights * (1.0 - dayFactor);

      // Day Side Sunlight Intensity
      vec3 daySide = dayColor * max(sunDot, 0.06);

      vec3 finalColor = daySide + nightSide;

      // Subtle Blue Atmospheric Rim Glow
      float fresnel = pow(1.0 - max(dot(viewDir, normalDir), 0.0), 3.0);
      finalColor += vec3(0.0, 0.6, 1.0) * fresnel * dayFactor * 0.7;

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};
