# Live Subtitle Viewer

Conference-ready Vue 3 + Vite SPA that listens to Socket.IO events and displays real-time subtitles per room (`?room=` query parameter).

## Features

- Connects to `VITE_SOCKET_URL` with `room` query for socket scoping.
- Transcription pane keeps the latest ~200 lines and renders bilingual (ZH / EN) pairs together for easy reading.
- Dark UI inspired by PyCon TW AI Notebook, responsive and conference friendly.
- Mock data kicks in automatically when `VITE_SOCKET_URL` is not set, so designers can preview UI without backend access.

## Getting Started

```bash
npm install
cp env.example .env.local   # update VITE_SOCKET_URL if you have one
npm run dev
```

Additional scripts:

| Command             | Description                       |
| ------------------- | --------------------------------- |
| `npm run build`     | Production build                  |
| `npm run preview`   | Preview the production build      |
| `npm run lint`      | ESLint with Vue + Prettier config |
| `npm run typecheck` | vue-tsc strict type-check         |

## Socket Payloads

- `subtitle`: `{ timestamp: number, segments: { lang: string, text: string }[] }`

This payload is handled in `src/composables/useSocket.ts` and fanned out to the transcription pane. Feel free to swap in your own emitter logic or extend the event list if you bring back extra panels later.
