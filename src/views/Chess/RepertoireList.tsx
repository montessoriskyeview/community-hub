import { lineLabel } from '../../chess/progress';
import { OPENING_LINES } from '../../chess/repertoire';
import { ILineProgress, OpeningSide } from '../../chess/types';

interface RepertoireListProps {
  progress: Record<string, ILineProgress>;
  now: number;
  side?: OpeningSide;
  onStudy: (id: string) => void;
}

const SIDES: { id: OpeningSide; title: string }[] = [
  { id: 'white', title: 'White · 1.e4' },
  { id: 'black', title: 'Black · 1...e5 and 1...d5' },
];

export const RepertoireList = ({ progress, now, side: onlySide, onStudy }: RepertoireListProps) => {
  return (
    <div>
      {SIDES.filter(side => !onlySide || side.id === onlySide).map(side => {
        const lines = OPENING_LINES.filter(line => line.side === side.id);
        const groups = lines.reduce<string[]>((names, line) => {
          if (!names.includes(line.group)) {
            names.push(line.group);
          }
          return names;
        }, []);

        return (
          <section key={side.id} className="chess-group" aria-labelledby={`side-${side.id}`}>
            <h2 id={`side-${side.id}`}>{side.title}</h2>
            {groups.map(group => (
              <div key={group}>
                <h3 className="chess-kicker">{group}</h3>
                <ul className="chess-line-list">
                  {lines
                    .filter(line => line.group === group)
                    .map(line => {
                      const label = lineLabel(progress[line.id], now);
                      return (
                        <li key={line.id}>
                          <button
                            type="button"
                            className="chess-line-button"
                            onClick={() => onStudy(line.id)}
                          >
                            <div className="chess-line-meta">
                              <span className={`chess-label chess-label-${label.toLowerCase()}`}>
                                {label}
                                {line.role === 'warning' ? ' · warning' : ''}
                              </span>
                            </div>
                            <p className="chess-line-title">{line.name}</p>
                            <p>{line.idea}</p>
                          </button>
                        </li>
                      );
                    })}
                </ul>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
};
