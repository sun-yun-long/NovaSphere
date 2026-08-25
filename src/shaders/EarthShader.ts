import * as THREE from 'three';

export const EarthShader = {
  uniforms: {
    uTime: { value: 0 },
    uSunPosition: { value: new THREE.Vector3(0, 0, 0) },
    uDayMap: { value: null as THREE.Texture | null },
    uSpecMap: { value: null as THREE.Texture | null },
    uNightMap: { value: null as THREE.Texture | null },
    uCloudsMap: { value: null as THREE.Texture | null }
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
    uniform sampler2D uCloudsMap;

    void main() {
      vec3 normalDir = normalize(vNormal);
      vec3 sunDir = normalize(uSunPosition - vWorldPosition);
      float sunDot = dot(normalDir, sunDir);

      // 1. Day Map Color
      vec3 dayColor = texture2D(uDayMap, vUv).rgb;

      // 2. Ocean Specular Mask (White = Ocean, Black = Land)
      float specMask = texture2D(uSpecMap, vUv).r;

      // 3. Night City Lights
      vec3 nightLights = texture2D(uNightMap, vUv).rgb * 2.8;

      // 4. Moving Volumetric Cloud layer on surface
      vec2 cloudUv = vUv + vec2(uTime * 0.005, 0.0);
      vec4 cloudTex = texture2D(uCloudsMap, cloudUv);
      float cloudShadow = texture2D(uCloudsMap, cloudUv + sunDir.xy * 0.01).r * 0.4;
      
      dayColor = mix(dayColor * (1.0 - cloudShadow), vec3(1.0, 1.0, 1.0), cloudTex.r * 0.85);

      // Specular ocean shine from Sun (Blinn-Phong)
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);
      vec3 halfVector = normalize(sunDir + viewDir);
      float specular = pow(max(dot(normalDir, halfVector), 0.0), 36.0) * specMask * (1.0 - cloudTex.r);
      dayColor += vec3(1.0, 0.96, 0.88) * specular * 1.5;

      // Day/Night Terminator Blend Factor
      float dayFactor = smoothstep(-0.15, 0.25, sunDot);

      // Night Side City Lights (active on dark side)
      vec3 nightSide = nightLights * (1.0 - dayFactor) * (1.0 - cloudTex.r * 0.5);

      // Day Side Sunlight Intensity
      vec3 daySide = dayColor * max(sunDot, 0.08);

      vec3 finalColor = daySide + nightSide;

      // Atmospheric Rim Rayleigh Scattering
      float fresnel = pow(1.0 - max(dot(viewDir, normalDir), 0.0), 3.2);
      vec3 atmosGlow = vec3(0.0, 0.65, 1.0) * fresnel * (dayFactor * 0.9 + 0.1);
      finalColor += atmosGlow;

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};
