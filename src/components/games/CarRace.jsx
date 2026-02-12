import React from 'react';
import { useSocket } from '../../context/SocketContext';
import { motion } from 'framer-motion';
import { Flag } from 'lucide-react';

const CarRace = () => {
    const { gameState, makeMove, socket } = useSocket();

    const handleTap = () => {
        makeMove({ action: 'tap' });
    };

    return (
        <div className="space-y-12">
            <div className="text-center">
                <h2 className="text-3xl font-bold mb-2">Finger Sprint! 🏎️</h2>
                <p className="text-slate-400">Click or Tap as fast as you can to reach the finish line!</p>
            </div>

            <div className="space-y-10 bg-black/20 p-8 rounded-3xl border border-white/5 relative overflow-hidden">
                <div className="absolute right-20 top-0 bottom-0 w-8 border-r-4 border-dashed border-white/20 flex flex-col justify-between py-4 opacity-50">
                    <Flag className="text-white" />
                    <Flag className="text-white" />
                    <Flag className="text-white" />
                </div>

                {gameState.players.map((p, i) => (
                    <div key={p.id} className="relative h-12">
                        <div className="absolute inset-0 bg-slate-800/30 rounded-full h-2 top-1/2 -translate-y-1/2" />

                        <motion.div
                            className="absolute top-0 bottom-0 flex items-center gap-3 transition-all duration-200"
                            style={{ left: `${p.progress}%`, transform: 'translateX(-100%)' }}
                        >
                            <span className={`text-xs font-bold px-2 py-0.5 rounded bg-black/50 ${p.id === socket.id ? 'text-indigo-400 border border-indigo-400/30' : 'text-slate-500'}`}>
                                {p.id === socket.id ? 'YOU' : p.name}
                            </span>
                            <div className="text-4xl filter drop-shadow-md">
                                {['🏎️', '🏎️', '🏎️', '🏎️'][i]}
                            </div>
                        </motion.div>
                    </div>
                ))}
            </div>

            <div className="flex justify-center pt-8">
                <button
                    onMouseDown={handleTap}
                    className="w-48 h-48 rounded-full bg-gradient-to-tr from-indigo-600 to-pink-500 p-1 group active:scale-95 transition-transform"
                >
                    <div className="w-full h-full rounded-full bg-slate-900 flex flex-col items-center justify-center gap-2 group-hover:bg-slate-800 transition-colors">
                        <span className="text-4xl">👆</span>
                        <span className="font-bold text-xl uppercase tracking-widest text-indigo-400 group-active:text-white">TAP!</span>
                    </div>
                </button>
            </div>
        </div>
    );
};

export default CarRace;
