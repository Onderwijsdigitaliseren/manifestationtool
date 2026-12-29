/* ============================================================
   Wie loopt er met je mee? — motor van de gidswandeling
   Teksten: data/gidswandeling.js · stijl: css/gidswandeling.css
   Opslag: V.store "gidswandeling" (alleen op dit apparaat; gaat mee in
   de back-up van Mijn ruimte).
   Scherm aan, zakstand en seintje komen uit De weg naar morgen.
   Nieuw: de stem (spraak van het toestel) die onderweg drie zinnen zegt.
   Testen: ?snel achter het adres maakt van minuten seconden.
   ============================================================ */
"use strict";
(function(){
  const D = window.GIDS, V = window.V;
  const U = D.UI || {}, t = s => U[s] != null ? U[s] : s;      /* vaste teksten; Engels in data/gidswandeling-en.js */
  const app = document.getElementById("gidsApp");
  const KEY = D.KEY || "gidswandeling";
  const SNEL = /[?&]snel\b/.test(location.search);
  const MIN = SNEL ? 1000 : 60000;
  const $ = id => document.getElementById(id);

  let ST = V.store.get(KEY, null);
  if(!ST || ST.v !== 1) ST = {v:1, stem:true, lengte:"midden", gids:null, eigenNaam:"", brieven:[], run:null};
  if(!Array.isArray(ST.brieven)) ST.brieven = [];
  if(ST.run && ST.run.t0) ST.run.t0 = null;                    /* na heropenen staat het wandelstuk op pauze */
  const save = () => V.store.set(KEY, ST);

  /* ---------- hulpjes ---------- */
  function h(tag, a, kids){
    const e = document.createElement(tag);
    for(const k in a || {}){
      const v = a[k];
      if(v == null || v === false) continue;
      if(k === "class") e.className = v;
      else if(k === "text") e.textContent = v;
      else if(k === "kleur") e.style.setProperty("--gids", v);
      else if(k.indexOf("on") === 0) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    [].concat(kids == null ? [] : kids).forEach(c => { if(c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  const p = (tekst, cls) => h("p", {class:cls, text:tekst});
  const knop = (tekst, doe, cls) => h("button", {class:cls || "btn-gids", type:"button", text:tekst, onclick:doe});
  const en = a => a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + t(" en ") + a[a.length - 1];
  const gids = id => D.GIDSEN.filter(g => g.id === id)[0] || D.GIDSEN[0];
  const naamVan = (g, eigen) => g.eigen && (eigen || "").trim() ? eigen.trim() : g.naam;
  const inZin = n => n.replace(/^M(ijn|y) /, x => x.toLowerCase());
  const thema = id => D.THEMAS.filter(x => x.id === id)[0] || D.THEMAS[D.THEMAS.length - 1];
  const lengte = id => D.LENGTES.filter(x => x.id === id)[0] || D.LENGTES[1];
  const datum = iso => { try{ return new Date(iso).toLocaleDateString(t("nl-NL"), {day:"numeric", month:"long", year:"numeric"}); }catch(e){ return ""; } };
  function trek(lijst, gehad){                                  /* trek zonder herhaling */
    let over = lijst.filter(x => gehad.indexOf(x) < 0);
    if(!over.length) over = lijst;
    return over[Math.floor(Math.random() * over.length)];
  }
  function zeker(btn, vraag, doe){
    if(btn.classList.contains("armed")) return doe();
    const oud = btn.textContent;
    btn.textContent = vraag; btn.classList.add("armed");
    setTimeout(() => { if(btn.isConnected){ btn.textContent = oud; btn.classList.remove("armed"); } }, 5000);
  }
  function scherm(inWalk, kleur, kids){
    stopKlok(); zwijg();
    document.body.classList.toggle("in-walk", !!inWalk);
    document.body.style.setProperty("--gids", kleur || "#7B5798");
    app.textContent = "";
    kids.forEach(k => k && app.appendChild(k));
    window.scrollTo(0, 0);
    const kop = app.querySelector("h1");
    if(kop){ kop.tabIndex = -1; kop.focus({preventScroll:true}); }
  }

  /* ---------- stem ---------- */
  const synth = window.speechSynthesis || null;
  let stemKeus = null;
  function zoekStem(){
    if(!synth) return;
    const nl = synth.getVoices().filter(v => v.lang.slice(0, 2).toLowerCase() === t("nl-NL").slice(0, 2));
    stemKeus = nl.filter(v => v.lang.replace("_", "-") === t("nl-NL") && v.localService)[0] || nl.filter(v => v.lang.replace("_", "-") === t("nl-NL"))[0] || nl[0] || null;
  }
  if(synth){ zoekStem(); try{ synth.addEventListener("voiceschanged", zoekStem); }catch(e){} }
  function zeg(tekst, klaar){
    if(!synth || !tekst) return false;
    try{
      synth.cancel();
      const delen = [].concat(tekst);
      delen.forEach((d, i) => {
        const u = new SpeechSynthesisUtterance(d);
        u.lang = t("nl-NL"); u.rate = .88; u.pitch = 1;
        if(stemKeus) u.voice = stemKeus;
        if(i === delen.length - 1 && klaar) u.onend = u.onerror = klaar;
        synth.speak(u);
      });
      return true;
    }catch(e){ return false; }
  }
  function zwijg(){ try{ if(synth) synth.cancel(); }catch(e){} }
  function voorleesKnop(delen){
    if(!synth) return null;
    const b = h("button", {class:"voorlees", type:"button", "aria-pressed":"false", text:t("Lees voor")});
    const uit = () => { b.setAttribute("aria-pressed", "false"); b.textContent = t("Lees voor"); };
    b.addEventListener("click", () => {
      if(b.getAttribute("aria-pressed") === "true"){ zwijg(); return uit(); }
      if(zeg(delen, uit)){ b.setAttribute("aria-pressed", "true"); b.textContent = t("Stop"); }
    });
    return b;
  }

  /* ---------- scherm aan, seintje ---------- */
  let wake = null, ac = null;
  function lock(){ try{ if(navigator.wakeLock) navigator.wakeLock.request("screen").then(w => { wake = w; }).catch(() => {}); }catch(e){} }
  function release(){ try{ if(wake) wake.release(); }catch(e){} wake = null; }
  function geluidKlaar(){ try{ ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if(ac.state === "suspended") ac.resume(); }catch(e){} }
  function klank(noten){
    try{ if(navigator.vibrate) navigator.vibrate([80, 70, 80]); }catch(e){}
    if(!ac || !ST.stem) return;
    try{
      noten.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .3;
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.08, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + 1.8);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 1.9);
      });
    }catch(e){}
  }
  document.addEventListener("visibilitychange", () => {
    if(!ST.run || ST.run.fase !== "loop") return;
    if(document.hidden) bewaarTijd(); else if(ST.run.t0) lock();
  });

  /* ---------- beelden (van Kellie, lijst: assets/gidswandeling/ARTWORK.md) ---------- */
  const PAD = window.PROEF ? "assets/gidswandeling/" : D.PAD || "../assets/gidswandeling/";
  const ALT = {
    hero:t("Een vrouw in een wijnrode jas loopt door een herfstlaan naar de zon, met een gevleugelde lichtgestalte naast zich"),
    onderweg:t("Laarzen op een pad vol herfstblad, met een spoor van licht ernaast")
  };
  const beeld = (naam, cls) => h("div", {class:"laan " + (cls || "")}, h("img", {src:PAD + naam + ".webp", alt:ALT[naam] || "", width:"1600", height:"900"}));
  const teken = g => h("img", {class:"g-teken", src:PAD + "gids-" + g.id + ".webp", alt:"", width:"800", height:"800", kleur:g.kleur});

  /* ============================================================
     Begin
     ============================================================ */
  function thuis(){
    const run = ST.run, g = run ? gids(run.gids) : null;
    const hoofd = run ? knop(t("Verder met ") + inZin(naamVan(g, run.naam)), hervat) : knop(t("Kies wie er meeloopt"), kiesScherm);
    scherm(false, null, [
      h("section", {class:"g-kop"}, [
        beeld("hero", "groot"),
        h("div", {class:"g-kop-tekst"}, [
          h("h1", {text:t("Wie loopt er met je mee?")}),
          p(t("Een wandeling met een engel of gids naast je. Je neemt een wens mee, leert onderweg hoe je manifesteert en hoe je met je gids praat, en komt thuis met een brief.")),
          h("div", {class:"w-knoppen links"}, [hoofd, run ? knop(t("Opnieuw beginnen"), function(){ zeker(this, t("Tik nog eens om te stoppen met deze wandeling"), () => { ST.run = null; save(); kiesScherm(); }); }, "btn-line") : null])
        ])
      ]),
      h("section", {class:"g-drie"}, [
        h("div", null, [h("h2", {text:t("Vraag")}), p(t("Zeg wat je wilt, zoals in The Secret. Geld, liefde, een huis, een antwoord. Alles mag gevraagd worden."))]),
        h("div", null, [h("h2", {text:t("Kijk")}), p(t("Leer anders kijken, zoals in Een cursus in wonderen. Van angst naar liefde, en wat zwaar is leg je onderweg neer."))]),
        h("div", null, [h("h2", {text:t("Luister")}), p(t("Leer hoe een antwoord klinkt: een woord, een gevoel, een veer op je pad. En hoe je het herkent."))])
      ]),
      h("section", {class:"g-onder"}, [
        h("button", {class:"g-regel", type:"button", onclick:boekje}, [h("b", {text:t("Het zakboekje")}), h("span", {text:t("Tien korte lessen over gidsen, engelen, The Secret en de Cursus. Ook te lezen of te beluisteren zonder te wandelen.")})]),
        h("button", {class:"g-regel", type:"button", onclick:() => vraagGids(null)}, [h("b", {text:t("Vraag het je gids")}), h("span", {text:t("Eén vraag, één antwoord. Voor als je nu iets wilt weten.")})]),
        ST.brieven.length ? h("button", {class:"g-regel", type:"button", onclick:brieven}, [h("b", {text:t("Mijn brieven")}), h("span", {text:ST.brieven.length === 1 ? t("Eén brief van je gids bewaard.") : ST.brieven.length + t(" brieven van je gidsen bewaard.")})]) : null
      ]),
      p(t("Neem mee wat klopt voor jou en laat de rest liggen. Wat je invult blijft op je telefoon. Bij zorgen over je gezondheid, veiligheid of geld is een boodschap mooi gezelschap, en een arts of adviseur de juiste hulp."), "w-klein soft midden g-smal")
    ]);
  }

  /* ---------- gids kiezen ---------- */
  function kiesScherm(){
    scherm(false, null, [
      terugBalk(thuis),
      h("header", {class:"g-titel"}, [h("h1", {text:t("Wie vraag je mee?")}), p(t("Kies op je gevoel. De eerste naam waar je blik bleef hangen is meestal goed."))]),
      h("div", {class:"g-gidsen"}, D.GIDSEN.map(g => h("button", {class:"g-gids", type:"button", kleur:g.kleur, onclick:() => startScherm(g)}, [
        teken(g), h("span", null, [h("b", {text:g.naam}), h("small", {text:g.waar})])
      ]))),
      h("div", {class:"w-knoppen"}, [knop(t("Laat mijn gids mij kiezen"), () => {
        const g = trek(D.GIDSEN.filter(x => !x.eigen), ST.gids ? [ST.gids] : []);
        startScherm(g, true);
      }, "btn-line")])
    ]);
  }

  function groep(naam, opties, waarde, zet){
    const box = h("div", {class:"chips", role:"group", "aria-label":naam});
    opties.forEach(o => box.appendChild(h("button", {class:"chip", type:"button", "aria-pressed":String(o[0] === waarde()), onclick:() => {
      zet(o[0]); [].forEach.call(box.children, (b, i) => b.setAttribute("aria-pressed", String(opties[i][0] === waarde())));
    }}, [o[1], o[2] ? h("small", {text:o[2]}) : null])));
    return box;
  }
  function startScherm(g, gekozen){
    let th = null;
    const naam = h("input", {class:"w-in", id:"gidsNaam", type:"text", maxlength:"40", placeholder:t("Een naam, als je die weet"), value:ST.eigenNaam || ""});
    const meld = p("", "w-terug");
    scherm(true, g.kleur, [
      terugBalk(kiesScherm),
      h("article", {class:"moment"}, [
        h("div", {class:"g-voorstel"}, [teken(g), h("div", null, [gekozen ? p(t("Er heeft zich iemand gemeld"), "g-bron") : p(g.soort, "g-bron"), h("h1", {text:g.naam}), p(g.waar)])]),
        g.eigen ? h("div", null, [h("label", {class:"w-label", for:"gidsNaam", text:t("Hoe heet je gids?")}), naam]) : null,
        h("section", {class:"refl"}, [
          p(t("Waar gaat je wens over?"), "vraag"),
          groep(t("Thema"), D.THEMAS.map(t => [t.id, t.label]), () => th, v => { th = v; meld.textContent = ""; }), meld,
          p(t("Hoe ver loop je?"), "vraag"),
          groep(t("Lengte"), D.LENGTES.map(l => [l.id, l.label, l.sub]), () => ST.lengte, v => { ST.lengte = v; save(); }),
          synth ? p(t("Mag er een stem meepraten?"), "vraag") : null,
          synth ? groep(t("Stem"), [[true, t("Ja, in mijn oortjes")], [false, t("Nee, alleen tekst")]], () => ST.stem, v => { ST.stem = v; save(); if(v) zeg(t("Fijn. Ik praat onderweg af en toe met je mee.")); else zwijg(); }) : null,
          p(t("Loop waar je wilt: buiten, een vast rondje of door het huis. Houd je ogen open en let op het verkeer."), "w-klein soft")
        ]),
        h("div", {class:"w-knoppen"}, [knop(t("We gaan"), () => {
          if(!th){ meld.textContent = t("Kies eerst waar je wens over gaat. ‘Ik loop open mee’ mag ook."); meld.scrollIntoView({block:"center"}); return; }
          if(g.eigen) ST.eigenNaam = naam.value.trim();
          ST.gids = g.id;
          ST.run = {gids:g.id, naam:g.eigen ? ST.eigenNaam : "", thema:th, lengte:ST.lengte, i:0, fase:"halte", el:0, t0:null, cue:0, A:{}, eig:{}, kaarten:[], tekens:[], start:new Date().toISOString()};
          save(); geluidKlaar(); hervat();
        })])
      ])
    ]);
  }

  /* ---------- balken ---------- */
  function terugBalk(naar){ return h("div", {class:"w-balk"}, [knop(t("← Terug"), naar, "linkish")]); }
  const halteLijst = run => lengte(run.lengte).h.map(id => D.HALTES.filter(x => x.id === id)[0]);
  function balk(run){
    const n = halteLijst(run).length, dots = h("div", {class:"w-dots", role:"img", "aria-label":t("Halte ") + (run.i + 1) + t(" van ") + n});
    for(let i = 0; i < n; i++) dots.appendChild(h("i", {class:i < run.i ? "af" : i === run.i ? "nu" : ""}));
    return h("div", {class:"w-balk"}, [
      knop(t("← Overzicht"), () => { if(run.fase === "loop") pauze(); thuis(); }, "linkish"), dots,
      run.i > 0 || run.fase === "loop" ? knop(run.fase === "loop" ? t("Halte teruglezen") : t("Vorige halte"), () => {
        if(run.fase !== "loop") run.i--;
        run.fase = "halte"; run.el = 0; run.t0 = null; run.cue = 0; release(); save(); hervat();
      }, "linkish") : h("span", {class:"g-leeg"})
    ]);
  }
  function hervat(){
    const run = ST.run;
    if(!run) return thuis();
    if(run.fase === "loop") loopScherm(); else halteScherm();
  }

  /* ============================================================
     Halte
     ============================================================ */
  function halteScherm(){
    const run = ST.run, g = gids(run.gids), naam = naamVan(g, run.naam), lijst = halteLijst(run), m = lijst[run.i], laatste = run.i === lijst.length - 1;
    const A = run.A, th = thema(run.thema);
    const velden = h("div", {class:"velden"});
    function tekenVelden(){
      velden.textContent = "";
      m.velden.forEach(f => {
        if(f.t === "tekst"){
          const inp = h("input", {class:"w-in", id:"f_" + f.key, type:"text", maxlength:"140", placeholder:f.ph, value:A[f.key] || "", oninput:function(){ A[f.key] = this.value; save(); }});
          velden.appendChild(h("label", {class:"w-label", for:"f_" + f.key, text:f.label})); velden.appendChild(inp);
          return;
        }
        if(f.kop) velden.appendChild(p(f.kop, "vraag"));
        const opts = f.opts === "zin" ? th.zin : f.opts === "stap" ? th.stap : f.opts;
        const box = h("div", {class:"chips", role:"group", "aria-label":f.kop || m.vr});
        const nu = () => [].concat(A[f.key] || []);
        opts.forEach(o => box.appendChild(h("button", {class:"chip", type:"button", "aria-pressed":String(!run.eig[f.key] && nu().indexOf(o) >= 0), text:o, onclick:() => {
          let a = nu(); const i = a.indexOf(o);
          if(f.multi){ if(i >= 0) a.splice(i, 1); else { a.push(o); while(a.length > f.max) a.shift(); } A[f.key] = a; }
          else A[f.key] = !run.eig[f.key] && i >= 0 ? "" : o;
          run.eig[f.key] = false; save(); tekenVelden();
        }})));
        if(f.eigen) box.appendChild(h("button", {class:"chip stil", type:"button", "aria-pressed":String(!!run.eig[f.key]), text:f.eigen, onclick:() => {
          run.eig[f.key] = !run.eig[f.key]; A[f.key] = ""; save(); tekenVelden();
          const i = $("e_" + f.key); if(i) i.focus();
        }}));
        velden.appendChild(box);
        if(run.eig[f.key]) velden.appendChild(h("input", {class:"w-in", id:"e_" + f.key, type:"text", maxlength:"140", "aria-label":f.eigen, placeholder:t("In je eigen woorden"), value:A[f.key] || "", oninput:function(){ A[f.key] = this.value; save(); }, onchange:f.spiegel ? tekenVelden : null}));
        if(f.spiegel && !leeg(A[f.key])) velden.appendChild(h("div", {class:"g-spiegel", role:"status"}, [p(t("Anders gezien"), "g-bron"), p(D.ANGST[A[f.key]] || D.ANGST_EIGEN)]));
        if(f.bij && A[f.key] === f.bij) velden.appendChild(p(f.bijTekst, "w-terug"));
      });
    }
    tekenVelden();

    const zin = g.z[m.id];
    const kids = [
      beeld("halte-" + m.id),
      h("div", {class:"g-kopregel"}, [p(m.bron, "g-bron"), voorleesKnop([m.t + "."].concat(m.tx, [zin]))]),
      h("h1", {text:m.t}),
      h("div", {class:"scene"}, m.tx.map(x => p(x))),
      m.roep ? h("div", {class:"g-roep"}, [p(t("Zeg bijvoorbeeld"), "g-bron"), p(g.roep)]) : null,
      h("blockquote", {class:"g-zegt"}, [teken(g), h("div", null, [p(zin), h("cite", {text:naam})])]),
      h("section", {class:"refl"}, [p(m.vr, "vraag"), velden])
    ];
    if(m.kaart) kids.push(h("section", {class:"g-slotkaart"}, [p(t("Nog één boodschap van ") + inZin(naam), "vraag"), houdKnop(run, tekst => { run.slotkaart = tekst; save(); }, run.slotkaart)]));
    if(!laatste){
      kids.push(h("section", {class:"opdracht"}, [p(t("Voor onderweg"), "g-bron"), p(m.op)]));
      kids.push(h("div", {class:"w-knoppen"}, [knop(t("Loop verder met ") + inZin(naam), () => {
        geluidKlaar(); run.fase = "loop"; run.el = 0; run.cue = 0; run.gemeld = false; run.t0 = Date.now(); save(); lock(); spoorVoor(run); loopScherm();
      })]));
    } else kids.push(h("div", {class:"w-knoppen"}, [knop(t("Maak mijn brief"), klaar)]));
    scherm(true, g.kleur, [balk(run), h("article", {class:"moment"}, kids)]);
  }
  const leeg = v => v == null || (Array.isArray(v) ? !v.length : String(v).trim() === "");

  /* ============================================================
     Wandelstuk: drie zinnen onderweg, dan een seintje
     ============================================================ */
  const MOMENTEN = [.06, .42, .76];
  /* Het geluidsspoor: stilte met een toon bij elke zin en het seintje aan
     het eind. Een vergrendelde telefoon zet de pagina stil, maar laat geluid
     dat al speelt doorlopen. Zo komt het seintje ook met het scherm uit. */
  let spoor = null, spoorSec = 0, spoorAan = false;
  function maakSpoor(sec){
    const sr = 8000, n = Math.round(sr * (sec + 3.2)), b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    const tekst = (o, t) => { for(let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
    tekst(0, "RIFF"); v.setUint32(4, 36 + n, true); tekst(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); tekst(36, "data"); v.setUint32(40, n, true);
    const f = new Float32Array(n);
    const toon = (start, hz) => { const a = Math.round(start * sr), m = Math.min(n, a + Math.round(1.9 * sr)); for(let i = a; i < m; i++){ const t = (i - a) / sr; f[i] += Math.sin(6.2832 * hz * t) * Math.min(1, t / .04) * Math.exp(-t * 2.6); } };
    MOMENTEN.forEach(m => toon(sec * m, 523.25));
    [523.25, 659.25, 783.99].forEach((hz, i) => toon(sec + i * .3, hz));
    for(let i = 0; i < n; i++) b[44 + i] = 128 + Math.round(Math.max(-1, Math.min(1, f[i] * .5)) * 100);
    return URL.createObjectURL(new Blob([b], {type:"audio/wav"}));
  }
  function startSpoor(vanafMs, sec, titel){                      /* alleen vanuit een tik op een knop */
    stopSpoor();
    if(!ST.stem || vanafMs >= sec * 1000) return;
    try{
      if(!spoor || spoorSec !== sec){ spoor = new Audio(maakSpoor(sec)); spoorSec = sec; }
      spoor.currentTime = vanafMs / 1000;
      const pr = spoor.play();
      if(pr && pr.then) pr.then(() => { spoorAan = true; }).catch(() => { spoorAan = false; });
      if(navigator.mediaSession && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({title:titel, artist:t("Wie loopt er met je mee?")});
    }catch(e){ spoorAan = false; }
  }
  function stopSpoor(){ spoorAan = false; try{ if(spoor) spoor.pause(); }catch(e){} }
  const speelt = () => spoorAan && spoor && !spoor.paused;
  const spoorVoor = run => startSpoor(run.el, lengte(run.lengte).min * MIN / 1000, halteLijst(run)[run.i].op);
  let klok = null;
  function stopKlok(){ if(klok){ clearInterval(klok); klok = null; } }
  const verstreken = () => ST.run.el + (ST.run.t0 ? Date.now() - ST.run.t0 : 0);
  function bewaarTijd(){ const r = ST.run; if(r && r.t0){ r.el = verstreken(); r.t0 = Date.now(); save(); } }
  function pauze(){ const r = ST.run; if(r && r.t0){ r.el = verstreken(); r.t0 = null; save(); } zwijg(); release(); stopSpoor(); }
  function loopScherm(){
    const run = ST.run, g = gids(run.gids), naam = naamVan(g, run.naam), lijst = halteLijst(run), m = lijst[run.i];
    const doel = lengte(run.lengte).min * MIN;
    const balkje = h("i"), tijd = p("", "g-tijd"), cue = p("", "g-cue");
    cue.setAttribute("role", "status");
    const pBtn = knop(t("Pauze"), () => { if(run.t0) pauze(); else { run.t0 = Date.now(); save(); lock(); geluidKlaar(); spoorVoor(run); } tik(); }, "btn-line");
    const verder = knop(t("Naar de volgende halte"), () => {
      stopKlok(); zwijg(); release(); stopSpoor(); $("zak").hidden = true;
      run.i++; run.fase = "halte"; run.el = 0; run.t0 = null; run.cue = 0; run.gemeld = false; save(); halteScherm();
    }, "btn-line");
    const toon = n => { let c = ""; for(let i = 0; i < n; i++) c = m.cues[i] || c; cue.textContent = c || t("Loop maar. Ik zeg zo iets."); if(c) $("zakTekst").textContent = c; };
    function tik(){
      const el = verstreken(), deel = Math.min(1, el / doel), rest = Math.max(0, Math.ceil((doel - el) / MIN));
      balkje.style.width = (deel * 100).toFixed(1) + "%";
      tijd.textContent = deel >= 1 ? t("Je bent er. Doorlopen mag ook.") : !run.t0 ? t("Gepauzeerd") : t("Nog ongeveer ") + rest + (rest === 1 ? t(" minuut") : t(" minuten"));
      pBtn.textContent = run.t0 ? t("Pauze") : t("Loop verder");
      if(run.t0){
        let n = run.cue; while(n < MOMENTEN.length && deel >= MOMENTEN[n]) n++;
        if(n > run.cue){
          run.cue = n; save(); toon(n);
          const c = m.cues[n - 1];
          if(c){ klank(speelt() ? [] : [523.25]); if(ST.stem) setTimeout(() => { if(ST.run === run && run.t0) zeg(c); }, SNEL ? 0 : 1400); }
        }
        if(deel >= 1 && !run.gemeld){
          run.gemeld = true; save(); klank(speelt() ? [] : [523.25, 659.25, 783.99]);
          $("zakTekst").textContent = t("Je bent bij de volgende halte.");
          verder.className = "btn-gids";
          if(ST.stem) setTimeout(() => { if(ST.run === run && run.fase === "loop") zeg(t("We zijn bij de volgende halte. Kom maar kijken als je zover bent.")); }, 1600);
        }
        if(Math.floor(el / 1000) % 10 === 0) bewaarTijd();
      }
    }
    scherm(true, g.kleur, [balk(run), h("article", {class:"moment loop"}, [
      beeld("onderweg"),
      h("h1", {text:t("Je loopt met ") + inZin(naam)}),
      cue,
      h("div", {class:"g-voortgang", "aria-hidden":"true"}, [balkje]), tijd,
      h("div", {class:"w-knoppen"}, [pBtn, knop(t("Telefoon in mijn zak"), () => { $("zak").hidden = false; }, "btn-line")]),
      h("div", {class:"g-tweeknop"}, [
        h("button", {class:"g-regel", type:"button", onclick:() => vraagGids(run)}, [h("b", {text:t("Vraag het je gids")}), h("span", {text:t("Eén vraag, één antwoord")})]),
        h("button", {class:"g-regel", type:"button", onclick:() => tekenGezien(run)}, [h("b", {text:t("Ik zag een teken")}), h("span", {text:run.tekens.length ? t("Al gezien: ") + en(run.tekens) : t("Een veer, een getal, een lied")})])
      ]),
      h("section", {class:"opdracht"}, [p(t("Je opdracht"), "g-bron"), p(m.op)]),
      h("div", {class:"w-knoppen"}, [verder]),
      synth ? h("button", {class:"linkish", type:"button", text:(ST.stem ? t("Stem: aan") : t("Stem: uit")), onclick:function(){ ST.stem = !ST.stem; if(!ST.stem){ zwijg(); stopSpoor(); } else if(run.t0) spoorVoor(run); save(); this.textContent = (ST.stem ? t("Stem: aan") : t("Stem: uit")); }}) : null,
      p(t("Je mag je telefoon vergrendelen. De tijd loopt door, en met de stem aan hoor je een toon bij elke zin en een seintje bij de volgende halte; de zinnen zelf lees je na het ontgrendelen. Met ‘Telefoon in mijn zak’ blijft het scherm aan en praat de stem door."), "w-klein soft")
    ])]);
    toon(run.cue); if(run.gemeld) verder.className = "btn-gids";
    tik(); klok = setInterval(tik, SNEL ? 100 : 1000);
  }
  (function(){                                                   /* zakstand: vasthouden om terug te komen */
    const zak = $("zak"); let t = null;
    zak.addEventListener("pointerdown", () => { t = setTimeout(() => { zak.hidden = true; }, 800); });
    ["pointerup","pointercancel","pointerleave"].forEach(n => zak.addEventListener(n, () => clearTimeout(t)));
    zak.addEventListener("contextmenu", e => e.preventDefault());
    document.addEventListener("keydown", e => { if(e.key === "Escape") zak.hidden = true; });
  })();

  /* ============================================================
     Vraag het je gids: vasthouden terwijl je de vraag stelt
     ============================================================ */
  function houdKnop(run, bewaar, al){
    const doos = h("div", {class:"g-houd"});
    function antwoord(tekst){
      doos.textContent = "";
      doos.appendChild(h("div", {class:"g-kaart", role:"status"}, [p(tekst), voorleesKnop([tekst])]));
    }
    if(al){ antwoord(al); return doos; }
    let wacht = null;
    const b = h("button", {class:"g-houdknop", type:"button"}, [h("i"), h("span", {text:t("Houd vast en stel je vraag")})]);
    const af = () => { clearTimeout(wacht); wacht = null; b.classList.remove("bezig"); };
    const aan = () => {
      if(wacht) return; b.classList.add("bezig");
      wacht = setTimeout(() => {
        const gehad = run ? run.kaarten : (vraagGids.gehad = vraagGids.gehad || []);
        const tekst = trek(D.BOODSCHAP, gehad); gehad.push(tekst);
        try{ if(navigator.vibrate) navigator.vibrate(60); }catch(e){}
        antwoord(tekst); if(bewaar) bewaar(tekst); if(run) save();
      }, 2400);
    };
    b.addEventListener("pointerdown", aan);
    ["pointerup","pointerleave","pointercancel"].forEach(n => b.addEventListener(n, af));
    b.addEventListener("keydown", e => { if((e.key === " " || e.key === "Enter") && !e.repeat){ e.preventDefault(); aan(); } });
    b.addEventListener("keyup", af); b.addEventListener("blur", af);
    b.addEventListener("contextmenu", e => e.preventDefault());
    doos.appendChild(b);
    return doos;
  }
  function paneel(titel, kids){
    $("gidsTitel").textContent = titel;
    const b = $("gidsInhoud"); b.textContent = "";
    kids.forEach(k => k && b.appendChild(k));
    if($("gidsOverlay").hidden) V.openOverlay($("gidsOverlay"));
  }
  function vraagGids(run){
    const g = run ? gids(run.gids) : null;
    paneel(g ? t("Vraag het ") + inZin(naamVan(g, run.naam)) : t("Vraag het je gids"), [
      p(t("Denk aan je vraag of zeg hem zachtjes. Houd de knop vast tot het antwoord er is.")),
      houdKnop(run), p(t("Lees het antwoord als een duwtje om verder te denken. De keuze blijft van jou."), "w-klein soft"),
      knop(t("Nog een vraag"), () => vraagGids(run), "linkish")
    ]);
  }
  function tekenGezien(run){
    const uit = p("", "w-terug"); uit.setAttribute("role", "status");
    const box = h("div", {class:"chips"});
    D.TEKENS.forEach(t => box.appendChild(h("button", {class:"chip", type:"button", "aria-pressed":String(run.tekens.indexOf(t[0]) >= 0), text:t[0], onclick:function(){
      const i = run.tekens.indexOf(t[0]);
      if(i >= 0){ run.tekens.splice(i, 1); uit.textContent = ""; } else { run.tekens.push(t[0]); uit.textContent = t[1]; }
      this.setAttribute("aria-pressed", String(i < 0)); save();
    }})));
    paneel(t("Wat zag je?"), [box, uit, p(t("Het komt in je brief te staan."), "w-klein soft")]);
  }

  /* ============================================================
     De brief
     ============================================================ */
  function maakBrief(run){
    const g = gids(run.gids), A = run.A, r = [], ids = lengte(run.lengte).h;
    const zeg = (tekst, eigen) => r.push({t:tekst, e:eigen || ""});
    if(!leeg(A.aankomst)) zeg(t("Je kwam ") + en(A.aankomst).replace("mijn", "je") + t(" aan en we gingen samen op pad."));
    if(!leeg(A.wens)) zeg(t("Je vroeg mij om:"), A.wens.trim());
    else zeg(t("We hadden het over:"), thema(run.thema).label.toLowerCase());
    if(!leeg(A.waarom)) zeg(t("Daaronder hoorde ik nog iets: ") + en(A.waarom) + ".");
    if(ids.indexOf("zien") >= 0 && !leeg(A.angst)) zeg(t("De bange stem zei ook wat. Kijk er eens zo naar:"), D.ANGST[A.angst] || t("ik kies opnieuw, en ik kijk met liefde."));
    if(ids.indexOf("neerleggen") >= 0 && !leeg(A.last)) zeg(t("Dit heb je onderweg neergelegd. Laat het daar maar liggen:"), A.last.trim());
    if(ids.indexOf("geloven") >= 0 && !leeg(A.zin)) zeg(t("Zeg deze zin tot hij gewoon klinkt:"), A.zin.trim());
    if(!leeg(A.kwamtekst)) zeg(leeg(A.vraag) ? t("En dit kwam er toen je stil werd:") : t("Je vroeg ook: ‘") + A.vraag.trim() + t("’ En dit kwam er:"), A.kwamtekst.trim());
    if(run.tekens.length) zeg(t("Je zag ") + en(run.tekens.map(x => x === t("iets anders") ? t("iets wat alleen jij begrijpt") : x)) + t(". Goed gekeken."));
    if(run.slotkaart) zeg(t("Dit wil ik je nog meegeven:"), run.slotkaart);
    if(!leeg(A.stap)) zeg(t("Ik loop met je mee. Dit is jouw deel") + (leeg(A.wanneer) ? "" : ", " + A.wanneer) + ":", A.stap.trim());
    zeg(g.slot);
    return {id:Date.now().toString(36), d:new Date().toISOString(), g:g.id, naam:naamVan(g, run.naam), r:r};
  }
  function klaar(){
    const b = maakBrief(ST.run);
    ST.brieven.unshift(b); ST.brieven = ST.brieven.slice(0, 40); ST.run = null; save(); release();
    try{ const s = b.r.filter(x => x.t.indexOf(t("Ik loop met je mee. Dit is jouw deel")) === 0)[0]; if(s) V.saveItem(t("Stap met ") + inZin(b.naam), s.e); }catch(e){}
    klank([523.25, 659.25, 783.99, 1046.5]);
    briefScherm(b, true);
  }
  const afzender = b => b.naam === t("Mijn beschermengel") ? t("Je beschermengel") : b.naam === t("Mijn eigen gids") ? t("Je gids") : b.naam;
  function briefScherm(b, vers){
    const g = gids(b.g), tekst = [].concat.apply([t("Lief mens,")], b.r.map(x => x.e ? [x.t, x.e] : [x.t])).concat([t("Liefs, ") + afzender(b)]);
    const plaats = h("div", {class:"g-plaatje"});
    scherm(true, g.kleur, [
      h("div", {class:"w-balk"}, [knop(vers ? t("← Overzicht") : t("← Mijn brieven"), vers ? thuis : brieven, "linkish"), voorleesKnop(tekst)]),
      vers ? h("header", {class:"g-titel"}, [h("h1", {text:t("Er ligt een brief voor je")})]) : h("h1", {class:"visually-hidden", text:t("Brief van ") + b.naam}),
      h("article", {class:"g-brief"}, [
        teken(g), p(datum(b.d), "g-bron"), p(t("Lief mens,"), "g-aanhef"),
        h("div", null, b.r.map(x => h("div", {class:"g-stuk"}, [p(x.t), x.e ? p(x.e, "g-eigen") : null]))),
        p(t("Liefs,"), "g-liefs"), p(afzender(b), "g-naam")
      ]),
      h("div", {class:"w-knoppen"}, [knop(t("Bewaar als afbeelding"), () => plaatje(b, plaats)), knop(vers ? t("Naar het begin") : t("Verwijder deze brief"), function(){
        if(vers) return thuis();
        zeker(this, t("Tik nog eens om te verwijderen"), () => { ST.brieven = ST.brieven.filter(x => x.id !== b.id); save(); ST.brieven.length ? brieven() : thuis(); });
      }, "btn-line")]),
      plaats
    ]);
  }
  function brieven(){
    scherm(false, null, [terugBalk(thuis), h("header", {class:"g-titel"}, [h("h1", {text:t("Mijn brieven")})]),
      h("div", {class:"g-gidsen"}, ST.brieven.map(b => { const g = gids(b.g); return h("button", {class:"g-gids", type:"button", kleur:g.kleur, onclick:() => briefScherm(b)}, [teken(g), h("span", null, [h("b", {text:b.naam}), h("small", {text:datum(b.d) + " · " + ((b.r.filter(x => x.e)[0] || {e:""}).e)})])]); }))
    ]);
  }

  /* brief als afbeelding (1080 breed, zo hoog als nodig) */
  async function plaatje(b, plaats){
    const g = gids(b.g), W = 1080, X = 110, B = W - 2 * X;
    try{ await Promise.all(["600 40px Cormorant", "italic 600 40px Cormorant", "400 30px Jost", "80px Allura"].map(f => document.fonts.load(f))); }catch(e){}
    const c = document.createElement("canvas"), x = c.getContext("2d");
    function breek(tekst, font){
      x.font = font; const uit = []; let r = "";
      tekst.split(/\s+/).forEach(w => {
        while(x.measureText(w).width > B){ let n = w.length; while(x.measureText(w.slice(0, n)).width > B) n--; if(r){ uit.push(r); r = ""; } uit.push(w.slice(0, n)); w = w.slice(n); }
        if(r && x.measureText(r + " " + w).width > B){ uit.push(r); r = w; } else r = r ? r + " " + w : w;
      });
      if(r) uit.push(r); return uit;
    }
    const F = '400 32px Jost, sans-serif', E = 'italic 600 50px Cormorant, serif', stukken = []; let y = 550;
    b.r.forEach(s => {
      breek(s.t, F).forEach(l => { stukken.push([l, F, "#4A2F2A", y]); y += 46; });
      if(s.e){ y += 14; breek(s.e, E).forEach(l => { stukken.push([l, E, g.kleur, y]); y += 56; }); }
      y += 34;
    });
    const H = Math.max(1350, y + 250);
    c.width = W; c.height = H;
    x.fillStyle = "#FFF9F0"; x.fillRect(0, 0, W, H);
    /* de laan bovenaan */
    await new Promise(ok => {
      const i = new Image();
      i.onload = () => { x.drawImage(i, 0, 0, W, 373); ok(); }; i.onerror = ok;
      i.src = PAD + "brief.webp";
    });
    x.textBaseline = "alphabetic";
    x.font = "600 58px Cormorant, serif"; x.fillStyle = "#3A2320"; x.fillText(t("Lief mens,"), X, 475);
    stukken.forEach(s => { x.font = s[1]; x.fillStyle = s[2]; x.fillText(s[0], X, s[3]); });
    x.font = "400 32px Jost, sans-serif"; x.fillStyle = "#4A2F2A"; x.fillText(t("Liefs,"), X, y + 20);
    x.font = "92px Allura, cursive"; x.fillStyle = g.kleur; x.fillText(afzender(b), X, y + 115, B);
    x.font = "400 24px Jost, sans-serif"; x.fillStyle = "#6E4D46"; x.fillText(datum(b.d), X, H - 60);
    x.textAlign = "right"; x.fillText("manifestationtool.nl", W - X, H - 60);
    c.toBlob(blob => {
      if(!blob) return V.toast(t("De afbeelding lukte niet. Maak een schermafbeelding van je brief."));
      const url = URL.createObjectURL(blob), bestand = t("brief-") + b.d.slice(0, 10) + ".png";
      plaats.textContent = "";
      plaats.appendChild(h("img", {src:url, alt:t("Je brief als afbeelding")}));
      plaats.appendChild(p(t("Houd de afbeelding ingedrukt om hem in je foto’s te bewaren."), "w-klein soft midden"));
      let deel = false, f = null;
      try{ f = new File([blob], bestand, {type:"image/png"}); deel = !!(navigator.canShare && navigator.canShare({files:[f]})); }catch(e){}
      plaats.appendChild(h("div", {class:"w-knoppen"}, [
        window.PROEF ? null : h("a", {class:"btn-line", href:url, download:bestand, text:t("Download")}),
        deel ? knop(t("Deel"), () => navigator.share({files:[f]}).catch(() => {}), "btn-line") : null
      ]));
      plaats.scrollIntoView({behavior:V.isCalm() ? "auto" : "smooth", block:"start"});
    }, "image/png");
  }

  /* ---------- zakboekje ---------- */
  function boekje(){
    scherm(false, null, [terugBalk(thuis),
      h("header", {class:"g-titel"}, [h("h1", {text:t("Het zakboekje")}), p(t("Tien korte lessen, in onze eigen woorden."))]),
      h("div", {class:"g-boekje"}, D.BOEKJE.map((l, i) => h("details", {open:i === 0}, [h("summary", {text:l.t}), h("div", {class:"scene"}, l.tx.map(x => p(x))), voorleesKnop([l.t].concat(l.tx))]))),
      h("div", {class:"w-knoppen"}, [knop(t("Ga wandelen"), ST.run ? hervat : kiesScherm)])
    ]);
  }

  save(); thuis();
})();
