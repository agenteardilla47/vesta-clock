import React, { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, PerspectiveCamera, Environment, Grid } from '@react-three/drei';
import * as THREE from 'three';

interface MechanicalHeartProps {
  mValue: number;
  gValue: number;
  crankRotation: number;
  centerValue: number;
  pacioliLocked: boolean;
  showGap?: boolean;
}

const CylinderBody = ({ mValue, gValue, showGap, pacioliLocked, centerValue }: { mValue: number; gValue: number; showGap?: boolean; pacioliLocked: boolean; centerValue: number }) => {
  const radius = 2; 
  const height = 2;
  const gap = Math.abs(mValue - gValue);

  return (
    <group>
      {/* Outer Shell - Semi-Transparent to see mechanics */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, height, 64, 1, true]} />
        <meshPhysicalMaterial 
          color="#111" 
          metalness={0.9} 
          roughness={0.1} 
          side={THREE.DoubleSide} 
          transparent 
          opacity={0.4}
          transmission={0.5}
          thickness={0.2}
        />
      </mesh>

      {/* Bottom Face */}
      <mesh position={[0, -height / 2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[radius, 64]} />
        <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Top Rim */}
      <mesh position={[0, height / 2, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
        <ringGeometry args={[1.5, radius, 64]} />
        <meshStandardMaterial color="#222" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Clear Window - Simplified to Physical Material */}
      <mesh position={[0, height / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.5, 64]} />
        <meshPhysicalMaterial 
          transparent 
          opacity={0.3} 
          transmission={1} 
          thickness={0.5} 
          roughness={0} 
          metalness={0} 
          ior={1.5}
          color="#ffffff"
        />
      </mesh>

      {/* Engravings - Diagonal Line */}
      <mesh rotation={[0, 0, 0]}>
        <cylinderGeometry args={[radius + 0.01, radius + 0.01, height, 64, 1, true]} />
        <meshBasicMaterial color="#00ff00" transparent opacity={0.1} wireframe />
      </mesh>
      
      {/* Physical Diagonal Line (M + G = 255) */}
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[radius + 0.01, 0.02, 16, 100]} />
        <meshBasicMaterial color={pacioliLocked ? "#00ff00" : "#444"} transparent opacity={pacioliLocked ? 1 : 0.3} />
      </mesh>

      {/* Center Depth Indicator (N-Step) */}
      <group position={[0, -height / 2 + (centerValue / 16) * height, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.2, 0.3, 32]} />
          <meshBasicMaterial color="#00ff00" transparent opacity={0.5} />
        </mesh>
      </group>

      {/* 32x24 Grid on Side */}
      <group position={[0, 0, radius + 0.02]} rotation={[0, 0, 0]}>
        <mesh>
          <planeGeometry args={[1.2, 0.9]} />
          <meshBasicMaterial color="#111" />
        </mesh>
        {/* Grid lines */}
        {Array.from({ length: 33 }).map((_, i) => (
          <mesh key={`v-${i}`} position={[-0.6 + (i * 1.2) / 32, 0, 0.001]}>
            <planeGeometry args={[0.005, 0.9]} />
            <meshBasicMaterial color="#00ff00" opacity={0.2} transparent />
          </mesh>
        ))}
        {Array.from({ length: 25 }).map((_, i) => (
          <mesh key={`h-${i}`} position={[0, -0.45 + (i * 0.9) / 24, 0.001]}>
            <planeGeometry args={[1.2, 0.005]} />
            <meshBasicMaterial color="#00ff00" opacity={0.2} transparent />
          </mesh>
        ))}
        {/* Active Cell (M - User) */}
        <mesh position={[-0.6 + ((mValue % 32) * 1.2) / 32, -0.45 + (Math.floor(mValue / 32) * 0.9) / 24, 0.002]}>
          <planeGeometry args={[0.03, 0.03]} />
          <meshBasicMaterial color="#ff4400" />
        </mesh>
        {/* Active Cell (G - Explorer) */}
        {showGap && (
          <mesh position={[-0.6 + ((gValue % 32) * 1.2) / 32, -0.45 + (Math.floor(gValue / 32) * 0.9) / 24, 0.003]}>
            <planeGeometry args={[0.03, 0.03]} />
            <meshBasicMaterial color="#0088ff" />
          </mesh>
        )}
        {/* Connection Line (The Relationship) */}
        {showGap && (
          <mesh 
            position={[
              (-0.6 + ((mValue % 32) * 1.2) / 32 + -0.6 + ((gValue % 32) * 1.2) / 32) / 2,
              (-0.45 + (Math.floor(mValue / 32) * 0.9) / 24 + -0.45 + (Math.floor(gValue / 32) * 0.9) / 24) / 2,
              0.0025
            ]}
            rotation={[0, 0, Math.atan2(
              (Math.floor(gValue / 32) * 0.9) / 24 - (Math.floor(mValue / 32) * 0.9) / 24,
              ((gValue % 32) * 1.2) / 32 - ((mValue % 32) * 1.2) / 32
            )]}
          >
            <planeGeometry args={[
              Math.sqrt(
                Math.pow(((gValue % 32) * 1.2) / 32 - ((mValue % 32) * 1.2) / 32, 2) +
                Math.pow((Math.floor(gValue / 32) * 0.9) / 24 - (Math.floor(mValue / 32) * 0.9) / 24, 2)
              ),
              0.005
            ]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
          </mesh>
        )}
        {/* Gap Indicator (The Result) */}
        {showGap && (
          <mesh position={[-0.6 + ((gap % 32) * 1.2) / 32, -0.45 + (Math.floor(gap / 32) * 0.9) / 24, 0.004]}>
            <planeGeometry args={[0.04, 0.04]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1} />
          </mesh>
        )}
      </group>

      {/* Gap Magnitude LED Strip */}
      {showGap && (
        <group position={[radius + 0.02, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <planeGeometry args={[0.1, 1.8]} />
            <meshBasicMaterial color="#111" />
          </mesh>
          <mesh position={[0, -0.9 + (gap / 255) * 0.9, 0.001]}>
            <planeGeometry args={[0.08, (gap / 255) * 1.8]} />
            <meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={0.5} />
          </mesh>
        </group>
      )}

      {/* Display on Top */}
      <Text
        position={[0, height / 2 + 0.02, 0.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.3}
        color="#00ff00"
      >
        {`M:0x${mValue.toString(16).toUpperCase().padStart(2, '0')} G:0x${gValue.toString(16).toUpperCase().padStart(2, '0')}`}
      </Text>

      <Text
        position={[0, height / 2 + 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.2}
        color="#00ff00"
      >
        {`CENTER: ${centerValue}`}
      </Text>

      {/* SUBJECT_47 Signature */}
      <Text
        position={[0, height / 2 + 0.02, -0.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.1}
        color="#888"
      >
        {pacioliLocked ? "PACIOLI_LOCKED // 0x47B8" : "MODULAR_VOID // VESTA-16"}
      </Text>
    </group>
  );
};

const CriticalGlow = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 10) * 0.05;
      meshRef.current.scale.set(scale, scale, scale);
      (meshRef.current.material as THREE.MeshBasicMaterial).opacity = 0.1 + Math.sin(state.clock.elapsedTime * 10) * 0.05;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <cylinderGeometry args={[1.8, 1.8, 2.2, 32]} />
      <meshBasicMaterial color="#00ff00" transparent opacity={0.15} side={THREE.DoubleSide} />
    </mesh>
  );
};

const InternalMechanics = ({ mValue, gValue, crankRotation }: { mValue: number; gValue: number; crankRotation: number }) => {
  const mPos = (mValue / 255) * 1.6 - 0.8; // Vertical position
  const gPos = (gValue / 255) * 1.6 - 0.8; 
  const mAngle = (mValue / 255) * Math.PI * 2;
  const gAngle = (gValue / 255) * Math.PI * 2;

  return (
    <group>
      {/* Central Stepped Drum (Curta Style) */}
      <group rotation={[0, crankRotation, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.6, 0.6, 1.8, 32]} />
          <meshStandardMaterial color="#333" metalness={1} roughness={0.1} />
        </mesh>
        {/* Steps on the drum */}
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={i} position={[0, -0.8 + i * 0.18, 0]} rotation={[0, i * 0.5, 0]}>
            <boxGeometry args={[1.3, 0.05, 0.2]} />
            <meshStandardMaterial color="#444" metalness={1} />
          </mesh>
        ))}
      </group>

      {/* M Sliding Rod & Lever */}
      <group rotation={[0, mAngle, 0]} position={[0, mPos, 0]}>
        <mesh position={[0.8, 0, 0]} castShadow>
          <boxGeometry args={[1.2, 0.08, 0.08]} />
          <meshStandardMaterial color="#ff4400" metalness={0.8} />
        </mesh>
        <mesh position={[1.4, 0, 0]} castShadow>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#ff4400" emissive="#ff4400" emissiveIntensity={0.5} />
        </mesh>
        <Text
          position={[1.6, 0, 0]}
          fontSize={0.15}
          color="#ff4400"
          anchorX="left"
          font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
        >
          M: {mValue}
        </Text>
      </group>

      {/* G Sliding Rod & Lever */}
      <group rotation={[0, gAngle, 0]} position={[0, gPos, 0]}>
        <mesh position={[0.8, 0, 0]} castShadow>
          <boxGeometry args={[1.2, 0.08, 0.08]} />
          <meshStandardMaterial color="#0088ff" metalness={0.8} />
        </mesh>
        <mesh position={[1.4, 0, 0]} castShadow>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#0088ff" emissive="#0088ff" emissiveIntensity={0.5} />
        </mesh>
        <Text
          position={[1.6, 0, 0]}
          fontSize={0.15}
          color="#0088ff"
          anchorX="left"
          font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
        >
          G: {gValue}
        </Text>
      </group>

      {/* Reality Vector (The Relationship) */}
      <group>
        <mesh 
          position={[
            (Math.cos(mAngle) * 1.4 + Math.cos(gAngle) * 1.4) / 2,
            (mPos + gPos) / 2,
            (Math.sin(mAngle) * 1.4 + Math.sin(gAngle) * 1.4) / 2
          ]}
          rotation={[
            Math.atan2(gPos - mPos, Math.sqrt(Math.pow(Math.cos(gAngle) * 1.4 - Math.cos(mAngle) * 1.4, 2) + Math.pow(Math.sin(gAngle) * 1.4 - Math.sin(mAngle) * 1.4, 2))),
            -Math.atan2(Math.sin(gAngle) * 1.4 - Math.sin(mAngle) * 1.4, Math.cos(gAngle) * 1.4 - Math.cos(mAngle) * 1.4),
            0
          ]}
        >
          <cylinderGeometry args={[0.01, 0.01, Math.sqrt(Math.pow(Math.cos(gAngle) * 1.4 - Math.cos(mAngle) * 1.4, 2) + Math.pow(mPos - gPos, 2) + Math.pow(Math.sin(gAngle) * 1.4 - Math.sin(mAngle) * 1.4, 2)), 8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.2} />
        </mesh>
        <Text
          position={[
            (Math.cos(mAngle) * 1.6 + Math.cos(gAngle) * 1.6) / 2,
            (mPos + gPos) / 2,
            (Math.sin(mAngle) * 1.6 + Math.sin(gAngle) * 1.6) / 2
          ]}
          fontSize={0.2}
          color="#ffffff"
          font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
        >
          GAP: {Math.abs(mValue - gValue)}
        </Text>
      </group>

      {/* Vertical Support Rods */}
      <mesh position={[1.5, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 2, 8]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[-1.5, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 2, 8]} />
        <meshStandardMaterial color="#222" />
      </mesh>

      {/* Critical State Glow (M=255, G=255) */}
      {mValue === 255 && gValue === 255 && <CriticalGlow />}
    </group>
  );
};

