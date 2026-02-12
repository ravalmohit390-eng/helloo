import React, { useState } from 'react';
import { useSocket } from '../../context/SocketContext';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';

const NumberGuess = () => {
    const { gameState, makeMove, socket } = useSocket();
    const [guess, setGuess] = useState('');
    const isMyTurn = gameState.currentPlayer === socket.id;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!guess || isNaN(guess)) return;
        makeMove({ guess });
        setGuess('');
    };

    return (
        <div className="max-w-md mx-auto space-y-8">
            <div className="text-center">
                <div className={`inline-block mb-4 px-6 py-2 rounded-full font-bold ${isMyTurn ? 'bg-indigo-500 text-white animate-glow' : 'bg-slate-800 text-slate-500'}`}>
                    {isMyTurn ? "Your Turn to Guess!" : "Waiting for other players..."}
                </div>
                <h2 className="text-3xl font-bold mb-2">Guess the Number</h2>
                <p className="text-slate-400">Between 1 and 100</p>
            </div>

            <div className="glass-card bg-black/30 text-center py-6 min-h-[100px] flex items-center justify-center">
                <motion.p
                    key={gameState.message}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-2xl font-bold text-indigo-400"
                >
                    {gameState.message}
                </motion.p>
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                    type="number"
                    min="1"
                    max="100"
                    value={guess}
                    onChange={(e) => setGuess(e.target.value)}
                    disabled={!isMyTurn}
                    placeholder="Enter number..."
                    className="flex-1 text-xl py-4"
                />
                <button
                    type="submit"
                    disabled={!isMyTurn || !guess}
                    className="primary-button px-8"
                >
                    <Search size={24} />
                </button>
            </form>

            <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-500 uppercase">Recent Guesses</h3>
                <div className="flex flex-wrap gap-2">
                    {gameState.guesses.slice(-10).reverse().map((g, i) => (
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            key={i}
                            className={`px-4 py-2 rounded-lg font-bold border ${g.playerId === socket.id ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400' : 'bg-white/5 border-white/10 text-slate-400'}`}
                        >
                            {g.guess}
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default NumberGuess;
