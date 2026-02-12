import React from 'react';
import { useSocket } from '../context/SocketContext';
import TicTacToe from './games/TicTacToe';
import RockPaperScissors from './games/RockPaperScissors';
import NumberGuess from './games/NumberGuess';
import CarRace from './games/CarRace';
import { RefreshCw, Home, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

const GameView = () => {
    const { room, gameState, socket, playAgain } = useSocket();

    if (!gameState) return <div className="text-center py-20"><div className="loading-spinner mx-auto mb-4"></div>Initializing game...</div>;

    const renderGame = () => {
        switch (room.currentGame) {
            case 'tic-tac-toe': return <TicTacToe />;
            case 'rock-paper-scissors': return <RockPaperScissors />;
            case 'number-guess': return <NumberGuess />;
            case 'car-race': return <CarRace />;
            default: return null;
        }
    };

    const isWinner = gameState.result?.winner === socket.id;

    if (gameState.isFinished) {
        if (isWinner) confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });

        return (
            <div className="glass-card text-center py-10 animate-in fade-in zoom-in duration-300">
                <div className="mb-6 inline-block p-6 rounded-full bg-indigo-500/20 text-indigo-400">
                    <Award size={64} />
                </div>
                <h2 className="text-4xl font-bold mb-2">
                    {gameState.result?.type === 'draw' ? "It's a Draw!" : isWinner ? 'You Won! 🎉' : 'Game Over!'}
                </h2>

                {gameState.result?.winner && !isWinner && (
                    <p className="text-slate-400 text-xl mb-8">
                        Winner: <span className="text-white font-bold">{room.players.find(p => p.id === gameState.result.winner)?.name}</span>
                    </p>
                )}

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button onClick={playAgain} className="primary-button flex items-center justify-center gap-2 px-8">
                        <RefreshCw size={20} /> Play Again
                    </button>
                    <button onClick={() => window.location.reload()} className="secondary-button flex items-center justify-center gap-2 px-8">
                        <Home size={20} /> Back to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between glass-card py-4 px-6 mb-4">
                <div>
                    <span className="text-sm text-slate-500 block uppercase tracking-wider font-bold">Game</span>
                    <span className="text-xl font-bold text-indigo-400 capitalize">{room.currentGame.replace(/-/g, ' ')}</span>
                </div>
                <div className="text-right">
                    <span className="text-sm text-slate-500 block uppercase tracking-wider font-bold">Opponent</span>
                    <span className="text-xl font-bold text-pink-400">
                        {room.players.length > 1 ? room.players.find(p => p.id !== socket.id)?.name : 'Waiting...'}
                    </span>
                </div>
            </div>

            <div className="min-h-[400px]">
                {renderGame()}
            </div>
        </div>
    );
};

export default GameView;
