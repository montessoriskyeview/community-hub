import { createChess } from './create-game';
import {
  gradeAttempt,
  legalDestinations,
  normalizeSan,
  positionAfter,
  sanForDrop,
  userPlyIndexes,
} from './moves';
import { OPENING_LINES } from './repertoire';

describe('opening repertoire', () => {
  it('plays every line with legal moves for the right side', () => {
    OPENING_LINES.forEach(line => {
      const chess = createChess();
      line.moves.forEach((san, index) => {
        expect(chess.turn()).toBe(index % 2 === 0 ? 'w' : 'b');
        const played = chess.move(san);
        if (!played) {
          throw new Error(`${line.id} is illegal at move ${index + 1}: ${san}`);
        }
      });
    });
  });

  it('gives every line at least one move to recall', () => {
    OPENING_LINES.forEach(line => {
      expect(userPlyIndexes(line.moves, line.side).length).toBeGreaterThan(0);
      expect(() => positionAfter(line.moves)).not.toThrow();
    });
  });

  it('explains every move, including the one the user has to find', () => {
    OPENING_LINES.forEach(line => {
      expect(line.why).toHaveLength(line.moves.length);
      line.why.forEach(reason => {
        expect(reason.trim().length).toBeGreaterThan(0);
      });
    });
  });

  it('uses unique ids', () => {
    const ids = OPENING_LINES.map(line => line.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('move grading', () => {
  it('normalizes castling and piece case', () => {
    expect(normalizeSan('o-o')).toBe('O-O');
    expect(normalizeSan('0-0')).toBe('O-O');
    expect(normalizeSan('nf3')).toBe('Nf3');
    expect(normalizeSan('exd5')).toBe('exd5');
  });

  it('accepts the repertoire move and rejects a different legal move', () => {
    const start = createChess().fen();
    expect(gradeAttempt(start, 'e4', 'e4')).toBe('correct');
    expect(gradeAttempt(start, 'e3', 'e4')).toBe('legal-other');
    expect(gradeAttempt(start, 'e5', 'e4')).toBe('illegal');
    expect(gradeAttempt(start, '', 'e4')).toBe('illegal');
  });

  it('names a dragged move and rejects an illegal drop', () => {
    const start = positionAfter([]);
    expect(start.turn).toBe('w');
    expect(sanForDrop(start.fen, 'e2', 'e4')).toBe('e4');
    expect(sanForDrop(start.fen, 'e2', 'e5')).toBeNull();
    expect(legalDestinations(start.fen, 'e2')).toEqual(['e3', 'e4']);

    const beforeCastle = positionAfter(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5']);
    expect(sanForDrop(beforeCastle.fen, 'e1', 'g1')).toBe('O-O');
    expect(gradeAttempt(beforeCastle.fen, 'O-O', 'O-O')).toBe('correct');
  });

  it('puts the quiet Italian bishops on the squares the moves name', () => {
    const italian = OPENING_LINES.find(line => line.id === 'white-italian-bc5');
    expect(italian).toBeDefined();
    if (!italian) {
      return;
    }

    const bc5Index = italian.moves.indexOf('Bc5');
    const afterBc5 = positionAfter(italian.moves.slice(0, bc5Index + 1));
    expect(afterBc5.squares.c5).toEqual({ color: 'b', type: 'b' });
    expect(afterBc5.squares.f8).toBeUndefined();
    expect(afterBc5.squares.c8).toEqual({ color: 'b', type: 'b' });

    const finished = positionAfter(italian.moves);
    expect(finished.squares.c5).toBeUndefined();
    expect(finished.squares.a7).toEqual({ color: 'b', type: 'b' });
    expect(finished.squares.c8).toEqual({ color: 'b', type: 'b' });
  });

  it('accepts castling in the quiet Italian', () => {
    const italian = OPENING_LINES.find(line => line.id === 'white-italian-bc5');
    expect(italian).toBeDefined();
    if (!italian) {
      return;
    }
    const castleIndex = italian.moves.indexOf('O-O');
    const { fen } = positionAfter(italian.moves.slice(0, castleIndex));
    expect(gradeAttempt(fen, '0-0', 'O-O')).toBe('correct');
  });
});
