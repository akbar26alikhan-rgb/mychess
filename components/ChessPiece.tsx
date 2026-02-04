
import React from 'react';
import { PieceType, Color } from '../types';

interface ChessPieceProps {
  type: PieceType;
  color: Color;
  className?: string;
}

const ChessPiece: React.FC<ChessPieceProps> = ({ type, color, className = "" }) => {
  const isWhite = color === 'w';
  
  // High-quality SVG paths for pieces
  // Fix: Explicitly use React.ReactElement instead of the global JSX namespace
  const pieces: Record<PieceType, React.ReactElement> = {
    p: (
      <path
        d="M12 20v-4M9 20h6M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 10c-2.5 0-4 2-4 4.5s1.5 3.5 4 3.5 4-1 4-3.5S14.5 10 12 10Z"
        fill={isWhite ? "#fff" : "#000"}
        stroke={isWhite ? "#000" : "#fff"}
        strokeWidth="1.5"
      />
    ),
    r: (
      <path
        d="M8 20h8v-3H8v3ZM9 17v-7h6v7M8 6h2V4h2v2h2V4h2v2h2v4H8V6Z"
        fill={isWhite ? "#fff" : "#000"}
        stroke={isWhite ? "#000" : "#fff"}
        strokeWidth="1.5"
      />
    ),
    n: (
      <path
        d="m9 20 1-3.5C8.5 15 7 13 7 11c0-4 3-7 5-7s2 1 2 2c0 1-1 1.5-1 3.5 0 2 2 3 3.5 4.5l-2.5 6H9Z"
        fill={isWhite ? "#fff" : "#000"}
        stroke={isWhite ? "#000" : "#fff"}
        strokeWidth="1.5"
      />
    ),
    b: (
      <path
        d="M12 20v-3M9 20h6M12 4c-2 0-3 2-3 4.5s1 4.5 3 4.5 3-2 3-4.5S14 4 12 4ZM12 13c-2 0-3.5 1.5-3.5 3.5s1.5 1.5 3.5 1.5 3.5.5 3.5-1.5S14 13 12 13Z"
        fill={isWhite ? "#fff" : "#000"}
        stroke={isWhite ? "#000" : "#fff"}
        strokeWidth="1.5"
      />
    ),
    q: (
      <path
        d="M12 20v-3M8 20h8M12 17c-3 0-5-2-5-5s2-5 5-5 5 2 5 5-2 5-5 5ZM7 7l-2-3 2 1 2-1 3 3 3-3 2 1 2-1-2 3M12 7V4"
        fill={isWhite ? "#fff" : "#000"}
        stroke={isWhite ? "#000" : "#fff"}
        strokeWidth="1.5"
      />
    ),
    k: (
      <path
        d="M12 20v-3M8 20h8M12 17c-3 0-5-2-5-5.5s2-5.5 5-5.5 5 2 5 5.5-2 5.5-5 5.5ZM12 6V3M10 4h4M7 9l-2-2 2 1 2-1 3 2 3-2 2 1 2-1-2 2"
        fill={isWhite ? "#fff" : "#000"}
        stroke={isWhite ? "#000" : "#fff"}
        strokeWidth="1.5"
      />
    )
  };

  return (
    <svg 
      viewBox="0 0 24 24" 
      className={`w-full h-full drop-shadow-md transition-transform active:scale-110 ${className}`}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      {pieces[type]}
    </svg>
  );
};

export default ChessPiece;
