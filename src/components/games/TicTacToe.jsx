import React from 'react';
import { useSocket } from '../../context/SocketContext';
import { motion } from 'framer-motion';

const TicTacToe = () => {
    const { gameState, makeMove, socket } = useSocket();
    const isMyTurn = gameState.currentPlayer === socket.id;

    return (
        <div className="flex flex-col items-center">
            <div className={`mb-6 text-xl font-bold px-6 py-2 rounded-full ${isMyTurn ? 'bg-indigo-500/20 text-indigo-400 animate-pulse' : 'bg-slate-800 text-slate-500'}`}>
                {isMyTurn ? "Your Turn! (X/O)" : "Opponent's Turn..."}
            </div>

            <div className="grid grid-cols-3 gap-3 bg-slate-800/50 p-3 rounded-2xl border border-white/10">
                {gameState.board.map((cell, i) => (
                    <motion.button
                        key={i}
                        whileHover={!cell && isMyTurn ? { scale: 1.05 } : {}}
                        whileTap={!cell && isMyTurn ? { scale: 0.95 } : {}}
                        onClick={() => !cell && isMyTurn && makeMove({ index: i })}
                        disabled={cell || !isMyTurn}
                        className={`w-24 h-24 sm:w-32 sm:h-32 rounded-xl flex items-center justify-center text-5xl font-bold transition-colors ${cell
                                ? cell === 'X' ? 'text-indigo-400' : 'text-pink-400'
                                : 'bg-slate-900/50 hover:bg-slate-700/50'
                            }`}
                    >
                        {cell && (
                            <motion.span
                                initial={{ scale: 0, rotate: -45 }}
                                animate={{ scale: 1, rotate: 0 }}
                            >
                                {cell}
                            </motion.span>
                        )}
                    </motion.button>
                ))}
            </div>
        </div>
    );
};

export default TicTacToe;
