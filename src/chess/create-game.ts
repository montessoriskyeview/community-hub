import type { Chess } from 'chess.js';

interface ChessModule {
  Chess: new (fen?: string) => Chess;
}

const isConstructor = (
  value: unknown
): value is new (fen?: string) => Chess => typeof value === 'function';

/**
 * Load chess.js through require. Its constructor is assigned at runtime
 * (`exports.Chess = Chess`), which the bundler drops from a named import.
 */
export function createChess(fen?: string): Chess {
  const loaded = require('chess.js') as ChessModule | (new (fen?: string) => Chess);
  const Ctor = isConstructor(loaded)
    ? loaded
    : isConstructor(loaded.Chess)
      ? loaded.Chess
      : undefined;

  if (!Ctor) {
    throw new Error('chess.js did not load');
  }

  return fen ? new Ctor(fen) : new Ctor();
}
