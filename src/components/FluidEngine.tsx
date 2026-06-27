import React, { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Text, Float, Stars, PerspectiveCamera } from '@react-three/drei';

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `precision mediump float;
  uniform float time;
  uniform float mNorm;
  uniform float gNorm;
  uniform float gap;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  void main() {
    vec2 uv = vUv;
    
    vec3 color1 = vec3(1.0, 0.3, 0.0); // M Color
    vec3 color2 = vec3(0.0, 0.5, 1.0); // G Color
    vec3 color3 = vec3(0.1, 1.0, 0.2); // Gap Color

    float n = noise(uv * 3.0 + time * 0.1);
    n += 0.5 * noise(uv * 6.0 - time * 0.1);
    
    vec2 flow = vec2(
      noise(uv * 1.5 + time * 0.05 * mNorm),
      noise(uv * 1.5 - time * 0.05 * gNorm)
    );
    
    float dist = length(uv - 0.5 + (flow - 0.5) * 0.2);
    float mask = smoothstep(0.8, 0.1, dist);
    
    vec3 finalColor = mix(color1, color2, mNorm);
    finalColor = mix(finalColor, color3, gap);
    
    float pulse = sin(time * 1.2) * 0.05 + 0.95;
    float alpha = mask * (n * 0.4 + 0.6) * pulse;
    
    gl_FragColor = vec4(finalColor * alpha, alpha * 0.6);
  }
`;

import { withWebGL } from './WebGLFallback';

export const FluidEngine = withWebGL(({ mValue, gValue }: { mValue: number, gValue: number }) => {
  return (
    <div className="w-full h-full bg-[#050505]">
      <Canvas gl={{ antialias: true, alpha: true }}>
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={75} />
          <FluidContent mValue={mValue} gValue={gValue} />
        </Suspense>
      </Canvas>
    </div>
  );
});

const FluidContent = ({ mValue, gValue }: { mValue: number, gValue: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();

  const mNorm = useMemo(() => (mValue || 0) / 255, [mValue]);
  const gNorm = useMemo(() => (gValue || 0) / 255, [gValue]);
  const gap = useMemo(() => Math.abs((mValue || 0) - (gValue || 0)) / 255, [mValue, gValue]);

  const uniforms = useMemo(() => ({
    time: { value: 0 },
    mNorm: { value: mNorm },
    gNorm: { value: gNorm },
    gap: { value: gap }
  }), []);

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      if (material.uniforms) {
        material.uniforms.time.value = state.clock.getElapsedTime();
        material.uniforms.mNorm.value = mNorm;
        material.uniforms.gNorm.value = gNorm;
        material.uniforms.gap.value = gap;
      }
    }
  });

  return (
    <group>
      <Stars radius={100} depth={50} count={1000} factor={4} saturation={0} fade speed={1} />
      
      <mesh 
        ref={meshRef} 
        scale={[viewport.width || 1, viewport.height || 1, 1]} 
        frustumCulled={false}
      >
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          depthTest={false}
        />
      </mesh>

      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        <Text
          position={[0, 2, -5]}
          fontSize={0.8}
          color="#00ff00"
          font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
          maxWidth={10}
          textAlign="center"
        >
          FLUID_RESONANCE_FIELD
        </Text>
        <Text
          position={[0, 1.2, -5]}
          fontSize={0.2}
          color="#ffffff"
          fillOpacity={0.5}
          font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
        >
          VESTA-16 // PLASMA_DYNAMICS // K = {((Math.abs(mValue - gValue)) / 255).toFixed(4)}
        </Text>
      </Float>

      {/* Ambient particles for depth */}
      <Points count={150} />
    </group>
  );
};

const Points = ({ count }: { count: number }) => {
  const points = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 20;
      p[i * 3 + 1] = (Math.random() - 0.5) * 20;
      p[i * 3 + 2] = (Math.random() - 0.5) * 10 - 10;
    }
    return p;
  }, [count]);

  const ref = useRef<THREE.Points>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.z = state.clock.getElapsedTime() * 0.03;
    }
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={points}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#00ff00" transparent opacity={0.2} depthWrite={false} />
    </points>
  );
};
