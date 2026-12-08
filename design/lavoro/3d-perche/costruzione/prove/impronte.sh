#!/bin/bash
# Impronte (sha256 abbreviate) dei file della pagina e dei suoi componenti. Uso: impronte.sh <etichetta>  → stampa e aggiunge a impronte.log
cd /workspace/kalliope
F="website/perche/index.html website/perche/perche.js website/componenti.js design-system/componenti/fuori-dentro.css design-system/componenti/corsie.css design-system/componenti/finestra-righe.css design-system/componenti/perche.css design-system/token.css design-system/TOKEN.md design-system/SISTEMA.md design-system/metodo.config.mjs design-system/catalogo/index.html design-system/catalogo/catalogo-perche.js design-system/catalogo/catalogo-perche.css website/lingue/it.po website/lingue/site.pot"
{ echo "## $1 · $(date '+%d/%m/%Y %H:%M')"; for f in $F; do printf '%s  %s\n' "$(sha256sum "$f" | cut -c1-12)" "$f"; done; } | tee -a /tmp/lavoro-3d-costruzione/impronte.log
