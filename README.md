# LAYERS — A Descent Through the Internet

A psychological horror web experience built with React. Simulates descending through 7 progressively disturbing layers of the internet.

---

## Layers

| # | Layer | Style |
|---|-------|-------|
| 1 | Surface Web | Clean blog / news site |
| 2 | Deep Web | Database terminal, login forms, live logs |
| 3 | Dark Web | Chatroom with bots that remember you |
| 4 | Mariana's Web | Floating, drifting, glitching UI |
| 5 | Mediator Layer | Minimalist Q&A — answers stored and echoed |
| 6 | The Fog | Heavy fog overlay, lagging cursor |
| 7 | Primarch System | Abstract geometric horror — session data exposed |

---

## Setup & Local Development

### Prerequisites

- Node.js 18+ and npm

### Install & Run

```bash
npm install
npm start
```

The app runs at `http://localhost:3000`.

---

## Deploy to GitHub Pages

### 1. Create a GitHub repository

Go to [github.com/new](https://github.com/new) and create a repo named `layers-horror`.

### 2. Update homepage in package.json

Edit `package.json` and replace `YOUR_GITHUB_USERNAME` with your actual GitHub username:

```json
"homepage": "https://YOUR_GITHUB_USERNAME.github.io/layers-horror"
```

### 3. Initialise git and push

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/layers-horror.git
git push -u origin main
```

### 4. Deploy

```bash
npm run deploy
```

This runs `npm run build` then pushes the built files to the `gh-pages` branch.

Your site will be live at:
`https://YOUR_GITHUB_USERNAME.github.io/layers-horror`

> **Note:** GitHub Pages may take 1–2 minutes to go live after the first deploy.

### Re-deploying after changes

```bash
npm run deploy
```

---

## Project Structure

```
layers-horror/
├── public/
│   └── index.html              ← HTML shell (has hidden HTML comments)
├── src/
│   ├── index.jsx               ← React entry point
│   ├── context/
│   │   └── GameContext.jsx     ← Global state (layer, clicks, inputs, etc.)
│   ├── components/
│   │   ├── App.jsx             ← Layer router + transition manager
│   │   ├── layers/
│   │   │   ├── LayerSurface.jsx   ← Layer 1
│   │   │   ├── LayerDeep.jsx      ← Layer 2
│   │   │   ├── LayerDark.jsx      ← Layer 3
│   │   │   ├── LayerMariana.jsx   ← Layer 4
│   │   │   ├── LayerMediator.jsx  ← Layer 5
│   │   │   ├── LayerFog.jsx       ← Layer 6
│   │   │   └── LayerPrimarch.jsx  ← Layer 7
│   │   ├── effects/
│   │   │   ├── GlitchEffect.jsx   ← Reusable glitch text component
│   │   │   ├── FogOverlay.jsx     ← Mouse-tracking fog
│   │   │   └── CursorEffect.jsx   ← Lagging cursor
│   │   └── ui/
│   │       ├── LayerTransition.jsx ← Black-screen transition
│   │       └── Endings.jsx        ← Three endings screen
│   ├── hooks/
│   │   ├── useIdle.js           ← Fires callback after N idle seconds
│   │   └── useGlitch.js         ← Periodic text distortion hook
│   ├── styles/
│   │   ├── global.css           ← Animations + shared utilities
│   │   ├── LayerSurface.module.css
│   │   ├── LayerDeep.module.css
│   │   ├── LayerDark.module.css
│   │   ├── LayerMariana.module.css
│   │   ├── LayerMediator.module.css
│   │   ├── LayerFog.module.css
│   │   ├── LayerPrimarch.module.css
│   │   └── Endings.module.css
│   └── utils/
│       └── textEffects.js       ← distort(), glitchElement(), fakeHex() etc.
└── package.json
```

---

## Endings

The game tracks your behaviour and influences which ending is *recommended* (highlighted) in Layer 7:

| Ending | Trigger |
|--------|---------|
| **Escape** | Default ending — terminate the connection |
| **Assimilation** | Sent many messages or answered many questions |
| **Observer** (rare) | Very few clicks, no forced access attempts |

All three endings can always be chosen manually.

---

## Easter Eggs

- Run the experience more than once — Layer 1 remembers you ("You returned.")
- Layer 3 bots echo back things you typed in Layer 5
- Inspect the HTML source of `index.html`
- Hover over barely-visible elements in Layer 2 three times
- Play at night (22:00–05:00) for slightly more aggressive effects

---

## Adding Audio (Optional)

Install Howler.js:

```bash
npm install howler
```

Then create `src/components/effects/AudioManager.jsx` and import ambient loops per layer.
Place `.mp3` files in `public/audio/` and reference them as `/layers-horror/audio/layer1.mp3` etc.
