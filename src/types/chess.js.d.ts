declare module 'chess.js' {
  interface ChessMove {
    color: string;
    from: string;
    to: string;
    flags: string;
    piece: string;
    san: string;
    captured?: string;
    promotion?: string;
  }

  interface ChessPiece {
    type: string;
    color: string;
  }

  interface ChessVerboseMove {
    from: string;
    to: string;
    san: string;
  }

  export class Chess {
    constructor(fen?: string);
    board(): (ChessPiece | null)[][];
    fen(): string;
    move(san: string, options?: { sloppy?: boolean }): ChessMove | null;
    move(move: { from: string; to: string; promotion?: string }): ChessMove | null;
    moves(options?: { square?: string; verbose?: false }): string[];
    moves(options: { square?: string; verbose: true }): ChessVerboseMove[];
    turn(): 'w' | 'b';
    undo(): ChessMove | null;
  }
}
