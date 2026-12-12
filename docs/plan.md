# Plan: Nutrition Portion Calculator

Status: built locally. Food grams use draft energy shares, not a portion table. Not committed or deployed.

## Purpose

A guide for a doctor. The doctor enters one child or teenager and sees a suggested daily food plan. The doctor makes the final decision. The tool does not save or print results.

## Users and scope

- User: the doctor (mom of the repo owner). Personal, non-commercial use only.
- Ages 1 to 18, entered in whole years. Other ages are refused.
- Age bands (1–3, 4–6, 7–9, 10–12, 13–15, 16–18) are labels only.
- Version 1 excludes micronutrients, accounts, a database, offline mode, an install mode and a printout.
- No ADR. No future developer.

## Inputs

- Sex.
- Age in whole years (1 to 18).
- Weight (kg) and height (cm).
- Activity level: Inactive, Low active, Active, Very active. Not used for ages 1 and 2; hide it for those ages.
- Target energy. It starts at the requirement. The doctor can change it.

## Calculation

1. Requirement (kcal per day), from the reference formula.
   - Ages 1 and 2: male = −716.45 − 1.00 × age + 17.82 × height + 15.06 × weight + C (C = 20); female = −69.15 + 80.0 × age + 2.65 × height + 54.15 × weight + C (C = 15).
   - Ages 3 to 18: K + A × age + H × height + W × weight + C, with K, A, H, W by sex and activity level, and C by sex and age group.
   - Source: [Health Canada equations page](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/equations-estimate-energy-requirement.html). The National Academies text was not checked. This is accepted for version 1.
2. Macro grams from the macro split (energy share × target ÷ kcal per gram; protein 4, fat 9, carbohydrate 4).
   - Default: protein 15%, fat 30%, carbohydrate 55%.
   - Acceptable ranges: ages 1–3 protein 5–20, fat 30–40, carbohydrate 45–65. Ages 4–18 protein 10–30, fat 25–35, carbohydrate 45–65.
   - Warn when a value leaves the range. Source: [Health Canada macronutrient table](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-macronutrients-dietary-reference-intakes-tables-2005.html).
3. Food-group grams from the energy shares: grams = target × share ÷ 100 ÷ kcal per gram, rounded to whole grams. The formula works at any target. No table and no range limit.
4. Meal split divides each food group's daily grams among the meals.
   - Default with one snack: breakfast 25%, lunch 35%, dinner 30%, snack 10%.
   - Two snacks: the snack share splits equally (5% each).
   - Each meal takes the same share of every food group.
   - Source: press articles only. Shown as an editable default.

## Food energy shares

- Source: the doctor's shares, to be set. Until then, draft shares in `js/config.js` (`foodShares`), marked as a placeholder on screen.
- Each food group takes a share of the target energy. The shares sum to 100%.
- Each food group has kcal per gram. The grams follow from the share and this value. Draft values: USDA FoodData Central, American foods, not Vietnamese.
- The earlier portion-table drafts in `docs/` are superseded. They are kept only for reference.

## Custom settings (editable by the doctor)

- Editable: requirement coefficients, activity factors, macro split, meal split, food energy shares and food kcal per gram.
- Fixed: macro kcal per gram (4, 9, 4).
- Stored in the browser's local storage. Nothing is sent or stored elsewhere.
- Edited values show a "custom settings in use" flag.
- A reset button restores the reference values.
- Export and import as JSON. Import checks every value. It rejects missing, unknown or out-of-range values. Macro and meal splits must total 100%.
- Custom settings do not expire.

## Screen

- Desktop and tablet first. Phones usable but not tuned.
- Large default text.
- Show on the screen: source names, the custom-settings flag, the placeholder label while the draft shares are used, and the line that the doctor decides.
- No printout. No save of patient data.

## Technology and hosting

- Plain HTML, CSS and one small vanilla JavaScript file. No framework, build step or server.
- GitHub repository, private by default. Remote: `git@github.com:nhatxminh/nutrition-caculator.git`.
- Vercel Hobby, auto-deploy on push to `main`. Hobby terms limit use to personal, non-commercial use. Nothing is sold or promoted through the site.
- Address: the free `vercel.app` address.

## Build steps (after confirmation)

1. Create one reference-config file with all reference values and their sources.
2. Write the calculation module as plain functions.
3. Add tests with hand-checked examples: requirement, macro grams, nearest row, refusal outside the table, meal split totals.
4. Build the page: form, result view, custom-settings flag, reset, import and export.
5. Check the page in the browser on desktop and tablet widths.
6. Deploy only after the user approves the GitHub push and the Vercel project setup.

## Open items

- Doctor's energy shares and kcal per gram per food group (replace the drafts; not a blocker for the build).
- Energy unit: assumed kcal per day. Check it on the first test case.
- Reuse terms of the National Academies text (not checked).
- The 2024 National Academies macro-range letter (not read).

## Approvals needed

- Before the GitHub push.
- Before the Vercel project setup.
- Before any file download.
