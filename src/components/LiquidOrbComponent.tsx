import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  MeshDistortMaterial,
  Environment,
  Float,
  GradientTexture,
  OrbitControls,
} from '@react-three/drei';
import * as THREE from 'three';

// =========================================
// 1. CONFIGURATION
// =========================================

const CONFIG = {
  containerHeight: '100vh',

  // Sizes
  innerSize: 0.9,     
  outerSize: 1.5,     
  
  // --- GLASS WAVE SETTINGS ---
  // The key to "Sphere with surface waves":
  // Low Strength = Keeps the sphere round (doesn't warp into a blob)
  // High Scale = Creates hundreds of tiny "dome" waves on the surface
  animationSpeed: 3.0,       
  distortionStrength: 0.5,   // [LOW] Keeps it spherical!
  distortionScale: 30,     // [VERY HIGH] "Too much waves" / fine texture
  
  // Dots
  dotSize: 0.04,          
};


// =========================================
// 2. Texture Generator (Uniform Grid)
// =========================================
const useUniformGridTexture = (dotSize: number) => {
  return useMemo(() => {
    const size = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.fillStyle = 'rgba(0,0,0,0)'; 
      ctx.fillRect(0, 0, size, size);
      
      ctx.fillStyle = 'white';
      
      const rows = 60; 
      const cols = 60;
      const stepX = size / cols;
      const stepY = size / rows;

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = i * stepX + stepX / 2;
          const y = j * stepY + stepY / 2;
          ctx.beginPath();
          ctx.arc(x, y, dotSize * stepX, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 16;
    return texture;
  }, [dotSize]);
};


// =========================================
// 3. Components
// =========================================

const InnerCore = () => {
  return (
    <mesh scale={CONFIG.innerSize}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshBasicMaterial>
        <GradientTexture
          stops={[0, 0.5, 1]}
          colors={['#00ffff', '#0088ff', '#aa00ff']} 
          size={1024}
        />
      </meshBasicMaterial>
    </mesh>
  );
};

const SyncedGlassSystem = () => {
  const dotTexture = useUniformGridTexture(CONFIG.dotSize);
  
  // Extremely high detail geometry is needed for "small waves"
  const geometry = useMemo(() => new THREE.SphereGeometry(1, 256, 256), []);

  return (
    <group scale={CONFIG.outerSize}>
      
      {/* ====================================================
          LAYER 1: THE GLASS SURFACE
      ==================================================== */}
      <mesh geometry={geometry} renderOrder={1}>
        <MeshDistortMaterial
          // GLASS LOOK:
          color="#ffffff"         // Pure white base for clear glass
          roughness={0.05}        // Very smooth (High Polish)
          metalness={0.2}         // Slight reflection
          transparent={true}     
          opacity={0.15}          // Very clear, like high-quality glass
          side={THREE.DoubleSide}
          
          // WAVE ANIMATION:
          distort={CONFIG.distortionStrength} // Low strength = Sphere shape
          speed={CONFIG.animationSpeed}
          
          // @ts-ignore - The types for 'distortionScale' are sometimes missing in older Drei versions but it works in the shader
          distortionScale={CONFIG.distortionScale} // High scale = Tiny waves
        />
      </mesh>

      {/* ====================================================
          LAYER 2: THE DOTS (Synced)
      ==================================================== */}
      <mesh geometry={geometry} renderOrder={2}>
        <MeshDistortMaterial
          map={dotTexture}
          transparent={true}
          opacity={1}
          color="white"
          roughness={0.2}
          metalness={0.5} 
          side={THREE.DoubleSide}
          alphaTest={0.5}
          
          // SYNCED ANIMATION:
          distort={CONFIG.distortionStrength}
          speed={CONFIG.animationSpeed}
          
          // @ts-ignore
          distortionScale={CONFIG.distortionScale}
          
          polygonOffset={true}
          polygonOffsetFactor={-1}
        />
      </mesh>
    </group>
  );
};


// =========================================
// 4. Main Scene
// =========================================

const LiquidSphereComponent: React.FC = () => {
  return (
    <div style={{ width: '100%', height: CONFIG.containerHeight, position: 'relative', background: 'black' }}>
      
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 5], fov: 45 }}>
        
        <ambientLight intensity={0.5} />
        {/* Cool, crisp lighting for Glass */}
        <spotLight position={[10, 10, 10]} angle={0.5} intensity={1.5} color="#ddeeff" />
        <spotLight position={[-10, -10, -5]} angle={0.5} intensity={1} color="#aaddff" />

        {/* Warehouse preset gives great "long" reflections for glass */}
        <Environment preset="warehouse" blur={0.6} />

        <OrbitControls enableZoom={true} minDistance={3} maxDistance={8} />

        <Float speed={2} rotationIntensity={0.1} floatIntensity={0.2}>
          <group>
            <InnerCore />
            <SyncedGlassSystem />
          </group>
        </Float>

      </Canvas>
    </div>
  );
};

export default LiquidSphereComponent;


// import React, { useMemo, useRef, useEffect } from 'react';
// import { Canvas } from '@react-three/fiber';
// import {
//   MeshDistortMaterial,
//   Environment,
//   Float,
//   GradientTexture,
//   OrbitControls,
// } from '@react-three/drei';
// import * as THREE from 'three';

// // =========================================
// // 1. CONFIGURATION
// // =========================================

// const CONFIG = {
//   containerHeight: '100vh',

//   // Sizes
//   innerSize: 0.9,     
//   outerSize: 1.5,     
  
