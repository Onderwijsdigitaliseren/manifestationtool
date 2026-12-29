/* ============================================================
   Het Wandelorakel — een wandeling met 44 orakelkaarten
   Alle teksten en tekeningen. De motor staat in js/wandelorakel.js.

   KAARTEN    id, n (naam), e (element), w (kernwoord),
              b (boodschap), r (raad), k (kijkopdracht voor buiten)
   SYM        de eerste, getekende versie van elke kaart (lijnen in een vak
              van 100 bij 100). Niet meer in gebruik sinds de kaarten eigen
              beelden hebben; bewaard als reserve
   POSITIES   de plekken in een legging: t (titel), lens (uitleg vooraf),
              lees (hoe je de kaart op die plek leest), raad (toon ook de raad)
   LENGTES    welke plekken bij 3, 5 of 7 kaarten horen
   Een kaart voorspelt niets en maakt niet bang: er zitten geen
   "slechte" kaarten in het deck.
   ============================================================ */
"use strict";
window.ORAKEL = (function(){

  const ELEMENTEN = {
    aarde:{n:"Aarde", a:"#27503E", b:"#10241C", k:"#3F6B4A", veel:"Veel aarde in je legging. Je antwoord zit in klein en stevig beginnen, met je handen en je voeten."},
    water:{n:"Water", a:"#254A7C", b:"#0F1F3C", k:"#2F5E9A", veel:"Veel water in je legging. Je antwoord zit in voelen en laten stromen, en niet in harder werken."},
    lucht:{n:"Lucht", a:"#4A3A86", b:"#1C1540", k:"#6A4FA8", veel:"Veel lucht in je legging. Je antwoord zit in anders kijken en in hardop zeggen wat je wilt."},
    vuur:{n:"Vuur", a:"#7A2F3A", b:"#34121C", k:"#A8472F", veel:"Veel vuur in je legging. Je antwoord zit in kiezen en doen, liever vandaag dan volgende week."}
  };
  const EVENWICHT = "Je legging is in evenwicht: van elk element iets. Lees de kaarten één voor één en kijk welke het hardst praat.";

  const KAARTEN = [
    /* ---------- aarde: wat je draagt ---------- */
    {id:"drempel", n:"De Drempel", e:"aarde", w:"begin",
      b:"Je staat dichter bij het begin dan je denkt. Eén stap en je bent binnen.",
      r:"Doe de eerste stap voordat je er klaar voor bent.",
      k:"Zoek een deur, een hek of een doorgang. Staat hij open of dicht?"},
    {id:"wortel", n:"De Wortel", e:"aarde", w:"voeding",
      b:"Wat jou voedt, zit dieper dan wat anderen zien. Daar begint je kracht.",
      r:"Ga terug naar wat je altijd al wist.",
      k:"Zoek iets wat stevig in de grond staat. Hoe lang staat het daar al, denk je?"},
    {id:"zaadje", n:"Het Zaadje", e:"aarde", w:"geduld",
      b:"Iets kleins wil groeien. Het heeft tijd nodig en verder weinig.",
      r:"Begin klein en blijf ervan af terwijl het groeit.",
      k:"Zoek het kleinste groen dat je kunt vinden. Waar groeit het doorheen?"},
    {id:"steen", n:"De Steen", e:"aarde", w:"stevigheid",
      b:"Niet alles hoeft te bewegen. Sommige dingen mogen blijven liggen waar ze liggen.",
      r:"Laat liggen wat niet van jou is.",
      k:"Raap een steentje op of leg je hand op een muur. Wat voel je: koud, ruw, glad?"},
    {id:"berg", n:"De Berg", e:"aarde", w:"stap voor stap",
      b:"Wat groot lijkt, bestaat uit stappen. De top hoef je vandaag niet te zien.",
      r:"Kijk naar de eerstvolgende meter, verder niet.",
      k:"Zoek het hoogste punt dat je vanaf hier ziet. Wat zou je daarvandaan zien?"},
    {id:"nest", n:"Het Nest", e:"aarde", w:"veiligheid",
      b:"Je hebt een plek nodig waar je niets hoeft. Wie veilig zit, durft meer.",
      r:"Maak het eerst veilig, en dan pas groot.",
      k:"Zoek een plek waar iets of iemand schuilt of woont. Wat maakt het daar veilig?"},
    {id:"boom", n:"De Boom", e:"aarde", w:"groei",
      b:"Je mag ruimte innemen. Groeien vraagt geen haast, wel een richting.",
      r:"Kies één richting en blijf er een seizoen bij.",
      k:"Kies een boom en kijk langs de stam omhoog. Welke tak zou jij zijn?"},
    {id:"tuin", n:"De Tuin", e:"aarde", w:"aandacht",
      b:"Waar je aandacht aan geeft, dat groeit. Dat geldt ook voor je zorgen.",
      r:"Geef vandaag water aan wat je wilt houden.",
      k:"Zoek iets wat bloeit of wat door iemand verzorgd wordt. Waar zie je de aandacht aan?"},
    {id:"pad", n:"Het Pad", e:"aarde", w:"vertrouwen",
      b:"De weg ligt er al. Je herkent hem doordat hij licht voelt.",
      r:"Volg wat licht voelt, ook als het de lange weg is.",
      k:"Kies bij de volgende hoek de kant die je trekt. Wat kom je daar als eerste tegen?"},
    {id:"bank", n:"De Bank", e:"aarde", w:"rust",
      b:"Even zitten hoort bij de weg. In de stilte hoor je wat je onderweg miste.",
      r:"Gun jezelf een pauze voordat je beslist.",
      k:"Zoek een plek om te zitten of te leunen. Blijf daar tien ademhalingen. Wat merk je op?"},
    {id:"oogst", n:"De Oogst", e:"aarde", w:"dankbaarheid",
      b:"Er is al meer gelukt dan je telt. Kijk wat er rijp is.",
      r:"Pluk wat rijp is en wacht daar niet mee.",
      k:"Zoek iets wat af is, vol of rijp. Wat is er in jouw leven al klaar?"},

    /* ---------- water: wat stroomt ---------- */
    {id:"bron", n:"De Bron", e:"water", w:"van binnenuit",
      b:"Wat je zoekt, komt van binnenuit. En het is niet op.",
      r:"Vraag het eerst aan jezelf.",
      k:"Zoek water: een sloot, een plas, een kraan, een druppel. Waar komt het vandaan?"},
    {id:"rivier", n:"De Rivier", e:"water", w:"meebewegen",
      b:"Het stroomt al. Je hoeft niet te duwen, wel mee te bewegen.",
      r:"Stop met duwen en kijk waar het vanzelf gaat.",
      k:"Zoek iets wat beweegt zonder moeite. Welke kant gaat het op?"},
    {id:"regen", n:"De Regen", e:"water", w:"opklaren",
      b:"Wat nu ongelegen komt, spoelt iets schoon. Daarna ruikt alles nieuw.",
      r:"Laat het even regenen. Je hoeft het niet meteen op te lossen.",
      k:"Zoek een spoor van het weer: een plas, nat blad, opgedroogde modder. Wat liet het achter?"},
    {id:"golf", n:"De Golf", e:"water", w:"gevoel",
      b:"Gevoel komt en gaat. Jij bent het strand, niet de golf.",
      r:"Wacht één golf af voordat je antwoordt.",
      k:"Zoek iets wat heen en weer gaat: een tak, een vlag, een schommel. Tel drie bewegingen mee."},
    {id:"schelp", n:"De Schelp", e:"water", w:"openheid",
      b:"Er zit iets moois in wat je dicht houdt. Het mag open op jouw tempo.",
      r:"Vertel het aan één mens die je vertrouwt.",
      k:"Zoek iets wat dicht is, maar open kan. Wat zou erin zitten?"},
    {id:"spiegel", n:"De Spiegel", e:"water", w:"zelfkennis",
      b:"Wat je in een ander ziet, ken je van binnen. Kijk vriendelijk.",
      r:"Zeg tegen jezelf wat je tegen een vriendin zou zeggen.",
      k:"Zoek een weerspiegeling: een ruit, een plas, de lak van een auto. Wat zie je naast jezelf?"},
    {id:"brug", n:"De Brug", e:"water", w:"verbinding",
      b:"Er is een overkant, en er is een manier om er te komen. Die begint met vragen.",
      r:"Vraag iemand om hulp of om uitleg.",
      k:"Zoek iets wat twee kanten verbindt: een brug, een trap, een zebrapad. Steek over als het kan."},
    {id:"beker", n:"De Beker", e:"water", w:"ontvangen",
      b:"Er wordt je iets aangereikt. Aannemen is ook een kunst.",
      r:"Zeg vandaag één keer gewoon: ja, graag.",
      k:"Zoek iets wat gevuld is of gevuld kan worden: een bak, een kom, een regenton. Hoe vol is het?"},
    {id:"maan", n:"De Maan", e:"water", w:"rijpen",
      b:"Niet alles hoeft nu helder te zijn. Ook in het halfdonker groeit er iets.",
      r:"Slaap er een nacht over. Het antwoord rijpt.",
      k:"Zoek iets ronds, of iets wat maar half te zien is. Wat blijft er verborgen?"},
    {id:"dauw", n:"De Dauw", e:"water", w:"zachtheid",
      b:"Zachtheid is hier het antwoord. Wees mild voor wat nog pril is.",
      r:"Wees vandaag zachter voor jezelf dan je gewend bent.",
      k:"Zoek iets zachts of iets wat glinstert. Raak het aan als dat kan."},
    {id:"anker", n:"Het Anker", e:"water", w:"houvast",
      b:"Je mag ergens aan vastzitten zonder vast te zitten. Kies je houvast zelf.",
      r:"Kies één ding dat blijft, wat er ook verandert.",
      k:"Zoek iets wat vastzit of iets vasthoudt: een ketting, een knoop, een paal. Wat houdt jou op je plek?"},

    /* ---------- lucht: wat opent ---------- */
    {id:"veer", n:"De Veer", e:"lucht", w:"lichtheid",
      b:"Het mag lichter. Niet alles wat belangrijk is, is zwaar.",
      r:"Doe het op de makkelijkste manier die je kunt bedenken.",
      k:"Zoek iets wat bijna niets weegt: een veer, een pluisje, een blad. Laat het vallen en kijk."},
    {id:"vogel", n:"De Vogel", e:"lucht", w:"overzicht",
      b:"Je ziet meer als je er even boven hangt. Vanuit de lucht is het een klein veld.",
      r:"Kijk ernaar alsof het over iemand anders gaat.",
      k:"Luister tot je een vogel hoort of ziet. Waar gaat hij heen?"},
    {id:"wind", n:"De Wind", e:"lucht", w:"beweging",
      b:"Er komt beweging in. Jij hoeft alleen je zeil te zetten.",
      r:"Zeg hardop wat je wilt, tegen iemand die het mag horen.",
      k:"Voel waar de wind vandaan komt. Loop er een stukje tegenin en draai je dan om."},
    {id:"wolk", n:"De Wolk", e:"lucht", w:"loslaten",
      b:"Gedachten trekken over. Jij bent de lucht waar ze doorheen gaan.",
      r:"Schrijf de zorg op en leg het papier weg.",
      k:"Kijk omhoog. Wat zie je in de wolken of in de lucht? Het eerste wat in je opkomt, telt."},
    {id:"venster", n:"Het Venster", e:"lucht", w:"anders kijken",
      b:"Er is een andere kant om van te kijken. Van daaruit ziet je vraag er anders uit.",
      r:"Vraag hoe iemand anders dit zou zien.",
      k:"Zoek een raam of een doorkijkje tussen twee dingen. Wat zie je erachter?"},
    {id:"sleutel", n:"De Sleutel", e:"lucht", w:"kunnen",
      b:"Je hebt hem al. Hij zit in iets wat je allang kunt.",
      r:"Gebruik wat je al kunt, en wacht niet op wat je nog moet leren.",
      k:"Zoek een slot, een brievenbus of een deurklink. Wat zou jij willen openen?"},
    {id:"ster", n:"De Ster", e:"lucht", w:"verlangen",
      b:"Je wens is een goed kompas. Je hoeft hem niet te verdedigen.",
      r:"Schrijf je wens op alsof niemand meeleest.",
      k:"Zoek een lichtpunt: een lamp, een glinstering, de zon door de takken. Waar wijst het naar?"},
    {id:"vlinder", n:"De Vlinder", e:"lucht", w:"verandering",
      b:"Je bent aan het veranderen, en dat voelt rommelig. Het hoort erbij.",
      r:"Laat vandaag één oude gewoonte achterwege.",
      k:"Zoek iets wat aan het veranderen is: een knop, een bouwplaats, afbladderende verf. Wat wordt het?"},
    {id:"kompas", n:"Het Kompas", e:"lucht", w:"richting",
      b:"Je weet de richting beter dan de route. Dat is genoeg om te gaan lopen.",
      r:"Kies de richting en laat de route zich wijzen.",
      k:"Zoek een pijl, een bord of een wegwijzer. Wat staat erop, en wat zegt dat over je vraag?"},
    {id:"bel", n:"De Bel", e:"lucht", w:"luisteren",
      b:"Er wordt iets gezegd. Let op wat je vandaag twee keer hoort.",
      r:"Bel of schrijf degene aan wie je nu denkt.",
      k:"Luister. Welk geluid komt als eerste boven de rest uit? Waar komt het vandaan?"},
    {id:"horizon", n:"De Horizon", e:"lucht", w:"groter denken",
      b:"Er is meer ruimte dan je vraag doet vermoeden. Denk een maat groter.",
      r:"Maak je wens één maat groter en kijk wat er gebeurt.",
      k:"Zoek de verste plek die je vanaf hier kunt zien. Wat ligt daarachter?"},

    /* ---------- vuur: wat beweegt ---------- */
    {id:"vonk", n:"De Vonk", e:"vuur", w:"nieuwsgierigheid",
      b:"Er is iets wat je aansteekt. Volg dat, ook als het nergens op lijkt te slaan.",
      r:"Geef een kwartier aan wat je nieuwsgierig maakt.",
      k:"Zoek de felste kleur in de buurt. Waar zit hij op?"},
    {id:"vlam", n:"De Vlam", e:"vuur", w:"energie",
      b:"Je vuur brandt en wil gevoed worden. Zuinig zijn op jezelf hoort daarbij.",
      r:"Doe eerst wat jou energie geeft, en daarna de rest.",
      k:"Zoek iets warms: zon op een muur, een lamp, een verlicht raam. Ga er even bij staan."},
    {id:"zon", n:"De Zon", e:"vuur", w:"gezien worden",
      b:"Het is goed zoals het loopt. Je mag gezien worden.",
      r:"Laat vandaag aan één mens zien wat je gemaakt of bedacht hebt.",
      k:"Zoek waar het licht nu op valt. Wat staat er in de zon?"},
    {id:"lantaarn", n:"De Lantaarn", e:"vuur", w:"dichtbij",
      b:"Je hoeft alleen de volgende stap te zien. De rest wordt licht als je er bent.",
      r:"Beslis alleen over vandaag.",
      k:"Zoek een lantaarnpaal of een lamp. Hoe ver zou het licht reiken? Loop tot daar."},
    {id:"hart", n:"Het Hart", e:"vuur", w:"warmte",
      b:"Het goede antwoord is het antwoord dat warm voelt. Je hoofd mag daarna meedenken.",
      r:"Kies wat warm voelt en regel de rest later.",
      k:"Zoek iets waar je om moet glimlachen. Blijf er even bij staan."},
    {id:"sprong", n:"De Sprong", e:"vuur", w:"durven",
      b:"Je bent verder dan je voorbereiding. Het wordt tijd om te doen.",
      r:"Doe het vandaag. Half af mag.",
      k:"Zoek een stoeprand, een plas of een streep. Spring eroverheen, of neem een grote stap."},
    {id:"kruising", n:"De Kruising", e:"vuur", w:"kiezen",
      b:"Kiezen maakt de weg. Geen van beide is fout; stilstaan duurt het langst.",
      r:"Kies voor vanavond, en geef je keuze een maand.",
      k:"Loop naar de eerstvolgende kruising of splitsing. Sta even stil. Welke kant kiest je lijf?"},
    {id:"poort", n:"De Poort", e:"vuur", w:"afsluiten",
      b:"Iets ouds gaat dicht, zodat iets nieuws open kan. Je mag doorlopen.",
      r:"Sluit één ding af, hardop of op papier.",
      k:"Zoek een poort, een tunneltje of twee bomen naast elkaar. Loop erdoor en kijk niet om."},
    {id:"ladder", n:"De Ladder", e:"vuur", w:"opbouwen",
      b:"Je komt er trede voor trede. De volgende trede is dichterbij dan je denkt.",
      r:"Schrijf de drie eerstvolgende treden op.",
      k:"Zoek een trap, een ladder of iets met treden. Tel ze. Op welke sta jij?"},
    {id:"kroon", n:"De Kroon", e:"vuur", w:"eigenwaarde",
      b:"Je bent het waard, ook zonder dat je het eerst bewijst.",
      r:"Vraag waar je recht op hebt, zonder uitleg erbij.",
      k:"Zoek iets wat bovenop iets anders staat: een windhaan, een schoorsteen, een kruin. Loop met je hoofd net zo hoog."},
    {id:"dageraad", n:"De Dageraad", e:"vuur", w:"opnieuw beginnen",
      b:"Er begint iets. Het oude heeft zijn werk gedaan.",
      r:"Begin opnieuw, zonder eerst alles op te ruimen.",
      k:"Zoek iets wat nieuw is: verse verf, een jonge boom, een pas gelegde tegel. Wat begint hier?"}
  ];

  /* ---------- de tekeningen ---------- */
  const SYM = {
    drempel:'<path d="M30 86V34a20 20 0 0 1 40 0v52M18 86h64M44 86V46a6 6 0 0 1 12 0v40M50 6v6M33 11l3 5M67 11l-3 5"/>',
    wortel:'<path d="M28 46h44M50 18v28M50 46v42M50 52c-4 14-16 16-24 30M50 52c4 14 16 16 24 30M50 66c-5 4-8 8-10 16M50 66c5 4 8 8 10 16"/>',
    zaadje:'<path d="M16 62h68M50 62V40M50 46c-12 0-16-8-16-16 10 0 16 6 16 16zM50 40c0-10 6-18 16-18 0 10-6 18-16 18z"/><ellipse cx="50" cy="76" rx="8" ry="5"/>',
    steen:'<ellipse cx="50" cy="78" rx="27" ry="10"/><ellipse cx="50" cy="58" rx="19" ry="8"/><ellipse cx="50" cy="42" rx="12" ry="6"/><ellipse cx="50" cy="30" rx="6" ry="4"/>',
    berg:'<path d="M8 82l30-50 13 20 9-13 32 43zM38 32l-8 13 8-3 6 6M60 39l-4 8 5-2 5 5"/>',
    nest:'<path d="M18 54c0 18 14 30 32 30s32-12 32-30M14 54h72M26 64c16 6 32 6 48 0M32 74c12 4 24 4 36 0"/><ellipse cx="38" cy="44" rx="7" ry="9"/><ellipse cx="53" cy="42" rx="7" ry="9"/><ellipse cx="66" cy="45" rx="6" ry="8"/>',
    boom:'<circle cx="50" cy="38" r="25"/><path d="M50 88V42M50 62L38 50M50 54l11-11M34 88h32"/>',
    tuin:'<circle cx="50" cy="36" r="6"/><circle cx="64" cy="36" r="8"/><circle cx="57" cy="48" r="8"/><circle cx="43" cy="48" r="8"/><circle cx="36" cy="36" r="8"/><circle cx="43" cy="24" r="8"/><circle cx="57" cy="24" r="8"/><path d="M50 57v31M50 78c-10 0-15-6-17-13M50 70c10 0 15-6 17-13"/>',
    pad:'<path d="M30 90C34 68 62 62 56 44 52 32 44 30 47 18M64 90C68 72 86 64 78 42 72 26 56 28 55 18"/><circle cx="51" cy="10" r="3"/>',
    bank:'<path d="M16 58h68M22 46h56M22 34h56M26 34v24M74 34v24M26 58v24M74 58v24"/>',
    oogst:'<path d="M50 90V34M50 32c-5-5-5-12 0-18 5 6 5 13 0 18zM50 48c-9-2-12-8-12-14 8 0 12 5 12 14zM50 48c9-2 12-8 12-14-8 0-12 5-12 14zM50 62c-9-2-12-8-12-14 8 0 12 5 12 14zM50 62c9-2 12-8 12-14-8 0-12 5-12 14zM50 76c-9-2-12-8-12-14 8 0 12 5 12 14zM50 76c9-2 12-8 12-14-8 0-12 5-12 14z"/>',

    bron:'<path d="M50 12c-9 13-13 20-13 26a13 13 0 0 0 26 0c0-6-4-13-13-26z"/><ellipse cx="50" cy="74" rx="34" ry="10"/><ellipse cx="50" cy="74" rx="17" ry="5"/>',
    rivier:'<path d="M8 34c12-10 18 10 30 0s18 10 30 0 16 6 24 2M8 52c12-10 18 10 30 0s18 10 30 0 16 6 24 2M8 70c12-10 18 10 30 0s18 10 30 0 16 6 24 2"/>',
    regen:'<path d="M28 52a14 14 0 0 1 3-28 19 19 0 0 1 36 2 13 13 0 0 1 5 26zM34 62l-4 10M50 62l-4 10M66 62l-4 10M42 78l-4 10M58 78l-4 10"/>',
    golf:'<path d="M8 68c14 0 22-10 30-24s24-18 34-8c8 8 4 20-6 20-6 0-10-6-6-12M8 84c18 0 28-6 42-6s26 6 42 6"/>',
    schelp:'<path d="M50 86L16 48a36 30 0 0 1 68 0zM50 86V20M50 86L33 24M50 86l17-62M50 86L21 36M50 86l29-50M42 86h16"/>',
    spiegel:'<ellipse cx="50" cy="38" rx="22" ry="26"/><ellipse cx="50" cy="38" rx="16" ry="20"/><path d="M50 64v24M43 90h14M41 32l9-9"/>',
    brug:'<path d="M6 62h88M14 62v20M86 62v20M24 82a26 26 0 0 1 52 0M6 50c14 0 28-18 44-18s30 18 44 18M30 42v20M50 32v30M70 42v20"/>',
    beker:'<path d="M28 20h44c0 24-8 36-22 36S28 44 28 20zM28 28h44M50 56v26M34 86h32"/>',
    maan:'<path d="M62 16A36 36 0 1 0 62 84 40 40 0 0 1 62 16zM80 24l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
    dauw:'<path d="M18 86c10-32 32-52 64-60M34 86c4-18 14-30 28-40"/><circle cx="58" cy="30" r="5"/><circle cx="76" cy="44" r="3"/><circle cx="40" cy="48" r="4"/><circle cx="68" cy="64" r="3"/>',
    anker:'<circle cx="50" cy="18" r="7"/><path d="M50 25v61M34 40h32M18 58c2 18 14 28 32 28s30-10 32-28M18 58l-6 9M18 58l9 5M82 58l6 9M82 58l-9 5"/>',

    veer:'<path d="M22 88C28 52 50 24 82 14c-2 30-20 54-50 64M22 88l42-54M40 66l-9-11M50 54L39 43M60 42L49 33M44 62l15 2M54 50l15 0"/>',
    vogel:'<path d="M6 56c10-16 30-16 44 6 14-22 34-22 44-6M56 28c5-7 12-7 17 2 5-9 12-9 17-2"/>',
    wind:'<path d="M10 34h46a10 10 0 1 0-10-10M10 52h66a10 10 0 1 1-10 10M10 70h36a8 8 0 1 1-8 8"/>',
    wolk:'<path d="M24 70a17 17 0 0 1 4-33 22 22 0 0 1 42 2 16 16 0 0 1 5 31zM36 82h28"/>',
    venster:'<path d="M28 86V40a22 22 0 0 1 44 0v46zM50 18v68M28 52h44M20 86h60"/>',
    sleutel:'<circle cx="30" cy="50" r="15"/><circle cx="30" cy="50" r="5"/><path d="M45 50h45M74 50v13M85 50v10"/>',
    ster:'<path d="M50 8l7 35 35 7-35 7-7 35-7-35-35-7 35-7zM26 26l11 11M74 26L63 37M26 74l11-11M74 74L63 63"/>',
    vlinder:'<path d="M50 28v48M50 38C40 16 14 16 12 32c-2 16 18 22 38 14M50 38c10-22 36-22 38-6 2 16-18 22-38 14M50 54c-14 0-27 8-24 20 3 10 19 8 24-10M50 54c14 0 27 8 24 20-3 10-19 8-24-10M50 28l-7-11M50 28l7-11"/>',
    kompas:'<circle cx="50" cy="50" r="34"/><path d="M50 22l9 28-9 28-9-28zM41 50h18M50 8v7M50 85v7M8 50h7M85 50h7"/>',
    bel:'<path d="M28 68c5-6 7-14 7-27a15 15 0 0 1 30 0c0 13 2 21 7 27zM22 68h56M43 75a7 7 0 0 0 14 0M50 18v8M16 34c-5 7-5 15 0 22M84 34c5 7 5 15 0 22"/>',
    horizon:'<path d="M6 46h88M34 90L47 46M66 90L53 46M50 84v-8M50 70v-6M50 58v-4"/><circle cx="72" cy="28" r="8"/>',

    vonk:'<path d="M44 28l6 20 20 6-20 6-6 20-6-20-20-6 20-6zM76 12l3 9 9 3-9 3-3 9-3-9-9-3 9-3zM74 66l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>',
    vlam:'<path d="M50 10c4 16 23 25 23 48a23 23 0 0 1-46 0c0-10 6-17 10-23 2 8 6 11 9 11 0-13-3-24 4-36zM50 82a10 10 0 0 1-10-10c0-6 6-10 10-18 4 8 10 12 10 18a10 10 0 0 1-10 10z"/>',
    zon:'<circle cx="50" cy="50" r="17"/><path d="M50 10v14M50 76v14M10 50h14M76 50h14M22 22l10 10M68 68l10 10M78 22L68 32M32 68L22 78"/>',
    lantaarn:'<path d="M37 32h26l6 40H31zM33 72h34v7H33zM42 32v-9h16v9M50 23v-9M45 14h10M50 64c-4 0-7-3-7-7 0-4 4-7 7-13 3 6 7 9 7 13 0 4-3 7-7 7z"/>',
    hart:'<path d="M50 84C20 64 10 48 10 34a19 19 0 0 1 40-6 19 19 0 0 1 40 6c0 14-10 30-40 50z"/>',
    sprong:'<path d="M14 78c8-38 38-56 70-52M84 26l-15-6M84 26l-8 14M8 88h22M64 88h28"/>',
    kruising:'<path d="M50 92V10M50 22h28l9 9-9 9H50zM50 48H22l-9 9 9 9h28zM36 92h28"/>',
    poort:'<path d="M20 88V36M34 88V36M66 88V36M80 88V36M15 36h24M61 36h24M20 36a30 26 0 0 1 60 0M34 36a16 14 0 0 1 32 0M44 88l4-26h4l4 26"/>',
    ladder:'<path d="M35 92L42 8M65 92L58 8M36 78h28M37 64h26M38 50h24M39 36h22M41 22h18"/>',
    kroon:'<path d="M18 70l-7-38 21 17 18-29 18 29 21-17-7 38zM18 80h64"/><circle cx="50" cy="59" r="3"/><circle cx="32" cy="61" r="2"/><circle cx="68" cy="61" r="2"/>',
    dageraad:'<path d="M6 72c14-16 28-16 40 0 12-14 28-14 48 0M30 60a20 20 0 0 1 40 0M50 30V16M30 38l-8-9M70 38l8-9M18 86h64"/>'
  };

  /* ---------- de plekken in een legging ---------- */
  const POSITIES = {
    staat:{t:"Waar je staat", lens:"Deze kaart laat zien waar je nu bent met je vraag.", lees:"Op deze plek betekent hij: hier ben je nu."},
    onder:{t:"Wat eronder ligt", lens:"Deze kaart gaat over wat je eigenlijk wilt, onder je vraag.", lees:"Op deze plek betekent hij: dit is wat je eigenlijk wilt."},
    tegen:{t:"Wat je tegenhoudt", lens:"Lees deze kaart als iets waar je nu te weinig van hebt, of juist te veel.", lees:"Op deze plek vraagt hij: waar heb je hier te weinig van, of juist te veel?"},
    los:{t:"Wat je mag loslaten", lens:"Lees deze kaart als iets wat je niet langer hoeft vast te houden of af te dwingen.", lees:"Op deze plek zegt hij: dit hoef je niet langer af te dwingen."},
    helpt:{t:"Wat je helpt", lens:"Deze kaart is je hulp. Hier mag je op leunen.", lees:"Op deze plek is hij je hulp.", raad:true},
    hoofd:{t:"Wat je over het hoofd ziet", lens:"Deze kaart wijst naar iets wat er al is, maar wat je nog niet meetelde.", lees:"Op deze plek zegt hij: dit is er al. Je telde het alleen nog niet mee."},
    stap:{t:"De volgende stap", lens:"Deze kaart is je raad. Klein genoeg om deze week te doen.", lees:"Op deze plek is hij je raad voor deze week.", raad:true}
  };
  const LENGTES = [
    {id:"kort", label:"Drie kaarten", sub:"± 20 minuten", p:["staat","helpt","stap"]},
    {id:"midden", label:"Vijf kaarten", sub:"± 35 minuten", p:["staat","tegen","los","helpt","stap"]},
    {id:"lang", label:"Zeven kaarten", sub:"± 50 minuten", p:["staat","onder","tegen","los","helpt","hoofd","stap"]}
  ];
  const LOOPMINUTEN = 5;                                        /* per wandelstuk */

  const THEMAS = [
    {id:"liefde", label:"Liefde", vraag:"Wat mag ik weten over de liefde in mijn leven?"},
    {id:"werk", label:"Werk", vraag:"Wat helpt mij aan werk dat bij me past?"},
    {id:"geld", label:"Geld", vraag:"Wat staat er tussen mij en meer overvloed?"},
    {id:"richting", label:"Richting", vraag:"Welke kant mag ik nu op?"},
    {id:"loslaten", label:"Loslaten", vraag:"Wat mag ik nu loslaten?"},
    {id:"thuis", label:"Thuis", vraag:"Wat heeft mijn thuis nu nodig?"},
    {id:"mezelf", label:"Mezelf", vraag:"Wat heb ik nu nodig?"},
    {id:"open", label:"Ik loop open mee", vraag:"Wat mag ik vandaag weten?"}
  ];

  /* als de kijkopdracht hier niet lukt */
  const ANDERS = [
    "Kijk dan naar het eerste wat beweegt. Dat hoort bij deze kaart.",
    "Zoek dan het eerste woord dat je ziet staan: op een bord, een auto of een deur.",
    "Zoek dan iets wat hier niet lijkt te horen. Waarom viel het je op?",
    "Kijk dan naar het eerste wat een andere kleur heeft dan de rest.",
    "Luister dan naar het eerste geluid dat je opvalt. Wat zegt het je?"
  ];
  /* halverwege een wandelstuk */
  const DUWTJES = [
    "Kijk ook eens omhoog.",
    "Het eerste wat je opvalt, telt.",
    "Je hoeft niet te zoeken. Laat het je vinden.",
    "Loop even wat langzamer. Wat zie je nu?",
    "Luister ook. Soms is het antwoord een geluid.",
    "Denk nog één keer aan je vraag, en kijk dan weer om je heen.",
    "Kijk naar wat klein is. Daar zit het vaak."
  ];
  const NIETS = "Je vond hier niets. Dat is ook een antwoord: op deze plek hoeft nu niets.";

  return {ELEMENTEN, EVENWICHT, KAARTEN, SYM, POSITIES, LENGTES, LOOPMINUTEN, THEMAS, ANDERS, DUWTJES, NIETS};
})();
