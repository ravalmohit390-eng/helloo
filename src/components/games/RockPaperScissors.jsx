import React, { useState } from 'react';
import { useSocket } from '../../context/SocketContext';
import { motion, AnimatePresence } from 'framer-motion';

const choices = [
    { id: 'rock', icon: '✊', label: 'Rock' },
    { id: 'paper', icon: '✋', label: 'Paper' },
    { id: 'scissors', icon: '✌️', label: 'Scissors' }
];

const RockPaperScissors = () => {
    const { gameState, makeMove, socket } = useSocket();
    const [selected, setSelected] = useState(null);

    const hasMoved = !!gameState.moves[socket.id];
    const roundResult = gameState.lastRound;

    const handleChoice = (id) => {
        setSelected(id);
        makeMove({ choice: id });
    };

    return (
        <div className="max-w-xl mx-auto text-center space-y-8">
            <div className="flex justify-around items-center glass-card py-6">
                {gameState.players.map(p => (
                    <div key={p.id} className="text-center">
                        <div className="text-sm text-slate-500 uppercase font-bold mb-1">{p.name === socket.id ? 'You' : p.name}</div>
                        <div className="text-3xl font-bold text-indigo-400">{gameState.scores[p.id]}</div>
                    </div>
                ))}
                <div className="h-12 w-px bg-white/10" />
                <div className="text-center">
                    <div className="text-sm text-slate-500 uppercase font-bold mb-1">Round</div>
                    <div className="text-3xl font-bold">{gameState.rounds + 1}/3</div>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {roundResult && !hasMoved && (
                    <motion.div
                        key="result"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="p-6 bg-indigo-500/10 rounded-2xl border border-indigo-500/20"
                    >
                        <div className="text-2xl font-bold mb-4">
                            {roundResult.winner === socket.id ? 'You won the round! 🎉' : roundResult.winner === null ? "It's a draw!" : 'Opponent won the round!'}
                        </div>
                        <div className="flex justify-center gap-12 text-5xl">
                            <div className="flex flex-col items-center gap-2">
                                <span>{choices.find(c => c.id === roundResult[socket.id])?.icon}</span>
                                <span className="text-xs text-slate-500">You</span>
                            </div>
                            <div className="flex flex-col items-center gap-2">
                                <span>{choices.find(c => c.id === roundResult[gameState.players.find(p => p.id !== socket.id).id])?.icon}</span>
                                <span className="text-xs text-slate-500">Opponent</span>
                            </div>
                        </div>
                    </motion.div>
                )}

                {!hasMoved ? (
                    <motion.div
                        key="choices"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex justify-center gap-4"
                    >
                        {choices.map((choice) => (
                            <button
                                key={choice.id}
                                onClick={() => handleChoice(choice.id)}
                                className="group flex flex-col items-center gap-3 p-6 glass-card hover:border-indigo-500/50 transition-all flex-1"
                            >
                                <span className="text-6xl group-hover:scale-125 transition-transform">{choice.icon}</span>
                                <span className="font-bold">{choice.label}</span>
                            </button>
                        ))}
                    </motion.div>
                ) : (
                    <motion.div
                        key="waiting"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-10"
                    >
                        <div className="loading-spinner mx-auto mb-4"></div>
                        <p className="text-xl text-slate-400">Waiting for opponent...</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default RockPaperScissors;
