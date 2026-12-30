import { CSSProperties, useId } from 'react';
import { Button } from '@mui/material';
import {
  Body,
  Button as LibraryButton,
  Description,
  Label,
  Select,
  Textarea,
  TextField,
  Title,
} from '../../components/ui';
import { PALETTES, type IPalette, type PaletteId } from '../../theme/palettes';
import './style-guide.css';

const PALETTE_ORDER: PaletteId[] = ['01', '02', '03', '04'];

const paletteStyle = (palette: IPalette): CSSProperties =>
  ({
    '--color-background': palette.background,
    '--color-text': palette.text,
    '--color-decorative-1': palette.decorative[0],
    '--color-decorative-2': palette.decorative[1],
    '--color-decorative-3': palette.decorative[2],
    '--text-dark': palette.text,
    '--text-light': palette.text,
    '--text-secondary': palette.text,
    '--white': palette.background,
    '--cloud-white': palette.background,
    '--off-white': palette.background,
    '--light-gray': palette.background,
    '--medium-gray': palette.decorative[0],
    '--primary-blue': palette.text,
    '--primary-green': palette.text,
    '--black': palette.text,
  }) as CSSProperties;

const PaletteColumn = ({ palette }: { palette: IPalette }) => {
  const fieldId = useId();

  return (
    <article
      className="style-guide-palette"
      style={paletteStyle(palette)}
      aria-labelledby={`${fieldId}-title`}
    >
      <h2 id={`${fieldId}-title`}>
        Palette {palette.id}: {palette.name}
      </h2>
      <p className="style-guide-note">
        Background {palette.background}. Text {palette.text}.
      </p>

      <div className="style-guide-header-bar">
        <img
          className="site-logo"
          src={`${process.env.PUBLIC_URL || ''}/logo.webp`}
          alt=""
          width={250}
          height={264}
        />
        Header
      </div>

      <h3>Colors</h3>
      <div className="style-guide-swatches">
        <div className="style-guide-swatch">
          <div
            className="style-guide-swatch-chip"
            style={{ background: palette.background }}
          />
          <span className="style-guide-swatch-label">Background</span>
          {palette.background}
        </div>
        <div className="style-guide-swatch">
          <div
            className="style-guide-swatch-chip"
            style={{ background: palette.text }}
          />
          <span className="style-guide-swatch-label">Text</span>
          {palette.text}
        </div>
        {palette.decorative.map((color, index) => (
          <div key={color} className="style-guide-swatch">
            <div
              className="style-guide-swatch-chip"
              style={{ background: color }}
            />
            <span className="style-guide-swatch-label">
              Decorative {index + 1}
            </span>
            {color}
          </div>
        ))}
      </div>

      <h3>Type</h3>
      <p className="style-guide-type-title">Title</p>
      <p className="style-guide-type-section">Section heading</p>
      <p className="style-guide-type-subheading">Subheading</p>
      <p className="style-guide-type-body">
        Titles, body, and descriptions use the secondary font, Alegreya, at
        1.125rem. A <a href="#style-guide-link">sample link</a> stays underlined.
      </p>
      <p className="style-guide-type-practical">
        Buttons, form inputs, and other actionable UI use the primary font,
        Nunito.
      </p>

      <h3>Buttons</h3>
      <div className="style-guide-stack">
        <Button variant="contained">Primary button</Button>
        <Button variant="outlined">Outline button</Button>
        <Button variant="text">Text button</Button>
        <Button variant="contained" disabled>
          Disabled button
        </Button>
      </div>

      <h3>Form inputs</h3>
      <div className="style-guide-stack">
        <div className="style-guide-field">
          <label htmlFor={`${fieldId}-name`}>Name</label>
          <input id={`${fieldId}-name`} type="text" defaultValue="Sample name" />
        </div>
        <div className="style-guide-field">
          <label htmlFor={`${fieldId}-program`}>Program</label>
          <select id={`${fieldId}-program`} defaultValue="part-time">
            <option value="part-time">Part-time</option>
            <option value="full-time">Full-time</option>
          </select>
        </div>
        <div className="style-guide-field">
          <label htmlFor={`${fieldId}-message`}>Message</label>
          <textarea
            id={`${fieldId}-message`}
            defaultValue="Sample message"
          />
        </div>
        <label className="style-guide-choice">
          <input type="checkbox" defaultChecked />
          Checkbox
        </label>
        <label className="style-guide-choice">
          <input type="radio" name={`${fieldId}-radio`} defaultChecked />
          Radio
        </label>
        <div className="style-guide-field">
          <label htmlFor={`${fieldId}-disabled`}>Disabled field</label>
          <input
            id={`${fieldId}-disabled`}
            type="text"
            defaultValue="Disabled"
            disabled
          />
        </div>
      </div>

      <h3>Surfaces and rules</h3>
      <div className="style-guide-card">
        <p className="style-guide-type-body">
          Cards and page surfaces use the palette background and a 4px corner.
        </p>
        <hr className="style-guide-rule" />
        <hr className="style-guide-rule style-guide-rule-2" />
        <hr className="style-guide-rule style-guide-rule-3" />
      </div>

      <h3>Footer banner</h3>
      <div className="footer-banner">
        <div className="footer-banner-strip">
          <img
            src={`${process.env.PUBLIC_URL || ''}/flyer-banner.webp`}
            alt="Montessori Skye View Learning Center"
            width={2688}
            height={384}
          />
        </div>
      </div>
    </article>
  );
};

