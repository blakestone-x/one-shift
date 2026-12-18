# One Shift

Can a keyed craft plate slide over **all** its fixed pegs without turning?
One Shift turns measured peg-to-hole offsets into a shared-fit diagram.
It runs in one HTML file, offline, with no installation, uploads, or accounts.

## Try it

1. Open [index.html](index.html) directly in a modern browser.
2. **Pairwise only** shows three constraints with pairwise overlap but no
   common shift. **Common fit** shows an example of one shift that clears
   all three. **Touching only** reports a borderline result, not a fit.
3. Choose **Start blank** to clear the example and enter your own measurements.
   Start with one pair, use **Add pair** for each additional peg, and choose
   **Check fit**. Measure round holes and the
   corresponding fixed round pegs from the same origin, in the same
   orientation. For each pair, enter **fixed peg center minus plate hole
   center**, in X and Y, and both diameters. For example, peg X = 10.4 mm and
   hole X = 10.0 mm gives X shift = +0.4 mm. A positive X result means move
   the plate in your positive X direction.

The inputs are decimal millimeters: up to 12 pairs, offsets within ±10,000 mm,
diameters from 0.01 to 2,000 mm, and optional nonnegative radial allowance
up to 1,000 mm. Commas, scientific notation and units in the fields are not
accepted. Changes aren't saved.

## Read the result

For a pair with centers displaced by `(x,y)`, a shift is allowed inside the
disk centered at `(x,y)` with radius `(hole diameter − peg diameter)/2`,
minus your radial allowance. The allowance is simply clearance you choose
to reserve based on your measurements. The app does not estimate uncertainty.

- **Common shift found** means the model found one shift even after
  shrinking the allowed disks slightly to avoid a floating-point boundary
  decision. The reported minimum modeled clearance is at that shift, not
  the greatest possible clearance.
- **No common shift** means the program found no common shift even after
  slightly expanding the modeled disks.
- **Borderline** covers mere contact and cases near the numerical boundary.
  Don't treat it as a fit. The software guard is a floating-point aid, not a
  measurement tolerance or a safety margin.

This is a 2D translation-only calculation for nonstructural hobby fixtures.
It does not find rotations or account for tilt, thickness, obstacles, oval
holes, edge distances, structural loads, or measurement error. Dry-fit the
parts before committing to anything irreversible.

The geometric approach is established; this is a shortcut for fixed-axis
bench measurements, not a new tolerance-analysis method. See [Hole
Matching](https://faculty.washington.edu/fscholz/Reports/holematch.pdf) for
prior analysis and the [GD&T hole-pattern calculator](https://gdttools.com/hole-pattern)
for a different workflow based on worst-case design dimensions.

## Tests

Run `node --test geometry.test.cjs` to test the same solver embedded in the
HTML. With Playwright and Chromium available, `python onboarding_browser.py`
checks the examples and starts a measured fixture in a narrow offline browser.
Node.js and Python are not needed to use the page.

[MIT](LICENSE)
