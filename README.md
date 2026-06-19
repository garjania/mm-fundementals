# MM-Theory Sample Visualizer

Interactive 2D scatter plot for exploring how MM-Theory hyperparameters shape sample distributions.

## Project structure

```
mm-fundementals/
├── index.html          # Entry page
├── css/
│   └── styles.css      # Layout and UI styles
├── js/
│   ├── app.js          # UI wiring and app state
│   ├── rng.js          # Seeded random number generation
│   ├── samples.js      # Sample generation from the model
│   ├── stats.js        # Covariance and eigen helpers
│   └── plot.js         # Canvas rendering
└── .nojekyll           # Skip Jekyll on GitHub Pages
```

## Local preview

From the repo root:

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080).

> ES modules require a local server; opening `index.html` directly from disk may block module loading.

## GitHub Pages

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Choose the `main` branch and the `/ (root)` folder.
5. Save. The site will be published at `https://garjania.github.io/mm-fundementals/`.

No build step is required — the site is static HTML, CSS, and JavaScript.