export const StyleGuidePage = () => {
  return (
    <div className="style-guide">
      <header className="style-guide-intro">
        <h1>Style guide</h1>
        <p>
          Internal catalog of the website styles. The live site still uses one
          seasonal palette. This page places all four palettes side by side so
          type, buttons, forms, and surfaces can be compared.
        </p>
      </header>

      <section className="style-guide-shared" aria-labelledby="component-library">
        <h2 className="style-guide-section-title" id="component-library">
          Component library
        </h2>
        <p>
          Library text uses the secondary font. Library controls use the primary
          font.
        </p>
        <Title level={2}>Library title</Title>
        <Body>Library body copy for titles, body, and descriptions.</Body>
        <Description>Library description text stays in Alegreya.</Description>
        <div className="style-guide-stack">
          <LibraryButton>Library button</LibraryButton>
          <div className="style-guide-field">
            <Label htmlFor="style-guide-library-name">Library name</Label>
            <TextField
              id="style-guide-library-name"
              type="text"
              defaultValue="Sample name"
            />
          </div>
          <div className="style-guide-field">
            <Label htmlFor="style-guide-library-program">Library program</Label>
            <Select id="style-guide-library-program" defaultValue="part-time">
              <option value="part-time">Part-time</option>
              <option value="full-time">Full-time</option>
            </Select>
          </div>
          <div className="style-guide-field">
            <Label htmlFor="style-guide-library-message">Library message</Label>
            <Textarea
              id="style-guide-library-message"
              defaultValue="Sample message"
            />
          </div>
        </div>
      </section>

      <section className="style-guide-shared" aria-labelledby="shared-exceptions">
        <h2 className="style-guide-section-title" id="shared-exceptions">
          Shared exceptions
        </h2>
        <p>
          The header and form inputs stay white in every season. The footer
          banner sits on a #EAE6DC strip.
        </p>
        <div className="style-guide-shared-row">
          <div className="style-guide-header-sample">
            <p className="style-guide-type-practical">Header</p>
            <div className="style-guide-header-bar">White header</div>
          </div>
          <div className="style-guide-input-sample">
            <div className="style-guide-field">
              <label htmlFor="style-guide-shared-input">Form input</label>
              <input
                id="style-guide-shared-input"
                type="text"
                defaultValue="Always white"
              />
            </div>
          </div>
          <div className="style-guide-banner-sample">
            <p className="style-guide-type-practical">Banner strip</p>
            <div className="footer-banner">
              <div className="footer-banner-strip">
                <img
                  src={`${process.env.PUBLIC_URL || ''}/flyer-banner.webp`}
                  alt="Montessori Skye View Learning Center"
                  width={2688}
                  height={384}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="palette-comparison">
        <h2 className="style-guide-section-title" id="palette-comparison">
          Palettes side by side
        </h2>
        <div className="style-guide-palettes">
          {PALETTE_ORDER.map(id => (
            <PaletteColumn key={id} palette={PALETTES[id]} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default StyleGuidePage;
