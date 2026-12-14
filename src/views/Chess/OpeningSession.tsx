import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { formatMoveList, gradeAttempt, positionAfter, userPlyIndexes } from '../../chess/moves';
import { IOpeningLine } from '../../chess/types';
import { ChessBoard } from './ChessBoard';

interface OpeningSessionProps {
  line: IOpeningLine;
  startInStudy: boolean;
  onResult: (correct: boolean) => void;
  onStudy: () => void;
}

export const OpeningSession = ({
  line,
  startInStudy,
  onResult,
  onStudy,
}: OpeningSessionProps) => {
  const plies = useMemo(
    () => userPlyIndexes(line.moves, line.side),
    [line.moves, line.side]
  );
  const [step, setStep] = useState(0);
  const [attempt, setAttempt] = useState('');
  const [failed, setFailed] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [solved, setSolved] = useState(false);
  const [studying, setStudying] = useState(startInStudy);
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const layoutRef = useRef<HTMLDivElement>(null);
  const seenLine = useRef<string | null>(null);

  useEffect(() => {
    setStep(0);
    setAttempt('');
    setFailed(false);
    setFeedback(null);
    setFinished(false);
    setSolved(false);
    setStudying(startInStudy);
    setCursor(0);
  }, [line.id, line.moves, startInStudy]);

  useEffect(() => {
    if (coarsePointer()) {
      return;
    }
    if (!studying && !finished && !(feedback && failed)) {
      inputRef.current?.focus();
    }
  }, [studying, finished, step, feedback, failed, line.id]);

  useEffect(() => {
    const previous = seenLine.current;
    if (previous === line.id) {
      return;
    }
    seenLine.current = line.id;
    if (previous === null || !coarsePointer()) {
      return;
    }
    layoutRef.current?.scrollIntoView({
      block: 'start',
      behavior: reducedMotion() ? 'auto' : 'smooth',
    });
  }, [line.id]);

  const ply = plies[step] ?? line.moves.length;
  const drillPosition = positionAfter(line.moves.slice(0, ply));
  const expected = line.moves[ply];
  const shownMoves = studying ? cursor : finished ? line.moves.length : solved ? ply + 1 : ply;
  const waiting = Boolean(feedback);

  const review = (raw: string) => {
    if (studying || finished || waiting || !expected) {
      return;
    }

    const grade = gradeAttempt(drillPosition.fen, raw, expected);
    const why = line.why[ply];
    if (grade === 'correct') {
      setSolved(true);
      setFeedback(why);
      setAttempt('');
      return;
    }

    const reason =
      grade === 'legal-other'
        ? `${raw.trim()} is legal. Your line plays ${expected}.`
        : `Your line plays ${expected}.`;
    setFailed(true);
    setSolved(false);
    setFeedback(`${reason} ${why}`);
    setAttempt('');
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    review(attempt);
  };

  const retry = () => {
    setSolved(false);
    setFeedback(null);
    setAttempt('');
  };

  const resetLine = () => {
    setStep(0);
    setAttempt('');
    setFailed(false);
    setFeedback(null);
    setFinished(false);
    setSolved(false);
  };

  const nextProblem = useCallback(() => {
    if (!expected) {
      return;
    }
    if (step >= plies.length - 1) {
      setFinished(true);
      setSolved(false);
      setFeedback(
        failed
          ? 'You reached the end after a miss, so this recall does not score.'
          : 'That’s the line.'
      );
      return;
    }
    setStep(current => current + 1);
    setSolved(false);
    setFeedback(null);
    setAttempt('');
  }, [expected, failed, plies.length, step]);

  useEffect(() => {
    if (studying || finished || !solved) {
      return undefined;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
        return;
      }
      if (event.target instanceof HTMLButtonElement) {
        return;
      }
      event.preventDefault();
      nextProblem();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, nextProblem, solved, studying]);

  const stepForward = useCallback(() => {
    setCursor(current => Math.min(line.moves.length, current + 1));
  }, [line.moves.length]);

  useEffect(() => {
    if (!studying) {
      return undefined;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
        return;
      }
      if (event.target instanceof HTMLButtonElement) {
        return;
      }
      event.preventDefault();
      stepForward();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepForward, studying]);

  const canReset = finished ? failed : step > 0 || failed || solved;

  const boardLabel = studying
    ? `${line.name}. ${line.side === 'white' ? 'White' : 'Black'} at the bottom. ${formatMoveList(line.moves, shownMoves) || 'Starting position.'}`
    : `${line.name}. Your move as ${line.side}. ${formatMoveList(line.moves, shownMoves) || 'Starting position.'}`;

  const touch = coarsePointer();
  const nextMoveDisabled = cursor === line.moves.length;
  const showNextProblem = (solved || (failed && feedback)) && !finished;

  const nextButton = (className: string) => {
    if (studying) {
      return (
        <button
          type="button"
          className={className}
          onClick={stepForward}
          disabled={nextMoveDisabled}
        >
          Next move
        </button>
      );
    }
    if (finished) {
      return (
        <button type="button" className={className} onClick={() => onResult(!failed)}>
          Next line
        </button>
      );
    }
    if (showNextProblem) {
      return (
        <button type="button" className={className} onClick={nextProblem}>
          Next problem
        </button>
      );
    }
    return null;
  };

  const mobileNext = nextButton('chess-button');

  return (
    <div className="chess-layout" ref={layoutRef}>
      <div className="chess-board-column">
        <ChessBoard
          moves={line.moves.slice(0, shownMoves)}
          orientation={line.side}
          label={boardLabel}
          interactive={!studying && !finished && !waiting}
          onPlay={review}
        />
        {mobileNext ? <div className="chess-next-mobile">{mobileNext}</div> : null}
        <p className="chess-caption">
          {line.side === 'white' ? 'White' : 'Black'} sits at the bottom.
          {studying
            ? ' Highlighted squares are the previous move.'
            : touch
              ? ' Tap a piece, then its square. Or type the move.'
              : ' Drag a piece, or type the move.'}
        </p>
      </div>

      <div className="chess-panel">
        <p className="chess-kicker">
          {line.role === 'warning' ? 'Warning' : 'Repertoire'} · {line.group}
        </p>
        <h2>{line.name}</h2>
        <p className="chess-body">Against {line.opponent}.</p>

        {studying ? (
          <div className="chess-card" key="study">
            <p className="chess-note" aria-live="polite">
              {cursor === line.moves.length
                ? `End of the line. Move ${cursor} of ${line.moves.length}.`
                : touch
                  ? `Move ${cursor} of ${line.moves.length}. Tap Next move to step forward.`
                  : `Move ${cursor} of ${line.moves.length}. Press Enter or Next move to step forward.`}
            </p>
            <div className="chess-actions">
              {nextButton('chess-button chess-next-inline')}
              <button
                type="button"
                className="chess-button chess-button-secondary"
                onClick={() => setCursor(current => Math.max(0, current - 1))}
                disabled={cursor === 0}
              >
                Previous move
              </button>
              {cursor > 0 ? (
                <button
                  type="button"
                  className="chess-button chess-button-secondary"
                  onClick={() => setCursor(0)}
                >
                  Start over
                </button>
              ) : null}
              <button
                type="button"
                className="chess-button chess-button-secondary"
                onClick={() => {
                  setStudying(false);
                  setCursor(line.moves.length);
                  setStep(0);
                  setFailed(false);
                  setFinished(false);
                  setSolved(false);
                  setFeedback(null);
                }}
              >
                Drill this line
              </button>
            </div>
            <h3>Idea</h3>
            <p>{line.idea}</p>
            <h3>Counter</h3>
            <p>{line.counter}</p>
            <h3>Watch</h3>
            <p>{line.watch}</p>
          </div>
        ) : (
          <div className="chess-card" key="drill">
            {finished ? null : (
              <>
                <h3>Your move</h3>
                <p>
                  {touch
                    ? 'Tap your piece, then the square it moves to. Or type the move, such as e4 or O-O.'
                    : 'Drag your piece to its square, or type the move, such as e4 or O-O.'}
                </p>
                <form className="chess-form" onSubmit={submit}>
                  <label className="chess-field" htmlFor="move-attempt">
                    Move
                    <input
                      id="move-attempt"
                      ref={inputRef}
                      className="chess-input"
                      value={attempt}
                      onChange={event => setAttempt(event.target.value)}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      autoComplete="off"
                      enterKeyHint="go"
                      inputMode="text"
                      disabled={Boolean(feedback) && !solved}
                    />
                  </label>
                  <button type="submit" className="chess-button" disabled={waiting}>
                    Check
                  </button>
                </form>
              </>
            )}

            {feedback ? (
              <div
                className={`chess-feedback ${
                  solved || (finished && !failed)
                    ? 'chess-feedback-correct'
                    : 'chess-feedback-miss'
                }`}
                role="status"
              >
                <p>{feedback}</p>
              </div>
            ) : null}

            <div className="chess-actions">
              {showNextProblem ? (
                <button type="button" className="chess-button chess-button-secondary" onClick={retry}>
                  Try again
                </button>
              ) : null}
              {nextButton('chess-button chess-next-inline')}
              {canReset ? (
                <button
                  type="button"
                  className="chess-button chess-button-secondary"
                  onClick={resetLine}
                >
                  Reset
                </button>
              ) : null}
              <button
                type="button"
                className="chess-button chess-button-secondary"
                onClick={onStudy}
              >
                Read the line
              </button>
            </div>
            {finished ? (
              <>
                <h3>Idea</h3>
                <p>{line.idea}</p>
                <h3>Counter</h3>
                <p>{line.counter}</p>
                <h3>Watch</h3>
                <p>{line.watch}</p>
              </>
            ) : null}
          </div>
        )}
      </div>

      <div className="chess-moves-column">
        {shownMoves === 0 ? (
          <p className="chess-moves" aria-live="polite">
            Starting position
          </p>
        ) : (
          <ol className="chess-move-reasons" key={shownMoves} aria-live="polite">
            {line.moves
              .slice(0, shownMoves)
              .map((san, index) => ({ san, index }))
              .reverse()
              .map(({ san, index }) => {
                const number = Math.floor(index / 2) + 1;
                const marker = index % 2 === 0 ? `${number}.` : `${number}...`;
                return (
                  <li key={`${index}-${san}`}>
                    <span className="chess-move-san">
                      {marker} {san}
                    </span>
                    <span className="chess-move-why">{line.why[index]}</span>
                  </li>
                );
              })}
          </ol>
        )}
      </div>
    </div>
  );
};

const coarsePointer = (): boolean =>
  typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

const reducedMotion = (): boolean =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
