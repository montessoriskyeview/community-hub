import { createChess } from './create-game';

export type AttemptGrade = 'correct' | 'legal-other' | 'illegal';

export interface ISquarePiece {
  color: 'w' | 'b';
  type: string;
}

/**
 * The board for a list of moves. Pieces are keyed by square name, so the
 * diagram and the move that named the square are the same position.
 */
export interface IBoardPosition {
  fen: string;
  turn: 'w' | 'b';
  squares: Record<string, ISquarePiece>;
  lastSquares: string[];
}

/**
 * Collapse castling and piece-letter case so typed moves can be compared.
 */
export function normalizeSan(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, '');
  if (/^(o-o-o|0-0-0)$/i.test(trimmed)) {
    return 'O-O-O';
  }
  if (/^(o-o|0-0)$/i.test(trimmed)) {
    return 'O-O';
  }

  const pieceMove = trimmed.match(
    /^([nbrqk])([a-h1-8]?)(x?)([a-h][1-8])(=[nbrq])?([+#]?)$/i
  );
  if (pieceMove) {
    const [, piece, hint, capture, target, promotion, check] = pieceMove;
    return (
      piece.toUpperCase() +
      hint +
      capture.toLowerCase() +
      target.toLowerCase() +
      (promotion ? promotion.toUpperCase() : '') +
      check
    );
  }

  const pawnMove = trimmed.match(/^([a-h])(x?)([a-h][1-8])(=[nbrq])?([+#]?)$/i);
  if (pawnMove) {
    const [, file, capture, target, promotion, check] = pawnMove;
    return (
      file.toLowerCase() +
      capture.toLowerCase() +
      target.toLowerCase() +
      (promotion ? '=' + promotion.charAt(1).toUpperCase() : '') +
      check
    );
  }

  const quietPawn = trimmed.match(/^([a-h][1-8])([+#]?)$/i);
  if (quietPawn) {
    return quietPawn[1].toLowerCase() + quietPawn[2];
  }

  return trimmed;
}

export function positionAfter(moves: string[]): IBoardPosition {
  const chess = createChess();
  let lastSquares: string[] = [];

  moves.forEach(san => {
    const played = chess.move(san);
    if (!played) {
      throw new Error(`Illegal repertoire move: ${san}`);
    }
    lastSquares = [played.from, played.to];
  });

  const squares: Record<string, ISquarePiece> = {};
  chess.board().forEach((rank, rankIndex) => {
    rank.forEach((piece, fileIndex) => {
      if (!piece) {
        return;
      }
      const square = `${String.fromCharCode(97 + fileIndex)}${8 - rankIndex}`;
      squares[square] = {
        color: piece.color === 'w' ? 'w' : 'b',
        type: piece.type,
      };
    });
  });

  return { fen: chess.fen(), turn: chess.turn(), squares, lastSquares };
}

/** Algebraic notation for a piece moved from one square to another, or null if that drop is illegal. */
export function sanForDrop(fen: string, from: string, to: string): string | null {
  const played = createChess(fen).move({ from, to, promotion: 'q' });
  return played ? played.san : null;
}

/** Squares a piece on `from` can move to, including captures. */
export function legalDestinations(fen: string, from: string): string[] {
  return createChess(fen)
    .moves({ square: from, verbose: true })
    .map(move => move.to);
}

export function userPlyIndexes(moves: string[], side: 'white' | 'black'): number[] {
  return moves.reduce<number[]>((indexes, _move, index) => {
    const isUserMove =
      side === 'white' ? index % 2 === 0 : index % 2 === 1;
    if (isUserMove) {
      indexes.push(index);
    }
    return indexes;
  }, []);
}

/**
 * Grade a typed move against the repertoire move in this position.
 * A different legal move is reported separately so the UI does not call it illegal.
 */
export function gradeAttempt(
  fen: string,
  attempt: string,
  expectedSan: string
): AttemptGrade {
  const normalized = normalizeSan(attempt);
  if (!normalized) {
    return 'illegal';
  }

  const expectedGame = createChess(fen);
  const expected = expectedGame.move(expectedSan);
  if (!expected) {
    return 'illegal';
  }

  const game = createChess(fen);
  const played = game.move(normalized) || game.move(normalized, { sloppy: true });
  if (!played) {
    return 'illegal';
  }

  if (played.from === expected.from && played.to === expected.to) {
    return 'correct';
  }

  return 'legal-other';
}

export function formatMoveList(moves: string[], upTo: number): string {
  const shown = moves.slice(0, upTo);
  const pairs: string[] = [];

  for (let index = 0; index < shown.length; index += 2) {
    const moveNumber = index / 2 + 1;
    const white = shown[index];
    const black = shown[index + 1];
    pairs.push(black ? `${moveNumber}. ${white} ${black}` : `${moveNumber}. ${white}`);
  }

  return pairs.join(' ');
}
