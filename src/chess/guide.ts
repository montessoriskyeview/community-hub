export interface IGuardrail {
  title: string;
  detail: string;
}

export interface IRoadmapStage {
  title: string;
  detail: string;
  current?: boolean;
}

/**
 * Study rules for a player around 1100.
 * The repertoire is intentionally narrow: 1.e4 as White, 1...e5 as Black,
 * and 1...d5 against 1.d4.
 */
export const GUARDRAILS: IGuardrail[] = [
  {
    title: 'One repertoire until it is known',
    detail:
      'White plays 1.e4. Black answers 1.e4 with 1...e5 and 1.d4 with 1...d5. Do not add a second opening while any line here is still new. Open games teach the tactics that raise a 1100 rating. A second system can wait.',
  },
  {
    title: 'The idea comes before the moves',
    detail:
      'Each line has one sentence. If you cannot say what you are trying to do, the moves are not memorized. When the opponent leaves the line, play that sentence: develop, castle, and fight for the center.',
  },
  {
    title: 'Go about ten moves in',
    detail:
      'Each line runs to about move 10, a few moves into the middlegame: develop, castle, and one central idea. A memorized move 15 still matters less than that plan. When they leave the line, play the plan anyway.',
  },
  {
    title: 'A different legal move is a miss of your line',
    detail:
      'The trainer checks the repertoire, not whether another move is playable. Feedback will say when your try was legal. Play your move anyway, so the positions stay familiar.',
  },
  {
    title: 'Traps are labeled warning',
    detail:
      'Scholar’s Mate, the Fried Liver, the Stafford, the Damiano, the Two Knights fork, and the Blackmar-Diemer are here so you know the counter. Do not switch your repertoire over to the trap.',
  },
  {
    title: 'Known means three different days',
    detail:
      'A correct recall scores once per day. The line is marked known on the third successful day, then it comes back after a few days, then a week. Cramming the same line today does not move it forward.',
  },
  {
    title: 'Today stays small',
    detail:
      'The Today queue gives you reviews that are due, plus at most three new lines. If eight or more reviews are waiting, it introduces nothing new. You can still open a line from the list.',
  },
  {
    title: 'This page stays off the public site',
    detail:
      'Nothing in the navigation, footer, or sitemap points here. The address is /chess, and search engines are told not to index it.',
  },
];

export const ROADMAP: IRoadmapStage[] = [
  {
    title: 'Openings and counters',
    detail:
      'The lines you will actually see around 1100, the idea behind each one, and spaced review. This is the page you are on.',
    current: true,
  },
  {
    title: 'Tactics from these openings',
    detail:
      'f7, pins on the e-file, the queen on d5, and the Scholar’s Mate pattern. Short sets after a review session, using positions from lines you already know.',
  },
  {
    title: 'One middlegame per structure',
    detail:
      'Italian with d3, the e5 wedge against the French and Caro, the open center after the Alapin, and the solid Queen’s Gambit. Plans and typical piece squares, not more move memorization.',
  },
  {
    title: 'Endgames these structures produce',
    detail:
      'King and pawn, rook endings with one extra pawn, and the bishop pair from the Exchange Ruy. At 1100 this is worth more rating than a second opening.',
  },
  {
    title: 'Your own games',
    detail:
      'Tag a finished game with the repertoire line and the first move where you left it. The miss becomes a review card.',
  },
  {
    title: 'Play the line out',
    detail:
      'Once a line is known, play it to move 10 against a person or a slow sparring partner. The goal is to reach the plan, not to chase an engine evaluation.',
  },
];
