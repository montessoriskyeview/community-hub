import { GUARDRAILS, ROADMAP } from '../../chess/guide';

export const GuidePanel = () => {
  return (
    <div className="chess-guide">
      <section aria-labelledby="guardrail-heading">
        <h2 id="guardrail-heading">Guardrails</h2>
        <ol>
          {GUARDRAILS.map(item => (
            <li key={item.title} className="chess-guide-item">
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="roadmap-heading">
        <h2 id="roadmap-heading">Roadmap</h2>
        <ol>
          {ROADMAP.map((stage, index) => (
            <li key={stage.title} className="chess-guide-item">
              <h3>
                {index + 1}. {stage.title}
                {stage.current ? ' · this page' : ''}
              </h3>
              <p>{stage.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
