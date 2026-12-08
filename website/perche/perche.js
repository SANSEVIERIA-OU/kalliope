/* SPDX-License-Identifier: LicenseRef-SANSEVIERIA-1.1 */
// «Perché Kalliope» nella direzione 2: chi non parla resta fuori; con Kalliope ciò che scrive entra nella chiamata, con una voce.
// Il primo schermo comincia «fuori»: il tuo riquadro piccolo sopra la riunione, la frase in chat (bolla tratteggiata), Paola che parla e
// nessuno che si gira. Poi Invio: il riquadro scende nel suo posto, la bolla si riempie e le parole si accendono sui tempi veri della
// registrazione (voce/tempi.json, senza suono: il suono è nella home e in «Ascolta»), le onde partono da «Tu» e chi ascolta si gira.
// «In chat» e «Con Kalliope» portano la scena da una parte e dall'altra. Sotto: i turni (la cornice li fa entrare, qui chi ascolta si gira),
// la finestra che scrive al passo di una persona con le parole proposte, i quattro punti che cambiano la scena accanto, la chiusura.
// Nessun testo e nessun colore qui: i testi stanno nella pagina (anche in <template id="testi-pagina">), i valori in token.css.
// Senza script la pagina è intera, al suo stato finale (la frase detta, i turni disegnati, la finestra vuota, il primo punto in scena).
// Con «riduci movimento» ogni scena è al suo stato finale e i comandi cambiano lo stato senza movimento.
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const {testo: T} = window.Testi;
  const RADICE = new URL('../', document.currentScript.src);
  const radice = getComputedStyle(document.documentElement);
  const tok = n => radice.getPropertyValue(n).trim();
  const senzaStili = !tok('--entra');
  const ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches || senzaStili;
  const tempo = n => { const v = tok(n), t = v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000; return isFinite(t) ? t : 0; };
  const ENTRA = tok('--entra');
  const verso = () => (getComputedStyle(document.documentElement).direction === 'rtl' ? -1 : 1);

  // ---------- l'orologio della scena: cammina solo con la scheda in vista ----------
  let fermoTot = 0, nascostoDa = document.hidden ? performance.now() : null;
  const tScena = () => (nascostoDa === null ? performance.now() : nascostoDa) - fermoTot;
  const agenda = [];
  let giraAgenda = 0;
  function dopo(ms, f) {
    const e = {t: tScena() + ms, f};
    agenda.push(e);
    if (!giraAgenda) giraAgenda = requestAnimationFrame(passoAgenda);
    return e;
  }
  function passoAgenda() {
    giraAgenda = 0;
    const t = tScena();
    for (let i = 0; i < agenda.length;) {
      const e = agenda[i];
      if (e.annullato) agenda.splice(i, 1);
      else if (e.t <= t) { agenda.splice(i, 1); e.f(); } else i++;
    }
    if (agenda.length) giraAgenda = requestAnimationFrame(passoAgenda);
  }
  const annulla = lista => { lista.forEach(e => { e.annullato = true; }); lista.length = 0; };
  const annuncio = $('#annuncio');
  function annuncia(t) { if (!annuncio) return; annuncio.textContent = ''; setTimeout(() => { annuncio.textContent = t; }, 60); }

  // ---------- i tempi della voce ----------
  let TEMPI = null;
  const tempiPronti = fetch(new URL('voce/tempi.json', RADICE)).then(r => (r.ok ? r.json() : Promise.reject())).then(j => { TEMPI = j; }).catch(() => {});
  function datiFile(nome) {
    if (TEMPI && TEMPI.file && TEMPI.file[nome]) return {passo: TEMPI.passo_ms / 1000, ...TEMPI.file[nome]};
    return {passo: 0.06, durata_s: 9.3, frasi: [{da: 0.22, a: 1.76}, {da: 2.62, a: 8.72}], env: []};
  }
  const envA = (f, t) => { const i = t / f.passo, a = Math.floor(i); if (!f.env.length || a < 0 || a >= f.env.length - 1) return 0; return f.env[a] + (f.env[a + 1] - f.env[a]) * (i - a); };
  function picchi(f) {
    const out = [];
    for (let i = 1; i < f.env.length - 1; i++) {
      const t = i * f.passo;
      if (f.env[i] > 0.6 && f.env[i] >= f.env[i - 1] && f.env[i] >= f.env[i + 1] && (!out.length || t - out[out.length - 1] >= 0.24)) out.push(t);
    }
    return out;
  }
  // una frase divisa in parti (dove finisce una frase) e parole: le parole sono <span class="p">
  function dividi(testo) {
    const scritta = testo.textContent.trim().replace(/\s+/g, ' ');
    const lingua = document.documentElement.lang || 'it';
    const frasi = 'Segmenter' in Intl ? [...new Intl.Segmenter(lingua, {granularity: 'sentence'}).segment(scritta)].map(s => s.segment.trim()).filter(Boolean) : scritta.split(/(?<=[.!?…])\s+/);
    testo.textContent = '';
    return frasi.map((f, k) => {
      const parole = / /.test(f) ? f.split(' ') : ('Segmenter' in Intl ? [...new Intl.Segmenter(lingua, {granularity: 'word'}).segment(f)].map(s => s.segment) : [f]);
      return parole.map((p, j) => {
        if (k || j) testo.append(' ');
        const s = document.createElement('span'); s.className = 'p'; s.textContent = p; testo.append(s);
        return s;
      });
    });
  }
  function tempiParole(parti, f) {
    const out = [];
    parti.forEach((parole, k) => {
      const {da, a} = f.frasi[k] || f.frasi[f.frasi.length - 1];
      const lun = parole.map(p => p.textContent.length + 1), tot = lun.reduce((x, y) => x + y, 0);
      let prima = 0;
      parole.forEach((p, j) => { out.push(da + (a - da) * (prima / tot)); prima += lun[j]; });
    });
    return out;
  }

  // =================================================================================================================
  // IL PRIMO SCHERMO: fuori, in chat; dentro, con la voce
  // =================================================================================================================
  const palco = $('.palco-fuori');
  const tile = palco && $('.posto-tu > .riquadro.tu', palco);
  const bolla = palco && $('.bolla-fuori', palco), testo = bolla && $('.bolla-testo', bolla);
  const persone = palco ? $$('.chiamata-fuori .riquadro.persona', palco) : [];
  const paola = palco && $('.chiamata-fuori .paola', palco);
  const barre = tile ? $$('.barre i', tile) : [], bordo = tile && $('.bordo', tile), alone = tile && $('.alone', tile);
  const tela = palco && $('canvas.onde-fuori', palco);
  const modi = palco && $('.due-modi', palco);
  const BASE = [1, 2, 3, 4, 5].map(k => (k === 3 ? 1 : parseFloat(tok(`--barre-${k}-scala-y`)) || 1)), RITARDO = [0.08, 0.04, 0, 0.04, 0.08];
  const passi = [];
  let parti = null, voce = null;

  function premuto(modo) { if (modi) $$('.modo', modi).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modo === modo))); }
  // FLIP: il riquadro e la bolla passano dal posto di prima a quello nuovo (cambia la classe, poi si anima la differenza).
  // Premuto a metà di un volo: si legge dove si vedono adesso (r0, b0), si toglie il volo in corso e solo allora si legge il posto vero (r1, b1);
  // letto con il volo ancora acceso, il posto nuovo includeva lo spostamento del volo di prima e il riquadro ripartiva dalla fine di quello (un salto).
  let voloTile = null, voloBolla = null;
  function cambia(dentro, durata) {
    const r0 = tile.getBoundingClientRect(), b0 = bolla.getBoundingClientRect();
    if (voloTile) { voloTile.cancel(); voloTile = null; }
    if (voloBolla) { voloBolla.cancel(); voloBolla = null; }
    tile.classList.remove('in-volo');
    palco.classList.toggle('dentro', dentro);
    if (ridotto || !durata) return;
    const r1 = tile.getBoundingClientRect(), b1 = bolla.getBoundingClientRect();
    const sx = r0.width / r1.width, sy = r0.height / r1.height;
    // durante il volo il nome non si vede: cambia misura con il riquadro e si leggerebbe ingrandito o schiacciato; torna quando il riquadro è arrivato
    tile.classList.add('in-volo');
    const vt = voloTile = tile.animate([{transformOrigin: '0 0', transform: `translate(${r0.left - r1.left}px, ${r0.top - r1.top}px) scale(${sx}, ${sy})`}, {transformOrigin: '0 0', transform: 'none'}],
      {duration: durata, easing: ENTRA});
    vt.finished.then(() => { if (voloTile === vt) { voloTile = null; tile.classList.remove('in-volo'); } }, () => {});
    // la bolla cambia posto e larghezza (a destra resta dov'è: fuori e dentro finiscono allo stesso bordo): il bordo iniziale si sposta, il testo va a capo mentre si allarga
    if (Math.abs(b0.left - b1.left) > 0.5 || Math.abs(b0.width - b1.width) > 0.5) { const vb = voloBolla = bolla.animate([{transform: `translateX(${b0.left - b1.left}px)`, width: `${b0.width}px`}, {transform: 'none', width: `${b1.width}px`}], {duration: durata, easing: ENTRA}); vb.finished.then(() => { if (voloBolla === vb) voloBolla = null; }, () => {}); }
  }
  // La fila sopra la riunione ha l'altezza della bolla più alta: «in chat» la bolla sta accanto al riquadro piccolo (fra 1181 e 1400 px in 240-350 px: sette-otto righe), «con Kalliope» è larga quanto la riunione
  // (tre righe). Con due altezze la riunione e i comandi si spostavano di 34-136 px a ogni pressione (il pulsante scappava da sotto il puntatore). Si misura la fila nei due stati (cambiando la classe
  // e leggendo, senza disegnare) e la più alta vale per tutti e due: `--fuori-altezza-reale`, che anche l'altezza della riunione usa per far stare i comandi nello schermo (fuori-dentro.css).
  const fila = palco && $('.fuori', palco);
  function pareggiaFila() {
    if (!palco || !fila) return;
    if (voloTile || voloBolla) { dopo(300, pareggiaFila); return; }   // durante il volo la bolla ha una larghezza sua: si misura dopo
    palco.style.removeProperty('--fuori-altezza-reale');
    const era = palco.classList.contains('dentro');
    let h = 0;
    for (const dentroStato of [false, true]) { palco.classList.toggle('dentro', dentroStato); h = Math.max(h, fila.getBoundingClientRect().height); }
    palco.classList.toggle('dentro', era);
    palco.style.setProperty('--fuori-altezza-reale', `${Math.ceil(h)}px`);
  }
  function quieto() {
    if (alone) alone.style.opacity = ''; if (bordo) bordo.style.opacity = '';
    tile.classList.remove('parla'); barre.forEach(b => { b.style.transform = ''; });
  }
  // le onde in volo: premuto un comando a metà, spariscono con la voce (senza questo restavano ferme sulla tela e chi le toccava dopo si girava)
  function azzeraOnde() { onde = []; if (tela && geo) geo.ctx.clearRect(0, 0, geo.w, geo.h); }
  function fermaVoce() { if (voce) { voce.fine = true; voce = null; } quieto(); azzeraOnde(); }
  function fuori(animato = true) {
    annulla(passi); fermaVoce();
    if (parti) parti.flat().forEach(p => p.classList.remove('attesa'));
    persone.forEach(p => p.classList.remove('guarda'));
    cambia(false, animato ? tempo('--durata-fuori-esce') : 0);
    premuto('chat');
  }
  function dentro(animato = true) {
    annulla(passi); fermaVoce();
    if (paola) paola.classList.remove('parla');
    if (!parti) parti = dividi(testo);
    const parole = parti.flat();
    if (ridotto || !animato) {
      parole.forEach(p => p.classList.remove('attesa'));
      cambia(true, 0); persone.forEach(p => p.classList.add('guarda')); premuto('voce');
      return;
    }
    parole.forEach(p => p.classList.add('attesa'));
    cambia(true, tempo('--durata-fuori-sposta'));
    premuto('voce');
    passi.push(dopo(tempo('--durata-fuori-sposta') * 0.6, () => tempiPronti.then(() => parla(parole))));
  }
  // la voce: le parole si accendono sui tempi veri, le barre e l'alone seguono l'intensità, a ogni picco un'onda
  function parla(parole) {
    const f = datiFile('giulia-2'), tp = tempiParole(parti, f), pk = picchi(f);
    const v = voce = {t0: tScena(), fine: false, prossimo: 0};
    tile.classList.add('parla'); if (bordo) bordo.style.opacity = 1;
    const giro = () => {
      if (v.fine) return;
      const s = (tScena() - v.t0) / 1000;
      parole.forEach((p, k) => { if (s >= tp[k]) p.classList.remove('attesa'); });
      const e = envA(f, s);
      if (alone) alone.style.opacity = Math.min(1, e * 1.1).toFixed(3);
      barre.forEach((b, k) => { b.style.transform = `scaleY(${(BASE[k] * (0.3 + 0.8 * envA(f, s - RITARDO[k]))).toFixed(3)})`; });
      while (v.prossimo < pk.length && s >= pk[v.prossimo]) { if (s - pk[v.prossimo] < 0.3) onde.push({t: performance.now() / 1000, toccati: new Set()}); v.prossimo++; }
      disegnaOnde(performance.now() / 1000);
      if (s >= f.durata_s) {
        v.fine = true; if (voce === v) voce = null; quieto(); parole.forEach(p => p.classList.remove('attesa')); persone.forEach(p => p.classList.add('guarda'));
        // le onde dell'ultimo respiro finiscono il loro giro (senza questo restavano ferme a metà sulla tela)
        if (onde.length) requestAnimationFrame(() => disegnaOnde(performance.now() / 1000));
        return;
      }
      requestAnimationFrame(giro);
    };
    requestAnimationFrame(giro);
  }
  // le onde: da «Tu» all'ultimo che ascolta, 900 ms lineari; chi viene toccato si gira
  let geo = null, onde = [];
  addEventListener('resize', () => { geo = null; });
  function misura() {
    const rc = tela.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    tela.width = Math.round(rc.width * dpr); tela.height = Math.round(rc.height * dpr);
    const ctx = tela.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rel = el => { const r = el.getBoundingClientRect(); return {x0: r.left - rc.left, y0: r.top - rc.top, x1: r.right - rc.left, y1: r.bottom - rc.top, el}; };
    const t = rel(tile), o = {x: (t.x0 + t.x1) / 2, y: (t.y0 + t.y1) / 2};
    const bersagli = persone.map(rel);
    bersagli.forEach(b => { b.d = Math.hypot(Math.max(b.x0 - o.x, 0, o.x - b.x1), Math.max(b.y0 - o.y, 0, o.y - b.y1)); });
    const r1 = Math.max(...bersagli.map(b => Math.hypot(Math.max(Math.abs(b.x0 - o.x), Math.abs(b.x1 - o.x)), Math.max(Math.abs(b.y0 - o.y), Math.abs(b.y1 - o.y)))));
    geo = {ctx, w: rc.width, h: rc.height, o, escludi: t, r0: Math.min(t.x1 - t.x0, t.y1 - t.y0) / 2, r1, bersagli};
  }
  function lampo(el) {
    const l = $('.lume', el); if (!l) return;
    l.getAnimations().forEach(a => a.cancel());
    l.animate([{opacity: 1}, {opacity: 1, offset: 0.57}, {opacity: 0}], {duration: 350, easing: 'linear'});
  }
  function disegnaOnde(t) {
    if (!tela || (!onde.length && !geo)) return;
    if (!geo) misura();
    const {ctx, w, h, o, escludi: e} = geo;
    ctx.clearRect(0, 0, w, h);
    onde = onde.filter(x => t - x.t < 1);
    if (!onde.length) return;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.rect(e.x0 - 1, e.y0 - 1, e.x1 - e.x0 + 2, e.y1 - e.y0 + 2); ctx.clip('evenodd');
    ctx.shadowColor = tok('--alone-tu'); ctx.shadowBlur = 12; ctx.lineWidth = 3.5; ctx.strokeStyle = tok('--voce');
    for (const x of onde) {
      const q = Math.min(1, Math.max(0, (t - x.t) / 0.9)), r = geo.r0 + (geo.r1 - geo.r0) * q;
      ctx.globalAlpha = 0.62 * (q < 0.8 ? 1 : (1 - q) / 0.2);
      ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, Math.PI * 2); ctx.stroke();
      geo.bersagli.forEach((b, i) => { if (!x.toccati.has(i) && r >= b.d) { x.toccati.add(i); lampo(b.el); b.el.classList.add('guarda'); } });
    }
    ctx.restore();
    if (onde.length && !voce) requestAnimationFrame(() => disegnaOnde(performance.now() / 1000));
  }

  if (palco && tile && bolla && testo) {
    pareggiaFila();
    if (document.fonts) document.fonts.ready.then(pareggiaFila);
    // la bolla va a capo secondo la larghezza del palco, e il palco cambia larghezza anche senza che la finestra cambi (compare o sparisce la barra di scorrimento, arrivano i caratteri): si guarda la larghezza della fila,
    // non solo l'evento di ridimensionamento della finestra (con la barra di scorrimento da 15 px messa dopo la misura, a 1181×720 i comandi saltavano ancora di 34 px)
    let chiestaFila = false, larghezzaFila = fila.getBoundingClientRect().width;
    const richiediFila = () => { if (chiestaFila) return; chiestaFila = true; requestAnimationFrame(() => { chiestaFila = false; pareggiaFila(); }); };
    if ('ResizeObserver' in window) new ResizeObserver(() => { const w = fila.getBoundingClientRect().width; if (Math.abs(w - larghezzaFila) > 0.5) { larghezzaFila = w; richiediFila(); } }).observe(fila);
    addEventListener('resize', richiediFila);
    if (modi) {
      modi.hidden = false;
      $$('.modo', modi).forEach(b => b.addEventListener('click', () => {
        if (b.dataset.modo === 'chat') { fuori(); annuncia(T('pk.annuncio.chat')); }
        else { dentro(); annuncia(T('pk.annuncio.voce')); }
      }));
    }
    if (ridotto) dentro(false);
    else {
      premuto('chat');
      // l'arrivo: la riunione entra (CSS), Paola parla e la frase resta in chat; poi Invio
      passi.push(dopo(tempo('--ritardo-fuori-paola'), () => { if (paola) paola.classList.add('parla'); }));
      passi.push(dopo(tempo('--ritardo-fuori-invio'), () => dentro()));
    }
  }

  // =================================================================================================================
  // I TURNI: quando la tua frase entra nella tua corsia, chi ascolta si gira (i pezzi li fa crescere il CSS)
  // =================================================================================================================
  function animaCorsie(c) {
    if (ridotto) return;
    const T0 = tempo('--ritardo-corsie'), D = tempo('--durata-corsie');
    const mini = $$('.corsia .mini', c);
    dopo(T0 + D * parseFloat(tok('--corsia-t1-da')), () => mini.forEach(m => m.classList.add('guarda')));
    dopo(T0 + D * parseFloat(tok('--corsia-t1-a')) + 300, () => mini.forEach(m => m.classList.remove('guarda')));
  }

  // =================================================================================================================
  // LA FINESTRA CHE SCRIVE: una lettera ogni 150 ms, le parole lunghe completate con la parola proposta (Tab)
  // =================================================================================================================
  const scrive = $('.persona-scrive'), fScrive = scrive && $('.finestra-scrive', scrive);
  const campo = fScrive && $('.f-campo', fScrive), scritto = fScrive && $('.f-scritto', fScrive), riga = fScrive && $('.f-testo-campo', fScrive);
  const proposte = fScrive ? $$('.f-proposta', fScrive) : [], di = fScrive && $('.f-di', fScrive);
  const fraseScrive = fScrive && $('.scrive-frase', fScrive);
  const rivedi = scrive && $('.rivedi', scrive);
  const passiScrive = [];
  function proponi(parola) {
    proposte.forEach((p, i) => { $('.f-proposta-parola', p).textContent = i === 0 ? parola : ''; p.classList.toggle('vuota', i !== 0 || !parola); p.classList.remove('presa'); });
  }
  // l'inizio della frase: la frase è sempre italiana (da sinistra a destra) anche in una finestra da destra a sinistra, dove la riga parte da destra e il suo inizio sta all'estremo sinistro dello scorrimento
  const inizioRiga = () => (verso() < 0 ? -Math.max(0, riga.scrollWidth - riga.clientWidth) : 0);
  function vaiInFondo() { if (riga) riga.scrollLeft = verso() < 0 ? -riga.scrollWidth : riga.scrollWidth; }
  function scrivi() {
    if (!fScrive) return;
    annulla(passiScrive);
    const frase = fraseScrive.textContent.trim().replace(/\s+/g, ' ');
    scritto.textContent = ''; campo.classList.remove('pieno'); di.classList.remove('attivo'); proponi('');
    if (ridotto) { scritto.textContent = frase; campo.classList.add('pieno'); di.classList.add('attivo'); campo.classList.remove('scrivendo'); riga.scrollLeft = inizioRiga(); return; }
    campo.classList.add('scrivendo');   // mentre si scrive la fine della riga è visibile (il cursore); a scrittura finita la frase torna all'inizio, con la sfumatura sul bordo
    const passo = tempo('--passo-scrittura-persona'), attesa = tempo('--attesa-proposta');
    let t = 300;
    const metti = s => passiScrive.push(dopo(t, () => { scritto.textContent += s; campo.classList.add('pieno'); vaiInFondo(); }));
    frase.split(/(\s+)/).forEach(pezzo => {
      if (!pezzo) return;
      if (/^\s+$/.test(pezzo)) { metti(' '); t += passo; return; }
      const m = pezzo.match(/^([\p{L}\p{M}'’]+)(.*)$/u), parola = m ? m[1] : '', resto = m ? m[2] : pezzo;
      if (parola.length >= 6) {
        // si scrivono le prime lettere; la parola compare fra le proposte; un attimo, poi Tab la prende intera
        const prime = Math.ceil(parola.length * 0.4);
        [...parola.slice(0, prime)].forEach((c, i) => { metti(c); if (i === prime - 2) passiScrive.push(dopo(t, () => proponi(parola))); t += passo; });
        t += attesa;
        passiScrive.push(dopo(t, () => { proposte[0].classList.add('presa'); }));
        t += 160;
        passiScrive.push(dopo(t, () => { scritto.textContent += parola.slice(prime); proponi(''); vaiInFondo(); }));
        t += passo;
      } else {
        [...parola].forEach(c => { metti(c); t += passo; });
      }
      [...resto].forEach(c => { metti(c); t += passo; });
    });
    // finita la frase: «Di'» si accende e il campo resta un attimo sulla sua fine (si rilegge «…benissimo.»); poi torna all'inizio e la fine sfuma sul bordo, perché chi arriva dopo veda la frase da dove comincia
    passiScrive.push(dopo(t + 200, () => { di.classList.add('attivo'); }));
    passiScrive.push(dopo(t + 200 + tempo('--pausa-scrittura-fine'), () => { campo.classList.remove('scrivendo'); riga.scrollTo({left: inizioRiga(), behavior: 'smooth'}); }));
  }
  // senza script la finestra mostra la frase già scritta; con lo script comincia vuota e la frase si scrive quando il tratto arriva
  if (fScrive && !ridotto) { scritto.textContent = ''; campo.classList.remove('pieno'); di.classList.remove('attivo'); }
  if (rivedi && fScrive) { rivedi.hidden = false; rivedi.addEventListener('click', scrivi); }

  // =================================================================================================================
  // CHE COSA CONTA: il punto a metà schermo (o premuto) mette la scena nel suo stato
  // =================================================================================================================
  const conta = $('.conta'), scena = conta && $('.conta-scena', conta);
  const punti = conta ? $$('.conta-punto', conta) : [];
  const impulso = scena && $('.conta-impulso', scena), filo = scena && $('.conta-filo', scena);
  const altri = scena ? $$('.conta-altro', scena) : [];
  let statoConta = scena ? scena.dataset.stato : null;
  const passiConta = [];
  // la barra della finestra disegnata: se la pillola della voce non ci sta (al telefono, o in una lingua con un nome più lungo) va via prima il nome, poi la freccia, poi il logo
  const barraConta = scena && $('.finestra-conta .f-barra', scena);
  const PASSI_BARRA = ['senza-nome', 'senza-freccia', 'senza-marchio'];
  function adattaBarra() {
    if (!barraConta || !barraConta.offsetWidth) return;
    PASSI_BARRA.forEach(c => barraConta.classList.remove(c));
    for (const c of PASSI_BARRA) { if (barraConta.scrollWidth <= barraConta.clientWidth + 0.5) break; barraConta.classList.add(c); }
  }
  if (barraConta) {
    adattaBarra();
    if (document.fonts) document.fonts.ready.then(adattaBarra);
    if ('ResizeObserver' in window) new ResizeObserver(adattaBarra).observe($('.finestra-conta', scena));
  }
  function impulsa(versoAltri = true) {
    if (ridotto || !impulso || !filo) return;
    const l = filo.getBoundingClientRect().width * verso();
    impulso.getAnimations().forEach(a => a.cancel());
    const D = tempo('--durata-conta-impulso');
    const k = versoAltri
      ? [{opacity: 0, transform: 'translateX(0)'}, {opacity: 1, offset: 0.1}, {opacity: 1, transform: `translateX(${l}px)`, offset: 0.9}, {opacity: 0, transform: `translateX(${l}px)`}]
      : [{opacity: 0, transform: `translateX(${l}px)`}, {opacity: 1, offset: 0.1}, {opacity: 1, transform: 'translateX(0)', offset: 0.85}, {opacity: 0, transform: 'translateX(0) scale(1.8)'}];
    impulso.animate(k, {duration: D, easing: 'linear', fill: 'both'});
    // chi ascolta si gira quando l'impulso arriva: il passo sta fra quelli del punto (cambiando punto prima che arrivi, non si gira più nessuno: restava stato girato in «nessuna promessa»)
    if (versoAltri) passiConta.push(dopo(D * 0.85, () => altri.forEach(a => { a.classList.add('guarda'); lampo(a); })));
  }
  function inScena(stato, conImpulso = true) {
    if (!scena || stato === statoConta) return;
    statoConta = stato; scena.dataset.stato = stato;
    adattaBarra();
    annulla(passiConta);
    punti.forEach(p => { const b = $('.conta-voce', p); if (b) b.setAttribute('aria-pressed', String(p.dataset.stato === stato)); });
    altri.forEach(a => a.classList.remove('guarda'));
    if (!conImpulso) return;
    if (stato === 'promessa') {
      // la voce di Paola torna lungo il filo tratteggiato e si ferma al bordo del computer: una volta si legge poco, quindi ci riprova altre due volte, a distanza (il punto cambia o la
      // scheda va in secondo piano e le prove si fermano: l'agenda è quella della scena)
      const D = tempo('--durata-conta-impulso'), pausa = tempo('--pausa-conta-impulso');
      impulsa(false);
      if (!ridotto) for (let k = 1; k <= 2; k++) passiConta.push(dopo(k * (D + pausa), () => impulsa(false)));
    } else impulsa(true);
  }
  if (scena) {
    // i titoli dei punti sono comandi solo con lo script (nel codice nascono «disabled»: senza script sono titoli, non pulsanti che non fanno niente)
    // con la scena ferma in fondo (telefono e tablet) il punto premuto in basso avrebbe il testo sotto di lei: lo scorrimento minimo lo porta sopra (margine del punto in perche.css).
    // Un punto premuto resta quello che conta finché chi legge non sposta la pagina con la mano. L'osservatore dei punti può contraddire il clic soltanto se la pagina si è mossa da dove stava al clic (o da dove l'ha lasciata lo
    // scorrimento che facciamo noi per portare il punto sopra la scena): un ingresso nella fascia di lettura che arriva con la pagina ferma al suo posto è dello scorrimento di prima o del nostro, non di chi legge. Così non conta
    // quando l'ingresso arriva: con il processore rallentato sei volte a 951×669 «voce» premuto diventava «pari» (l'osservatore arrivava dopo il secondo fisso che c'era), e in WebKit, in un riquadro del catalogo, lo scroll di uno
    // scorrimento di prima arrivava mezzo secondo dopo il clic che lo seguiva. Il nostro scorrimento è finito quando arriva «scrollend» (dove c'è) o quando per un po' non arrivano scroll; chi scorre con la mano, la rotella o la
    // tastiera riprende subito il comando.
    const sticky = matchMedia('(max-width: 1180px)');
    let yBase = null, scorreDaSola = false, scrollVisto = false, ferma = 0;   // yBase: la posizione dello scorrimento al clic, o alla fine del nostro scorrimento; finché la pagina sta lì gli ingressi non contano
    const finito = () => { scorreDaSola = false; clearTimeout(ferma); yBase = scrollY; };
    const armaFine = attesa => { clearTimeout(ferma); ferma = setTimeout(finito, attesa); };
    const conFine = 'onscrollend' in window;   // dove c'è «scrollend» (Chromium, Firefox, Safari recente) è lui a dire che lo scorrimento è finito, e il tempo è solo una rete di sicurezza; altrove basta un attimo senza scroll
    // Un «scroll» o un «scrollend» di uno scorrimento di prima (il clic di Playwright porta il titolo in vista e i suoi eventi arrivano dopo il nostro clic) non sono del nostro: il nostro è cominciato solo quando la pagina si è
    // mossa da dove stava al clic, e il suo «scrollend» conta se per un attimo non seguono altri scroll (uno scrollend di troppo, a metà del nostro scorrimento, faceva tornare il comando all'osservatore: «voce» diventava «pari»)
    addEventListener('scroll', () => { if (scorreDaSola) { if (Math.abs(scrollY - yBase) >= 1) scrollVisto = true; armaFine(conFine ? 1500 : 260); } }, {passive: true});
    if (conFine) addEventListener('scrollend', () => { if (scorreDaSola && scrollVisto) armaFine(120); });
    ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => { if (scorreDaSola) { scorreDaSola = false; clearTimeout(ferma); yBase = scrollY; } }, {passive: true}));
    const portaInVista = p => {
      yBase = scrollY;
      if (!sticky.matches) return;
      const r = p.getBoundingClientRect(), s = scena.getBoundingClientRect(), tocca = r.bottom > s.top - 4 || r.top < 0;
      if (!tocca) return;
      scorreDaSola = true; scrollVisto = false; armaFine(700);   // se lo scorrimento non parte (niente da scorrere) i punti tornano a comandare dopo 0,7 s
      p.scrollIntoView({block: 'nearest', behavior: ridotto ? 'auto' : 'smooth'});
    };
    punti.forEach(p => { const b = $('.conta-voce', p); if (b) { b.disabled = false; b.addEventListener('click', () => { inScena(p.dataset.stato); portaInVista(p); }); } });
    // al telefono la scena sta ferma in fondo allo schermo e copre ciò che le passa sotto: la sua altezza (che cresce con il testo) è il margine con cui il fuoco
    // porta uno scorrimento, così un titolo premibile non si ferma mai sotto di lei (perche.css, .conta-voce)
    if ('ResizeObserver' in window) {
      const misuraScena = () => conta.style.setProperty('--conta-scena-alto', `${Math.ceil(scena.getBoundingClientRect().height)}px`);
      new ResizeObserver(misuraScena).observe(scena); misuraScena();
    }
    if ('IntersectionObserver' in window) {
      let oss = null;
      const osserva = () => {
        if (oss) oss.disconnect();
        const telefono = matchMedia('(max-width: 1180px)').matches;   // la scena sta appiccicata in fondo (al telefono e sul tablet): il punto che si legge sta nella parte alta dello schermo
        oss = new IntersectionObserver(voci => voci.forEach(v => { if (v.isIntersecting && !scorreDaSola && (yBase === null || Math.abs(scrollY - yBase) >= 1)) inScena(v.target.dataset.stato); }), {rootMargin: telefono ? '-30% 0px -55% 0px' : '-45% 0px -45% 0px'});
        punti.forEach(p => oss.observe(p));
      };
      osserva(); matchMedia('(max-width: 1180px)').addEventListener('change', osserva);
    }
  }

  // =================================================================================================================
  // LA CHIUSURA: la riunione intera; la bolla nasce e chi ascolta si gira. L'indirizzo da mandare
  // =================================================================================================================
  const prova = $('.prova'), tavolo = prova && $('.tavolo', prova), bollaChiusa = tavolo && $('.bolla-chiusa', tavolo);
  function chiudi() {
    if (!bollaChiusa || bollaChiusa.classList.contains('nata')) return;
    bollaChiusa.classList.add('nata');
    const chi = $$('.riquadro.persona', tavolo);
    if (ridotto) { chi.forEach(p => p.classList.add('guarda')); return; }
    bollaChiusa.animate([{transform: `scale(${tok('--bolla-nasce-scala')})`, opacity: 0}, {transform: 'none', opacity: 1}], {duration: tempo('--durata-bolla-nasce'), delay: 200, easing: ENTRA, fill: 'backwards'});
    dopo(200 + tempo('--ritardo-prova-guarda'), () => chi.forEach(p => p.classList.add('guarda')));
  }
  const copia = prova && $('.copia-indirizzo', prova), fatto = prova && $('.copia-fatto', prova), errore = prova && $('.copia-errore', prova);
  if (copia && navigator.clipboard && window.isSecureContext) {
    copia.hidden = false;
    const rispondi = si => {
      const [mostra, nascondi] = si ? [fatto, errore] : [errore, fatto];
      nascondi.hidden = true; mostra.hidden = true;
      // la risposta sta sotto il pulsante: dove il pulsante è in fondo allo schermo (telefono basso) la risposta restava sotto il bordo, e chi ha premuto non vedeva che era andata; se non
      // sta intera nello schermo si porta in vista, di quanto basta (progettuale, costruzione 3d-b: la prova «indirizzo copiato» a 390×699-760 la trovava sotto il bordo)
      setTimeout(() => { mostra.hidden = false; mostra.scrollIntoView({block: 'nearest', behavior: ridotto ? 'auto' : 'smooth'}); }, 60);
    };
    copia.addEventListener('click', () => navigator.clipboard.writeText(location.href.split('#')[0]).then(() => rispondi(true), () => rispondi(false)));
  }

  // =================================================================================================================
  // QUANDO UN TRATTO ARRIVA (cornice.js manda «rivelato»)
  // =================================================================================================================
  document.addEventListener('rivelato', e => {
    const el = e.target;
    if (el.classList.contains('corsie')) animaCorsie(el);
    if (el === scrive) dopo(ridotto ? 0 : tempo('--durata-entra-finestra-trasforma') * 0.5, scrivi);
    if (el === tavolo) chiudi();
  });
  $$('.entra.visto').forEach(el => el.dispatchEvent(new CustomEvent('rivelato', {bubbles: true})));

  // ---------- la scheda in secondo piano: si ferma tutto insieme e riparte da dove era ----------
  let sospese = [];
  function nascondi() {
    if (nascostoDa === null) nascostoDa = performance.now();
    sospese = document.getAnimations().filter(a => a.timeline === document.timeline && a.playState === 'running'); sospese.forEach(a => a.pause());
  }
  function mostra() {
    if (nascostoDa !== null) { fermoTot += performance.now() - nascostoDa; nascostoDa = null; }
    sospese.forEach(a => { if (a.playState === 'paused') a.play(); }); sospese = [];
    if (agenda.length && !giraAgenda) giraAgenda = requestAnimationFrame(passoAgenda);
    if (voce) requestAnimationFrame(() => {});
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) nascondi(); else mostra(); });
  if (document.hidden) nascondi();

  window.__pagina = true;
})();
