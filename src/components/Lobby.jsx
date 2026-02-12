import React, { useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { Users, Play, Copy, Check } from 'lucide-react';

const Lobby = () => {
    const { room, socket, startGame } = useSocket();
    const [copied, setCopied] = useState(false);
    const isHost = room.players[0].id === socket.id;

    const copyCode = () => {
        navigator.clipboard.writeText(room.code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const gameOptions = [
        { id: 'tic-tac-toe', name: 'Tic Tac Toe', min: 2, max: 2, icon: '❌' },
        { id: 'rock-paper-scissors', name: 'Rock Paper Scissors', min: 2, max: 2, icon: '✊' },
        { id: 'number-guess', name: 'Number Guess', min: 2, max: 4, icon: '🔢' },
        { id: 'car-race', name: 'Car Race', min: 2, max: 4, icon: '🏎️' },
    ];

    return (
        <div className="space-y-6">
            <div className="glass-card flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl text-slate-400 mb-1">Room Code</h2>
                    <div className="flex items-center gap-3">
                        <span className="text-4xl font-bold tracking-widest text-indigo-400">{room.code}</span>
                        <button onClick={copyCode} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                            {copied ? <Check size={20} className="text-green-400" /> : <Copy size={20} />}
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-4 bg-black/20 p-4 rounded-xl">
                    <Users className="text-pink-400" />
                    <div className="flex -space-x-2">
                        {room.players.map((p, i) => (
                            <div key={p.id} className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 border-2 border-slate-800 flex items-center justify-center font-bold text-sm" title={p.name}>
                                {p.name[0].toUpperCase()}
                            </div>
                        ))}
                    </div>
                    <span className="text-slate-300 font-semibold">{room.players.length}/4 Players</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {gameOptions.map((game) => {
                    const canStart = room.players.length >= game.min && room.players.length <= game.max;
                    return (
                        <div key={game.id} className={`glass-card relative group transition-all ${canStart ? 'hover:border-indigo-500/50' : 'opacity-60'}`}>
                            <div className="text-4xl mb-3">{game.icon}</div>
                            <h3 className="text-xl font-bold mb-1">{game.name}</h3>
                            <p className="text-sm text-slate-500 mb-4">{game.min}-{game.max} Players Required</p>

                            {isHost ? (
                                <div className="space-y-2">
                                    <button
                                        disabled={!canStart}
                                        onClick={() => startGame(game.id)}
                                        className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${canStart
                                            ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                                            : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                                            }`}
                                    >
                                        <Play size={18} fill="currentColor" /> Start Game
                                    </button>
                                    {!canStart && (
                                        <p className="text-[10px] text-center text-pink-400 font-semibold animate-pulse">
                                            Waiting for {game.min - room.players.length} more player(s)
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <div className="py-3 text-center text-slate-400 italic text-sm">
                                    Waiting for host to start...
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Lobby;
