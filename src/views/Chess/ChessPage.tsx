import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { OPENING_LINES, OPENING_LINES_BY_ID } from '../../chess/repertoire';
import {
  buildQueue,
  loadProgress,
  nextDueAt,
  progressCounts,
  recordResult,
  saveProgress,
} from '../../chess/progress';
import { ILineProgress } from '../../chess/types';
import { GuidePanel } from './GuidePanel';
import { OpeningSession } from './OpeningSession';
import { RepertoireList } from './RepertoireList';
import './chess-page.css';

type ChessTab = 'today' | 'lines' | 'guide';

type PracticeSide = 'both' | 'white' | 'black';

const SIDE_KEY = 'chess-side';

const PRACTICE_SIDES: { id: PracticeSide; label: string }[] = [
  { id: 'both', label: 'Both' },
  { id: 'white', label: 'White' },
  { id: 'black', label: 'Black' },
];

const readPracticeSide = (): PracticeSide => {
  try {
    const stored = localStorage.getItem(SIDE_KEY);
    return stored === 'white' || stored === 'black' ? stored : 'both';
  } catch {
    return 'both';
  }
};

const formatDue = (timestamp: number): string => {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(timestamp);
};

export const ChessPage = () => {
  const [tab, setTab] = useState<ChessTab>('today');
  const [progress, setProgress] = useState<Record<string, ILineProgress>>(() => loadProgress());
  const [now, setNow] = useState(() => Date.now());
  const [note, setNote] = useState<string | null>(null);
  const [studyId, setStudyId] = useState<string | null>(null);
  const [practiceSide, setPracticeSide] = useState<PracticeSide>(readPracticeSide);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      return undefined;
    }
    const previous = meta.getAttribute('content');
    meta.setAttribute('content', 'width=device-width, initial-scale=1, viewport-fit=cover');
    return () => {
      if (previous) {
        meta.setAttribute('content', previous);
      }
    };
  }, []);

  const sideLines = useMemo(
    () =>
      practiceSide === 'both'
        ? OPENING_LINES
        : OPENING_LINES.filter(line => line.side === practiceSide),
    [practiceSide]
  );
  const queue = useMemo(() => buildQueue(sideLines, progress, now), [sideLines, progress, now]);
  const counts = progressCounts(progress, now, sideLines);
  const upcoming = nextDueAt(progress, now, sideLines);

  const choosePracticeSide = (side: PracticeSide) => {
    setPracticeSide(side);
    setStudyId(null);
    setNote(null);
    try {
      localStorage.setItem(SIDE_KEY, side);
    } catch {
      // Private mode can block storage. The choice still applies for this visit.
    }
  };
  const activeId = studyId ?? queue[0]?.id ?? null;
  const activeLine = activeId ? OPENING_LINES_BY_ID[activeId] : undefined;

  const handleResult = (correct: boolean) => {
    if (!activeLine) {
      return;
    }
    const update = recordResult(progress[activeLine.id], correct, Date.now());
    if (update.applied) {
      const next = { ...progress, [activeLine.id]: update.progress };
      saveProgress(next);
      setProgress(next);
    }
    setNote(update.note);
    setNow(Date.now());
    setStudyId(null);
  };

  const openStudy = (id: string) => {
    setStudyId(id);
    setNote(null);
    setTab('today');
  };

  return (
    <section className="chess-page" aria-labelledby="chess-title">
      <header className="chess-header">
        <div className="chess-header-bar">
          <h1 id="chess-title" className="chess-title">
            Openings
          </h1>
          <Link className="chess-leave" to="/">
            Close
          </Link>
        </div>
        <p className="chess-lede">
          Built for a 1100. One way to play White, one reply to 1.e4, one reply to 1.d4, and the
          counters you will actually meet. A line becomes known after you recall it on three
          different days.
        </p>
      </header>

      <div className="chess-coords chess-side-picker">
        <span id="chess-side-label" className="chess-coords-label">
          Practice as
        </span>
        <div className="chess-coords-options" role="group" aria-labelledby="chess-side-label">
          {PRACTICE_SIDES.map(side => (
            <button
              key={side.id}
              type="button"
              className="chess-coord"
              aria-pressed={practiceSide === side.id}
              onClick={() => choosePracticeSide(side.id)}
            >
              {side.label}
            </button>
          ))}
        </div>
      </div>

      <div className="chess-stats" aria-label="Progress">
        <span className="chess-stat">{counts.known} known</span>
        <span className="chess-stat">{counts.learning} learning</span>
        <span className="chess-stat">{counts.due} due</span>
        <span className="chess-stat">{counts.fresh} new</span>
      </div>

      <div className="chess-tabs" role="tablist" aria-label="Practice sections">
        {(
          [
            ['today', 'Today'],
            ['lines', 'Lines'],
            ['guide', 'Guardrails'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className="chess-tab"
            role="tab"
            id={`chess-tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`chess-panel-${id}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id="chess-panel-today"
        aria-labelledby="chess-tab-today"
        hidden={tab !== 'today'}
      >
        {note ? (
          <div className="chess-feedback chess-feedback-correct" role="status">
            <p>{note}</p>
          </div>
        ) : null}
        {activeLine ? (
          <OpeningSession
            key={`${activeLine.id}-${studyId ? 'study' : 'queue'}`}
            line={activeLine}
            startInStudy={studyId !== null}
            onResult={handleResult}
            onStudy={() => openStudy(activeLine.id)}
          />
        ) : (
          <div className="chess-empty">
            <h2>Nothing due</h2>
            <p>
              {upcoming
                ? `Next review ${formatDue(upcoming)}.`
                : 'Every line is either known or waiting for tomorrow.'}
            </p>
          </div>
        )}
      </div>

      <div
        role="tabpanel"
        id="chess-panel-lines"
        aria-labelledby="chess-tab-lines"
        hidden={tab !== 'lines'}
      >
        <RepertoireList
          progress={progress}
          now={now}
          side={practiceSide === 'both' ? undefined : practiceSide}
          onStudy={openStudy}
        />
      </div>

      <div
        role="tabpanel"
        id="chess-panel-guide"
        aria-labelledby="chess-tab-guide"
        hidden={tab !== 'guide'}
      >
        <GuidePanel />
      </div>
    </section>
  );
};
