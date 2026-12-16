import type { ComponentType } from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Schedule } from '../index';
import { FullTimeLanding } from '../FullTimeLanding';
import { PartTimeLanding } from '../PartTimeLanding';
import { contributionSentence, flexibleHoursLine } from '../../../config/publicCopy';

const withRouter = (Component: ComponentType) => () =>
  (
    <BrowserRouter>
      <Component />
    </BrowserRouter>
  );

describe('Schedule last row stays visible', () => {
  test.each([
    ['schedule', withRouter(Schedule)],
    ['full-time', withRouter(FullTimeLanding)],
    ['part-time', withRouter(PartTimeLanding)],
  ])('%s shows the flexible row and contribution sentence', (_name, View) => {
    render(<View />);
    expect(
      screen.getByText('Occasional visits, arranged ahead of time')
    ).toBeInTheDocument();
    expect(screen.getAllByText(contributionSentence).length).toBeGreaterThan(0);
    expect(screen.getByText(flexibleHoursLine)).toBeInTheDocument();
    expect(screen.getByText(/Need different hours\?/)).toBeInTheDocument();
    expect(
      screen.getByText(/flexible options for parents who need other accommodations/)
    ).toBeInTheDocument();
  });
});
