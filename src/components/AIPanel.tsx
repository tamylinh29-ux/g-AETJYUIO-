import { useState } from 'react';
import { askAI, stripFence, SYS_CODE, SYS_OBJ, type Provider } from '../lib/ai';

type Task = 'obj' | 'script' | 'fix' | 'translate';
const TASKS: [Task, string, string][] = [
  ['obj', 'Tạo vật thể 3D', 'VD: một ngôi làng có 3 căn nhà và 5 cái cây'],
  ['script', 'Viết script', 'VD: tạo hàng rào gồm 10 khối hộp'],
  ['fix', 'Quét & sửa lỗi', 'Mô tả lỗi (để trống = tự quét script hiện tại)'],
  ['translate', 'Dịch code', 'Dán code Lua / Python / C# / C++ / Java... vào đây']
];

export default function AIPanel({ script, setScript, addObjs }: { script: string; setScript: (s: string) => void; addObjs: (a: any[]) => void }) {
  const [p, setP] = useState<Provider>((localStorage.getItem('ai_provider') as Provider) || 'openai');
  const [key, setKey] = useState(localStorage.getItem('ai_key_' + p) || '');
  const [task, setTask] = useState<Task>('obj');
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const changeP = (v: Provider) => { setP(v); localStorage.setItem('ai_provider', v); setKey(localStorage.getItem('ai_key_' + v) || ''); };
  const saveKey = (v: string) => { setKey(v); localStorage.setItem('ai_key_' + p, v); };

  const run = async () => {
    if (!key) return setMsg('Hãy nhập API Key trước.');
    setBusy(true); setMsg('');
    try {
      if (task === 'obj') {
        const t = await askAI(p, key, SYS_OBJ, input);
        const m = t.match(/\[[\s\S]*\]/);
        const arr = JSON.parse(m ? m[0] : t);
        addObjs(arr); setMsg(`Đã tạo ${arr.length} vật thể.`);
      } else {
        const prompt = task === 'script' ? input
          : task === 'fix' ? `Script hiện tại:\n${script}\n\nYêu cầu: ${input || 'Quét và sửa mọi lỗi, giữ nguyên chức năng.'}`
          : `Chuyển đoạn code sau sang JavaScript chuẩn của Block Studio (dùng biến scene):\n${input}`;
        setScript(stripFence(await askAI(p, key, SYS_CODE, prompt)));
        setMsg('Đã cập nhật script ở khung bên dưới.');
      }
    } catch (e: any) { setMsg('Lỗi: ' + e.message); } finally { setBusy(false); }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <select className="inp" value={p} onChange={(e) => changeP(e.target.value as Provider)}>
          <option value="openai">OpenAI</option><option value="gemini">Gemini</option><option value="claude">Claude</option>
        </select>
        <input className="inp" type="password" placeholder="Dán API Key" value={key} onChange={(e) => saveKey(e.target.value)} />
      </div>
      <div className="flex flex-wrap gap-1">
        {TASKS.map(([id, label]) => (
          <button key={id} className={`btn !px-3 !py-1 text-xs ${task === id ? '!bg-white/35' : ''}`} onClick={() => setTask(id)}>{label}</button>
        ))}
      </div>
      <textarea className="inp h-24 font-mono" placeholder={TASKS.find((t) => t[0] === task)![2]} value={input} onChange={(e) => setInput(e.target.value)} />
      <button className="btn" disabled={busy} onClick={run}>{busy ? 'Đang xử lý…' : 'Gửi cho AI'}</button>
      {msg && <div className="text-xs text-amber-200">{msg}</div>}
      <div className="text-xs text-white/60 mt-1">Script (JavaScript, chạy một lần khi game bắt đầu, dùng mảng `scene`):</div>
      <textarea className="inp h-40 font-mono" value={script} onChange={(e) => setScript(e.target.value)} />
    </div>
  );
}
