import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [room, setRoom] = useState(null);
    const [playerName, setPlayerName] = useState('');
    const [gameState, setGameState] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';
        console.log('Connecting to socket server at:', backendUrl);

        const newSocket = io(backendUrl);
        setSocket(newSocket);

        newSocket.on('connect', () => console.log('Successfully connected to socket server'));
        newSocket.on('connect_error', (err) => console.error('Socket connection error:', err));

        newSocket.on('room_created', (data) => {
            console.log('Room created:', data.code);
            setRoom(data);
        });

        newSocket.on('room_updated', (data) => {
            console.log('Room updated:', data);
            setRoom(data);
        });

        newSocket.on('game_started', (data) => {
            console.log('Game started:', data.gameType);
            setGameState(data.gameState);
            setRoom(prev => ({ ...prev, gameStatus: 'playing', currentGame: data.gameType }));
        });

        newSocket.on('game_updated', (state) => setGameState(state));

        newSocket.on('game_over', (result) => {
            console.log('Game over:', result);
            setGameState(prev => ({ ...prev, isFinished: true, result }));
            setRoom(prev => ({ ...prev, gameStatus: 'finished' }));
        });

        newSocket.on('reset_to_lobby', (data) => {
            setRoom(data);
            setGameState(null);
        });

        newSocket.on('error', (msg) => {
            console.error('Server error:', msg);
            setError(msg);
            setTimeout(() => setError(null), 5000);
        });

        newSocket.on('game_aborted', (msg) => {
            alert(msg);
            setGameState(null);
        });

        return () => newSocket.close();
    }, []);

    const createRoom = (name) => {
        if (!socket) return;
        setPlayerName(name);
        socket.emit('create_room', { playerName: name });
    };

    const joinRoom = (code, name) => {
        if (!socket) return;
        setPlayerName(name);
        socket.emit('join_room', { roomCode: code, playerName: name });
    };

    const startGame = (gameType) => {
        if (!socket || !room) return;
        socket.emit('start_game', { roomCode: room.code, gameType });
    };

    const makeMove = (move) => {
        if (!socket || !room) return;
        socket.emit('game_move', { roomCode: room.code, move });
    };

    const playAgain = () => {
        if (!socket || !room) return;
        socket.emit('play_again', { roomCode: room.code });
    };

    return (
        <SocketContext.Provider value={{
            socket, room, playerName, gameState, error, setError,
            createRoom, joinRoom, startGame, makeMove, playAgain
        }}>
            {children}
        </SocketContext.Provider>
    );
};
