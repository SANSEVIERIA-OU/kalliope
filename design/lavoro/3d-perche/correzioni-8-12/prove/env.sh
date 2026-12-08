# source env.sh — ambiente delle prove delle correzioni del giudizio (8/12/2026). Nessuna finestra: niente DISPLAY né WAYLAND_DISPLAY.
# Playwright 1.64.1 di RSNNC (chromium-1248, firefox-1555, webkit-2370, ffmpeg-1013: quelli di ~/.cache/ms-playwright; con la 1.65.2 il WebKit 2388 non parte: manca libicudata.so.74), skill swissknife 0.55.0.
export PLAYWRIGHT=/workspace/RSNNC/reasonance/node_modules/.pnpm/playwright-core@1.64.1/node_modules/playwright-core/index.mjs
export SKILL=/home/dev/.claude/plugins/cache/swissknife/swissknife/0.55.0/skills/design-system-generator
export PLAYWRIGHT_BROWSERS_PATH=/home/dev/.cache/ms-playwright
export PROGETTO=/workspace/kalliope
export P8=/workspace/kalliope/design/lavoro/3d-perche/correzioni-8-12
export ESITI=$P8/esiti
export LAV=/tmp/claude-1000/s/850526880662/scratchpad/lav
unset DISPLAY WAYLAND_DISPLAY
mkdir -p "$LAV"
