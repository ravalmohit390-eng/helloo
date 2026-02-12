import React, { useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { User, Hash, Plus, ArrowRight } from 'lucide-react';

const JoinRoom = () => {
    const [name, setName] = useState('');
    const [code, setCode] = useState('');
    const { createRoom, joinRoom, error, setError } = useSocket();

    const handleCreate = () => {
        if (!name) return setError('Please enter your name');
        createRoom(name);
    };

    const handleJoin = () => {
        if (!name) return setError('Please enter your name');
        if (!code) return setError('Please enter room code');
        joinRoom(code, name);
    };

    return (
        <div className="flex flex-col md:flex-row gap-6 w-full">
            <div className="glass-card flex-1">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <Plus className="text-indigo-400" /> Create Room
                </h2>
                <div className="space-y-4">
                    <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Your Name"
                            className="w-full pl-12"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <button onClick={handleCreate} className="primary-button w-full flex items-center justify-center gap-2">
                        Create New Room <ArrowRight size={18} />
                    </button>
                </div>
            </div>

            <div className="glass-card flex-1">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <Hash className="text-pink-400" /> Join Room
                </h2>
                <div className="space-y-4">
                    {!name && (
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Your Name"
                                className="w-full pl-12"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                    )}
                    <div className="relative">
                        <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="6-Digit Code"
                            maxLength={6}
                            className="w-full pl-12"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                        />
                    </div>
                    <button onClick={handleJoin} className="secondary-button w-full flex items-center justify-center gap-2">
                        Join Existing Room <ArrowRight size={18} />
                    </button>
                </div>
            </div>

            {error && (
                <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-red-500/90 text-white px-6 py-3 rounded-full border border-red-400 backdrop-blur-md">
                    {error}
                    <button onClick={() => setError(null)} className="ml-4 font-bold">×</button>
                </div>
            )}
        </div>
    );
};

export default JoinRoom;
