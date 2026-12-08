import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Welcome from './components/Welcome';
import Launcher from './components/Launcher';
import Studio from './components/Studio';
import GamePlayer from './components/GamePlayer';
import { supabase } from './lib/supabase';
import { MOCK_GAMES } from './lib/mock';
import type { Game } from './types';

const VERSION = '1.0.0';

export default function App() {
  // Màn hình Founder Edition chỉ hiện ở v1.0.0 khi mở lần đầu
  const [welcome, setWelcome] = useState(() => localStorage.getItem('app_version') !== VERSION);
  const [mode, setMode] = useState<'launcher' | 'studio'>('launcher');
  const [games, setGames] = useState<Game[]>(MOCK_GAMES);
  const [playing, setPlaying] = useState<Game | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.from('games').select('*').order('created_at', { ascending: false }).then(({ data }) => {
      if (data?.length) setGames([...(data as Game[]), ...MOCK_GAMES]);
    });
    // Realtime: game mới đăng xuất hiện trên mọi thiết bị mà không cần tải lại
    const ch = supabase.channel('games-rt')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'games' },
        (p) => setGames((g) => [p.new as Game, ...g.filter((x) => x.id !== (p.new as Game).id)]))
      .subscribe();
    return () => { supabase!.removeChannel(ch); };
  }, []);

  const publish = async (g: Omit<Game, 'id'>) => {
    if (supabase) {
      const { error } = await supabase.from('games').insert(g);
      if (error) { alert(error.message); return false; }
    } else setGames((x) => [{ ...g, id: crypto.randomUUID() }, ...x]);
    setMode('launcher');
    return true;
  };

  return (
    <div className="h-full flex flex-col bg-[radial-gradient(ellipse_at_top,#1e2a5a,#05060f_70%)]" style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <header className="glass m-3 mb-0 rounded-3xl px-4 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-300 to-fuchsia-400 grid place-items-center">B</span>
          <span className="hidden sm:inline">Block Launcher</span>
        </div>
        <div className="flex gap-2">
          <button className={`btn ${mode === 'launcher' ? '!bg-white/35' : ''}`} onClick={() => setMode('launcher')}>Launcher</button>
          <button className={`btn ${mode === 'studio' ? '!bg-white/35' : ''}`} onClick={() => setMode('studio')}>Block Studio</button>
        </div>
      </header>
      <main className="flex-1 min-h-0">
        {mode === 'launcher' ? <Launcher games={games} onPlay={setPlaying} /> : <Studio onPublish={publish} />}
      </main>
      {playing && <GamePlayer game={playing} onExit={() => setPlaying(null)} />}
      <AnimatePresence>
        {welcome && <Welcome onEnter={() => { localStorage.setItem('app_version', VERSION); setWelcome(false); }} />}
      </AnimatePresence>
    </div>
  );
}
