# Component library

Shared UI primitives for Montessori Skye View. Font assignment lives here so pages do not pick faces ad hoc.

## Fonts

| Role | Token | Face | Use |
|---|---|---|---|
| Primary | `--font-primary` | Nunito | Buttons, form inputs, labels, navigation, and other actionable UI |
| Secondary | `--font-secondary` | Alegreya | Titles, body copy, and descriptions |

Legacy aliases remain available: `--font-heading` and `--font-body` resolve to the secondary face; `--font-practical` resolves to the primary face.

## Components

- `Title`, `Body`, `Description` — secondary font
- `Button`, `Label`, `TextField`, `Select`, `Textarea` — primary font

Import from `src/components/ui`.
