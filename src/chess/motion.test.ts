import { moveStep, travelForMove } from './motion';

describe('board motion', () => {
  it('slides a pawn forward from the square it left', () => {
    const travel = travelForMove([], 'e4', 'white', 'forward');
    expect(travel?.shifts.e4).toEqual({ dx: 0, dy: 2 });
    expect(travel?.ghosts).toEqual([]);
  });

  it('slides a capture onto the taken pawn and fades that pawn', () => {
    const travel = travelForMove(['e4', 'd5'], 'exd5', 'white', 'forward');
    expect(travel?.shifts.d5).toEqual({ dx: 1, dy: 1 });
    expect(travel?.ghosts).toEqual([{ square: 'd5', color: 'b', type: 'p' }]);
  });

  it('slides the king and the rook when castling', () => {
    const travel = travelForMove(
      ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'],
      'O-O',
      'white',
      'forward'
    );
    expect(travel?.shifts.g1).toEqual({ dx: -2, dy: 0 });
    expect(travel?.shifts.f1).toEqual({ dx: 2, dy: 0 });
  });

  it('starts a take-back on the square the piece had reached', () => {
    const travel = travelForMove([], 'e4', 'white', 'back');
    expect(travel?.shifts.e2).toEqual({ dx: 0, dy: -2 });
  });

  it('animates one or two plies and jumps a longer change', () => {
    expect(moveStep(['e4'], ['e4', 'e5'])).toBe('forward');
    expect(moveStep(['e4', 'e5'], ['e4'])).toBe('back');
    expect(moveStep(['e4', 'e5', 'Nf3', 'Nc6'], ['e4'])).toBe('jump');
    expect(moveStep(['e4'], ['d4'])).toBe('jump');
    expect(moveStep(['e4'], ['e4'])).toBe('same');
  });
});