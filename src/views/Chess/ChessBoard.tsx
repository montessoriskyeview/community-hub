import {
  PointerEvent as ReactPointerEvent,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { legalDestinations, positionAfter, sanForDrop } from '../../chess/moves';
import { IMoveTravel, moveStep, travelForMove } from '../../chess/motion';

interface ChessBoardProps {
  moves: string[];
  orientation: 'white' | 'black';
  label: string;
  interactive?: boolean;
  onPlay?: (san: string) => void;
}

interface IDrag {
  from: string;
  originX: number;
  originY: number;
  x: number;
  y: number;
  size: number;
  moved: boolean;
  pointerType: string;
}

const dragSlop = (pointerType: string): number => (pointerType === 'touch' ? 12 : 6);

const MOVE_MS = 220;

const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type CoordMode = 'edge' | 'square';

const COORD_KEY = 'chess-coords';

const readCoordMode = (): CoordMode => {
  try {
    return localStorage.getItem(COORD_KEY) === 'square' ? 'square' : 'edge';
  } catch {
    return 'edge';
  }
};

const PIECE_NAMES: Record<string, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

/**
 * Filled silhouettes. White pieces use a light fill and dark stroke so they
 * stay visible on both the cream and brown squares.
 */
const PieceShape = ({
  type,
  fill,
  stroke,
}: {
  type: string;
  fill: string;
  stroke: string;
}) => {
  const common = { fill, stroke, strokeWidth: 1.6, strokeLinejoin: 'round' as const };

  if (type === 'p') {
    return (
      <g {...common}>
        <circle cx="22.5" cy="14" r="5.5" />
        <path d="M15 36.5h15l-2.2-12.5h-10.6z" />
      </g>
    );
  }

  if (type === 'r') {
    return (
      <g {...common}>
        <path d="M12 10h5v4h4v-4h4v4h4v-4h5v8H12z" />
        <path d="M14 18h17v10.5H14z" />
        <path d="M12 36.5h21l-1.5-6H13.5z" />
      </g>
    );
  }

  if (type === 'n') {
    return (
      <g {...common}>
        <path d="M13 36.5h18l-1-6-4 1-2-7 6 2 2-5-3-3 2-6-4-1-3 4-5-2-2 5 3 3-4 6-3 2z" />
        <circle cx="24" cy="14" r="1.2" fill={stroke} stroke="none" />
      </g>
    );
  }

  if (type === 'b') {
    return (
      <g {...common}>
        <circle cx="22.5" cy="11" r="2.2" />
        <path d="M22.5 14.5l8 8.5-2 2.2-6-5.2-6 5.2-2-2.2z" />
        <path d="M16 25h13l1.4 5.2H14.6z" />
        <path d="M13 36.5h19l-1.6-4.8H14.6z" />
      </g>
    );
  }

  if (type === 'q') {
    return (
      <g {...common}>
        <circle cx="12" cy="12" r="2.3" />
        <circle cx="22.5" cy="9" r="2.3" />
        <circle cx="33" cy="12" r="2.3" />
        <path d="M12 14l4 8h13l4-8-6.5 4L22.5 14z" />
        <path d="M15 22h15v6H15z" />
        <path d="M12 36.5h21l-1.6-6.5H13.6z" />
      </g>
    );
  }

  return (
    <g {...common}>
      <path d="M22.5 6v5.2" strokeWidth="2" />
      <path d="M19.4 8.6h6.2" strokeWidth="2" />
      <path d="M14 16.5h17l-2 6H16z" />
      <path d="M16 22.5h13v5.5H16z" />
      <path d="M12 36.5h21l-1.6-6.5H13.6z" />
    </g>
  );
};

const squareFromPoint = (
  board: HTMLElement,
  clientX: number,
  clientY: number,
  orientation: 'white' | 'black'
): string | null => {
  const rect = board.getBoundingClientRect();
  const styles = window.getComputedStyle(board);
  const borderLeft = Number.parseFloat(styles.borderLeftWidth) || 0;
  const borderTop = Number.parseFloat(styles.borderTopWidth) || 0;
  const borderRight = Number.parseFloat(styles.borderRightWidth) || 0;
  const borderBottom = Number.parseFloat(styles.borderBottomWidth) || 0;
  const width = rect.width - borderLeft - borderRight;
  const height = rect.height - borderTop - borderBottom;
  const x = clientX - rect.left - borderLeft;
  const y = clientY - rect.top - borderTop;
  if (x < 0 || y < 0 || x >= width || y >= height) {
    return null;
  }

  const fileIndex = Math.min(7, Math.floor((x / width) * 8));
  const rankIndex = Math.min(7, Math.floor((y / height) * 8));
  const file = orientation === 'white' ? fileIndex : 7 - fileIndex;
  const rank = orientation === 'white' ? 8 - rankIndex : rankIndex + 1;
  return `${String.fromCharCode(97 + file)}${rank}`;
};

export const ChessBoard = ({
  moves,
  orientation,
  label,
  interactive = false,
  onPlay,
}: ChessBoardProps) => {
  const [coords, setCoords] = useState<CoordMode>(readCoordMode);
  const [displayed, setDisplayed] = useState(moves);
  const [travel, setTravel] = useState<IMoveTravel | null>(null);
  const [settling, setSettling] = useState(false);
  const [jumping, setJumping] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [drag, setDrag] = useState<IDrag | null>(null);
  const dragRef = useRef<IDrag | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragHandlers = useRef({
    move: (_event: PointerEvent) => {},
    end: (_event: PointerEvent) => {},
    cancel: () => {},
    attach: () => {},
  });
  const displayedMoves = useRef(moves);
  const moveKey = moves.join(' ');

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const column = frame?.closest('.chess-board-column');
    if (!frame || !(column instanceof HTMLElement)) {
      return undefined;
    }

    const mobileQuery = window.matchMedia(
      '(max-width: 720px), (orientation: landscape) and (max-height: 520px)'
    );

    const fit = () => {
      const squareMode = !frame.classList.contains('chess-frame-edge');
      if (!mobileQuery.matches || !squareMode) {
        column.style.removeProperty('--chess-board-size');
        return;
      }

      const next = column.querySelector('.chess-next-mobile');
      const nextShown = next instanceof HTMLElement && getComputedStyle(next).display !== 'none';
      const frameRect = frame.getBoundingClientRect();
      const reserve = nextShown
        ? next.getBoundingClientRect().bottom - frameRect.bottom + 8
        : 8;
      const safeBottom =
        Number.parseFloat(getComputedStyle(column).getPropertyValue('--chess-safe-bottom')) || 0;
      const parentWidth = frame.parentElement?.clientWidth ?? frame.clientWidth;
      const top = frameRect.top + window.scrollY;
      const fitsWithPage = Math.floor(window.innerHeight - top - reserve - safeBottom);
      const fitsInScreen = Math.floor(window.innerHeight - reserve - safeBottom - 12);
      const size =
        fitsWithPage >= 200
          ? Math.min(parentWidth, fitsWithPage)
          : Math.min(parentWidth, Math.max(fitsInScreen, 0));
      const currentRaw = column.style.getPropertyValue('--chess-board-size');
      const current = currentRaw.endsWith('px') ? Number.parseFloat(currentRaw) : parentWidth;
      if (currentRaw && Math.abs(current - size) <= 4) {
        return;
      }
      const nextValue = size > 0 && size < parentWidth - 1 ? `${size}px` : '100%';
      if (currentRaw !== nextValue) {
        column.style.setProperty('--chess-board-size', nextValue);
      }
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(column);
    window.addEventListener('resize', fit);
    window.visualViewport?.addEventListener('resize', fit);
    mobileQuery.addEventListener?.('change', fit);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', fit);
      window.visualViewport?.removeEventListener('resize', fit);
      mobileQuery.removeEventListener?.('change', fit);
      column.style.removeProperty('--chess-board-size');
    };
  }, [coords]);

  useLayoutEffect(() => {
    const target = moves;
    const from = displayedMoves.current;
    let cancelled = false;
    let finished = false;
    let timer = 0;

    const finishJump = () => {
      displayedMoves.current = target;
      setDisplayed(target);
      setTravel(null);
      setSettling(false);
      setJumping(true);
      timer = window.setTimeout(() => {
        if (!cancelled) {
          setJumping(false);
        }
      }, MOVE_MS);
    };

    const step = () => {
      if (cancelled) {
        return;
      }
      const current = displayedMoves.current;
      const relation = moveStep(current, target);
      if (relation === 'same') {
        finished = true;
        setTravel(null);
        setSettling(false);
        return;
      }
      if (relation === 'jump' || prefersReducedMotion()) {
        finishJump();
        finished = true;
        return;
      }

      const forward = relation === 'forward';
      const next = forward ? [...current, target[current.length]] : current.slice(0, -1);
      const san = forward ? target[current.length] : current[current.length - 1];
      const nextTravel = travelForMove(
        forward ? current : next,
        san,
        orientation,
        forward ? 'forward' : 'back'
      );
      displayedMoves.current = next;
      setDisplayed(next);
      setTravel(nextTravel);
      setSettling(false);
      setJumping(false);
      timer = window.setTimeout(() => {
        if (!cancelled) {
          step();
        }
      }, MOVE_MS);
    };

    if (moveStep(from, target) !== 'same') {
      step();
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (!finished) {
        displayedMoves.current = from;
      }
    };
    // The move list is read from this render. moveKey already changes when it does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moveKey, orientation]);

  useLayoutEffect(() => {
    if (!travel) {
      return undefined;
    }
    const frame = requestAnimationFrame(() => setSettling(true));
    return () => cancelAnimationFrame(frame);
  }, [travel]);

  useLayoutEffect(() => {
    dragRef.current = null;
    setSelected(null);
    setDrag(null);
  }, [moveKey]);

  const position = positionAfter(displayed);
  const activeFrom = drag?.from ?? selected;
  const targets =
    interactive && activeFrom ? legalDestinations(position.fen, activeFrom) : [];

  const playDrop = (from: string, to: string) => {
    const san = sanForDrop(position.fen, from, to);
    if (!san || !onPlay) {
      return;
    }
    dragRef.current = null;
    setSelected(null);
    setDrag(null);
    onPlay(san);
  };

  const beginDrag = (event: ReactPointerEvent<HTMLDivElement>, square: string) => {
    if (!interactive || (event.pointerType !== 'touch' && event.button !== 0)) {
      return;
    }
    const piece = position.squares[square];
    if (!piece || piece.color !== position.turn) {
      if (selected && targets.includes(square)) {
        playDrop(selected, square);
      } else {
        setSelected(null);
      }
      return;
    }

    event.preventDefault();
    const bounds = boardRef.current?.getBoundingClientRect();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // A drag still completes from the pointer release when capture is unavailable.
    }
    const next = {
      from: square,
      originX: event.clientX,
      originY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      size: bounds ? bounds.width / 8 : 48,
      moved: false,
      pointerType: event.pointerType,
    };
    dragRef.current = next;
    setDrag(next);
    dragHandlers.current.attach();
  };

  const moveDrag = (event: PointerEvent) => {
    const current = dragRef.current;
    if (!current) {
      return;
    }
    if (event.cancelable) {
      event.preventDefault();
    }
    const moved =
      current.moved ||
      Math.hypot(event.clientX - current.originX, event.clientY - current.originY) >
        dragSlop(current.pointerType);
    const next = { ...current, x: event.clientX, y: event.clientY, moved };
    dragRef.current = next;
    setDrag(next);
  };

  const endDrag = (event: PointerEvent) => {
    const current = dragRef.current;
    if (!current) {
      return;
    }
    dragRef.current = null;
    setDrag(null);
    const board = boardRef.current;
    const target = board
      ? squareFromPoint(board, event.clientX, event.clientY, orientation)
      : null;
    const moved =
      current.moved ||
      Math.hypot(event.clientX - current.originX, event.clientY - current.originY) >
        dragSlop(current.pointerType);
    if (moved) {
      if (target && legalDestinations(position.fen, current.from).includes(target)) {
        playDrop(current.from, target);
      } else {
        setSelected(null);
      }
      return;
    }
    setSelected(selectedNow => (selectedNow === current.from ? null : current.from));
  };

  const cancelDrag = () => {
    dragRef.current = null;
    setDrag(null);
  };

  dragHandlers.current.move = moveDrag;
  dragHandlers.current.end = endDrag;
  dragHandlers.current.cancel = cancelDrag;

  useLayoutEffect(() => {
    if (!interactive) {
      return undefined;
    }
    const detach = (move: (event: PointerEvent) => void, end: (event: PointerEvent) => void, cancel: () => void) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', cancel);
    };
    const move = (event: PointerEvent) => dragHandlers.current.move(event);
    const end = (event: PointerEvent) => {
      dragHandlers.current.end(event);
      detach(move, end, cancel);
    };
    const cancel = () => {
      dragHandlers.current.cancel();
      detach(move, end, cancel);
    };
    dragHandlers.current.attach = () => {
      detach(move, end, cancel);
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', cancel);
    };
    return () => detach(move, end, cancel);
  }, [interactive]);

  useLayoutEffect(() => {
    if (!drag?.moved || drag.pointerType !== 'touch') {
      return undefined;
    }
    const { body, documentElement } = document;
    const previousBody = body.style.overflow;
    const previousDoc = documentElement.style.overflow;
    body.style.overflow = 'hidden';
    documentElement.style.overflow = 'hidden';
    return () => {
      body.style.overflow = previousBody;
      documentElement.style.overflow = previousDoc;
    };
  }, [drag?.moved, drag?.pointerType]);

  const dragTarget =
    drag && drag.moved && boardRef.current
      ? squareFromPoint(boardRef.current, drag.x, drag.y, orientation)
      : null;
  const draggedPiece = drag ? position.squares[drag.from] : undefined;
  const fileLabels =
    orientation === 'white'
      ? ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
      : ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'];
  const rankLabels =
    orientation === 'white'
      ? ['8', '7', '6', '5', '4', '3', '2', '1']
      : ['1', '2', '3', '4', '5', '6', '7', '8'];

  const chooseCoords = (next: CoordMode) => {
    setCoords(next);
    try {
      localStorage.setItem(COORD_KEY, next);
    } catch {
      // The toggle still works for this visit if storage is blocked.
    }
  };

  return (
    <div className="chess-board-block">
      <div className="chess-coords">
        <span id="chess-coords-label" className="chess-coords-label">
          Coordinates
        </span>
        <div className="chess-coords-options" role="group" aria-labelledby="chess-coords-label">
          <button
            type="button"
            className="chess-coord"
            aria-pressed={coords === 'edge'}
            onClick={() => chooseCoords('edge')}
          >
            <span className="chess-coord-full">Bottom and left</span>
            <span className="chess-coord-short">Edges</span>
          </button>
          <button
            type="button"
            className="chess-coord"
            aria-pressed={coords === 'square'}
            onClick={() => chooseCoords('square')}
          >
            <span className="chess-coord-full">On each square</span>
            <span className="chess-coord-short">Squares</span>
          </button>
        </div>
      </div>
      <div
        ref={frameRef}
        className={`chess-frame ${coords === 'edge' ? 'chess-frame-edge' : ''}`}
      >
        <div className="chess-ranks" aria-hidden="true">
          {rankLabels.map(rankLabel => (
            <span key={rankLabel}>{rankLabel}</span>
          ))}
        </div>
        <div
          ref={boardRef}
          className={`chess-board ${jumping ? 'chess-board-jump' : ''} ${
            interactive ? 'chess-board-play' : ''
          }`}
          role={interactive ? 'group' : 'img'}
          aria-label={label}
        >
          {rankLabels.map(rankNumber =>
            fileLabels.map(file => {
              const square = `${file}${rankNumber}`;
              const piece = position.squares[square];
              const fileNumber = file.charCodeAt(0) - 96;
              const isLight = (fileNumber + Number(rankNumber)) % 2 === 1;
              const marked = position.lastSquares.includes(square);
              const name = piece
                ? `${piece.color === 'w' ? 'White' : 'Black'} ${PIECE_NAMES[piece.type]}`
                : 'Empty';
              const shift = travel?.shifts[square];
              const ghost = travel?.ghosts.find(item => item.square === square);
              const appearing = travel?.appear.includes(square);
              const playable = interactive && piece?.color === position.turn;
              const targeted = targets.includes(square);

              return (
                <div
                  key={square}
                  className={`chess-square ${
                    isLight ? 'chess-square-light' : 'chess-square-dark'
                  } ${marked ? 'chess-square-last' : ''} ${
                    shift ? 'chess-square-lift' : ''
                  } ${playable ? 'chess-square-play' : ''} ${
                    targeted ? 'chess-square-target' : ''
                  } ${piece ? 'chess-square-occupied' : ''} ${
                    dragTarget === square ? 'chess-square-over' : ''
                  }`}
                  role={interactive ? 'button' : undefined}
                  aria-label={interactive ? `${square}, ${name}` : undefined}
                  draggable={false}
                  onDragStart={interactive ? event => event.preventDefault() : undefined}
                  onContextMenu={interactive ? event => event.preventDefault() : undefined}
                  onPointerDown={
                    interactive ? event => beginDrag(event, square) : undefined
                  }
                >
                  <span className="visually-hidden">
                    {square}, {name}
                  </span>
                  {coords === 'square' ? (
                    <span className="chess-square-name" aria-hidden="true">
                      {square}
                    </span>
                  ) : null}
                  {ghost ? (
                    <svg
                      className="chess-piece chess-piece-ghost"
                      viewBox="0 0 45 45"
                      aria-hidden="true"
                    >
                      <PieceShape
                        type={ghost.type}
                        fill={ghost.color === 'w' ? 'var(--color-background)' : 'var(--color-text)'}
                        stroke={ghost.color === 'w' ? 'var(--color-text)' : 'var(--color-background)'}
                      />
                    </svg>
                  ) : null}
                  {piece ? (
                    <svg
                      className={`chess-piece ${
                        shift ? 'chess-piece-travel' : ''
                      } ${shift && settling ? 'chess-piece-settle' : ''} ${
                        appearing ? 'chess-piece-appear' : ''
                      } ${drag?.from === square ? 'chess-piece-source' : ''}`}
                      style={
                        shift
                          ? ({
                              '--dx': shift.dx,
                              '--dy': shift.dy,
                            } as CSSProperties)
                          : undefined
                      }
                      viewBox="0 0 45 45"
                      aria-hidden="true"
                    >
                      <PieceShape
                        type={piece.type}
                        fill={piece.color === 'w' ? 'var(--color-background)' : 'var(--color-text)'}
                        stroke={piece.color === 'w' ? 'var(--color-text)' : 'var(--color-background)'}
                      />
                    </svg>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
        <div className="chess-files" aria-hidden="true">
          {fileLabels.map(fileLabel => (
            <span key={fileLabel}>{fileLabel}</span>
          ))}
        </div>
      </div>
      {drag?.moved && draggedPiece ? (
        <svg
          className={`chess-drag-ghost ${
            drag.pointerType === 'touch' ? 'chess-drag-ghost-touch' : ''
          }`}
          style={{ width: drag.size * 0.78, height: drag.size * 0.78, left: drag.x, top: drag.y }}
          viewBox="0 0 45 45"
          aria-hidden="true"
        >
          <PieceShape
            type={draggedPiece.type}
            fill={draggedPiece.color === 'w' ? 'var(--color-background)' : 'var(--color-text)'}
            stroke={draggedPiece.color === 'w' ? 'var(--color-text)' : 'var(--color-background)'}
          />
        </svg>
      ) : null}
    </div>
  );
};
