import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshDistortMaterial } from '@react-three/drei';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import * as THREE from 'three';

function Orb() {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame((s, dt) => {
    ref.current.rotation.x += dt * 0.3;
    ref.current.rotation.y += dt * 0.4;
    ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, s.pointer.x * 1.5, 0.06);
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, s.pointer.y * 1.0, 0.06);
  });
  return (
    <mesh ref={ref} scale={1.7}>
      <icosahedronGeometry args={[1, 24]} />
      <MeshDistortMaterial color="#7dd3fc" distort={0.55} speed={2.2} roughness={0.05} metalness={0.9} />
    </mesh>
  );
}

function Particles() {
  const ref = useRef<THREE.Points>(null!);
  const arr = useMemo(() => {
    const a = new Float32Array(900 * 3);
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() - 0.5) * 14;
    return a;
  }, []);
  useFrame((_, dt) => { ref.current.rotation.y += dt * 0.05; ref.current.rotation.x += dt * 0.02; });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[arr, 3]} /></bufferGeometry>
      <pointsMaterial size={0.045} color="#fde68a" transparent opacity={0.85} depthWrite={false} />
    </points>
  );
}

export default function Welcome({ onEnter }: { onEnter: () => void }) {
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rx = useTransform(my, [-1, 1], [10, -10]);
  const ry = useTransform(mx, [-1, 1], [-12, 12]);
  const root = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
    root.current?.style.setProperty('--x', e.clientX - r.left + 'px');
    root.current?.style.setProperty('--y', e.clientY - r.top + 'px');
  };
  return (
    <motion.div ref={root} onPointerMove={move} onPointerDown={move}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.1, filter: 'blur(20px)' }} transition={{ duration: 0.8 }}
      className="fixed inset-0 z-50 overflow-hidden bg-[#03040c]"
      style={{ ['--x' as any]: '50%', ['--y' as any]: '40%' }}>
      <div className="absolute inset-0"><Canvas camera={{ position: [0, 0, 6], fov: 55 }}>
        <ambientLight intensity={0.6} /><pointLight position={[4, 4, 4]} intensity={80} color="#a5b4fc" />
        <pointLight position={[-4, -2, 3]} intensity={60} color="#f0abfc" />
        <Orb /><Particles />
      </Canvas></div>
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(circle 280px at var(--x) var(--y), rgba(255,255,255,0.22), transparent 70%)', mixBlendMode: 'screen' }} />
      <div className="relative z-10 h-full flex items-center justify-center p-4" style={{ perspective: 1200 }}>
        <motion.div style={{ rotateX: rx, rotateY: ry }}
          className="glass rounded-[2.5rem] max-w-3xl w-full p-6 sm:p-10 text-center flex flex-col items-center gap-5">
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 5 }}
            className="w-20 h-20 rounded-3xl bg-gradient-to-br from-sky-300 via-indigo-400 to-fuchsia-400 shadow-[0_0_60px_rgba(125,211,252,0.9)] grid place-items-center text-4xl font-black">B</motion.div>
          <span className="px-4 py-1 rounded-full border border-amber-300/60 bg-amber-300/10 text-amber-200 text-xs sm:text-sm tracking-wide">
            Founder Edition • Phiên bản Khởi Nguyên v1.0</span>
          <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 bg-[length:200%_auto] bg-clip-text text-transparent animate-shine">
            Chào mừng đến với Block Launcher — Tựa game đầu tiên của nhà phát triển Nguyễn Minh Hoàng</h1>
          <button onClick={onEnter}
            className="mt-2 px-8 py-3 rounded-full backdrop-blur-xl bg-white/15 border border-white/50 text-lg font-semibold shadow-[0_0_40px_rgba(147,197,253,0.7)] hover:bg-white/30 active:scale-95 transition">
            Khám phá ngay</button>
        </motion.div>
      </div>
    </motion.div>
  );
}
