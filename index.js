const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

app.get('/', (req, res) => {
    res.send('Gaming Server is running on port ' + PORT);
});

const rooms = new Map();

// Helper to generate 6-digit room code
function generateRoomCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('create_room', ({ playerName }) => {
        let roomCode = generateRoomCode();
        while (rooms.has(roomCode)) {
            roomCode = generateRoomCode();
        }

        const roomData = {
            code: roomCode,
            players: [{ id: socket.id, name: playerName, isHost: true }],
            gameStatus: 'waiting', // waiting, playing, finished
            currentGame: null,
            gameState: null
        };

        rooms.set(roomCode, roomData);
        socket.join(roomCode);
        socket.emit('room_created', roomData);
        console.log(`Room created: ${roomCode} by ${playerName}`);
    });

    socket.on('join_room', ({ roomCode, playerName }) => {
        const room = rooms.get(roomCode);

        if (!room) {
            socket.emit('error', 'Room not found');
            return;
        }

        if (room.players.length >= 4) {
            socket.emit('error', 'Room is full');
            return;
        }

        if (room.gameStatus !== 'waiting') {
            socket.emit('error', 'Game already in progress');
            return;
        }

        const newPlayer = { id: socket.id, name: playerName, isHost: false };
        room.players.push(newPlayer);
        socket.join(roomCode);

        io.to(roomCode).emit('room_updated', room);
        console.log(`${playerName} joined room ${roomCode}`);
    });

    socket.on('start_game', ({ roomCode, gameType }) => {
        const room = rooms.get(roomCode);
        if (!room || room.players[0].id !== socket.id) return;

        room.gameStatus = 'playing';
        room.currentGame = gameType;
        room.gameState = initGameState(gameType, room.players);

        io.to(roomCode).emit('game_started', {
            gameType,
            gameState: room.gameState
        });
    });

    socket.on('game_move', ({ roomCode, move }) => {
        const room = rooms.get(roomCode);
        if (!room) return;

        const newState = handleGameMove(room.currentGame, room.gameState, move, socket.id);
        if (newState) {
            room.gameState = newState;
            io.to(roomCode).emit('game_updated', room.gameState);

            if (newState.isFinished) {
                room.gameStatus = 'finished';
                io.to(roomCode).emit('game_over', newState.result);
            }
        }
    });

    socket.on('play_again', ({ roomCode }) => {
        const room = rooms.get(roomCode);
        if (!room) return;

        room.gameStatus = 'waiting';
        room.gameState = null;
        room.currentGame = null;
        io.to(roomCode).emit('reset_to_lobby', room);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        for (const [roomCode, room] of rooms.entries()) {
            const playerIndex = room.players.findIndex(p => p.id === socket.id);
            if (playerIndex !== -1) {
                room.players.splice(playerIndex, 1);

                if (room.players.length === 0) {
                    rooms.delete(roomCode);
                } else {
                    // If host left, assign new host
                    if (playerIndex === 0) {
                        room.players[0].isHost = true;
                    }
                    io.to(roomCode).emit('room_updated', room);

                    // If game was playing, reset it
                    if (room.gameStatus === 'playing') {
                        room.gameStatus = 'waiting';
                        room.currentGame = null;
                        room.gameState = null;
                        io.to(roomCode).emit('game_aborted', 'A player disconnected. Returning to lobby.');
                    }
                }
                break;
            }
        }
    });
});

function initGameState(gameType, players) {
    switch (gameType) {
        case 'tic-tac-toe':
            return {
                board: Array(9).fill(null),
                currentPlayer: players[0].id,
                turnIndex: 0,
                players: players.slice(0, 2),
                isFinished: false
            };
        case 'rock-paper-scissors':
            return {
                moves: {}, // {playerId: move}
                players: players.slice(0, 2),
                rounds: 0,
                scores: players.slice(0, 2).reduce((acc, p) => ({ ...acc, [p.id]: 0 }), {}),
                isFinished: false
            };
        case 'number-guess':
            return {
                target: Math.floor(Math.random() * 100) + 1,
                players: players,
                guesses: [],
                currentPlayer: players[0].id,
                turnIndex: 0,
                isFinished: false,
                message: 'Guess a number between 1 and 100'
            };
        case 'car-race':
            return {
                players: players.map(p => ({ ...p, progress: 0, speed: Math.random() * 2 + 1 })),
                isFinished: false,
                winner: null
            };
        default:
            return null;
    }
}

function handleGameMove(gameType, state, move, playerId) {
    if (state.isFinished) return null;

    switch (gameType) {
        case 'tic-tac-toe':
            if (playerId !== state.currentPlayer) return null;
            if (state.board[move.index]) return null;

            state.board[move.index] = state.turnIndex % 2 === 0 ? 'X' : 'O';
            state.turnIndex++;

            const winner = checkTicTacToeWinner(state.board);
            if (winner || state.turnIndex === 9) {
                state.isFinished = true;
                state.result = winner ? { winner: playerId, type: 'win' } : { type: 'draw' };
            } else {
                const nextPlayerIndex = (state.players.findIndex(p => p.id === state.currentPlayer) + 1) % state.players.length;
                state.currentPlayer = state.players[nextPlayerIndex].id;
            }
            return { ...state };

        case 'rock-paper-scissors':
            state.moves[playerId] = move.choice;
            if (Object.keys(state.moves).length === 2) {
                const p1 = state.players[0].id;
                const p2 = state.players[1].id;
                const m1 = state.moves[p1];
                const m2 = state.moves[p2];

                let roundWinner = null;
                if (m1 !== m2) {
                    if (
                        (m1 === 'rock' && m2 === 'scissors') ||
                        (m1 === 'paper' && m2 === 'rock') ||
                        (m1 === 'scissors' && m2 === 'paper')
                    ) {
                        roundWinner = p1;
                    } else {
                        roundWinner = p2;
                    }
                }

                if (roundWinner) state.scores[roundWinner]++;
                state.lastRound = { [p1]: m1, [p2]: m2, winner: roundWinner };
                state.moves = {};
                state.rounds++;

                if (state.rounds >= 3) {
                    state.isFinished = true;
                    const finalWinner = state.scores[p1] > state.scores[p2] ? p1 : (state.scores[p2] > state.scores[p1] ? p2 : null);
                    state.result = { winner: finalWinner, scores: state.scores };
                }
            }
            return { ...state };

        case 'number-guess':
            if (playerId !== state.currentPlayer) return null;
            const guess = parseInt(move.guess);
            state.guesses.push({ playerId, guess });

            if (guess === state.target) {
                state.isFinished = true;
                state.result = { winner: playerId, target: state.target };
            } else {
                state.message = guess < state.target ? 'Higher!' : 'Lower!';
                const nextPlayerIndex = (state.players.findIndex(p => p.id === state.currentPlayer) + 1) % state.players.length;
                state.currentPlayer = state.players[nextPlayerIndex].id;
            }
            return { ...state };

        case 'car-race':
            // In car race, move is a "tap" or "click" to increase progress
            const player = state.players.find(p => p.id === playerId);
            if (player) {
                player.progress += 2;
                if (player.progress >= 100) {
                    state.isFinished = true;
                    state.result = { winner: playerId };
                }
            }
            return { ...state };

        default:
            return null;
    }
}

function checkTicTacToeWinner(board) {
    const lines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];
    for (let line of lines) {
        const [a, b, c] = line;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    return null;
}

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
