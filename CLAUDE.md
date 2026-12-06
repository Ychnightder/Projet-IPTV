# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

"Onde" is an IPTV app that streams live TV from a **Freebox** (French ISP router) on the local network. Two parts: `backend/` (Express API + MediaMTX) and `app/` (Expo client for mobile, Android TV and web; see `app/AGENTS.md`). `design/` holds the PNG mockups — Mobile, TV and Web, each with a home screen (Accueil) and a player (Lecteur) — that the app implements.

App essentials (`app/src/`): one route per screen in `app/` (tabs `(tabs)/` + `lecteur/[id]`), and each screen picks a layout per platform with `useLayoutKind()` (`tv` = `Platform.isTV`, `web` = web ≥ 1024 px, else `mobile`) from `screens/home|player/`. Native reads channels, EPG and RTSP straight from the Freebox (`services/freebox.ts`, played with libVLC); web goes through the backend (`services/channels.web.ts`, HLS). Icons in `components/ui/Icon.tsx` are temporary glyphs, meant to be swapped for real assets in that single file. Metro running on Windows may miss file edits made from WSL: restart it with `--clear` if a change doesn't show.

Code comments and log messages are in French; keep that convention.

## Commands

All commands run from `backend/`:

```bash
npm install
npm run mediamtx:install   # one-time: downloads the MediaMTX binary into backend/mediamtx/ (gitignored)
npm run dev                # tsx watch src/server.ts (default port 3001, override via PORT in backend/.env); also spawns MediaMTX
npx tsc --noEmit           # type-check (no build/lint/test scripts are defined yet)
```

Manual playback test: `http://localhost:<PORT>/player.html` (served from `backend/public/`, plays `/api/channels` HLS links with hls.js).

There is no test framework, linter, or production build configured. `tsx` does not type-check, so run `tsc --noEmit` to catch type errors.

## Architecture

Express 5 + TypeScript, ESM (`"type": "module"`, `module: nodenext`). Relative imports **must** use the `.js` extension (e.g. `'./routes/channel.routes.js'`), and type-only imports must use `import type` (`verbatimModuleSyntax` is on). `strict`, `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes` are enabled.

Layers: `routes/` → `controllers/` → `services/`, with shared types in `models/Channel.model.ts` (`ChannelInfo`, `Program`). `ChannelInfo` is the response shape the clients consume.

Data flow, all from the Freebox local API at `http://mafreebox.freebox.fr`:

1. **Playlist**: `freebox.service.fetchAndParsePlaylist()` downloads the Freebox M3U (`FREEBOX_M3U_URL`) and parses it with `iptv-playlist-parser`. This gives stream URLs (RTSP).
2. **Channel UUID mapping**: `loadChannelsMapping()` joins `/api/latest/tv/bouquets/freeboxtv/channels/` (UUIDs + `available`, no names) with `/api/latest/tv/channels/` (object keyed by UUID with `name`, `logo_url`). The result maps normalized name to Freebox UUID (`uuid-webtv-NNN`) for available channels only, cached in memory for the process lifetime. M3U names (`"2 - France 2 (auto)"`) and API names (`"France 2"`) differ, so both sides go through `normalizeChannelName()` to match them. Change that function with care: it is the join key between the two sources.
3. **EPG**: `refreshAllEpg()` calls `/api/latest/tv/epg/by_time/{timestamp}/` for the current and the next hour. Each call returns one-hour slots for **all** channels, and the two slots are merged into an in-memory cache of raw programs per UUID. `startEpgWorker()` in `server.ts` runs it at startup and then every 5 minutes. `getCachedEPG(uuid)` works out the current/next `Program` and its progress at read time. Request handlers must read through it and not call the Freebox per request.

4. **Video (MediaMTX)**: browsers can't play RTSP, so all clients use HLS served by [MediaMTX](https://github.com/bluenviron/mediamtx). `mediamtx.service.ts` spawns `backend/mediamtx/mediamtx.exe` (or `mediamtx`) with `mediamtx/mediamtx.yml` and passes `FFMPEG_PATH` from `ffmpeg-static`. It kills MediaMTX on exit, including `tsx watch` restarts. MediaMTX paths `tv/<service>` (720p) and `tv/<service>/<hd|sd|ld>` (source resolution) use `runOnDemand`: the first viewer starts an ffmpeg that reads the Freebox RTSP and pushes MPEG-TS over SRT to MediaMTX, and it stops 10 s after the last viewer leaves. `<service>` is the `service=` query param of the Freebox RTSP URL. The controller builds `streams.hls` / `streams.hlsHd` as `http://<request host>:8888/tv/<service>[/hd]/index.m3u8` (override with `MEDIAMTX_PUBLIC_URL`). Ports: 8888 HLS, 8554 RTSP (TCP), 8890 SRT (UDP), 127.0.0.1:9997 API (`/v3/paths/list` for debugging).

Why the ffmpeg command in `mediamtx.yml` looks the way it does (each was a real failure; don't "simplify" it back):

- Freebox RTSP is **UDP only** (TCP → `461 Unsupported Transport`). `-buffer_size` avoids packet loss.
- Publish via **SRT**, not RTSP: RTSP publish fails with `AAC with no global headers`. This is also why the old `@ffmpeg-installer/ffmpeg` (a 2018 build without libsrt) was replaced by `ffmpeg-static`.
- **Video is re-encoded** (libx264 + `yadif`): Freebox H.264 is interlaced, and MediaMTX's HLS muxer crashes on it (`DTS is not monotonically increasing`). `-tune zerolatency` removes B-frames. `scale`/`setsar` fixes the anamorphic 1440x1080 source.
- **Audio is re-encoded** to AAC-LC: Freebox HE-AAC is rejected by MediaMTX (`unable to decode ADTS`). For the same reason WebRTC is disabled (no AAC support in WebRTC, so no sound).
- MediaMTX answers the first HLS request with a `302 ?cookieCheck=1` redirect. Players follow it automatically; use `curl -L` when testing.

**Freebox rate limit:** the Freebox API returns HTTP 429 after roughly 80 requests in quick succession and then blocks for several seconds. Never fetch per-channel data (one request per channel × ~300+ channels) in a loop; use the bulk endpoints.

## Current state / gotchas

- `GET /api/channels` returns `{ success, count, channels: ChannelInfo[] }`. It is built from `loadFreeboxChannels()` (Freebox bouquet + channel names/logos, cached), **not** the M3U. The M3U has no groups and lists each channel once per quality, while the bouquet API already gives number, UUID and per-quality RTSP streams. Channels without streams are skipped. `id` is the Freebox UUID. `group` is `TNT` for numbers ≤ 27, otherwise `Freebox TV`. Regional variants (e.g. the France 3 regions) share a `number` and differ by `subNumber`.
- The HLS URLs the Freebox itself lists in `streams[].hls` (port 8765) return 503. Don't use them; HLS comes from MediaMTX.
- Each channel being watched costs one live x264 encode (`veryfast`) on the backend machine.
- `import 'dotenv/config'` must stay the **first** import in `server.ts`. Services read `process.env` at module load (e.g. `FREEBOX_M3U_URL`), and ESM imports are evaluated before the module body runs.
- `ffmpeg-static` needs its install script to download the binary. Recent npm versions may block it (`allow-scripts` warning); run `npm approve-scripts ffmpeg-static` if `node_modules/ffmpeg-static/ffmpeg(.exe)` is missing.
- `fluent-ffmpeg` and `xml2js` are installed but unused.
- The backend only works on a network that can reach `mafreebox.freebox.fr`. Elsewhere, Freebox calls fail and the services log an error, then return empty results.
