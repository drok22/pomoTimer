# pomoTimer

Pomodoro timers written in various languages and frameworks.

## Electron app

This repository now includes a desktop Electron app scaffold built with Electron Forge, Vite, React, and TypeScript.

### Run in development

```bash
npm install
npm start
```

### Verify the setup

```bash
npm run lint
npm run package
```

### Current structure

- `src/main.ts`: Electron main process
- `src/preload.ts`: secure preload bridge
- `src/renderer.tsx`: React renderer entry
- `src/App.tsx`: initial UI shell

The next step is implementing the actual pomodoro state machine and timer UI.