//   // --- LIQUID WAVE SETTINGS ---
//   // High Speed = Active liquid
//   // Distort = 0.4 ensures it stays spherical (not a blob) but has texture
//   // Scale = 10.0 guarantees "too much waves" (tiny ripples)
//   animationSpeed: 4.0,       
//   distortionStrength: 0.6,   
  
//   // Dots
//   dotSize: 0.04,          
// };


// // =========================================
// // 2. Texture Generator (Uniform Grid)
// // =========================================
// const useUniformGridTexture = (dotSize: number) => {
//   return useMemo(() => {
//     const size = 1024;
//     const canvas = document.createElement('canvas');
//     canvas.width = size;
//     canvas.height = size;
//     const ctx = canvas.getContext('2d');

//     if (ctx) {
//       ctx.fillStyle = 'rgba(0,0,0,0)'; 
//       ctx.fillRect(0, 0, size, size);
      
//       ctx.fillStyle = 'white';
      
//       const rows = 60; 
//       const cols = 60;
//       const stepX = size / cols;
//       const stepY = size / rows;

//       for (let i = 0; i < cols; i++) {
//         for (let j = 0; j < rows; j++) {
//           const x = i * stepX + stepX / 2;
//           const y = j * stepY + stepY / 2;
//           ctx.beginPath();
//           ctx.arc(x, y, dotSize * stepX, 0, Math.PI * 2);
//           ctx.fill();
//         }
//       }
//     }
    
//     const texture = new THREE.CanvasTexture(canvas);
//     texture.wrapS = THREE.RepeatWrapping;
//     texture.wrapT = THREE.RepeatWrapping;
//     texture.anisotropy = 16;
//     return texture;
//   }, [dotSize]);
// };


// // =========================================
// // 3. Components
// // =========================================

// const InnerCore = () => {
//   return (
//     <mesh scale={CONFIG.innerSize}>
//       <sphereGeometry args={[1, 64, 64]} />
//       <meshBasicMaterial>
//         {/* NEW GRADIENT: Vibrant Cyan -> Blue -> Purple */}
//         <GradientTexture
//           stops={[0, 0.5, 1]}
//           colors={['#00ffff', '#0088ff', '#aa00ff']} 
//           size={1024}
//         />
//       </meshBasicMaterial>
//     </mesh>
//   );
// };

// const SyncedLiquidSystem = () => {
//   const dotTexture = useUniformGridTexture(CONFIG.dotSize);
  
//   // References to manually force the "Wave Scale"
//   const liquidMatRef = useRef<any>(null);
//   const dotMatRef = useRef<any>(null);

//   // High detail geometry for tiny waves
//   const geometry = useMemo(() => new THREE.SphereGeometry(1, 256, 256), []);

//   // FORCE THE WAVES: This effect ensures the "distortionScale" is applied
//   useEffect(() => {
//     if (liquidMatRef.current) liquidMatRef.current.distortionScale = 10.0;
//     if (dotMatRef.current) dotMatRef.current.distortionScale = 10.0;
//   }, []);

//   return (
//     <group scale={CONFIG.outerSize}>
      
//       {/* ====================================================
//           LAYER 1: THE GLASSY LIQUID
//       ==================================================== */}
//       <mesh geometry={geometry} renderOrder={1}>
//         <MeshDistortMaterial
//           ref={liquidMatRef}
          
//           // GLASSY LIQUID LOOK:
//           color="#daefff"         // Pale Ice Blue (Water tint)
//           roughness={0.02}        // Super glossy (Wet)
//           metalness={0.1}         // Low metalness = Plastic/Water
//           transparent={true}     
//           opacity={0.35}          // Visible, thick liquid
//           side={THREE.DoubleSide}
          
//           // ANIMATION
//           distort={CONFIG.distortionStrength}
//           speed={CONFIG.animationSpeed}
//         />
//       </mesh>

//       {/* ====================================================
//           LAYER 2: THE DOTS (Synced)
//       ==================================================== */}
//       <mesh geometry={geometry} renderOrder={2}>
//         <MeshDistortMaterial
//           ref={dotMatRef}
          
//           map={dotTexture}
//           transparent={true}
//           opacity={1}
//           color="white"
//           roughness={0.2}
//           metalness={0.5} 
//           side={THREE.DoubleSide}
//           alphaTest={0.5}
          
//           // SYNCED ANIMATION
//           distort={CONFIG.distortionStrength}
//           speed={CONFIG.animationSpeed}
          
//           polygonOffset={true}
//           polygonOffsetFactor={-1}
//         />
//       </mesh>
//     </group>
//   );
// };


// // =========================================
// // 4. Main Scene
// // =========================================

// const LiquidSphereComponent: React.FC = () => {
//   return (
//     <div style={{ width: '100%', height: CONFIG.containerHeight, position: 'relative', background: 'black' }}>
      
//       <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 5], fov: 45 }}>
        
//         <ambientLight intensity={0.5} />
//         {/* Lights positioned to catch the "wet" highlights */}
//         <spotLight position={[10, 10, 10]} angle={0.5} intensity={1.5} color="#eefeff" />
//         <spotLight position={[-10, -10, -5]} angle={0.5} intensity={1} color="#ccddff" />

//         {/* Studio preset for clean, glassy reflections */}
//         <Environment preset="studio" blur={0.8} />

//         <OrbitControls enableZoom={true} minDistance={3} maxDistance={8} />

//         <Float speed={2} rotationIntensity={0.1} floatIntensity={0.2}>
//           <group>
//             <InnerCore />
//             <SyncedLiquidSystem />
//           </group>
//         </Float>

//       </Canvas>
//     </div>
//   );
// };

// export default LiquidSphereComponent;