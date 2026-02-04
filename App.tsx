
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Chess, Move } from 'chess.js';
import { GameMode, GameStatus, Color } from './types';
import { getBestMove } from './services/geminiService';
import ChessPiece from './components/ChessPiece';
import { Trophy, RefreshCw, User, Cpu, History, ChevronLeft, ChevronRight } from 'lucide-react';

const App: React.FC = () => {
  const [game, setGame] = useState(new Chess());
  const [mode, setMode] = useState<GameMode>(GameMode.PLAYER_VS_AI);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<string[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [status, setStatus] = useState<GameStatus>({
    isCheck: false,
    isCheckmate: false,
    isDraw: false,
    isStalemate: false,
    turn: 'w',
    winner: null
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  const updateGameStatus = useCallback((chessInstance: Chess) => {
    const isCheckmate = chessInstance.isCheckmate();
    const isDraw = chessInstance.isDraw();
    const isStalemate = chessInstance.isStalemate();
    const turn = chessInstance.turn();
    
    setStatus({
      isCheck: chessInstance.inCheck(),
      isCheckmate,
      isDraw,
      isStalemate,
      turn,
      winner: isCheckmate ? (turn === 'w' ? 'b' : 'w') : (isDraw || isStalemate ? 'draw' : null)
    });
    setMoveHistory(chessInstance.history());
  }, []);

  const makeMove = useCallback((move: string | { from: string; to: string; promotion?: string }) => {
    try {
      const chessCopy = new Chess(game.fen());
      const result = chessCopy.move(move);
      if (result) {
        setGame(chessCopy);
        updateGameStatus(chessCopy);
        setSelectedSquare(null);
        setPossibleMoves([]);
        return true;
      }
    } catch (e) {
      console.warn("Invalid move", e);
    }
    return false;
  }, [game, updateGameStatus]);

  // AI Logic
  useEffect(() => {
    if (mode === GameMode.PLAYER_VS_AI && status.turn === 'b' && !status.winner) {
      const handleAiMove = async () => {
        setIsAiThinking(true);
        // Add a slight delay for realism
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const bestMoveStr = await getBestMove(game.fen(), moveHistory);
        
        if (bestMoveStr) {
          const success = makeMove(bestMoveStr);
          if (!success) {
            // Fallback to a random legal move if AI fails or returns invalid SAN
            const moves = game.moves();
            if (moves.length > 0) {
              const randomMove = moves[Math.floor(Math.random() * moves.length)];
              makeMove(randomMove);
            }
          }
        } else {
           // Fallback logic
           const moves = game.moves();
           if (moves.length > 0) {
             const randomMove = moves[Math.floor(Math.random() * moves.length)];
             makeMove(randomMove);
           }
        }
        setIsAiThinking(false);
      };

      handleAiMove();
    }
  }, [status.turn, mode, game, makeMove, status.winner, moveHistory]);

  const onSquareClick = (square: string) => {
    if (status.winner || isAiThinking) return;

    // If a move is being made to a possible destination
    if (possibleMoves.includes(square) && selectedSquare) {
      // Check for promotion
      const piece = game.get(selectedSquare as any);
      const isPromotion = piece?.type === 'p' && (square[1] === '8' || square[1] === '1');
      
      makeMove({ 
        from: selectedSquare, 
        to: square, 
        promotion: isPromotion ? 'q' : undefined 
      });
      return;
    }

    // Selecting a piece
    const piece = game.get(square as any);
    if (piece && piece.color === game.turn()) {
      setSelectedSquare(square);
      const moves = game.moves({ square: square as any, verbose: true });
      setPossibleMoves(moves.map(m => m.to));
    } else {
      setSelectedSquare(null);
      setPossibleMoves([]);
    }
  };

  const resetGame = () => {
    const newGame = new Chess();
    setGame(newGame);
    updateGameStatus(newGame);
    setSelectedSquare(null);
    setPossibleMoves([]);
    setIsAiThinking(false);
  };

  const renderBoard = () => {
    const board = [];
    const rows = ['8', '7', '6', '5', '4', '3', '2', '1'];
    const cols = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

    for (const row of rows) {
      for (const col of cols) {
        const square = `${col}${row}`;
        const piece = game.get(square as any);
        const isDark = (cols.indexOf(col) + rows.indexOf(row)) % 2 === 1;
        const isSelected = selectedSquare === square;
        const isPossible = possibleMoves.includes(square);
        const isLastMove = game.history({ verbose: true }).pop()?.to === square || game.history({ verbose: true }).pop()?.from === square;

        board.push(
          <div
            key={square}
            onClick={() => onSquareClick(square)}
            className={`
              relative aspect-square flex items-center justify-center cursor-pointer transition-colors duration-200
              ${isDark ? 'bg-slate-700' : 'bg-slate-300'}
              ${isSelected ? 'ring-4 ring-yellow-400 z-10' : ''}
              ${isLastMove ? 'bg-yellow-100/30' : ''}
            `}
          >
            {/* Coordinates */}
            {col === 'a' && (
              <span className={`absolute top-0.5 left-0.5 text-[10px] font-bold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {row}
              </span>
            )}
            {row === '1' && (
              <span className={`absolute bottom-0.5 right-0.5 text-[10px] font-bold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {col}
              </span>
            )}

            {/* Move Hint */}
            {isPossible && (
              <div className={`absolute w-4 h-4 rounded-full bg-black/20 ${piece ? 'ring-4 ring-black/10 w-8 h-8' : ''}`} />
            )}

            {/* Check Highlight */}
            {status.isCheck && piece?.type === 'k' && piece.color === status.turn && (
              <div className="absolute inset-0 bg-red-500/40 animate-pulse" />
            )}

            {/* Piece */}
            {piece && (
              <div className="w-[85%] h-[85%] z-20">
                <ChessPiece type={piece.type} color={piece.color} />
              </div>
            )}
          </div>
        );
      }
    }
    return board;
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-slate-900 p-4 md:p-8">
      {/* Header */}
      <header className="w-full max-w-2xl flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg shadow-lg">
            <Trophy className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Grandmaster</h1>
            <p className="text-slate-400 text-xs uppercase tracking-widest font-semibold">Chess Engine</p>
          </div>
        </div>
        
        <button 
          onClick={resetGame}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 p-2 rounded-full transition-all active:rotate-180"
          title="Restart Game"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </header>

      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Sidebar / Left: Players & Game Stats */}
        <div className="lg:col-span-3 space-y-4 order-2 lg:order-1">
          {/* Black Player (AI or Player 2) */}
          <div className={`p-4 rounded-xl border-2 transition-all ${status.turn === 'b' ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-800 bg-slate-800/40'}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="bg-slate-700 p-2 rounded-lg">
                  {mode === GameMode.PLAYER_VS_AI ? <Cpu className="w-5 h-5 text-indigo-400" /> : <User className="w-5 h-5 text-slate-300" />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{mode === GameMode.PLAYER_VS_AI ? 'Gemini AI' : 'Opponent'}</h3>
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Black Pieces</span>
                </div>
              </div>
              {isAiThinking && (
                <div className="flex space-x-1">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                </div>
              )}
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="bg-slate-800/60 p-1 rounded-lg flex">
            <button 
              onClick={() => { setMode(GameMode.PLAYER_VS_AI); resetGame(); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-bold transition-all ${mode === GameMode.PLAYER_VS_AI ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Cpu className="w-4 h-4" /> VS AI
            </button>
            <button 
              onClick={() => { setMode(GameMode.PLAYER_VS_PLAYER); resetGame(); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-bold transition-all ${mode === GameMode.PLAYER_VS_PLAYER ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <User className="w-4 h-4" /> 2 Players
            </button>
          </div>

          {/* White Player */}
          <div className={`p-4 rounded-xl border-2 transition-all ${status.turn === 'w' ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-800 bg-slate-800/40'}`}>
            <div className="flex items-center gap-3">
              <div className="bg-slate-100 p-2 rounded-lg">
                <User className="w-5 h-5 text-slate-900" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">You</h3>
                <span className="text-[10px] text-slate-400 uppercase font-bold">White Pieces</span>
              </div>
            </div>
          </div>

          {/* Game Alerts */}
          {(status.isCheckmate || status.isDraw || status.isStalemate || status.isCheck) && (
            <div className={`p-4 rounded-xl shadow-lg border animate-in fade-in zoom-in duration-300 ${status.isCheckmate ? 'bg-red-500/20 border-red-500' : 'bg-yellow-500/20 border-yellow-500'}`}>
               <h4 className="text-sm font-bold text-white">
                {status.isCheckmate ? `CHECKMATE! ${status.winner === 'w' ? 'White' : 'Black'} wins.` : 
                 status.isCheck ? "CHECK!" : 
                 status.isStalemate ? "STALEMATE - DRAW" : 
                 "DRAW GAME"}
               </h4>
               {status.winner && <p className="text-xs text-slate-300 mt-1">Excellent performance by {status.winner === 'w' ? 'White' : 'Black'}.</p>}
            </div>
          )}
        </div>

        {/* Center: The Board */}
        <div className="lg:col-span-6 order-1 lg:order-2">
          <div className="relative p-2 md:p-4 bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
            <div className="grid grid-cols-8 border-4 border-slate-900 shadow-inner rounded-sm bg-slate-900 overflow-hidden">
              {renderBoard()}
            </div>
          </div>
        </div>

        {/* Right: History & Analysis */}
        <div className="lg:col-span-3 order-3 flex flex-col gap-4 h-full">
          <div className="bg-slate-800/40 border border-slate-800 rounded-xl overflow-hidden flex flex-col max-h-[400px] lg:max-h-none h-full">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Move History</h3>
              </div>
              <span className="text-[10px] font-bold bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">{Math.ceil(moveHistory.length / 2)} Rounds</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar" ref={scrollRef}>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                {Array.from({ length: Math.ceil(moveHistory.length / 2) }).map((_, i) => (
                  <React.Fragment key={i}>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-500 w-4">{i + 1}.</span>
                      <span className="text-sm font-medium text-slate-200 bg-slate-700/50 px-2 py-1 rounded w-full border border-slate-700/50">
                        {moveHistory[i * 2]}
                      </span>
                    </div>
                    {moveHistory[i * 2 + 1] && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-200 bg-slate-800 px-2 py-1 rounded w-full border border-slate-700/50">
                          {moveHistory[i * 2 + 1]}
                        </span>
                      </div>
                    )}
                  </React.Fragment>
                ))}
                {moveHistory.length === 0 && (
                  <div className="col-span-2 py-8 text-center">
                    <p className="text-xs text-slate-500 italic">Game started. Waiting for moves...</p>
                  </div>
                )}
              </div>
            </div>
            <div className="p-2 border-t border-slate-800 grid grid-cols-2 gap-2">
              <button className="flex items-center justify-center p-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300 transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button className="flex items-center justify-center p-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300 transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto pt-12 pb-6 text-center text-slate-500 text-xs">
        <p>© 2024 Grandmaster Chess • Powered by Gemini AI</p>
      </footer>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #475569;
        }
      `}</style>
    </div>
  );
};

export default App;
