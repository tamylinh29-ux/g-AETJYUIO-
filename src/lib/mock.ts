import type { Game } from '../types';
const cover = (a: string, b: string, t: string) =>
  'data:image/svg+xml;utf8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="480" height="270" fill="url(#g)"/><text x="240" y="150" font-size="44" font-family="sans-serif" fill="white" text-anchor="middle">${t}</text></svg>`);
export const MOCK_GAMES: Game[] = [
  { id: 'm1', name: 'Làng Cây Xanh', author: 'Nguyễn Minh Hoàng', players: 128, cover: cover('#34d399', '#0ea5e9', 'Làng Cây Xanh'),
    script: '', scene: [
      { id: 'a', type: 'house', pos: [0, 0, -4], color: '#f59e0b', scale: 1.5 },
      { id: 'b', type: 'tree', pos: [4, 0, 2], color: '#16a34a', scale: 1.2 },
      { id: 'c', type: 'tree', pos: [-5, 0, 3], color: '#15803d', scale: 1.6 },
      { id: 'd', type: 'car', pos: [3, 0, -6], color: '#ef4444', scale: 1 }] },
  { id: 'm2', name: 'Đua Khối Hộp', author: 'Studio Demo', players: 54, cover: cover('#f472b6', '#8b5cf6', 'Đua Khối Hộp'),
    script: 'for (let i = 0; i < 8; i++) scene.push({ id: "s" + i, type: "box", pos: [i * 3 - 10, 0, -8], color: "#fbbf24", scale: 1 });',
    scene: [{ id: 'a', type: 'car', pos: [0, 0, 0], color: '#3b82f6', scale: 1.4 }] },
  { id: 'm3', name: 'Đảo Hình Cầu', author: 'Cộng đồng', players: 9, cover: cover('#fb923c', '#e11d48', 'Đảo Hình Cầu'),
    script: '', scene: [
      { id: 'a', type: 'sphere', pos: [0, 0, 0], color: '#a78bfa', scale: 3 },
      { id: 'b', type: 'cone', pos: [5, 0, 3], color: '#22d3ee', scale: 2 }] }
];
