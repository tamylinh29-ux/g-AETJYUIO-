import { motion } from 'framer-motion';
import type { Game } from '../types';

export default function Launcher({ games, onPlay }: { games: Game[]; onPlay: (g: Game) => void }) {
  return (
    <div className="h-full overflow-y-auto p-4 sm:p-8">
      <h2 className="text-2xl font-bold mb-4">Kho game</h2>
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {games.map((g) => (
          <motion.div key={g.id} layout initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            className="glass rounded-3xl overflow-hidden flex flex-col">
            <img src={g.cover} alt={g.name} className="aspect-video w-full object-cover" />
            <div className="p-4 flex flex-col gap-1 flex-1">
              <div className="font-semibold text-lg">{g.name}</div>
              <div className="text-sm text-white/70">Tác giả: {g.author}</div>
              <div className="text-sm text-emerald-300">● {g.players} người đang chơi</div>
              <button className="btn mt-3" onClick={() => onPlay(g)}>Chơi ngay</button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