const Crank = ({ rotation }: { rotation: number }) => {
  return (
    <group position={[2, 0, 0]} rotation={[rotation, 0, 0]}>
      {/* Crank Shaft */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.8, 16]} />
        <meshStandardMaterial color="#444" metalness={1} />
      </mesh>
      {/* Crank Handle */}
      <mesh position={[0.4, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.6, 16]} />
        <meshStandardMaterial color="#222" roughness={0.5} />
      </mesh>
      <mesh position={[0.2, 0.25, 0]} rotation={[0, 0, -Math.PI / 4]} castShadow>
        <boxGeometry args={[0.1, 0.6, 0.1]} />
        <meshStandardMaterial color="#444" metalness={1} />
      </mesh>
    </group>
  );
};

import { withWebGL } from './WebGLFallback';

export const MechanicalHeart = withWebGL(({ mValue, gValue, crankRotation, centerValue, pacioliLocked, showGap }: MechanicalHeartProps) => {
  return (
    <div className="w-full h-full bg-[#050505]">
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[5, 5, 5]} fov={45} />
          <OrbitControls makeDefault minDistance={3} maxDistance={15} />
          
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
          <pointLight position={[-10, -10, -10]} intensity={0.5} />
          
          <group rotation={[0, 0, 0]}>
            <CylinderBody mValue={mValue} gValue={gValue} showGap={showGap} pacioliLocked={pacioliLocked} centerValue={centerValue} />
            <InternalMechanics mValue={mValue} gValue={gValue} crankRotation={crankRotation} />
            <Crank rotation={crankRotation} />
          </group>

          <Environment preset="city" />
          <Grid 
            infiniteGrid 
            fadeDistance={50} 
            fadeStrength={5} 
            sectionSize={1} 
            sectionThickness={1.5} 
            sectionColor="#333" 
            cellSize={0.2} 
            cellThickness={1} 
            cellColor="#222" 
          />
        </Suspense>
      </Canvas>
    </div>
  );
});
