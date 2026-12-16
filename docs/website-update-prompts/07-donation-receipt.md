# Prompt 07 — Donation receipt pending language

You are editing a different repo: `/Users/gavin/code/openclaw/.cursor/skills/donation-receipt/`.

The receipt PDF currently says Montessori Skye View is a 501(c)(3) and that the gift is tax-deductible. That determination is pending. Do not issue deductible language.

## Own only these files

- `scripts/generate_receipt.py`
- `SKILL.md` where it tells the operator the gift is currently tax-deductible or that MSV is already a 501(c)(3)

## Do not change

EIN handling. Amount formatting. Date formatting. The rest of the receipt layout.

## Replacement sentence

Use this sentence wherever the PDF currently claims present 501(c)(3) status or a tax-deductible gift:

> Montessori Skye View is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.

Leave a comment in the generator that counsel should review the wording.

Known lines today:

- Subtitle: `A 501(c)(3) Nonprofit Organization`
- Body text that says the tax-deductible portion and that the contribution is tax-deductible to the extent allowed by law
- The line that the organization's 501(c)(3) status applies to the gift

Replace the deductible claims. Do not leave a second sentence that still calls the gift deductible.

Update `SKILL.md` so the next run of this skill does not reintroduce deductible language while the determination is pending. Keep the counsel-review note there too.

## Return

The before/after of each changed sentence, confirmation EIN handling was not changed, and that you did not generate or send a receipt to anyone.
