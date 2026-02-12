import React from 'react';
import { useSocket } from './context/SocketContext';
import JoinRoom from './components/JoinRoom';
import Lobby from './components/Lobby';
import GameView from './components/GameView';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
    const { room, gameState } = useSocket();

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            <header className="mb-8 text-center">
                <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-pink-500 mb-2">
                    GamerNexus
                </h1>
                <p className="text-slate-400">The Ultimate Multiplayer Game Hub</p>
            </header>

            <main className="w-full max-w-4xl">
                <AnimatePresence mode="wait">
                    {!room ? (
                        <motion.div
                            key="join"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                        >
                            <JoinRoom />
                        </motion.div>
                    ) : room.gameStatus === 'waiting' ? (
                        <motion.div
                            key="lobby"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.1 }}
                        >
                            <Lobby />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="game"
                            initial={{ opacity: 0, x: 100 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -100 }}
                            className="w-full"
                        >
                            <GameView />
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            <footer className="mt-12 text-slate-500 text-sm">
                Connect with friends and play anytime.
            </footer>
        </div>
    );
}

export default App;
