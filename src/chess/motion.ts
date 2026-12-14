import { createChess } from './create-game';

export interface ISquareShift {
  dx: number;
  dy: number;
}

export interface IGhostPiece {
  square: string;
  color: 'w' | 'b';
  type: string;
}

/** A piece travel for one ply. Shifts are in squares, with positive x to the right and positive y down. */
export interface IMoveTravel {
  shifts: Record<string, ISquareShift>;
  ghosts: IGhostPiece[];
  appear: string[];
}

export type MoveStep = 'forward' | 'back' | 'jump' | 'same';

const MAX_ANIMATED_PLIES = 2;

export function moveStep(current: string[], target: string[]): MoveStep {
  if (
    current.length === target.length &&
    current.every((move, index) => move === target[index])
  ) {
    return 'same';
  }

  if (
    target.length > current.length &&
    current.every((move, index) => move === target[index])
  ) {
    return target.length - current.length <= MAX_ANIMATED_PLIES ? 'forward' : 'jump';
  }

  if (
    current.length > target.length &&
    target.every((move, index) => move === current[index])
  ) {
    return current.length - target.length <= MAX_ANIMATED_PLIES ? 'back' : 'jump';
  }

  return 'jump';
}

export function squarePoint(
  square: string,
  orientation: 'white' | 'black'
): { x: number; y: number } {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  if (orientation === 'white') {
    return { x: file, y: 7 - rank };
  }
  return { x: 7 - file, y: rank };
}

/**
 * Describe how pieces should slide into `priorMoves` plus `san`.
 * Forward renders the piece on its destination and starts it on the origin.
 * Backward renders the earlier square and starts the piece where it just was.
 */
export function travelForMove(
  priorMoves: string[],
  san: string,
  orientation: 'white' | 'black',
  direction: 'forward' | 'back'
): IMoveTravel | null {
  const chess = createChess();
  for (const move of priorMoves) {
    if (!chess.move(move)) {
      return null;
    }
  }

  const played = chess.move(san);
  if (!played) {
    return null;
  }

  const shifts: Record<string, ISquareShift> = {};
  const place = (visualStart: string, renderedAt: string) => {
    const start = squarePoint(visualStart, orientation);
    const rendered = squarePoint(renderedAt, orientation);
    shifts[renderedAt] = {
      dx: start.x - rendered.x,
      dy: start.y - rendered.y,
    };
  };

  if (direction === 'forward') {
    place(played.from, played.to);
  } else {
    place(played.to, played.from);
  }

  const rank = played.from[1];
  if (played.flags.includes('k') || played.flags.includes('q')) {
    const kingside = played.flags.includes('k');
    const rookFrom = `${kingside ? 'h' : 'a'}${rank}`;
    const rookTo = `${kingside ? 'f' : 'd'}${rank}`;
    if (direction === 'forward') {
      place(rookFrom, rookTo);
    } else {
      place(rookTo, rookFrom);
    }
  }

  const ghosts: IGhostPiece[] = [];
  const appear: string[] = [];
  if (played.captured) {
    const captureSquare = played.flags.includes('e')
      ? `${played.to[0]}${played.from[1]}`
      : played.to;
    if (direction === 'forward') {
      ghosts.push({
        square: captureSquare,
        color: played.color === 'w' ? 'b' : 'w',
        type: played.captured,
      });
    } else {
      appear.push(captureSquare);
    }
  }

  return { shifts, ghosts, appear };
}
