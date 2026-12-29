/* ============================================================
   Het Wandelorakel — motor
   Teksten en tekeningen: data/wandelorakel.js · stijl: css/wandelorakel.css
   Opslag: V.store "wandelorakel" (alleen op dit apparaat; gaat mee in
   de back-up van Mijn ruimte). Vergrendelen mag: de tijd loopt op de klok
   en het seintje zit in een geluidsspoor dat doorspeelt. Foto's worden verkleind bewaard en
   blijven bij de zes nieuwste leggingen.
   De kaarten zijn Kellies beelden uit assets/wandelorakel/ (900x1350, en
   klein/ op 300x450 voor rijtjes en het deck); rand, element, naam en
   nummer legt de motor eroverheen.
   Scherm aan, zakstand, seintje en stem komen uit de gidswandeling.
   Testen: ?snel achter het adres maakt van minuten seconden.
   ============================================================ */
"use strict";
(function(){
  const V = window.V, NL = window.ORAKEL, EN = window.ORAKEL_EN || null;
  let D = EN && /^en/i.test(document.documentElement.lang || "") ? EN : NL;
  let U = D.UI || {}, KEY = D.KEY || "wandelorakel";
  const t = s => U[s] != null ? U[s] : s;                       /* vaste teksten (Engels: data/wandelorakel-en.js) */
  const taal = () => D.TAAL || "nl-NL";
  const app = document.getElementById("orakelApp");
  let SNEL = /[?&]snel\b/.test(location.search);
  const MIN = () => SNEL ? 1000 : 60000;
  const $ = id => document.getElementById(id);

  let ST = null;
  function laadST(){
    ST = V.store.get(KEY, null);
    if(!ST || ST.v !== 1) ST = {v:1, stem:true, lengte:"midden", deck:{}, dag:null, leggingen:[], run:null};
    if(!Array.isArray(ST.leggingen)) ST.leggingen = [];
    if(!ST.deck || typeof ST.deck !== "object") ST.deck = {};
    if(ST.run && ST.run.t0) ST.run.t0 = null;                  /* na heropenen staat het wandelstuk op pauze */
  }
  laadST();
  const save = () => V.store.set(KEY, ST);
  function saveZwaar(){                                         /* na een foto: past het nog? anders oude foto's eraf */
    save();
    try{
      for(let n = 0; n < 20; n++){
        if(localStorage.getItem("vandaag:" + KEY) === JSON.stringify(ST)) return true;
        let weg = false;
        for(let i = ST.leggingen.length - 1; i >= 0 && !weg; i--) ST.leggingen[i].k.forEach(x => { if(x.f){ delete x.f; weg = true; } });
        if(!weg) return false;
        save();
      }
    }catch(e){}
    return false;
  }

  /* ---------- hulpjes ---------- */
  function h(tag, a, kids){
    const e = document.createElement(tag);
    for(const k in a || {}){
      const v = a[k];
      if(v == null || v === false) continue;
      if(k === "class") e.className = v;
      else if(k === "text") e.textContent = v;
      else if(k === "svg") e.innerHTML = v;                    /* alleen eigen tekeningen */
      else if(k === "value") e.value = v;
      else if(k === "el") e.style.setProperty("--el", v);
      else if(k.indexOf("on") === 0) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    [].concat(kids == null ? [] : kids).forEach(c => { if(c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  const p = (tekst, cls) => h("p", {class:cls, text:tekst});
  const knop = (tekst, doe, cls) => h("button", {class:cls || "btn-ork", type:"button", text:tekst, onclick:doe});
  const kaart = id => D.KAARTEN.filter(c => c.id === id)[0] || D.KAARTEN[0];
  const nr = c => D.KAARTEN.indexOf(c) + 1;
  const thema = id => D.THEMAS.filter(x => x.id === id)[0] || D.THEMAS[D.THEMAS.length - 1];
  const lengte = id => D.LENGTES.filter(x => x.id === id)[0] || D.LENGTES[1];
  const plekken = run => lengte(run.lengte).p;
  const datum = iso => { try{ return new Date(iso).toLocaleDateString(taal(), {day:"numeric", month:"long", year:"numeric"}); }catch(e){ return ""; } };
  const vandaag = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const aantalDeck = () => Object.keys(ST.deck).filter(id => D.KAARTEN.some(c => c.id === id)).length;
  function telKaart(id){ ST.deck[id] = (ST.deck[id] || 0) + 1; }
  function schud(n){
    const a = D.KAARTEN.map(c => c.id);
    for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a.slice(0, n);
  }
  function zeker(btn, vraag, doe){
    if(btn.classList.contains("armed")) return doe();
    const oud = btn.textContent;
    btn.textContent = vraag; btn.classList.add("armed");
    setTimeout(() => { if(btn.isConnected){ btn.textContent = oud; btn.classList.remove("armed"); } }, 5000);
  }
  function scherm(inWalk, kids){
    stopKlok(); zwijg();
    document.body.classList.toggle("in-walk", !!inWalk);
    app.textContent = "";
    kids.forEach(k => k && app.appendChild(k));
    window.scrollTo(0, 0);
    const kop = app.querySelector("h1");
    if(kop){ kop.tabIndex = -1; kop.focus({preventScroll:true}); }
  }
  function groep(naam, opties, waarde, zet){
    const box = h("div", {class:"chips", role:"group", "aria-label":naam});
    opties.forEach(o => box.appendChild(h("button", {class:"chip", type:"button", "aria-pressed":String(o[0] === waarde()), onclick:() => {
      zet(o[0]); [].forEach.call(box.children, (b, i) => b.setAttribute("aria-pressed", String(opties[i][0] === waarde())));
    }}, [o[1], o[2] ? h("small", {text:o[2]}) : null])));
    return box;
  }

  /* ---------- stem ---------- */
  const synth = window.speechSynthesis || null;
  let stemKeus = null;
  function zoekStem(){
    if(!synth) return;
    const kort = taal().slice(0, 2).toLowerCase(), heel = v => v.lang.replace("_", "-").toLowerCase() === taal().toLowerCase();
    const nl = synth.getVoices().filter(v => v.lang.toLowerCase().indexOf(kort) === 0);
    stemKeus = nl.filter(v => heel(v) && v.localService)[0] || nl.filter(heel)[0] || nl[0] || null;
  }
  if(synth){ zoekStem(); try{ synth.addEventListener("voiceschanged", zoekStem); }catch(e){} }
  function zeg(tekst, klaar){
    if(!synth || !tekst) return false;
    try{
      synth.cancel();
      const delen = [].concat(tekst);
      delen.forEach((d, i) => {
        const u = new SpeechSynthesisUtterance(d);
        u.lang = taal(); u.rate = .88; u.pitch = 1;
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
      if(zeg(delen, uit)){ b.setAttribute("aria-pressed", "true"); b.textContent = "Stop"; }
    });
    return b;
  }

  /* ---------- scherm aan, seintje ---------- */
  let wake = null, ac = null;
  function lock(){ try{ if(navigator.wakeLock) navigator.wakeLock.request("screen").then(w => { wake = w; }).catch(() => {}); }catch(e){} }
  function release(){ try{ if(wake) wake.release(); }catch(e){} wake = null; }
  function geluidKlaar(){ try{ ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if(ac.state === "suspended") ac.resume(); }catch(e){} }
  function klank(noten, tril){
    try{ if(navigator.vibrate) navigator.vibrate(tril || [80, 70, 80]); }catch(e){}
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

  /* ============================================================
     De kaart, getekend in code. c = een kaart, of niets voor de rug.
     o.klein: alleen de tekening (voor kleine kaartjes en de afbeelding).
     ============================================================ */
  const GOUD = "#F3D896";
  const PAD = (window.PROEF ? "" : window.ORAKEL_PAD || "../") + "assets/wandelorakel/";
  const beeldPad = (c, groot) => PAD + (groot ? "" : "klein/") + "kaart-" + (c ? c.id : "rug") + ".webp";
  let tel = 0;
  function kaartIn(c, o){
    o = o || {};
    const n = "k" + (++tel), E = c ? D.ELEMENTEN[c.e] : {a:"#33266E", b:"#110B29"};
    let s = '<defs><linearGradient id="' + n + 'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + E.a + '"/><stop offset="1" stop-color="' + E.b + '"/></linearGradient>' +
      '<linearGradient id="' + n + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>' +
      '<clipPath id="' + n + 'c"><rect width="300" height="450" rx="18"/></clipPath></defs>' +
      '<rect width="300" height="450" rx="18" fill="url(#' + n + 'a)"/>' +
      '<image href="' + beeldPad(c, o.groot) + '" width="300" height="450" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + n + 'c)"/>' +
      '<rect x="11" y="11" width="278" height="428" rx="11" fill="none" stroke="' + GOUD + '" stroke-width="' + (o.klein ? 2.6 : 1.6) + '"/>';
    if(!c || o.klein) return s;
    return s + '<rect x="12" y="290" width="276" height="148" rx="10" fill="url(#' + n + 's)"/>' +
      '<rect x="18" y="18" width="264" height="414" rx="7" fill="none" stroke="' + GOUD + '" stroke-width=".8" opacity=".5"/>' +
      '<text x="150" y="54" text-anchor="middle" font-size="13" letter-spacing="3.5" fill="' + GOUD + '" opacity=".9">' + D.ELEMENTEN[c.e].n.toUpperCase() + '</text>' +
      '<path d="M112 322h30M158 322h30M150 316l6 6-6 6-6-6z" fill="none" stroke="' + GOUD + '" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.2" opacity=".8"/>' +
      '<text class="o-kn" x="150" y="368" text-anchor="middle" font-size="37" fill="#FFF4DA">' + c.n + '</text>' +
      '<text x="150" y="412" text-anchor="middle" font-size="13" letter-spacing="2" fill="' + GOUD + '" opacity=".75">' + nr(c) + '</text>';
  }
  function kaartSVG(c, o){
    o = o || {};
    return '<svg viewBox="0 0 300 450"' + (o.stil ? ' aria-hidden="true"' : ' role="img" aria-label="' + (c ? t("Kaart: ") + c.n : t("Een kaart met de rug naar boven")) + '"') + '>' + kaartIn(c, o) + '</svg>';
  }
  const kaartEl = (c, cls, o) => h("span", {class:"o-kaart " + (cls || ""), svg:kaartSVG(c, o)});

  /* ============================================================
     Begin
     ============================================================ */
  function thuis(){
    const run = ST.run, n = aantalDeck();
    const hoofd = run ? knop(t("Verder met je legging"), hervat) : knop(t("Stel je vraag"), vraagScherm);
    scherm(false, [
      h("section", {class:"o-kop"}, [
        h("div", {class:"o-avond"}, [h("img", {src:PAD + "hero.webp", width:"1600", height:"900", alt:t("Een pad in de schemering onder een sterrenhemel. Op de voorgrond liggen drie orakelkaarten; de middelste is omgedraaid.")})]),
        h("div", {class:"o-kop-tekst"}, [
          h("h1", {text:t("Het Wandelorakel")}),
          p(t("Je vertrekt met één vraag. Onderweg draai je kaarten om, en elke kaart stuurt je blik: wat je buiten vindt, hoort bij je antwoord. Thuis ligt je hele legging voor je.")),
          h("div", {class:"w-knoppen links"}, [hoofd, run ? knop(t("Opnieuw beginnen"), function(){ zeker(this, t("Tik nog eens om te stoppen met deze legging"), () => { ST.run = null; save(); vraagScherm(); }); }, "btn-line") : null])
        ])
      ]),
      h("section", {class:"o-drie"}, [
        h("div", null, [h("h2", {text:t("Vraag")}), p(t("Neem één vraag mee. Over liefde, werk, geld of de kant die je op wilt. Alles mag gevraagd worden."))]),
        h("div", null, [h("h2", {text:t("Trek")}), p(t("Je schudt het deck en draait onderweg drie, vijf of zeven kaarten om. Elke kaart heeft een eigen plek in je legging."))]),
        h("div", null, [h("h2", {text:t("Vind")}), p(t("Bij elke kaart hoort een kijkopdracht. Je legt een foto of een woord bij de kaart, en samen vormen ze je antwoord."))])
      ]),
      h("section", {class:"o-onder"}, [
        h("button", {class:"o-regel", type:"button", onclick:dagScherm}, [h("b", {text:t("Kaart van de dag")}), h("span", {text:ST.dag && ST.dag.d === vandaag() ? t("Vandaag: ") + kaart(ST.dag.id).n + "." : t("Eén kaart voor vandaag, ook zonder te wandelen.")})]),
        h("button", {class:"o-regel", type:"button", onclick:deckScherm}, [h("b", {text:t("Mijn deck")}), h("span", {text:n ? n + t(" van de 44 kaarten gevonden.") : t("44 kaarten om te verzamelen. Elke kaart die je trekt, is van jou.")})]),
        ST.leggingen.length ? h("button", {class:"o-regel", type:"button", onclick:leggingen}, [h("b", {text:t("Mijn leggingen")}), h("span", {text:ST.leggingen.length === 1 ? t("Eén legging bewaard.") : ST.leggingen.length + t(" leggingen bewaard.")})]) : null
      ]),
      p(t("Een kaart voorspelt niets en beslist niets. Hij laat je anders naar je vraag kijken; het antwoord blijft van jou. Wat je invult en fotografeert, blijft op je telefoon. Bij zorgen over je gezondheid, veiligheid of geld is een arts of adviseur de juiste hulp."), "w-klein soft midden o-smal"),
      window.PROEF && EN ? h("p", {class:"midden"}, [knop(D === EN ? "Proefversie: Nederlands" : "Trial version: English", () => {
        D = D === EN ? NL : EN; U = D.UI || {}; KEY = D.KEY || "wandelorakel"; laadST(); zoekStem();
        document.documentElement.lang = taal().slice(0, 2); $("zakTekst").textContent = t("Kijk maar om je heen."); thuis();
      }, "linkish")]) : null,
      window.PROEF ? h("p", {class:"midden"}, [knop(t("Proefversie: wandelstukken van 5 seconden ") + (SNEL ? t("uitzetten") : t("aanzetten")), () => { SNEL = !SNEL; thuis(); }, "linkish")]) : null
    ]);
  }

  /* ---------- de vraag ---------- */
  function terugBalk(naar){ return h("div", {class:"w-balk"}, [knop(t("← Terug"), naar, "linkish")]); }
  function houdKnop(tekst, klaar, mag){
    let t = null;
    const b = h("button", {class:"o-houdknop", type:"button"}, [h("i"), h("span", {text:tekst})]);
    const af = () => { clearTimeout(t); t = null; b.classList.remove("bezig"); };
    const aan = () => {
      if(t) return;
      if(mag && !mag()) return;
      geluidKlaar(); b.classList.add("bezig");
      t = setTimeout(() => { t = null; try{ if(navigator.vibrate) navigator.vibrate(60); }catch(e){} klaar(); }, SNEL ? 400 : 2400);
    };
    b.addEventListener("pointerdown", aan);
    ["pointerup","pointerleave","pointercancel"].forEach(n => b.addEventListener(n, af));
    b.addEventListener("keydown", e => { if((e.key === " " || e.key === "Enter") && !e.repeat){ e.preventDefault(); aan(); } });
    b.addEventListener("keyup", af); b.addEventListener("blur", af);
    b.addEventListener("contextmenu", e => e.preventDefault());
    return h("div", {class:"o-houd"}, [b]);
  }
  function vraagScherm(){
    let th = null;
    const veld = h("textarea", {class:"w-in o-vraagveld", id:"oVraag", maxlength:"160", rows:"2", placeholder:t("Bijvoorbeeld: wat helpt mij aan werk dat bij me past?")});
    const meld = p("", "w-terug midden"); meld.setAttribute("role", "status");
    scherm(true, [
      terugBalk(thuis),
      h("article", {class:"moment"}, [
        h("header", {class:"o-titel"}, [h("h1", {text:t("Wat wil je weten?")}), p(t("Eén vraag is genoeg. Die neem je de hele wandeling mee."))]),
        h("section", {class:"refl"}, [
          p(t("Waar gaat het over?"), "vraag"),
          groep(t("Thema"), D.THEMAS.map(t => [t.id, t.label]), () => th, v => { th = v; meld.textContent = ""; veld.placeholder = thema(v).vraag; }),
          h("label", {class:"w-label", for:"oVraag", text:t("Je vraag, in je eigen woorden")}), veld,
          p(t("Een orakel antwoordt het best op ‘wat’ en ‘hoe’. Op ‘wanneer’ en op ‘ja of nee’ blijft het stil. Laat je het veld leeg, dan loop je met de vraag van je thema."), "w-klein soft"),
          p(t("Hoeveel kaarten trek je?"), "vraag"),
          groep(t("Aantal kaarten"), D.LENGTES.map(l => [l.id, l.label, l.sub]), () => ST.lengte, v => { ST.lengte = v; save(); }),
          synth ? p(t("Mag er een stem meepraten?"), "vraag") : null,
          synth ? groep(t("Stem"), [[true, t("Ja, in mijn oortjes")], [false, t("Nee, alleen tekst")]], () => ST.stem, v => { ST.stem = v; save(); if(v) zeg(t("Fijn. Ik lees je kijkopdrachten voor.")); else zwijg(); }) : null,
          p(t("Loop waar je wilt: buiten, een vast rondje of in en om het huis. Houd je ogen open en let op het verkeer."), "w-klein soft")
        ]),
        h("section", null, [
          p(t("Schud het deck"), "vraag midden"),
          houdKnop(t("Houd vast en denk aan je vraag"), () => {
            ST.run = {vraag:veld.value.trim() || thema(th).vraag, thema:th || "open", lengte:ST.lengte, kaarten:schud(lengte(ST.lengte).p.length),
              i:0, fase:"halte", open:false, el:0, t0:null, cue:0, gemeld:false, vond:[], alt:{}, start:new Date().toISOString()};
            save(); klank([392, 523.25], 40); halteScherm();
          }, () => {
            if(th || veld.value.trim()) return true;
            meld.textContent = t("Kies eerst een thema of schrijf je vraag op. ‘Ik loop open mee’ mag ook.");
            return false;
          }),
          meld
        ])
      ])
    ]);
  }

  /* ---------- balk met de rij kaarten ---------- */
  function rij(run){
    const P = plekken(run), box = h("div", {class:"o-rij", role:"img", "aria-label":t("Kaart ") + (run.i + 1) + t(" van ") + P.length});
    run.kaarten.forEach((id, j) => {
      const open = j < run.i || (j === run.i && run.open);
      box.appendChild(kaartEl(open ? kaart(id) : null, j < run.i ? "af" : j === run.i ? "nu" : "", {klein:true, stil:true}));
    });
    return box;
  }
  function balk(run, rechts){
    return h("div", {class:"w-balk"}, [
      knop(t("← Overzicht"), () => { if(run.fase === "loop") pauze(); thuis(); }, "linkish"), rij(run),
      rechts || h("span", {class:"o-leeg"})
    ]);
  }
  function hervat(){
    const run = ST.run;
    if(!run) return thuis();
    if(run.fase === "loop") loopScherm(); else if(run.fase === "vondst") vondstScherm(); else halteScherm();
  }
  const opdracht = (run, c) => run.alt[run.i] != null ? D.ANDERS[run.alt[run.i]] : c.k;

  /* ============================================================
     Halte: een kaart omdraaien
     ============================================================ */
  function halteScherm(vers){
    const run = ST.run, P = plekken(run), pos = D.POSITIES[P[run.i]], c = kaart(run.kaarten[run.i]);
    const welke = t("Kaart ") + (run.i + 1) + t(" van ") + P.length;
    if(!run.open){
      const b = h("button", {class:"o-draai", type:"button", "aria-label":t("Draai de kaart om")}, [kaartEl(null, "", {stil:true, groot:true})]);
      b.addEventListener("click", () => {
        geluidKlaar();
        const nieuw = !ST.deck[c.id];
        run.open = true; telKaart(c.id); save();
        const door = () => { halteScherm(true); klank([659.25, 987.77], 40); if(nieuw) V.toast(t("Nieuw in je deck: ") + c.n); };
        if(V.isCalm()) return door();
        b.classList.add("om"); b.disabled = true; setTimeout(door, 340);
      });
      return scherm(true, [balk(run), h("article", {class:"moment"}, [
        p(welke, "o-bron"), h("h1", {text:pos.t}), p(pos.lens),
        b, p(t("Denk aan je vraag en tik op de kaart."), "o-tik"),
        p("“" + run.vraag + "”", "o-vraag")
      ])]);
    }
    const op = opdracht(run, c);
    scherm(true, [balk(run), h("article", {class:"moment"}, [
      h("div", {class:"o-kopregel"}, [p(welke + " · " + pos.t, "o-bron"), voorleesKnop([c.n + ".", c.b, pos.lees].concat(pos.raad ? [c.r] : [], [t("Je kijkopdracht."), op]))]),
      kaartEl(c, "o-groot" + (vers ? " o-in" : ""), {groot:true}),
      h("h1", {class:"o-naam", text:c.n}),
      p(c.w, "o-bron o-woord"),
      p(c.b, "o-boodschap"),
      p(pos.lees, "o-lees"),
      pos.raad ? h("div", {class:"o-raad"}, [p(t("Raad"), "o-bron"), p(c.r)]) : null,
      h("section", {class:"opdracht"}, [p(t("Kijkopdracht"), "o-bron"), p(op)]),
      h("div", {class:"w-knoppen"}, [knop(t("Loop en kijk"), () => {
        geluidKlaar(); run.fase = "loop"; run.el = 0; run.cue = 0; run.gemeld = false; run.t0 = Date.now(); save(); lock();
        startSpoor(0, D.LOOPMINUTEN * MIN() / 1000, op);
        loopScherm(); if(ST.stem) zeg(op);
      })])
    ])]);
  }

  /* ============================================================
     Wandelstuk: lopen met de kijkopdracht
     ============================================================ */
  /* Het geluidsspoor: stilte met een seintje halverwege en aan het eind.
     Een vergrendelde telefoon zet de pagina stil, maar laat geluid dat al
     speelt doorlopen. Zo komt het seintje ook met het scherm uit. */
  let spoor = null, spoorSec = 0, spoorAan = false;
  function maakSpoor(sec){
    const sr = 8000, n = Math.round(sr * (sec + 3.2)), b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    const tekst = (o, t) => { for(let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
    tekst(0, "RIFF"); v.setUint32(4, 36 + n, true); tekst(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); tekst(36, "data"); v.setUint32(40, n, true);
    const f = new Float32Array(n);
    const toon = (start, hz) => { const a = Math.round(start * sr), m = Math.min(n, a + Math.round(1.9 * sr)); for(let i = a; i < m; i++){ const t = (i - a) / sr; f[i] += Math.sin(6.2832 * hz * t) * Math.min(1, t / .04) * Math.exp(-t * 2.6); } };
    toon(sec * .5, 523.25);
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
      if(navigator.mediaSession && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({title:titel, artist:t("Het Wandelorakel")});
    }catch(e){ spoorAan = false; }
  }
  function stopSpoor(){ spoorAan = false; try{ if(spoor) spoor.pause(); }catch(e){} }
  const speelt = () => spoorAan && spoor && !spoor.paused;
  let klok = null;
  function stopKlok(){ if(klok){ clearInterval(klok); klok = null; } }
  const verstreken = () => ST.run.el + (ST.run.t0 ? Date.now() - ST.run.t0 : 0);
  function bewaarTijd(){ const r = ST.run; if(r && r.t0){ r.el = verstreken(); r.t0 = Date.now(); save(); } }
  function pauze(){ const r = ST.run; if(r && r.t0){ r.el = verstreken(); r.t0 = null; save(); } zwijg(); release(); stopSpoor(); }
  function loopScherm(){
    const run = ST.run, c = kaart(run.kaarten[run.i]);
    const doel = D.LOOPMINUTEN * MIN(), KLAAR = t("Sta even stil. Wat heb je gevonden?");
    const balkje = h("i"), tijd = p("", "o-tijd"), cue = p(opdracht(run, c), "o-cue"), duw = p("", "o-duw");
    duw.setAttribute("role", "status");
    const pBtn = knop(t("Pauze"), () => { if(run.t0) pauze(); else { run.t0 = Date.now(); save(); lock(); geluidKlaar(); startSpoor(run.el, doel / 1000, opdracht(run, c)); } tik(); }, "btn-line");
    const gevonden = knop(t("Ik heb het gevonden"), () => {
      stopKlok(); pauze(); $("zak").hidden = true;
      run.fase = "vondst"; save(); vondstScherm();
    });
    const anders = knop(t("Dit vind ik hier niet"), () => {
      let n = Math.floor(Math.random() * D.ANDERS.length);
      if(n === run.alt[run.i]) n = (n + 1) % D.ANDERS.length;
      run.alt[run.i] = n; save();
      cue.textContent = D.ANDERS[n]; $("zakTekst").textContent = D.ANDERS[n];
      if(ST.stem) zeg(D.ANDERS[n]);
    }, "linkish");
    function tik(){
      const el = verstreken(), deel = Math.min(1, el / doel), rest = Math.max(0, Math.ceil((doel - el) / MIN()));
      balkje.style.width = (deel * 100).toFixed(1) + "%";
      tijd.textContent = deel >= 1 ? t("De tijd is om. Verder zoeken mag ook.") : !run.t0 ? t("Gepauzeerd") : t("Nog ongeveer ") + rest + (rest === 1 ? t(" minuut") : t(" minuten"));
      pBtn.textContent = run.t0 ? t("Pauze") : t("Loop verder");
      if(!run.t0) return;
      if(deel >= .5 && !run.cue){
        run.cue = 1; run.duw = Math.floor(Math.random() * D.DUWTJES.length); save();
        const d = D.DUWTJES[run.duw]; duw.textContent = d; klank(speelt() ? [] : [523.25]);
        if(ST.stem) setTimeout(() => { if(ST.run === run && run.t0) zeg(d); }, SNEL ? 0 : 1400);
      }
      if(deel >= 1 && !run.gemeld){
        run.gemeld = true; save(); klank(speelt() ? [] : [523.25, 659.25, 783.99]);
        duw.textContent = KLAAR; $("zakTekst").textContent = KLAAR;
        if(ST.stem) setTimeout(() => { if(ST.run === run && run.fase === "loop") zeg(KLAAR + t(" Kom maar kijken als je zover bent.")); }, 1600);
      }
      if(Math.floor(el / 1000) % 10 === 0) bewaarTijd();
    }
    scherm(true, [balk(run, knop(t("Kaart teruglezen"), () => { pauze(); run.fase = "halte"; save(); halteScherm(); }, "linkish")), h("article", {class:"moment loop"}, [
      kaartEl(c),
      h("h1", {text:t("Je loopt met ") + c.n}),
      p(t("Kijkopdracht"), "o-bron"), cue, duw,
      h("div", {class:"o-voortgang", "aria-hidden":"true"}, [balkje]), tijd,
      h("div", {class:"w-knoppen"}, [gevonden]),
      h("div", {class:"w-knoppen"}, [pBtn, knop(t("Telefoon in mijn zak"), () => { $("zak").hidden = false; }, "btn-line")]),
      h("div", {class:"w-linkjes midden"}, [anders,
        synth ? h("button", {class:"linkish", type:"button", text:t("Stem: ") + (ST.stem ? t("aan") : t("uit")), onclick:function(){ ST.stem = !ST.stem; if(!ST.stem){ zwijg(); stopSpoor(); } else if(run.t0) startSpoor(verstreken(), doel / 1000, opdracht(run, c)); save(); this.textContent = t("Stem: ") + (ST.stem ? t("aan") : t("uit")); }}) : null]),
      p("“" + run.vraag + "”", "o-vraag"),
      p(t("Je mag je telefoon vergrendelen. De tijd loopt door, en met de stem aan hoor je een seintje als hij om is. Zet daarvoor het geluid van je telefoon aan en laat deze pagina open."), "w-klein soft")
    ])]);
    $("zakTekst").textContent = run.gemeld ? KLAAR : opdracht(run, c);
    if(run.cue && run.duw != null) duw.textContent = run.gemeld ? KLAAR : D.DUWTJES[run.duw];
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
     Vondst: een foto of een woord bij de kaart
     ============================================================ */
  function leesFoto(file, klaar){
    try{
      const r = new FileReader();
      r.onerror = () => klaar(null);
      r.onload = () => {
        const i = new Image();
        i.onerror = () => klaar(null);
        i.onload = () => {
          try{
            const m = 400, s = Math.min(1, m / Math.max(i.width, i.height));
            const c = document.createElement("canvas"); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s);
            c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
            klaar(c.toDataURL("image/jpeg", .6));
          }catch(e){ klaar(null); }
        };
        i.src = r.result;
      };
      r.readAsDataURL(file);
    }catch(e){ klaar(null); }
  }
  function vondstScherm(){
    const run = ST.run, P = plekken(run), c = kaart(run.kaarten[run.i]), laatste = run.i === P.length - 1;
    const v = run.vond[run.i] = run.vond[run.i] || {w:"", b:"", f:"", niets:false};
    const fotoBox = h("div", {class:"o-foto"}), meld = p("", "w-terug midden"); meld.setAttribute("role", "status");
    const niets = h("button", {class:"chip stil", type:"button", "aria-pressed":String(!!v.niets), text:t("Ik vond niets"), onclick:function(){
      v.niets = !v.niets; save(); this.setAttribute("aria-pressed", String(v.niets)); meld.textContent = v.niets ? t("Dat mag. Soms is dat het antwoord.") : "";
    }});
    function tekenFoto(){
      fotoBox.textContent = "";
      if(v.f) fotoBox.appendChild(h("img", {src:v.f, alt:t("Je foto bij deze kaart")}));
      const inp = h("input", {class:"visually-hidden", id:"oFoto", type:"file", accept:"image/*", onchange:function(){
        const f = this.files && this.files[0]; if(!f) return;
        leesFoto(f, url => {
          if(!url) return V.toast(t("Die foto lukte niet. Een woord is ook genoeg."));
          v.f = url; v.niets = false; niets.setAttribute("aria-pressed", "false"); meld.textContent = ""; saveZwaar(); tekenFoto();
        });
      }});
      fotoBox.appendChild(h("label", {class:"btn-line o-fotoknop", for:"oFoto"}, [v.f ? t("Andere foto") : t("Maak of kies een foto"), inp]));
      if(v.f) fotoBox.appendChild(knop(t("Verwijder foto"), () => { v.f = ""; save(); tekenFoto(); }, "linkish"));
    }
    tekenFoto();
    scherm(true, [balk(run, knop(t("Nog even zoeken"), () => { run.fase = "loop"; run.t0 = Date.now(); save(); lock(); startSpoor(run.el, D.LOOPMINUTEN * MIN() / 1000, opdracht(run, c)); loopScherm(); }, "linkish")), h("article", {class:"moment"}, [
      p(c.n + " · " + D.POSITIES[P[run.i]].t, "o-bron"),
      h("h1", {text:t("Wat vond je?")}),
      p(opdracht(run, c)),
      h("section", {class:"refl"}, [
        p(t("Leg het bij de kaart"), "vraag"), fotoBox,
        h("label", {class:"w-label", for:"oWoord", text:t("Wat is het, in een paar woorden?")}),
        h("input", {class:"w-in", id:"oWoord", type:"text", maxlength:"60", placeholder:t("Bijvoorbeeld: een hek dat openstond"), value:v.w, oninput:function(){ v.w = this.value; save(); if(this.value.trim()) meld.textContent = ""; }}),
        h("label", {class:"w-label", for:"oBetekenis", text:t("Wat zegt het je over je vraag? Als je het weet.")}),
        h("input", {class:"w-in", id:"oBetekenis", type:"text", maxlength:"140", placeholder:t("Het eerste wat in je opkomt"), value:v.b, oninput:function(){ v.b = this.value; save(); }}),
        h("div", {class:"chips"}, [niets])
      ]),
      meld,
      h("div", {class:"w-knoppen"}, [knop(laatste ? t("Leg de laatste kaart neer") : t("Leg neer en trek de volgende"), () => {
        if(!v.niets && !v.f && !v.w.trim()){ meld.textContent = t("Schrijf op wat je vond, of maak een foto. ‘Ik vond niets’ mag ook."); return; }
        if(laatste) return klaar();
        run.i++; run.fase = "halte"; run.open = false; run.el = 0; run.t0 = null; run.cue = 0; run.gemeld = false; run.duw = null; save(); halteScherm();
      })])
    ])]);
  }

  /* ============================================================
     De legging: alle kaarten naast elkaar, met wat je vond
     ============================================================ */
  function klaar(){
    const run = ST.run, P = plekken(run);
    const l = {id:Date.now().toString(36), d:new Date().toISOString(), vraag:run.vraag, thema:run.thema, antwoord:"",
      k:run.kaarten.map((id, i) => {
        const v = run.vond[i] || {}, o = {id:id, pos:P[i], w:(v.w || "").trim(), b:(v.b || "").trim()};
        if(v.f) o.f = v.f;
        if(!o.w && !o.f) o.niets = true;
        return o;
      })};
    ST.leggingen.unshift(l); ST.leggingen = ST.leggingen.slice(0, 20);
    ST.leggingen.forEach((x, i) => { if(i >= 6) x.k.forEach(y => { delete y.f; }); });
    ST.run = null; saveZwaar(); release();
    try{ const s = l.k[l.k.length - 1]; V.saveItem(t("Raad van ") + kaart(s.id).n, kaart(s.id).r); }catch(e){}
    klank([523.25, 659.25, 783.99, 1046.5]);
    antwoordScherm(l, true);
  }
  function elementRegel(l){
    const tel = {}; l.k.forEach(x => { const e = kaart(x.id).e; tel[e] = (tel[e] || 0) + 1; });
    const rang = Object.keys(tel).sort((a, b) => tel[b] - tel[a]), nodig = l.k.length >= 7 ? 3 : 2;
    return tel[rang[0]] >= nodig && (rang.length < 2 || tel[rang[1]] < tel[rang[0]]) ? D.ELEMENTEN[rang[0]].veel : D.EVENWICHT;
  }
  const uitleg = () => t("De kaarten zeggen niet wat er gaat gebeuren. Ze laten zien waar je naar kunt kijken. Het antwoord dat nu bij je opkomt, is het jouwe.");
  function antwoordScherm(l, vers){
    const plaats = h("div", {class:"o-plaatje"});
    const woorden = l.k.map(x => kaart(x.id).w).join(" · ");
    const lees = [t("Je vraag was: ") + l.vraag];
    const blokken = l.k.map((x, i) => {
      const c = kaart(x.id), pos = D.POSITIES[x.pos] || D.POSITIES.staat;
      lees.push(pos.t + ": " + c.n + ".", pos.raad ? c.r : c.b);
      if(x.w) lees.push(t("Jij vond: ") + x.w + ".");
      return h("article", {class:"o-blok", el:D.ELEMENTEN[c.e].k}, [
        kaartEl(c, "", {klein:true, stil:true}),
        h("div", null, [
          p((i + 1) + " · " + pos.t, "o-bron"), h("h2", {text:c.n}),
          p(c.b), p(pos.lees, "soft"),
          pos.raad ? p(t("Raad: ") + c.r) : null,
          x.niets ? p(D.NIETS, "o-vond") : null,
          x.w ? p(t("Jij vond: ") + x.w, "o-vond") : null,
          x.b ? p(t("Jij zag erin: ") + x.b) : null,
          x.f ? h("img", {src:x.f, alt:x.w ? t("Je foto: ") + x.w : t("Je foto bij ") + c.n}) : null
        ])
      ]);
    });
    lees.push(elementRegel(l), uitleg());
    scherm(true, [
      h("div", {class:"w-balk"}, [knop(vers ? t("← Overzicht") : t("← Mijn leggingen"), vers ? thuis : leggingen, "linkish"), voorleesKnop(lees)]),
      h("header", {class:"o-titel"}, [p(datum(l.d), "o-bron"), h("h1", {text:vers ? t("Je legging ligt er") : t("Je legging")}), p("“" + l.vraag + "”", "o-vraag")]),
      h("div", {class:"o-spreiding"}, l.k.map(x => kaartEl(kaart(x.id)))),
      h("div", null, blokken),
      h("section", {class:"o-slot"}, [
        p(t("Alles naast elkaar"), "o-bron"),
        p(woorden, "o-kern"),
        p(elementRegel(l)), p(uitleg()),
        h("label", {class:"w-label", for:"oAntwoord", text:t("Wat is je antwoord, in één zin?")}),
        h("input", {class:"w-in", id:"oAntwoord", type:"text", maxlength:"140", placeholder:t("In je eigen woorden"), value:l.antwoord || "", oninput:function(){ l.antwoord = this.value; save(); }})
      ]),
      h("div", {class:"w-knoppen"}, [knop(t("Bewaar als afbeelding"), () => plaatje(l, plaats)), knop(vers ? t("Naar het begin") : t("Verwijder deze legging"), function(){
        if(vers) return thuis();
        zeker(this, t("Tik nog eens om te verwijderen"), () => { ST.leggingen = ST.leggingen.filter(x => x.id !== l.id); save(); ST.leggingen.length ? leggingen() : thuis(); });
      }, "btn-line")]),
      plaats
    ]);
  }
  function leggingen(){
    scherm(false, [terugBalk(thuis), h("header", {class:"o-titel"}, [h("h1", {text:t("Mijn leggingen")})]),
      h("div", {class:"o-lijst"}, ST.leggingen.map(l => h("button", {class:"o-regel", type:"button", onclick:() => antwoordScherm(l)}, [
        kaartEl(kaart(l.k[l.k.length - 1].id), "", {klein:true, stil:true}),
        h("span", null, [h("b", {text:l.vraag}), h("span", {text:datum(l.d) + " · " + l.k.length + t(" kaarten") + (l.antwoord ? " · " + l.antwoord : "")})])
      ])))
    ]);
  }

  /* legging als afbeelding (1080 breed, zo hoog als nodig) */
  const laad = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  async function plaatje(l, plaats){
    const W = 1080, X = 80, KB = 190, KH = 285, TX = X + KB + 44, FB = 170;
    try{ await Promise.all(["600 40px Cormorant", "italic 600 40px Cormorant", "400 30px Jost", "600 22px Jost"].map(f => document.fonts.load(f))); }catch(e){}
    const c = document.createElement("canvas"), x = c.getContext("2d");
    function breek(tekst, font, B){
      x.font = font; const uit = []; let r = "";
      tekst.split(/\s+/).forEach(w => {
        while(x.measureText(w).width > B){ let n = w.length; while(n > 1 && x.measureText(w.slice(0, n)).width > B) n--; if(r){ uit.push(r); r = ""; } uit.push(w.slice(0, n)); w = w.slice(n); }
        if(r && x.measureText(r + " " + w).width > B){ uit.push(r); r = w; } else r = r ? r + " " + w : w;
      });
      if(r) uit.push(r); return uit;
    }
    const INKT = "#2B2147", ZACHT = "#5F5479", F = "400 28px Jost, sans-serif";
    const kop = breek("“" + l.vraag + "”", "italic 600 46px Cormorant, serif", W - 2 * X - 40);
    const kopH = 196 + kop.length * 56 + 44;
    let y = kopH + 64; const rijen = [];
    l.k.forEach(k => {
      const cc = kaart(k.id), pos = D.POSITIES[k.pos] || D.POSITIES.staat, kleur = D.ELEMENTEN[cc.e].k, B = W - X - TX - (k.f ? FB + 30 : 0), rg = [];
      let ty = y + 26;
      rg.push([pos.t.toUpperCase(), "600 22px Jost, sans-serif", kleur, ty]); ty += 58;
      rg.push([cc.n, "600 56px Cormorant, serif", INKT, ty]); ty += 48;
      breek(pos.raad ? cc.r : cc.b, F, B).forEach(r => { rg.push([r, F, INKT, ty]); ty += 40; });
      ty += 12;
      const vond = k.w ? t("Ik vond: ") + k.w : k.niets ? t("Hier vond ik niets. Ook dat is een antwoord.") : "";
      if(vond) breek(vond, "italic 600 38px Cormorant, serif", B).forEach(r => { rg.push([r, "italic 600 38px Cormorant, serif", kleur, ty]); ty += 46; });
      if(k.b) breek(k.b, "400 26px Jost, sans-serif", B).forEach(r => { rg.push([r, "400 26px Jost, sans-serif", ZACHT, ty]); ty += 36; });
      rijen.push({k:k, c:cc, y:y, t:rg});
      y += Math.max(KH, ty - y - 20) + 60;
    });
    const slot = [];
    y += 10;
    slot.push([l.k.map(k => kaart(k.id).w).join(" · "), "600 30px Jost, sans-serif", ZACHT]);
    const eigen = (l.antwoord || "").trim();
    const eigenR = eigen ? breek(eigen, "italic 600 58px Cormorant, serif", W - 2 * X) : [];
    const slotY = y, H = Math.max(1350, y + 70 + (eigen ? 80 + eigenR.length * 68 : 0) + 150);
    c.width = W; c.height = H;
    x.fillStyle = "#FFF9F0"; x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, 0, kopH); g.addColorStop(0, "#1F1750"); g.addColorStop(1, "#4A3A86");
    x.fillStyle = g; x.fillRect(0, 0, W, kopH);
    const lucht = await laad(PAD + "legging-kop.webp");
    if(lucht){ const z = Math.max(W / lucht.width, kopH / lucht.height); x.drawImage(lucht, (W - lucht.width * z) / 2, (kopH - lucht.height * z) / 2, lucht.width * z, lucht.height * z); }
    const rond = (rx, ry, rw, rh, rr) => { x.beginPath(); if(x.roundRect) x.roundRect(rx, ry, rw, rh, rr); else x.rect(rx, ry, rw, rh); };
    x.globalAlpha = 1; x.textBaseline = "alphabetic"; x.textAlign = "center";
    x.font = "600 24px Jost, sans-serif"; x.fillStyle = "#F3D896"; x.fillText(t("HET WANDELORAKEL"), W / 2, 96);
    x.font = "italic 600 46px Cormorant, serif"; x.fillStyle = "#FFF4DA";
    kop.forEach((regel, i) => x.fillText(regel, W / 2, 186 + i * 56));
    x.textAlign = "left";
    for(const rij of rijen){
      const beeld = await laad(beeldPad(rij.c));
      x.save(); rond(X, rij.y, KB, KH, 12); x.clip();
      x.fillStyle = D.ELEMENTEN[rij.c.e].b; x.fillRect(X, rij.y, KB, KH);
      if(beeld) x.drawImage(beeld, X, rij.y, KB, KH);
      x.restore();
      x.strokeStyle = GOUD; x.lineWidth = 2; rond(X + 7, rij.y + 7, KB - 14, KH - 14, 7); x.stroke();
      rij.t.forEach(s => { x.font = s[1]; x.fillStyle = s[2]; x.fillText(s[0], TX, s[3]); });
      if(rij.k.f){
        const foto = await laad(rij.k.f);
        if(foto){
          const z = Math.min(foto.width, foto.height), fx = W - X - FB;
          x.save(); rond(fx, rij.y, FB, FB, 16); x.clip(); x.drawImage(foto, (foto.width - z) / 2, (foto.height - z) / 2, z, z, fx, rij.y, FB, FB); x.restore();
        }
      }
    }
    x.strokeStyle = "rgba(80,60,130,.3)"; x.lineWidth = 2; x.beginPath(); x.moveTo(X, slotY); x.lineTo(W - X, slotY); x.stroke();
    x.textAlign = "center";
    x.font = slot[0][1]; x.fillStyle = slot[0][2]; x.fillText(slot[0][0], W / 2, slotY + 58, W - 2 * X);
    if(eigen){
      x.font = "600 22px Jost, sans-serif"; x.fillStyle = "#4B3A8C"; x.fillText(t("MIJN ANTWOORD"), W / 2, slotY + 130);
      x.font = "italic 600 58px Cormorant, serif"; x.fillStyle = INKT;
      eigenR.forEach((regel, i) => x.fillText(regel, W / 2, slotY + 204 + i * 68));
    }
    x.textAlign = "left"; x.font = "400 24px Jost, sans-serif"; x.fillStyle = ZACHT; x.fillText(datum(l.d), X, H - 56);
    x.textAlign = "right"; x.fillText("manifestationtool.nl", W - X, H - 56);
    c.toBlob(blob => {
      if(!blob) return V.toast(t("De afbeelding lukte niet. Maak een schermafbeelding van je legging."));
      const url = URL.createObjectURL(blob), bestand = t("legging-") + l.d.slice(0, 10) + ".png";
      plaats.textContent = "";
      plaats.appendChild(h("img", {src:url, alt:t("Je legging als afbeelding")}));
      plaats.appendChild(p(t("Houd de afbeelding ingedrukt om hem in je foto’s te bewaren."), "w-klein soft midden"));
      let deel = false, f = null;
      try{ f = new File([blob], bestand, {type:"image/png"}); deel = !!(navigator.canShare && navigator.canShare({files:[f]})); }catch(e){}
      plaats.appendChild(h("div", {class:"w-knoppen"}, [
        window.PROEF ? null : h("a", {class:"btn-line", href:url, download:bestand, text:"Download"}),
        deel ? knop(t("Deel"), () => navigator.share({files:[f]}).catch(() => {}), "btn-line") : null
      ]));
      plaats.scrollIntoView({behavior:V.isCalm() ? "auto" : "smooth", block:"start"});
    }, "image/png");
  }

  /* ============================================================
     Mijn deck en de kaart van de dag
     ============================================================ */
  function paneel(titel, kids){
    $("orakelTitel").textContent = titel;
    const b = $("orakelInhoud"); b.textContent = "";
    kids.forEach(k => k && b.appendChild(k));
    if($("orakelOverlay").hidden) V.openOverlay($("orakelOverlay"));
  }
  function toonKaart(c){
    const n = ST.deck[c.id] || 0;
    paneel(c.n, [h("div", {class:"o-paneel"}, [
      kaartEl(c, "", {groot:true}),
      p(D.ELEMENTEN[c.e].n + " · " + c.w, "o-bron midden"),
      p(c.b, "o-boodschap"),
      h("div", {class:"o-raad"}, [p(t("Raad"), "o-bron"), p(c.r)]),
      h("div", {class:"o-raad"}, [p(t("Kijkopdracht"), "o-bron"), p(c.k)]),
      p(n === 1 ? t("Eén keer getrokken.") : n + t(" keer getrokken."), "w-klein soft midden")
    ])]);
  }
  function deckScherm(){
    const n = aantalDeck(), kids = [terugBalk(thuis),
      h("header", {class:"o-titel"}, [h("h1", {text:t("Mijn deck")}), p(n ? n + t(" van de 44 kaarten gevonden. Tik op een kaart om hem terug te lezen.") : t("Nog leeg. Elke kaart die je onderweg of als kaart van de dag omdraait, komt hier te liggen."))])];
    Object.keys(D.ELEMENTEN).forEach(e => {
      const lijst = D.KAARTEN.filter(c => c.e === e), heb = lijst.filter(c => ST.deck[c.id]).length;
      kids.push(h("div", {class:"o-el"}, [h("h2", {text:D.ELEMENTEN[e].n}), p(heb + t(" van ") + lijst.length, "soft")]));
      kids.push(h("div", {class:"o-deck"}, lijst.map(c => ST.deck[c.id]
        ? h("button", {type:"button", "aria-label":c.n, onclick:() => toonKaart(c)}, [kaartEl(c, "", {stil:true})])
        : h("span", {class:"dicht"}, [kaartEl(null, "", {stil:true}), h("span", {class:"visually-hidden", text:t("Nog niet getrokken")})]))));
    });
    kids.push(h("div", {class:"w-knoppen"}, [knop(ST.run ? t("Verder met je legging") : t("Ga wandelen met een vraag"), ST.run ? hervat : vraagScherm)]));
    scherm(false, kids);
  }
  function dagScherm(vers){
    const nu = vandaag();
    if(!ST.dag || ST.dag.d !== nu){
      const b = h("button", {class:"o-draai", type:"button", "aria-label":t("Draai de kaart van vandaag om")}, [kaartEl(null, "", {stil:true, groot:true})]);
      b.addEventListener("click", () => {
        geluidKlaar();
        let id = schud(2).filter(x => !ST.dag || x !== ST.dag.id)[0];
        const nieuw = !ST.deck[id];
        ST.dag = {d:nu, id:id}; telKaart(id); save();
        const door = () => { dagScherm(true); klank([659.25, 987.77], 40); if(nieuw) V.toast(t("Nieuw in je deck: ") + kaart(id).n); };
        if(V.isCalm()) return door();
        b.classList.add("om"); b.disabled = true; setTimeout(door, 340);
      });
      return scherm(true, [terugBalk(thuis), h("article", {class:"moment"}, [
        h("header", {class:"o-titel"}, [h("h1", {text:t("Kaart van de dag")}), p(t("Eén kaart voor vandaag. Je hoeft er geen vraag bij te hebben."))]),
        b, p(t("Tik op de kaart."), "o-tik")
      ])]);
    }
    const c = kaart(ST.dag.id);
    scherm(true, [h("div", {class:"w-balk"}, [knop(t("← Terug"), thuis, "linkish"), voorleesKnop([c.n + ".", c.b, c.r, c.k])]), h("article", {class:"moment"}, [
      p(t("Kaart van de dag · ") + datum(new Date().toISOString()), "o-bron midden"),
      kaartEl(c, "o-groot" + (vers ? " o-in" : ""), {groot:true}),
      h("h1", {class:"o-naam", text:c.n}),
      p(c.w, "o-bron o-woord"),
      p(c.b, "o-boodschap"),
      h("div", {class:"o-raad"}, [p(t("Voor vandaag"), "o-bron"), p(c.r)]),
      h("section", {class:"opdracht"}, [p(t("Kijk er vandaag naar uit"), "o-bron"), p(c.k)]),
      p(t("Morgen ligt er een nieuwe kaart."), "w-klein soft midden"),
      h("div", {class:"w-knoppen"}, [knop(ST.run ? t("Verder met je legging") : t("Ga wandelen met een vraag"), ST.run ? hervat : vraagScherm)])
    ])]);
  }

  save(); thuis();
})();
