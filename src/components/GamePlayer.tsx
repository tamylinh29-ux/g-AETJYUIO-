import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Game, Obj } from '../types';
import { Prim } from './Prim';

type Joy = { x: number; y: number };

function Player({ keys, joy, yaw, jump }: any) {
  const g = useRef<THREE.Group>(null!);
  const vy = useRef(0);
  useFrame((s, dt) => {
    dt = Math.min(dt, 0.05);
    const k = keys.current as Record<string, boolean>;
    let ix = (k['d'] || k['arrowright'] ? 1 : 0) - (k['a'] || k['arrowleft'] ? 1 : 0) + joy.current.x;
    let iz = (k['s'] || k['arrowdown'] ? 1 : 0) - (k['w'] || k['arrowup'] ? 1 : 0) + joy.current.y;
    const l = Math.hypot(ix, iz);
    if (l > 1) { ix /= l; iz /= l; }
    const sin = Math.sin(yaw.current), cos = Math.cos(yaw.current);
    const p = g.current.position;
    p.x += (ix * cos + iz * sin) * 6 * dt;
    p.z += (-ix * sin + iz * cos) * 6 * dt;
    if (l > 0.05) g.current.rotation.y = Math.atan2(ix * cos + iz * sin, -ix * sin + iz * cos);
    if ((k[' '] || jump.current) && p.y <= 0.001) vy.current = 8;
    jump.current = false;
    vy.current -= 24 * dt;
    p.y += vy.current * dt;
    if (p.y <= 0) { p.y = 0; if (vy.current < 0) vy.current = 0; }
    s.camera.position.set(p.x + Math.sin(yaw.current) * 9, p.y + 6, p.z + Math.cos(yaw.current) * 9);
    s.camera.lookAt(p.x, p.y + 1, p.z);
  });
  return <group ref={g}><Prim o={{ id: 'p', type: 'character', pos: [0, 0, 0], color: '#38bdf8', scale: 1 }} /></group>;
}

function Joystick({ joy }: { joy: React.MutableRefObject<Joy> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState<Joy>({ x: 0, y: 0 });
  const handle = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    joy.current = { x, y }; setK({ x, y });
  };
  const end = () => { joy.current = { x: 0, y: 0 }; setK({ x: 0, y: 0 }); };
  return (
    <div ref={ref} className="glass rounded-full w-36 h-36 relative touch-none select-none"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); handle(e); }}
      onPointerMove={(e) => { if (e.buttons) handle(e); }} onPointerUp={end} onPointerCancel={end}>
      <div className="absolute w-14 h-14 rounded-full bg-white/60 shadow-lg" style={{ left: `calc(50% + ${k.x * 44}px - 28px)`, top: `calc(50% + ${k.y * 44}px - 28px)` }} />
    </div>
  );
}

export default function GamePlayer({ game, onExit }: { game: Game; onExit: () => void }) {
  const keys = useRef<Record<string, boolean>>({});
  const joy = useRef<Joy>({ x: 0, y: 0 });
  const yaw = useRef(0);
  const jump = useRef(false);
  const [toast, setToast] = useState('');
  const touch = useMemo(() => window.matchMedia('(pointer: coarse)').matches, []);

  // Chạy script của game một lần; script có thể sửa mảng `scene`
  const scene: Obj[] = useMemo(() => {
    const s: Obj[] = JSON.parse(JSON.stringify(game.scene));
    try { new Function('scene', game.script || '')(s); } catch (e: any) { console.error('Lỗi script:', e); }
    return s;
  }, [game]);

  useEffect(() => {
    const dn = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = true; if (e.key.toLowerCase() === 'e') interact(); };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', dn); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); };
  }, []);

  const interact = () => { setToast('Tương tác!'); setTimeout(() => setToast(''), 900); };

  return (
    <div className="fixed inset-0 z-40 bg-sky-900 touch-none"
      onPointerMove={(e) => { if (e.pointerType === 'mouse' && e.buttons === 1) yaw.current -= e.movementX * 0.006; }}>
      <Canvas shadows camera={{ position: [0, 6, 9], fov: 60 }}>
        <color attach="background" args={['#7dd3fc']} />
        <fog attach="fog" args={['#7dd3fc', 30, 90]} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[10, 15, 5]} intensity={1.4} castShadow />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#4ade80" /></mesh>
        {scene.map((o) => <group key={o.id} position={o.pos} scale={o.scale}><Prim o={o} /></group>)}
        <Player keys={keys} joy={joy} yaw={yaw} jump={jump} />
      </Canvas>
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
        <button className="btn pointer-events-auto" onClick={onExit}>← Thoát</button>
        <div className="glass rounded-2xl px-3 py-1 text-sm">{game.name}</div>
      </div>
      {toast && <div className="absolute top-1/3 left-1/2 -translate-x-1/2 glass rounded-2xl px-6 py-3 text-xl">{toast}</div>}
      {touch ? (
        <>
          <div className="absolute left-5 bottom-6"><Joystick joy={joy} /></div>
          <div className="absolute right-5 bottom-6 flex flex-col gap-3 items-end">
            <button className="glass w-20 h-20 rounded-full text-sm font-semibold active:scale-90" onPointerDown={interact}>Tương tác</button>
            <button className="glass w-24 h-24 rounded-full text-base font-semibold active:scale-90" onPointerDown={() => (jump.current = true)}>Nhảy</button>
          </div>
        </>
      ) : (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 glass rounded-2xl px-4 py-2 text-sm">
          WASD di chuyển • Space nhảy • E tương tác • Giữ chuột trái để xoay camera</div>
      )}
    </div>
  );
}
