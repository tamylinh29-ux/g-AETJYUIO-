import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, TransformControls } from '@react-three/drei';
import type { Game, Obj } from '../types';
import { Prim } from './Prim';
import AIPanel from './AIPanel';

const TYPES: [string, string][] = [['box', 'Khối hộp'], ['sphere', 'Khối cầu'], ['cone', 'Hình nón'], ['tree', 'Cây'], ['house', 'Nhà'], ['car', 'Xe'], ['character', 'Nhân vật']];
const uid = () => Math.random().toString(36).slice(2, 9);
const rnd = () => Math.round((Math.random() * 6 - 3) * 10) / 10;
const clean = (o: any): Obj => ({
  id: uid(), type: TYPES.some((t) => t[0] === o.type) ? o.type : 'box',
  pos: Array.isArray(o.pos) && o.pos.length === 3 ? o.pos.map(Number) as [number, number, number] : [rnd(), 0, rnd()],
  color: typeof o.color === 'string' ? o.color : '#60a5fa', scale: Number(o.scale) > 0 ? Number(o.scale) : 1
});

export default function Studio({ onPublish }: { onPublish: (g: Omit<Game, 'id'>) => Promise<boolean> }) {
  const [objs, setObjs] = useState<Obj[]>([{ id: 'g0', type: 'house', pos: [0, 0, 0], color: '#f59e0b', scale: 1 }]);
  const [sel, setSel] = useState<string | null>(null);
  const [script, setScript] = useState('// `scene` là mảng vật thể. Ví dụ:\n// scene.push({ id: "x1", type: "tree", pos: [3, 0, 3], color: "#16a34a", scale: 1 });\n');
  const [name, setName] = useState('');
  const [showPub, setShowPub] = useState(false);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);

  const add = (type: string) => { const o = clean({ type }); setObjs((a) => [...a, o]); setSel(o.id); };
  const upd = (id: string, p: Partial<Obj>) => setObjs((a) => a.map((o) => (o.id === id ? { ...o, ...p } : o)));
  const cur = objs.find((o) => o.id === sel);

  const importUrl = async () => {
    try { const arr = await (await fetch(url)).json(); setObjs((a) => [...a, ...arr.map(clean)]); }
    catch { alert('Không tải được model từ URL (cần JSON mảng vật thể).'); }
  };

  const publish = async () => {
    if (!name.trim()) return;
    setBusy(true);
    const src = document.querySelector('#viewport canvas') as HTMLCanvasElement;
    const c = document.createElement('canvas'); c.width = 480; c.height = Math.round((480 * src.height) / src.width);
    c.getContext('2d')!.drawImage(src, 0, 0, c.width, c.height);
    const ok = await onPublish({ name: name.trim(), author: 'Nguyễn Minh Hoàng', players: 0, cover: c.toDataURL('image/jpeg', 0.6), scene: objs, script });
    setBusy(false);
    if (ok) { setShowPub(false); setName(''); alert('Đã đăng game!'); }
  };

  return (
    <div className="h-full flex flex-col lg:grid lg:grid-cols-[230px_1fr_360px] gap-3 p-3 overflow-y-auto lg:overflow-hidden">
      <div className="glass rounded-3xl p-3 flex flex-col gap-2 lg:overflow-y-auto order-2 lg:order-1">
        <div className="font-semibold">Toolbox</div>
        <div className="grid grid-cols-2 gap-2">
          {TYPES.map(([t, l]) => (
            <button key={t} draggable onDragStart={(e) => e.dataTransfer.setData('type', t)} onClick={() => add(t)} className="btn !px-2 text-sm">{l}</button>
          ))}
        </div>
        <div className="text-xs text-white/60">Chạm hoặc kéo thả vào khung 3D.</div>
        <div className="font-semibold mt-2">Model cộng đồng</div>
        <input className="inp" placeholder="URL JSON model" value={url} onChange={(e) => setUrl(e.target.value)} />
        <button className="btn text-sm" onClick={importUrl}>Tải model</button>
        {cur && (<div className="mt-2 flex flex-col gap-2">
          <div className="font-semibold">Vật thể đang chọn: {cur.type}</div>
          <input type="color" value={cur.color} onChange={(e) => upd(cur.id, { color: e.target.value })} className="w-full h-9 rounded-lg bg-transparent" />
          <input type="range" min={0.3} max={5} step={0.1} value={cur.scale} onChange={(e) => upd(cur.id, { scale: +e.target.value })} />
          <button className="btn text-sm" onClick={() => { setObjs((a) => a.filter((o) => o.id !== cur.id)); setSel(null); }}>Xóa</button>
        </div>)}
      </div>

      <div className="flex flex-col gap-2 min-h-[50vh] lg:min-h-0 order-1 lg:order-2">
        <div className="flex justify-end">
          <button className="btn !bg-emerald-400/30" onClick={() => setShowPub(true)}>Publish (Đăng game)</button>
        </div>
        <div id="viewport" className="glass rounded-3xl overflow-hidden flex-1 touch-none"
          onDragOver={(e) => e.preventDefault()} onDrop={(e) => { const t = e.dataTransfer.getData('type'); if (t) add(t); }}>
          <Canvas shadows gl={{ preserveDrawingBuffer: true }} camera={{ position: [8, 7, 10], fov: 55 }} onPointerMissed={() => setSel(null)}>
            <color attach="background" args={['#0b1020']} />
            <ambientLight intensity={0.7} /><directionalLight position={[8, 12, 6]} intensity={1.3} castShadow />
            <gridHelper args={[40, 40, '#6b7280', '#374151']} />
            <OrbitControls makeDefault enableDamping />
            {objs.map((o) => {
              const node = (
                <group position={o.pos} scale={o.scale} onClick={(e) => { e.stopPropagation(); setSel(o.id); }}><Prim o={o} /></group>
              );
              return o.id === sel ? (
                <TransformControls key={o.id} mode="translate" onMouseUp={(e: any) => {
                  const p = e?.target?.object?.position; if (p) upd(o.id, { pos: [p.x, p.y, p.z] });
                }}>{node}</TransformControls>
              ) : <group key={o.id}>{node}</group>;
            })}
          </Canvas>
        </div>
      </div>

      <div className="glass rounded-3xl p-3 lg:overflow-y-auto order-3">
        <div className="font-semibold mb-2">Trợ lý AI & Trình dịch code</div>
        <AIPanel script={script} setScript={setScript} addObjs={(a) => setObjs((x) => [...x, ...a.map(clean)])} />
      </div>

      {showPub && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className="glass rounded-3xl p-5 w-full max-w-sm flex flex-col gap-3">
            <div className="text-lg font-semibold">Đăng game</div>
            <input className="inp" placeholder="Tên game" value={name} onChange={(e) => setName(e.target.value)} />
            <div className="text-xs text-white/60">Ảnh bìa sẽ tự chụp từ khung 3D.</div>
            <div className="flex gap-2 justify-end">
              <button className="btn" onClick={() => setShowPub(false)}>Hủy</button>
              <button className="btn !bg-emerald-400/30" disabled={busy} onClick={publish}>{busy ? 'Đang đăng…' : 'Đăng'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
