#!/bin/bash
# SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1
# One Codex session for a group of languages, in the main tree: perche-gruppo.sh BRIEF NAME "de fr …" [images…]
set -u
B="$1"; N="$2"; LANGS="$3"; shift 3
IMG=(); for f in "$@"; do IMG+=(-i "$f"); done
D=/workspace/kalliope/design/lavoro/5-traduzioni/log-perche; mkdir -p "$D"
start=$(date +%s)
echo "$(date +%H:%M:%S) start $N ($LANGS)" >> "$D/coda.log"
{ cat "$B"; printf '\n\nLANGS = %s\n' "$LANGS"; } | \
  /home/dev/.local/bin/codex exec -C /workspace/kalliope -s workspace-write -c approval_policy='"never"' \
    -m gpt-6.2-astra -c model_reasoning_effort='"high"' --color never "${IMG[@]}" \
    -o "$D/$N.ultimo.md" - > "$D/$N.log" 2>&1
rc=$?
echo "$(date +%H:%M:%S) end $N rc=$rc $(( ($(date +%s)-start)/60 )) min" >> "$D/coda.log"
