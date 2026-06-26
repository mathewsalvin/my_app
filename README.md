# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## NVIDIA API Key (Antigravity AI)

This app integrates with NVIDIA Integrate via a client-side API key. To enable the AI features (tips, reports, chat), provide your API key using one of the following methods:

- Create a `.env` file in the project root and add your key using the `VITE_` prefix (required by Vite):

```bash
# copy the example then edit
cp .env.example .env
# open .env and paste your key after the =
# e.g. VITE_NVIDIA_API_KEY=nvapi-xxxxxxxxxxxxxxxxxxxxx
```

- Or enter the key in the app Settings screen (persisted to `localStorage`).

Notes:
- Never commit your real API key to a public repository. Use `.env` (ignored by git) or set the key through the Settings UI.
- After adding `.env`, restart the dev server (`npm run dev`) so Vite picks up the new environment variable.

