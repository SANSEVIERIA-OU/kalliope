# source env.sh — ambiente delle prove dell'incarico 3d-b (nessuna finestra: niente DISPLAY né WAYLAND_DISPLAY). Cartelle /tmp/lavoro-3d-costruzione/, porte 8890-8899.
# Playwright 1.64.1: è la versione che vuole la cache dei browser (chromium-1248, webkit-2370, ffmpeg-1013); Firefox 157 installato con `cli.js install firefox`.
export PW64=/workspace/REASONANCE/reasonance-next-porting/node_modules/.pnpm/playwright-core@1.64.1/node_modules/playwright-core
export PLAYWRIGHT=$PW64/index.mjs
export SKILL=/home/dev/.claude/plugins/cache/vibe-next/vibe-next/0.53.1/skills/design-system-generator
export PLAYWRIGHT_BROWSERS_PATH=/home/dev/.cache/ms-playwright
export CFT=/home/dev/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome
export PROGETTO=/workspace/kalliope
export P3D=/workspace/kalliope/design/lavoro/3d-perche/costruzione
export ESITI=$P3D/esiti
export LAV=/tmp/lavoro-3d-costruzione
unset DISPLAY WAYLAND_DISPLAY
