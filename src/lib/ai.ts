export type Provider = 'openai' | 'gemini' | 'claude';

export async function askAI(p: Provider, key: string, system: string, prompt: string): Promise<string> {
  if (p === 'openai') {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }] })
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error?.message || r.statusText);
    return j.choices[0].message.content;
  }
  if (p === 'gemini') {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }] })
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error?.message || r.statusText);
    return j.candidates[0].content.parts.map((x: any) => x.text).join('');
  }
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: 'claude-sonnet-5-5', max_tokens: 2000, system, messages: [{ role: 'user', content: prompt }] })
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || r.statusText);
  return j.content.map((x: any) => x.text || '').join('');
}

export const stripFence = (s: string) => s.replace(/```[a-zA-Z]*\n?/g, '').trim();

export const SYS_OBJ = 'Bạn là trợ lý Block Studio. Trả về DUY NHẤT một mảng JSON các vật thể 3D, không giải thích. Mỗi phần tử: {"type":"box|sphere|cone|tree|house|car|character","pos":[x,0,z],"color":"#rrggbb","scale":số}. Đặt vật thể trong khoảng x,z từ -12 đến 12.';
export const SYS_CODE = 'Bạn là trình biên dịch/sửa lỗi của Block Studio. Script là JavaScript thuần chạy MỘT LẦN khi game bắt đầu với biến toàn cục `scene` (mảng vật thể {id,type,pos:[x,y,z],color,scale}, type thuộc box|sphere|cone|tree|house|car|character). Có thể push/sửa/xóa phần tử của `scene`. Chỉ trả về code, không giải thích, không markdown.';
