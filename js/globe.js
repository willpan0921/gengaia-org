/* ==========================================================================
   GenGaia: js/globe.js
   The Gaia globe on the home page: a see-through Earth that turns slowly inside a dial, with one
   dot for each person and a net of fine threads of light between the people. Now and then a light
   travels along a thread.

   The people are in index.html (the list .gaia-places). This file reads the dots, the two numbers
   and the words of the card from that list. A thread stands for no fact about two people: the net
   is worked out here from where the dots are, and it only says that everyone is part of one net.
   The dial around the Earth (the rim of small marks, the word GAIA in Greek capitals, the wide ring
   with three small bodies) is an ornament, drawn into the same canvas.

   The look of everything around the canvas is in css/globe.css.
   The numbers you may change are in SET, just below.
   A classic script (no modules, no library, no fetch): it also runs from file://.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Home: the Gaia globe ---------- */
  function initGaia(root) {
    // Careful: inside this function "root" is the globe block (.gaia), not <html>.
    if (!root || root.gaia) return;                 // nothing to do, or already running

    /* ====================================================================
       Globe 1. SETTINGS. Change numbers here, nowhere else.
       ==================================================================== */
    var SET = {
      /* Turning */
      turnSeconds: 120,   // one full turn takes this long (keep it between 100 and 140)
      restTilt: 18,       // degrees of north that lean toward the reader when the globe is left alone
      maxTilt: 40,        // how far a drag, or a chosen place, may tilt it north or south
      startLon: 76,       // the longitude that faces the reader at first (Europe, Africa and Asia in view)
      easeMs: 800,        // time to turn to a chosen place (600 to 900)
      keyStep: 10,        // degrees for one press of an arrow key

      /* Depth */
      eye: 5.2,           // how far the reader's eye is from the middle of the Earth, in Earth radii. Smaller = stronger perspective
      zoomIn: 1.125,      // while a place is chosen the Earth is this much larger. 1 = no zoom. (At 1.125 it grows from 72% to 81% of the dial.)

      /* Land */
      dotGap: 9.8,        // distance between land dots on a 600 px globe, in px
      dotGapMin: 6.6,     // ...and the smallest it may get on a small globe
      landDot: 0.205,     // radius of a land dot, as a share of that distance
      limb: 0.62,         // how fast land dots shrink toward the edge of the Earth
      edge: 0.07,         // land dots stop just short of the edge, where rows of them would run into lines
      farDot: 0.78,       // a land dot seen through the Earth, on its far side, is this much smaller
      farLand: 0.95,      // ...and this faint (0 = unseen, 1 = as bright as the near side)
      light: [-0.55, 0.62, 0.56],   // where the light comes from: left, up, toward the reader
      shade: 0.5,         // how much smaller and fainter the land dots get on the side away from the light (0 = flat)
      heart: 0.2,         // a soft light in the middle of the Earth, seen through the sea (0 = none)

      /* People */
      personDot: [4.6, 6.2],   // radius of a person dot: smallest (phone), largest (desktop)
      clearSea: 1.9,      // clear sea kept around a person, as a share of the person dot
      apart: 1,           // clear sea kept between two people who are close together, in halos (0 = let them overlap)
      focusGrow: 1.28,    // the one dot that the label names is this much larger
      othersShrink: 0.85, // while a place is chosen, everyone else steps back to this size
      farPerson: 0.8,     // a person seen through the Earth: this faint

      /* Threads */
      threadLift: 0.40,   // the highest a thread may rise above the ground, in Earth radii
      threadRise: 0.30,   // how quickly a longer thread rises higher
      between: 108,       // a thread joins two people when nobody stands between them. 90 = the full net; down to 70 = fewer threads
      threadMin: 4,       // two people closer than this many degrees get no thread: it would be shorter than their dots
      threadMax: 128,     // ...and two people further apart than this get none either: it would circle half the Earth
      bundle: 11,         // two long threads whose ends are both closer than this many degrees would run side by side like a cable: only the shorter one is kept
      bundleFrom: 28,     // ...threads shorter than this are never thinned out
      threadStep: 3,      // one piece of thread is this many degrees long (smaller = smoother, slower)
      bands: 8,           // steps of brightness along the threads
      nearThread: [0.10, 0.95],   // how bright a thread is on the near side: its dimmest and its brightest part
      farThread: [0.05, 0.34],    // ...and on the far side
      glint: 0.62,        // how much of a thread's brightness comes from catching the light (0 = evenly lit wire, 1 = only the glint shows)
      glintSharp: 5,      // how short the bright part is (higher = shorter)
      dimOthers: 0.34,    // while a place is chosen, the rest of the net steps back to this
      hoverGlow: 0.7,     // how much the threads of a dot under the mouse light up (1 = like a chosen one)
      fadeMs: 260,        // time for threads to light up or step back

      /* Lights that travel along the threads */
      weaveMs: 1500,      // at first the net is spun: this long for one thread
      weaveSpread: 1500,  // ...and the last thread starts this long after the first
      lightEvery: [520, 1250],  // ms between two lights setting out, while nothing is chosen
      lightSpeed: 0.85,   // how far a light travels in one second, in Earth radii along the ground
      lightTail: 0.36,    // length of its tail, as a share of the thread
      lightOn: 0.62,      // chance that a light, on arriving, is passed on along another thread
      lightHops: 3,       // ...at most this many times
      lightMax: 5,        // never more lights than this at once, while nothing is chosen
      roundMax: 8,        // when a place is chosen, lights set out once along its threads: at most this many
      roundGap: 130,      // ...this many ms apart. After that the picture rests, so the card can be read in peace
      flareMs: 800,       // a dot glows this long when a light arrives

      /* The dial */
      dialTurns: 1,       // the rim of small marks turns with the Earth: 1 = one degree for each degree of longitude, 0 = it stands still
      wordMin: 10.5,      // the letters of the word on the dial are never lower than this, in px

      twoLines: 420       // on a globe narrower than this, in px, a name and its place are set on two short lines
    };

    /* The dial, measured as the look draws it: on a square 1000 wide, from its middle.
       Angles are in degrees, clockwise from the top. */
    var DIAL = {
      orbit: 538,                                     // the wide ring
      moons: [[315, 5, 0], [50, 4.5, 1], [250, 4, 0]],   // the three small bodies on it: where, how large, and 1 = yellow (0 = cream)
      moonLow: 160,                                   // where the third one stands when the screen is too narrow to show the left side of the ring
      line: 432,                                      // the fine ring just outside the Earth
      marks: [[449, 455], [445, 458], [441, 461]],    // the rim of marks, from where to where: small (every 2 degrees), medium (every 10), large (every 30)
      word: 451,                                      // the word GAIA stands on the rim, at the top
      letter: 28, stroke: 2.8,                        // height of its letters, and how thick they are drawn
      letters: [[0, -5.1], [1, -2.1], [2, 1.3], [1, 4.7]],   // gamma, alpha, iota, alpha: which shape, and where on the rim
      stops: 9.8, stop: 2.4,                          // the two small dots beside the word: where, and how large
      gap: 13.5, gapFade: 5,                          // the rim is open this far to each side of the top, and its marks fade out over this many degrees
      fade: [436, 524]                                // threads fade out between these two distances, so none ends in a cut and none reaches the wide ring
    };
    /* The three shapes of the word, as strokes on a box 28 high with its middle at 0, 0.
       Each is a list of lines; each line is a list of x, y. */
    var GLYPH = [
      [[-8, 14, -8, -14, 9, -14]],                            // gamma
      [[-11, 14, 0, -14, 11, 14], [-6.9, 3.6, 6.9, 3.6]],     // alpha
      [[0, -14, 0, 14]]                                       // iota
    ];

    /* Land: Natural Earth 1:110m (public domain) on a 1 degree grid, 360 x 180.
       Row 0 is 89.5 N, column 0 is 179.5 W. Run lengths, sea first, one character each. */
    var LANDMASK = '_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_AhN_A_A_A_AvDBVPZ_A_A_A_AnZDy_A_A_A_AZbB0jCBEVDqH_A_AnXGweP_AEH_A_AWBGFBDCSD1gHCB_APF_A_AJEDCPBHKH0hEEB_AQD_A_AHFHCHDCFCKJy_AVFeN_A_AFLFDCCBNVn_AOHZZXI_AnCQBEJYl_AMEbZ_A-IJCEEBFCDCCBEVj_AMDYmEEND_AdQBDDFBDDOVh_ALENECBExKHiC1FBOFDBDDQBBRh_ALELFB4DTwMVBJPGFDUOeBCtIkGB_AXlYEPDQCDBEFFEKNCBbqQaEDGB_AfCJBCL1BBDEHCBHCFFIParXFBHCBMCFB_AvK_AOBGECCJKVvbDCCZB_A0GBB_ARJMIURCccBBB_A_ATD_AUKHDCKOPKaKDKF_A_AOFCH_APCEENNLSJYLDLC_A_AQT_AJECCBJHNLVCaMC_A_AfQ_AKICECGEQIwMD_A_AgP_AJQGXHvME_A_ALBDCKVRC0QJXDwNE_A_AHHJbJBCKtRJDC_AGNG_A_BEFEmEQtPKBE6CJDCGH_A2SEnCBDSqPP4EOFFBB_A1RGlCZtLQ3EKDBEF_A2SHiDcvHS3DKCBDH_A1SH_AExDWwDCDJDF_A6SG_ADBCwDXuECEG_A_AJBBNE_AIwCXuDCHC_A_ANND_AK_AJzGC_A_AMBBNC_AL_AGBCzDD_A_AOBC_Aa8DCEE0_A_ARBC_AcBB7FGw_A_ATCB_Ad8GCBDy_A_AQDB_Ae9CB6mCMD_AWEC_Ad_AB7fDDBLF_AV_Ak5BD9PCOFBDJE_AWFD_Ad2EB4QDECMMID_AVGF_Aa2-MGBBEDKNHF_APJE_Ad29MJEDKDFEIF_ANKB_Agy_ACKHCEEBFCYD_AFBHLC_Afy_ACJICGBDDDXE_ADCCCDMC_Agw_ADJQBEDCXF_ABHDLC_Ahv_AEIOCGCEXE_ACBCEDJD_Aiu_AHCFKLBGCB_AaFEGF_Ajt_AHCCNZ_AVGDEI_Akr_AHSZ_AVGCDH_Apn_AITY_AXJG_Asl_AIYFDM_AXJC_Awk_AIaEHDBD_AZIB_AyBCg_AI_A_AG_A8BBTCDGC_AI6C_AJ_A9BBQNC_AH8C_AI_A8DBOOD_AEvBOD_AG_A_CBNPCCB_wCOEBC__A_ACBCMQB_ACyCPDCB-_A_ACCCL_ATyCPCDK0CB_A_ABCCJ_AT0CVJxDC_A_AGIOG91DVJuFB_A_AHJICIC82CULSEQBD_A_AQJGEJE52DSPOFPDB_AeByJFEOD12ERPMINDC_A_ATJBGKBDFCBy2DQQLKMDBLB_A_AKO_AJ3DORKLNNC_A_ANL_AI4EKUJMOMC_A_ATJ_AE5DJWGSLLC_A_AUJ_AD6CHYGSLLC_A_AWH_AD7BEbGSLMD_A_AXE_AD9fFSCCHPB_A_AXCLE17FDYFTBDGNBBC_A_AWDHKBEu_ADZESBFELBCC_A_AZDCBDPv_ACZDBBRCFBMBGB_A_AYEBTv_bBCBRCXE_A_AaBCTu_eCRCVF_A_AdUv8fCSCOCGC_A_AeZrKFszDME_A_AlarCNqwCCEKE_A_Amb8myCCDJF_A_Alc9k0CCCHH_A_Ald7k2FFJJC_A_AZe7j3EGJCFCC_A_AYh5i5EFJBBMB_A_AUk2h6FFHCEID_A_ATm1f8FEHCDKDBF_A_AMqxe-EICDEDBBBEL_A_AJswd_DNEMLGB_A_uvb_ACCNBCBPIDD_A_ABuvb_AEDZBDKHB_A9twa_AFGZK_A_AHswa_ALCCCBBBBCCLBBECC_A_AHswb_AQBEBWD_A_AGqxb_AuC_A_AFpzb_AcBJB_A_AOnzcIB_ASGFB_A_AOmzdHC_ARGFD_A_AOlzdHC_AMDBHGD_A_AOkzdFF_AKNEE_A_AQizcEG_AKPDFhB_AthzaGG_AJYgB_AvgzZHF_AKY_A_ASe1WJF_AJb_A_AQe1WJF_AFgPB_A-d3VIF_AEiQB_A9c4WHF_ADl_A_AMa7WHF_ADl_A_AMY9VJD_ADn_A_ALX_SMB_AFn_A_AKX_S_ARo_A_AKX_S_ASn_A_AKW_ACQ_ATo_A_AIW_AEO_AVm_A_AJW_AEO_AVm_A_AJV_AGM_AWm_A_AJU_AHL_AYKIT_A_AJT_AIJ_AZJLR_A_AKS_AKC_AfEQBBO_A_AKQ_A_A_AGNWB_AyQ_A_A_AIKYB_AwR_A_A_AIKZB_AvQ_A_A_ALCBCbE_AtM_A_A_AvD_AuM_A_A_AwC_AuJ_A_A_AVDYCBB_AvK_A_A_AUDXD_AyI_A_A_AWBXD_AxK_A_A_AsE_AyI_A_A_AtE_AzI_A_A_AuC_A0J_A_A_A_A_AjK_A_A_A_A_AjI_A_ALB_A_A_AaG_A_A_A_A_AnGID_A_A_A_A_AcH_A_A_A_A_AnG_A_A_A_A_ApG_A_A_A_A_AqB_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A2B_A_A_A_A_A_A_A_A_A_A_AUD_A_A_AIB_A_AfE_AzGsFFEHCCBDG_A_AeD_AxNEBQ_AC_A_AUD_AsbK_AI_A_AMJ_AgGBfG_AU_A_ADK_AEGBKBuE_Aa_A8Oy_ARD_Ak_AYFZCCHw_A_A6_AEBSTDEEMt_A_A81aKnu_A_A4w_ASt_A_A6w_APq_A_A_ADm_AVq_A_A_AHhCE_AQcGI_A_A_AOfCL_AJaIHDD_A_A_AC0_AMHFGIQ_A_A_ABt_AcW_A_A_APt_AfD_A_A_Agq_A_A_A_A_AHOCBGR_A_A_A_A_AImD_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_A_AD';

    /* ====================================================================
       Globe 2. The parts of the page
       ==================================================================== */
    var stage = root.querySelector('.gaia-stage');          // the square of the dial
    var globe = root.querySelector('.gaia-globe');          // the round plate over the Earth: drag, hover, focus
    var canvas = root.querySelector('.gaia-canvas');
    var labelBox = root.querySelector('.gaia-label');
    var labelText = root.querySelector('.gaia-label-text');
    var statusBox = root.querySelector('.gaia-status');     // unseen: says the card of a chosen place to screen readers
    var spinButton = root.querySelector('.gaia-spin');
    var list = root.querySelector('.gaia-places');
    var card = root.querySelector('.gaia-card');            // what the chosen place is: its name and the people there
    var cardPlace = root.querySelector('.gaia-card-place');
    var cardCount = root.querySelector('.gaia-card-count');
    var cardPeople = root.querySelector('.gaia-card-people');
    var cardAbout = root.querySelector('.gaia-card-about');
    var cardClose = root.querySelector('.gaia-card-close');
    var prevButton = root.querySelector('.gaia-prev');
    var nextButton = root.querySelector('.gaia-next');
    var lead = root.querySelector('.gaia-lead');            // the thread from the chosen dot to the card
    var leadPath = root.querySelector('.gaia-lead-path');
    var leadKnot = root.querySelector('.gaia-lead-knot');
    if (!globe || !canvas || !canvas.getContext || !labelBox || !labelText || !spinButton || !list) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var RAD = Math.PI / 180, DEG = 180 / Math.PI, TAU = Math.PI * 2;
    function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
    function wrapLon(lon) { return ((lon + 180) % 360 + 360) % 360 - 180; }      // into -180..180

    /* A place on Earth as a point on a ball of radius 1.
       x points to 90 E, y to the north pole, z to where 0 N 0 E is. */
    function toVector(lat, lon) {
      var c = Math.cos(lat * RAD);
      return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)];
    }

    /* ====================================================================
       Globe 3. Read the people from the HTML list
       ==================================================================== */
    var places = [];     // { name, button, dots: [index into people], lat, lon, v }
    var people = [];     // { name, note, place, type, lat, v: [x, y, z], threads: [index into threads] }
                         // ...and, set again whenever it is drawn: x, y (where its dot is, in px from the top left corner of the
                         // globe's square), r (how large; 0 = it is on the far side), z (how far it faces the reader: 1 in the
                         // middle of the Earth, 0 on its edge, below 0 on the far side) and far (how large its faint far-side dot is)
    var unnamed = list.getAttribute('data-unnamed') || '';   // what the card says for a person with no name to show
    Array.prototype.forEach.call(list.children, function (item) {
      var button = item.querySelector('.gaia-place');
      if (!button) return;
      var place = { name: button.textContent.trim(), button: button, dots: [], lat: 0, lon: 0, v: [0, 0, 1] };
      var sum = [0, 0, 0];
      Array.prototype.forEach.call(item.querySelectorAll('li[data-lat][data-lon]'), function (li) {
        var lat = parseFloat(li.getAttribute('data-lat')), lon = parseFloat(li.getAttribute('data-lon'));
        if (!isFinite(lat) || !isFinite(lon)) return;
        var nameEl = li.querySelector('.gaia-name'), noteEl = li.querySelector('.gaia-note');
        var name = nameEl && !nameEl.classList.contains('gaia-name--none') ? nameEl.textContent.trim() : '';   // "One person" is not a name
        var note = noteEl ? noteEl.textContent.trim() : '';                                                    // what the person is, for example a delegate
        var v = toVector(lat, lon);
        sum[0] += v[0]; sum[1] += v[1]; sum[2] += v[2];
        place.dots.push(people.length);
        people.push({
          name: name, note: note, place: places.length, type: li.getAttribute('data-type') || 'connection', lat: lat, v: v, threads: [],
          x: 0, y: 0, r: 0, z: 0, far: 0, px: 0, py: 0, ox: 0, oy: 0
        });
      });
      if (!place.dots.length) return;
      // The middle of a place is the middle of its people.
      var len = Math.sqrt(sum[0] * sum[0] + sum[1] * sum[1] + sum[2] * sum[2]) || 1;
      place.v = [sum[0] / len, sum[1] / len, sum[2] / len];
      place.lat = Math.asin(clamp(place.v[1], -1, 1)) * DEG;
      place.lon = Math.atan2(place.v[0], place.v[2]) * DEG;
      button.disabled = false;                        // written disabled in the HTML: without this script it could do nothing
      button.setAttribute('aria-pressed', 'false');
      button.tabIndex = -1;                           // the list is off screen while the globe runs: Tab goes to Previous place and Next place instead
      places.push(place);
    });
    if (!places.length) return;

    // The two numbers, wherever the page shows them, are counted from the list. Nobody has to keep them right by hand.
    Array.prototype.forEach.call(document.querySelectorAll('[data-count]'), function (el) {
      var what = el.getAttribute('data-count');
      if (what === 'places') el.textContent = String(places.length);
      else if (what === 'people') el.textContent = String(people.length);
    });

    // The words for each kind of person come from the legend, so they are written once, in the HTML.
    var kinds = {};      // type -> { one: 'Student', about: 'a sentence about that kind' }
    Array.prototype.forEach.call(root.querySelectorAll('.gaia-legend [data-type]'), function (li) {
      kinds[li.getAttribute('data-type')] = { one: li.getAttribute('data-one') || '', about: li.getAttribute('data-about') || '' };
    });
    // Previous place and Next place go round the Earth from west to east.
    var round = places.map(function (p, i) { return i; }).sort(function (a, b) { return places[a].lon - places[b].lon; });
    // Draw from north to south, always in the same order, so dots that touch never swap places.
    var drawOrder = people.map(function (p, i) { return i; }).sort(function (a, b) { return people[b].lat - people[a].lat; });

    /* ====================================================================
       Globe 4. Colors come from the CSS, so the palette lives in one place
       ==================================================================== */
    var styles = getComputedStyle(root);
    var ruler = document.createElement('canvas').getContext('2d');     // measures words, and reads colors
    function ink(name, fallback) { return styles.getPropertyValue(name).trim() || fallback; }
    function rgb(color) {                              // any CSS color -> [red, green, blue]
      ruler.fillStyle = '#000'; ruler.fillStyle = color;
      var s = String(ruler.fillStyle), m;
      if (s.charAt(0) === '#') return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)];
      m = s.match(/[\d.]+/g) || [0, 0, 0];
      return [+m[0], +m[1], +m[2]];
    }
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    function rgba(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a + ')'; }

    var GROUND = rgb(ink('--gaia-ground', '#143F47'));
    var LAND = rgb(ink('--gaia-land', '#FFF6E3'));
    var AIR = rgb(ink('--gaia-air', '#4E9C8E'));
    var WARM = rgb(ink('--gaia-student', '#F2C14E'));  // the glow under a thread, and the yellow body on the wide ring
    var THREAD = mix(LAND, WARM, 0.3);                 // a thread is pale gold: cream with a little yellow
    var DEEP = mix(GROUND, [0, 0, 0], 0.58);           // a shade of the ground: the glass of the Earth, and the sea around a dot
    var INK = { land: rgba(LAND, 1), farLand: rgba(mix(LAND, AIR, 0.3), 1), thread: rgba(THREAD, 1), warm: rgba(WARM, 1), sea: rgba(DEEP, 0.92) };
    var kindInk = {}, kindRgb = {};
    people.forEach(function (p) {
      if (kindInk[p.type]) return;
      kindRgb[p.type] = rgb(ink('--gaia-' + p.type, ink('--gaia-connection', '#EC6A45')));
      kindInk[p.type] = rgba(kindRgb[p.type], 1);
    });

    /* ====================================================================
       Globe 5. Land dots
       ==================================================================== */
    var ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    function decodeLand(s) {                        // -> Uint8Array(64800), 1 = land
      var out = new Uint8Array(64800), i = 0, v = 0, k, n;
      for (k = 0; k < s.length; k++) {
        n = ALPHABET.indexOf(s.charAt(k));
        if (v) out.fill(1, i, i + n);
        i += n; v ^= 1;
      }
      return out;
    }
    var MASK = decodeLand(LANDMASK);
    function isLand(lat, lon) {
      return MASK[Math.min(179, Math.floor(90 - lat)) * 360 + ((Math.floor(lon + 180) % 360) + 360) % 360] === 1;
    }

    var size = 0;            // width of the Earth in CSS px, as it stands when nothing is chosen
    var R = 0;               // its radius. The middle of the Earth is at R, R: everything is measured from the top left corner of the globe's square
    var W = 0;               // height of the canvas in CSS px: larger than the Earth, it holds the whole dial
    var Wx = 0;              // its width: the same, or less where the window is narrower than the dial (a phone)
    var ox = 0, oy = 0;      // how far the top left corner of the globe's square is from the top left corner of the canvas
    var unit = 0;            // one thousandth of the side of the dial, in px (see DIAL)
    var dpr = 1;             // canvas pixels for one CSS pixel (at most 2)
    var land = new Float32Array(0);   // x, y, z of every land dot
    var lx = new Float32Array(0), ly = new Float32Array(0), lr = new Float32Array(0);   // where each one is drawn in this frame, and how large
    var lb = new Uint8Array(0);       // ...and in which pass: 0 = far side, 1 to 4 = near side from shade to light, 255 = not drawn
    var landDot = 2;         // radius of a land dot, px
    var fine = 1;            // threads are drawn finer on a small globe
    var personDot = 5;       // radius of a person dot, px
    var halo = 1.5;          // dark sea kept around a person dot, px

    /* Land dots sit on a Fibonacci spiral: the pattern of seeds in a sunflower.
       It spreads points evenly over a ball with no rows and no grid lines,
       which is why the globe looks grown rather than plotted. */
    function buildLand() {
      var gap = clamp(SET.dotGap * R / 300, SET.dotGapMin, SET.dotGap);
      var count = Math.round(4 * Math.PI * R * R / (gap * gap));
      landDot = gap * SET.landDot;
      fine = clamp(R / 290, 0.62, 1);
      personDot = clamp(R * SET.personDot[1] / 300, SET.personDot[0], SET.personDot[1]);
      halo = Math.max(1.5, personDot * 0.32);
      // Land dots close to a person are left out, so each person stands in clear sea.
      var clear = Math.cos((personDot * SET.clearSea + landDot) / R);
      var golden = Math.PI * (3 - Math.sqrt(5));
      var out = [], i, j, y, lat, lon, v, hit;
      for (i = 0; i < count; i++) {
        y = 1 - (2 * i + 1) / count;                     // even steps from pole to pole
        lat = Math.asin(y) * DEG;
        lon = wrapLon(i * golden * DEG);
        if (!isLand(lat, lon)) continue;
        v = toVector(lat, lon);
        hit = false;
        for (j = 0; j < people.length && !hit; j++) {
          hit = v[0] * people[j].v[0] + v[1] * people[j].v[1] + v[2] * people[j].v[2] > clear;
        }
        if (!hit) out.push(v[0], v[1], v[2]);
      }
      land = new Float32Array(out);
      lx = new Float32Array(out.length / 3); ly = new Float32Array(out.length / 3); lr = new Float32Array(out.length / 3);
      lb = new Uint8Array(out.length / 3);
    }

    /* ====================================================================
       Globe 6. The threads
       Which people does a thread join? Two people get a thread when nobody else stands between them.
       ("Between" means: inside the circle that has the two of them at opposite ends. In words for a
       programmer: the Gabriel graph of the points on the ball. SET.between = 90 is exactly that rule;
       a smaller number leaves fewer threads.) Such a net never crosses itself on the ground, it ties
       each person to the people around them, and nobody is left out. A thread stands for no fact
       about two people. It only says that everyone here is part of one net.
       Each thread leaves the ground and rises: the longer it is, the higher it goes.
       ==================================================================== */
    var threads = [];                 // { a, b: people it joins, theta: its length as an angle, at: first point, n: points, glow, want, owner, delay, back, from, to }
    var tp = new Float32Array(0);     // x, y, z of every point of every thread (the ground is at distance 1 from the middle)
    var tsx = new Float32Array(0), tsy = new Float32Array(0);   // where each point is drawn in this frame
    var tcode = new Uint8Array(0);    // ...and how bright: 0..bands-1 on the far side, bands..2*bands-1 on the near side
    var NB = SET.bands;

    function buildThreads() {
      var n = people.length, pairs = {}, found = [], kept = [], i, j, k, a, b, c, ax, ay, az, bx, by, bz, la, lb2, between, best, most, d;
      var limit = Math.cos(SET.between * RAD), least = Math.cos(SET.threadMin * RAD), far = Math.cos(SET.threadMax * RAD);
      function tie(i, j) { pairs[i < j ? i + ' ' + j : j + ' ' + i] = 1; }
      for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
        a = people[i].v; b = people[j].v;
        d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        if (d > least || d < far) continue;             // too close for a thread, or too far
        between = false;
        for (k = 0; k < n && !between; k++) {
          if (k === i || k === j) continue;
          c = people[k].v;                             // does k stand between i and j? Seen from k, the two are then on opposite sides
          ax = a[0] - c[0]; ay = a[1] - c[1]; az = a[2] - c[2];
          bx = b[0] - c[0]; by = b[1] - c[1]; bz = b[2] - c[2];
          la = ax * ax + ay * ay + az * az; lb2 = bx * bx + by * by + bz * bz;
          if (la < 1e-9 || lb2 < 1e-9) continue;       // k is in the same spot as one of the two
          between = (ax * bx + ay * by + az * bz) / Math.sqrt(la * lb2) < limit;
        }
        if (!between) found.push([Math.acos(clamp(d, -1, 1)), i, j]);
      }
      // Long threads that would run side by side, like a cable, are thinned out: of two such threads the shorter stays.
      function apart(p, q) { return Math.acos(clamp(people[p].v[0] * people[q].v[0] + people[p].v[1] * people[q].v[1] + people[p].v[2] * people[q].v[2], -1, 1)); }
      found.sort(function (e, f) { return e[0] - f[0]; });
      found.forEach(function (e) {
        var twin = false, near = SET.bundle * RAD;
        if (e[0] > SET.bundleFrom * RAD) kept.forEach(function (f) {
          if (twin || f[0] <= SET.bundleFrom * RAD) return;
          twin = (apart(e[1], f[1]) < near && apart(e[2], f[2]) < near) || (apart(e[1], f[2]) < near && apart(e[2], f[1]) < near);
        });
        if (!twin) { kept.push(e); tie(e[1], e[2]); }
      });
      // Nobody is left out: a person with no thread yet is tied to the nearest person who is far enough for one.
      for (i = 0; i < n; i++) {
        best = -1; most = -2; between = false;
        for (j = 0; j < n; j++) {
          if (j === i) continue;
          if (pairs[i < j ? i + ' ' + j : j + ' ' + i]) { between = true; break; }
          d = people[i].v[0] * people[j].v[0] + people[i].v[1] * people[j].v[1] + people[i].v[2] * people[j].v[2];
          if (d <= least && d > most) { most = d; best = j; }
        }
        if (!between && best >= 0) tie(i, best);
      }
      var pts = [], key, th, theta, s, steps, q, t, w0, w1, lift, high;
      for (key in pairs) {
        i = +key.split(' ')[0]; j = +key.split(' ')[1];
        a = people[i].v; b = people[j].v;
        theta = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
        if (theta > 3.1) continue;                     // exactly opposite: no shortest way between them
        steps = clamp(Math.ceil(theta / (SET.threadStep * RAD)), 8, 60);
        high = SET.threadLift * (1 - Math.exp(-theta * SET.threadRise / SET.threadLift));   // a longer thread rises higher, up to threadLift
        th = { a: i, b: j, theta: theta, at: pts.length / 3, n: steps + 1, glow: 0, want: 0, owner: i, delay: 0, back: false, from: 0, to: steps };
        s = Math.sin(theta);
        for (q = 0; q <= steps; q++) {
          t = q / steps;
          w0 = Math.sin((1 - t) * theta) / s; w1 = Math.sin(t * theta) / s;      // along the shortest way over the ground
          lift = 1 + high * Math.sin(Math.PI * t);                               // and up, highest in the middle
          pts.push((a[0] * w0 + b[0] * w1) * lift, (a[1] * w0 + b[1] * w1) * lift, (a[2] * w0 + b[2] * w1) * lift);
        }
        people[i].threads.push(threads.length); people[j].threads.push(threads.length);
        threads.push(th);
      }
      tp = new Float32Array(pts);
      tsx = new Float32Array(pts.length / 3); tsy = new Float32Array(pts.length / 3);
      tcode = new Uint8Array(pts.length / 3);
    }
    buildThreads();

    /* ====================================================================
       Globe 7. Small pictures painted once and stamped in every frame:
       the glass of the Earth, the glow of a dot, a spark. And the air around
       the Earth, which the browser paints behind the canvas.
       ==================================================================== */
    var stamp = { body: null, bodyIn: null, glow: {}, spark: null, fade: null, fadeFrom: 0, hole: null };
    var AIR_REACH = 1.3;             // the glow of air ends this many radii from the middle
    function sheet(w) { var c = document.createElement('canvas'); c.width = c.height = Math.max(2, Math.ceil(w)); return c; }
    function disc(g, m, r, fill) { g.fillStyle = fill; g.beginPath(); g.arc(m, m, r, 0, TAU); g.fill(); }

    /* The air: a soft glow that reaches out from the edge of the Earth, and a faint tint behind it.
       It never changes while the Earth turns, so it is not drawn in a frame at all: it is the
       background of the canvas element, a gradient that the browser paints once and keeps.
       It is set again only when the size changes or the Earth comes closer (see draw, step 1). */
    var airStops = '', airAt = { r: -1, x: 0, y: 0 };
    function paintAir() {
      var r = R * zoom * AIR_REACH, x = ox + R, y = oy + R;
      if (r === airAt.r && x === airAt.x && y === airAt.y) return;
      airAt.r = r; airAt.x = x; airAt.y = y;
      if (!airStops) {
        var from = 0.9 / AIR_REACH, to = function (t) { return ((from + (1 - from) * t) * 100).toFixed(2) + '%'; };
        airStops = rgba(AIR, 0.34) + ' 0%, ' + rgba(AIR, 0.34) + ' ' + to(0) + ', ' + rgba(AIR, 0.2) + ' ' + to(0.3) + ', ' +
                   rgba(AIR, 0.06) + ' ' + to(0.62) + ', ' + rgba(AIR, 0) + ' 100%';
      }
      canvas.style.backgroundImage = 'radial-gradient(circle ' + r.toFixed(2) + 'px at ' + x.toFixed(2) + 'px ' + y.toFixed(2) + 'px, ' + airStops + ')';
    }

    /* The glass: the body of the Earth, with the light at its heart. See-through, a little darker
       than the ground, lighter where the light falls, with a bright rim like the edge of a glass ball.
       It is painted for one size of the Earth, screen pixel for screen pixel. */
    function glass(heart, scale) {
      var r = R * scale * dpr, c = sheet(2 * Math.ceil(r + 3)), g = c.getContext('2d'), m = c.width / 2, grad, h;
      // the heart: a soft light deep inside. It sits between the far side and the near side, under the glass.
      if (heart) { h = r * 0.86; g.drawImage(heart, m - h, m - h * 1.04, 2 * h, 2 * h); }
      grad = g.createRadialGradient(m + r * SET.light[0] * 0.62, m - r * SET.light[1] * 0.62, r * 0.04, m, m, r);
      grad.addColorStop(0, rgba(mix(GROUND, AIR, 0.3), 0.36));
      grad.addColorStop(0.45, rgba(mix(GROUND, DEEP, 0.5), 0.38));
      grad.addColorStop(1, rgba(DEEP, 0.62));
      disc(g, m, r, grad);
      grad = g.createRadialGradient(m, m, r * 0.78, m, m, r);          // the rim: air seen edge-on
      grad.addColorStop(0, rgba(AIR, 0));
      grad.addColorStop(0.7, rgba(AIR, 0.1));
      grad.addColorStop(0.94, rgba(mix(AIR, LAND, 0.3), 0.42));
      grad.addColorStop(1, rgba(mix(AIR, LAND, 0.55), 0.7));
      disc(g, m, r, grad);
      // a crescent of light on the side the light comes from
      g.save();
      g.beginPath(); g.arc(m, m, r, 0, TAU); g.clip();
      grad = g.createRadialGradient(m - r * SET.light[0] * 0.2, m + r * SET.light[1] * 0.2, r * 0.9, m - r * SET.light[0] * 0.2, m + r * SET.light[1] * 0.2, r * 1.22);
      grad.addColorStop(0, rgba(LAND, 0));
      grad.addColorStop(1, rgba(LAND, 0.34));
      g.fillStyle = grad; g.fillRect(0, 0, c.width, c.height);
      g.restore();
      return { c: c, r: r };
    }

    function buildStamps() {
      var c, g, m, r, grad, k;

      // 1. The air is not a stamp: see paintAir above.

      // 2. The glass body with the heart inside it, twice: for the Earth as it turns by itself, and
      //    for the Earth when a place is chosen and it has come closer. Each is copied to the screen
      //    as it is, which is the cheapest way to draw it; only while the Earth is moving from one size to the
      //    other is a stamp stretched.
      c = null;
      if (SET.heart > 0) {
        c = sheet(256); g = c.getContext('2d'); m = 128;
        grad = g.createRadialGradient(m, m, 0, m, m, m);
        grad.addColorStop(0, rgba(mix(LAND, WARM, 0.25), SET.heart));
        grad.addColorStop(0.35, rgba(mix(AIR, LAND, 0.35), SET.heart * 0.55));
        grad.addColorStop(0.7, rgba(AIR, SET.heart * 0.16));
        grad.addColorStop(1, rgba(AIR, 0));
        disc(g, m, m, grad);
      }
      stamp.body = glass(c, 1);
      stamp.bodyIn = glass(c, SET.zoomIn);

      // 3. The glow of a person, one for each kind.
      for (k in kindRgb) {
        c = sheet(96); g = c.getContext('2d'); m = 48;
        grad = g.createRadialGradient(m, m, 0, m, m, m);
        grad.addColorStop(0, rgba(kindRgb[k], 0.6));
        grad.addColorStop(0.3, rgba(kindRgb[k], 0.26));
        grad.addColorStop(1, rgba(kindRgb[k], 0));
        disc(g, m, m, grad);
        stamp.glow[k] = c;
      }

      // 4. A spark: the head of a light that travels along a thread.
      c = sheet(96); g = c.getContext('2d'); m = 48;
      grad = g.createRadialGradient(m, m, 0, m, m, m);
      grad.addColorStop(0, rgba(LAND, 1));
      grad.addColorStop(0.16, rgba(THREAD, 0.85));
      grad.addColorStop(0.45, rgba(WARM, 0.22));
      grad.addColorStop(1, rgba(WARM, 0));
      disc(g, m, m, grad);
      stamp.spark = c;

      // 5. Two fades for the main canvas (not pictures: they are used as paint, see Globe 9, step 8).
      //    "fade" takes nothing away near the middle and everything toward the edge of the dial.
      r = Math.min(DIAL.fade[1] * unit, Wx / 2 - 2);                    // on a phone the fade ends at the edge of the screen
      stamp.fadeFrom = Math.max(1, r - (DIAL.fade[1] - DIAL.fade[0]) * unit);
      grad = ctx.createRadialGradient(R, R, stamp.fadeFrom, R, R, r);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,1)');
      stamp.fade = grad;
      //    "hole" is used on a circle of radius 1 that is stretched over the word GAIA: full in the middle, soft at the edge.
      grad = ctx.createRadialGradient(0, 0, 0.6, 0, 0, 1);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      stamp.hole = grad;
    }

    /* ====================================================================
       Globe 8. State
       ==================================================================== */
    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var view = { lat: SET.restTilt, lon: SET.startLon };   // the point of the Earth that faces the reader
    var zoom = 1;                    // how much larger than usual the Earth is drawn now (1, or up to SET.zoomIn while a place is chosen)
    var zoomEase = null;             // a change of zoom, in progress
    var reduced = reduce.matches;    // the reader's system asks for less motion. Ask this, never reduce.matches: a browser may drop the
                                     // news that the setting has changed (see onReduce) when a script has read the new value before it came
    var paused = reduced;            // the reader (or reduced motion) asked for stillness
    var chosen = null;               // { place: index, dot: index or -1 } while a place is held
    var hover = -1;                  // the dot under the mouse, or -1
    var drag = null;                 // a pointer that is down on the globe
    var ease = null;                 // a turn toward a chosen place, in progress
    var onScreen = !('IntersectionObserver' in window);
    var pointer = { x: 0, y: 0 };    // last mouse position over the globe, in globe px
    var clock = 0;                   // ms of motion so far. It stands still while the globe rests, so lights never jump
    var dim = 1;                     // how bright the net is as a whole (it steps back while a place is chosen)
    var weave = { on: false, t0: 0, done: false };   // the first spinning of the net
    var marks = 0;                   // land dots drawn on the near side in the last frame (for tests)

    // The globe turns by itself only when nothing is holding it.
    function spinning() { return !paused && !chosen; }
    // Motion is allowed: the reader has not paused it, the globe is in view, the tab is in front.
    function moving() { return !paused && onScreen && !document.hidden && size > 0; }
    function turningNow() {
      return spinning() && !(drag && drag.moved) && hover < 0 && onScreen && !document.hidden && size > 0;
    }

    /* ====================================================================
       Globe 9. Drawing. Called at most once per frame. It reads nothing from the
       page layout: only numbers kept above.

       How a point gets onto the screen. The Earth is turned (view.lon), then tilted (view.lat). After
       that x points right, y up and z toward the reader, who looks from the distance SET.eye. Things
       nearer to the eye are drawn larger: that is what makes the far side sit behind the near side.
       ==================================================================== */
    var EYE = SET.eye, LENS = Math.sqrt(EYE * EYE - 1);     // LENS makes the outline of the Earth exactly R wide
    var light = (function () { var l = SET.light, n = Math.sqrt(l[0] * l[0] + l[1] * l[1] + l[2] * l[2]) || 1; return [l[0] / n, l[1] / n, l[2] / n]; })();
    var fcl = 1, fsl = 0, fct = 1, fst = 0, Rz = 0;        // the turn and tilt of this frame, and the radius of the Earth with the zoom
    var spotAt = { x: 0, y: 0 };
    var zoomShown = 1;
    // Halfway between the light and the eye: a thread that lies across this direction shines.
    var glintAxis = (function () { var h = [light[0], light[1], light[2] + 1], n = Math.sqrt(h[0] * h[0] + h[1] * h[1] + h[2] * h[2]) || 1; return [h[0] / n, h[1] / n, h[2] / n]; })();

    function draw() {
      if (!size) return;
      fcl = Math.cos(view.lon * RAD); fsl = Math.sin(view.lon * RAD);
      fct = Math.cos(view.lat * RAD); fst = Math.sin(view.lat * RAD);
      Rz = R * zoom;
      var i, b, a, r, p, th, n = 0;

      // 1. Where everything is now.
      placePeople();
      stepApart();
      for (i = 0; i < people.length; i++) { p = people[i]; p.ox = p.x - p.px; p.oy = p.y - p.py; }
      placeThreads();
      placeLand();
      findLead();
      placeLabel();
      placeLead();
      if (zoomShown !== zoom) {                        // the round plate that takes the pointer grows with the Earth (css/globe.css, part 11.4)
        zoomShown = zoom;
        globe.style.setProperty('--gaia-zoom', zoom.toFixed(4));
      }
      paintAir();                                      // the air grows with the Earth too (it changes nothing while the size stays)

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, ox * dpr, oy * dpr);   // from here on, 0 0 is the top left corner of the globe's square
      ctx.lineCap = 'butt'; ctx.lineJoin = 'round';

      // 2. The air around the Earth is behind the canvas (paintAir in Globe 7): nothing to draw here.

      // 3. THE FAR SIDE, seen through the Earth: land, threads, people, lights. Smaller and fainter.
      ctx.fillStyle = INK.farLand;
      ctx.globalAlpha = SET.farLand;
      ctx.beginPath();
      for (i = 0; i < lb.length; i++) {
        if (lb[i] !== 0) continue;
        ctx.moveTo(lx[i] + lr[i], ly[i]); ctx.arc(lx[i], ly[i], lr[i], 0, TAU);
      }
      ctx.fill();

      ctx.strokeStyle = INK.thread;
      ctx.lineWidth = 0.75 * fine;
      for (b = 0; b < NB; b++) {
        ctx.globalAlpha = (SET.farThread[0] + (SET.farThread[1] - SET.farThread[0]) * b / (NB - 1)) * dim;
        ctx.beginPath(); traceBand(b); ctx.stroke();
      }
      for (i = 0; i < threads.length; i++) {           // threads that are lit up: their far part
        th = threads[i];
        if (th.glow < 0.01) continue;
        ctx.globalAlpha = 0.5 * th.glow; ctx.lineWidth = 1.1 * fine; ctx.strokeStyle = kindInk[people[th.owner].type];
        ctx.beginPath(); traceThread(th, false); ctx.stroke();
      }
      for (i = 0; i < lights.length; i++) drawLight(lights[i], false);
      ctx.globalAlpha = SET.farPerson;
      for (i = 0; i < drawOrder.length; i++) {
        p = people[drawOrder[i]];
        if (p.r > 0 || p.far <= 0) continue;
        ctx.fillStyle = kindInk[p.type];
        ctx.beginPath(); ctx.arc(p.x, p.y, p.far, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 4. The glass body of the Earth with the light at its heart, over everything that is behind it.
      //    At rest (turning by itself, or held close) the stamp has exactly the size of the Earth: it is set on
      //    whole screen pixels and copied as it is. Only on the way between the two sizes is it stretched.
      th = zoom - 1 < (SET.zoomIn - 1) / 2 ? stamp.body : stamp.bodyIn;
      a = Rz * dpr / th.r;                             // 1 when the Earth has the size this stamp was painted for
      r = th.c.width / dpr;
      if (Math.abs(a - 1) < 1e-6) {
        ctx.drawImage(th.c, Math.round((R - r / 2 + ox) * dpr) / dpr - ox, Math.round((R - r / 2 + oy) * dpr) / dpr - oy, r, r);
      } else {
        r *= a;
        ctx.drawImage(th.c, R - r / 2, R - r / 2, r, r);
      }

      // 5. THE NEAR SIDE. Land: four passes, from the side in shade to the side in the light.
      ctx.fillStyle = INK.land;
      for (b = 1; b <= 4; b++) {
        ctx.globalAlpha = 1 - SET.shade * 0.9 * (4 - b) / 3;
        ctx.beginPath();
        for (i = 0; i < lb.length; i++) {
          if (lb[i] !== b) continue;
          ctx.moveTo(lx[i] + lr[i], ly[i]); ctx.arc(lx[i], ly[i], lr[i], 0, TAU);
          n++;
        }
        ctx.fill();
      }
      marks = n;

      // 6. Threads: light adds up where two of them cross. Each band is drawn twice: a wide warm glow, then the fine thread.
      ctx.globalCompositeOperation = 'lighter';
      for (b = 0; b < NB; b++) {
        a = (SET.nearThread[0] + (SET.nearThread[1] - SET.nearThread[0]) * b / (NB - 1)) * dim;
        ctx.beginPath(); traceBand(NB + b);
        ctx.strokeStyle = INK.warm; ctx.globalAlpha = a * 0.2 * fine; ctx.lineWidth = (2.6 + b * 0.45) * fine; ctx.stroke();
        ctx.strokeStyle = INK.thread; ctx.globalAlpha = a; ctx.lineWidth = (0.8 + b * 0.07) * fine; ctx.stroke();
      }
      for (i = 0; i < threads.length; i++) {           // threads that are lit up: the color of their person under a bright core
        th = threads[i];
        if (th.glow < 0.01) continue;
        ctx.beginPath(); traceThread(th, true);
        ctx.strokeStyle = kindInk[people[th.owner].type]; ctx.globalAlpha = 0.26 * th.glow; ctx.lineWidth = 5.5 * fine; ctx.stroke();
        ctx.globalAlpha = 0.6 * th.glow; ctx.lineWidth = 2 * fine; ctx.stroke();
        ctx.strokeStyle = INK.land; ctx.globalAlpha = 0.95 * th.glow; ctx.lineWidth = 1.1 * fine; ctx.stroke();
      }
      for (i = 0; i < lights.length; i++) drawLight(lights[i], true);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      // 7. People: plain dots first, marked dots on top, then the glow of a light that has just arrived.
      for (i = 0; i < drawOrder.length; i++) if (!isMarked(drawOrder[i])) drawPerson(people[drawOrder[i]], false);
      for (i = 0; i < drawOrder.length; i++) if (isMarked(drawOrder[i])) drawPerson(people[drawOrder[i]], true);
      ctx.strokeStyle = INK.land; ctx.lineWidth = 1.3;
      for (i = 0; i < flares.length; i++) {
        p = people[flares[i].dot];
        if (p.r <= 0) continue;
        a = clamp((clock - flares[i].t0) / SET.flareMs, 0, 1);
        ctx.globalAlpha = 0.85 * (1 - a) * (1 - a);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 2 + 13 * a, 0, TAU); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // 8. Room for the dial. Threads may cross the rim of marks, but the word stays clear of them, and
      //    nothing ends in a cut: toward the edge of the dial everything drawn so far fades out.
      a = wordScale();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.save();
      ctx.translate(R, R - DIAL.word * unit);
      ctx.scale(150 * unit * a, 34 * unit * a);
      ctx.fillStyle = stamp.hole;
      ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.fillStyle = stamp.fade;                      // (still taking away) only outside the circle where the fade begins: inside it nothing changes
      ctx.beginPath();
      ctx.rect(-ox, -oy, Wx, W);
      ctx.moveTo(R + stamp.fadeFrom, R); ctx.arc(R, R, stamp.fadeFrom, 0, TAU);
      ctx.fill('evenodd');
      ctx.globalCompositeOperation = 'source-over';

      // 9. The dial, on top.
      drawDial();
    }

    /* Where each person is in this frame, and how large their dot is. */
    function placePeople() {
      var focus = hover >= 0 ? hover : chosen ? chosen.dot : -1;     // the one dot the label names, if any
      var grow = Math.pow(zoom, 0.6), i, p, z1, x, y, z, k, s;
      for (i = 0; i < people.length; i++) {
        p = people[i];
        z1 = p.v[2] * fcl + p.v[0] * fsl;              // turn around the axis
        z = p.v[1] * fst + z1 * fct;                   // then tilt
        x = p.v[0] * fcl - p.v[2] * fsl;
        y = p.v[1] * fct - z1 * fst;
        k = LENS / (EYE - z);
        p.z = (EYE * z - 1) / Math.sqrt(1 + EYE * EYE - 2 * EYE * z);   // 1 = faces the reader, 0 = on the edge, below 0 = on the far side
        p.px = p.x = R + Rz * x * k;
        p.py = p.y = R - Rz * y * k;
        if (p.z > 0.015) {
          s = i === focus ? SET.focusGrow : chosen && p.place !== chosen.place ? SET.othersShrink : 1;
          p.r = personDot * grow * (0.5 + 0.5 * Math.pow(p.z, 0.6)) * s;
          p.far = 0;
        } else {                                       // seen through the Earth: small, and not to be pointed at
          p.r = 0;
          p.far = personDot * grow * (0.5 - 0.14 * Math.min(1, -p.z * 3));
        }
      }
    }

    /* People who are close together would be drawn on top of each other. Here each such pair
       steps apart, just far enough to be seen as two dots. Their positions are rough on purpose,
       so a few pixels cost nothing. Toward the edge of the globe the step fades out: there the
       whole map crowds together, and a dot must not jump when its neighbor comes round the edge. */
    function stepApart() {
      if (!SET.apart) return;
      var pass, i, j, a, b, dx, dy, d, need, push;
      for (pass = 0; pass < 3; pass++) {               // three rounds settle a small crowd
        for (i = 0; i < people.length; i++) {
          a = people[i];
          if (a.r <= 0) continue;
          for (j = i + 1; j < people.length; j++) {
            b = people[j];
            if (b.r <= 0) continue;
            need = a.r + b.r + halo * SET.apart;       // from center to center
            dx = b.x - a.x; dy = b.y - a.y;
            if (dx >= need || dx <= -need || dy >= need || dy <= -need) continue;
            d = Math.sqrt(dx * dx + dy * dy);
            if (d >= need) continue;
            if (d < 0.01) { dx = 1; dy = 0; d = 0; }   // exactly on top of each other: step sideways
            else { dx /= d; dy /= d; }
            push = (need - d) / 2 * Math.min(1, 4 * (Math.min(a.z, b.z) - 0.01));   // nothing at the very edge, all of it a little way in
            a.x -= dx * push; a.y -= dy * push;
            b.x += dx * push; b.y += dy * push;
          }
        }
      }
    }

    /* Where every point of every thread is in this frame, and how bright.
       A thread ends in the middle of its two dots, also when those have stepped apart. */
    function placeThreads() {
      var ti, th, A, B, q, j, n, X, Y, Z, z1, x, y, z, k, t, wa, wb, grown, px, py, pz, tx, ty, tz, tl, across, shine, depth;
      var near = LENS * LENS;                          // a point closer to the eye than this (squared) is in front of the Earth
      for (ti = 0; ti < threads.length; ti++) {
        th = threads[ti]; A = people[th.a]; B = people[th.b]; n = th.n;
        if (weave.done) { th.from = 0; th.to = n - 1; }
        else {                                         // the first spinning: each thread grows from one person to the other
          grown = weave.on ? clamp((clock - weave.t0 - th.delay) / SET.weaveMs, 0, 1) : 0;
          grown = Math.round((1 - Math.pow(1 - grown, 3)) * (n - 1));
          if (th.back) { th.from = n - 1 - grown; th.to = n - 1; } else { th.from = 0; th.to = grown; }
        }
        px = py = pz = 0;
        for (q = 0; q < n; q++) {
          j = (th.at + q) * 3;
          X = tp[j]; Y = tp[j + 1]; Z = tp[j + 2];
          z1 = Z * fcl + X * fsl;
          z = Y * fst + z1 * fct;
          x = X * fcl - Z * fsl;
          y = Y * fct - z1 * fst;
          k = LENS / (EYE - z);
          t = q / (n - 1); wa = (1 - t) * (1 - t) * (1 - t); wb = t * t * t;
          tsx[th.at + q] = R + Rz * x * k + A.ox * wa + B.ox * wb;
          tsy[th.at + q] = R - Rz * y * k + A.oy * wa + B.oy * wb;
          /* How bright this piece is. Two things count: how near it is to the reader, and whether it
             catches the light. A thread shines where it lies across the light, as a hair or a strand
             of silk does, so as the Earth turns a glint slides along every thread. */
          if (q > 0) {
            tx = x - px; ty = y - py; tz = z - pz;
            tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
            across = (tx * glintAxis[0] + ty * glintAxis[1] + tz * glintAxis[2]) / tl;     // 0 = the thread lies across the light
            shine = Math.pow(1 - across * across, SET.glintSharp);
          } else shine = 0;
          depth = clamp((z + 1.1) / 2.45, 0, 1);
          tcode[th.at + q] = (x * x + y * y + (EYE - z) * (EYE - z) < near ? NB : 0) +
            Math.floor(clamp(depth * (1 - SET.glint + SET.glint * shine), 0, 0.999) * NB);
          px = x; py = y; pz = z;
        }
        tcode[th.at] = tcode[th.at + 1];               // the first point has no piece before it: it takes the brightness of the next
      }
    }
    // Put into the current path every piece of thread of one brightness.
    function traceBand(code) {
      var ti, th, q, j, end, open;
      for (ti = 0; ti < threads.length; ti++) {
        th = threads[ti]; open = false; end = th.to;
        for (q = th.from; q < end; q++) {
          j = th.at + q;
          if (tcode[j] === code) {
            if (!open) { ctx.moveTo(tsx[j], tsy[j]); open = true; }
            ctx.lineTo(tsx[j + 1], tsy[j + 1]);
          } else open = false;
        }
      }
    }
    // Put into the current path the near part, or the far part, of one thread.
    function traceThread(th, nearSide) {
      var q, j, end = th.to, open = false;
      for (q = th.from; q < end; q++) {
        j = th.at + q;
        if ((tcode[j] >= NB) === nearSide) {
          if (!open) { ctx.moveTo(tsx[j], tsy[j]); open = true; }
          ctx.lineTo(tsx[j + 1], tsy[j + 1]);
        } else open = false;
      }
    }
    // A point part of the way along a thread: f counts its points, and may fall between two of them.
    function spot(th, f) {
      var i0 = Math.floor(f), t = f - i0, j;
      if (i0 >= th.n - 1) { i0 = th.n - 2; t = 1; }
      if (i0 < 0) { i0 = 0; t = 0; }
      j = th.at + i0;
      spotAt.x = tsx[j] + (tsx[j + 1] - tsx[j]) * t;
      spotAt.y = tsy[j] + (tsy[j + 1] - tsy[j]) * t;
      return spotAt;
    }
    function tracePiece(th, f0, f1) {
      var lo = Math.min(f0, f1), hi = Math.max(f0, f1), q;
      spot(th, lo); ctx.moveTo(spotAt.x, spotAt.y);
      for (q = Math.floor(lo) + 1; q < hi; q++) ctx.lineTo(tsx[th.at + q], tsy[th.at + q]);
      spot(th, hi); ctx.lineTo(spotAt.x, spotAt.y);
    }

    /* Where every land dot is in this frame, how large, and in which pass it is drawn.
       On the near side a dot is larger and brighter where the light falls: that is what makes the Earth round. */
    function placeLand() {
      var count = lb.length, i, j, X, Y, Z, z1, x, y, z, k, face, lit;
      for (i = 0, j = 0; i < count; i++, j += 3) {
        X = land[j]; Y = land[j + 1]; Z = land[j + 2];
        z1 = Z * fcl + X * fsl;
        z = Y * fst + z1 * fct;
        x = X * fcl - Z * fsl;
        y = Y * fct - z1 * fst;
        face = (EYE * z - 1) / Math.sqrt(1 + EYE * EYE - 2 * EYE * z);
        if (face < SET.edge && face > -SET.edge) { lb[i] = 255; continue; }      // the rim
        k = LENS / (EYE - z);
        lx[i] = R + Rz * x * k;
        ly[i] = R - Rz * y * k;
        if (face > 0) {
          lit = clamp((x * light[0] + y * light[1] + z * light[2] + 0.35) / 1.25, 0, 1);    // 0 = in shade, 1 = in full light
          lr[i] = landDot * zoom * k * Math.pow(face, SET.limb) * (1 - SET.shade * 0.5 * (1 - lit));
          lb[i] = 1 + Math.min(3, Math.floor(lit * 4));
        } else {
          lr[i] = landDot * zoom * k * SET.farDot * Math.pow(-face, SET.limb);
          lb[i] = 0;
        }
      }
    }

    function isMarked(i) { return i === hover || (chosen !== null && people[i].place === chosen.place); }

    function drawPerson(p, marked) {
      if (p.r <= 0) return;
      var g = p.r * (marked ? 4.6 : 3.4);
      ctx.globalCompositeOperation = 'lighter';        // a soft glow of its own color
      ctx.globalAlpha = marked ? 1 : 0.7;
      ctx.drawImage(stamp.glow[p.type], p.x - g, p.y - g, 2 * g, 2 * g);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = INK.sea;                         // a little dark sea, so dots that touch stay two dots
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + halo, 0, TAU); ctx.fill();
      ctx.fillStyle = kindInk[p.type];
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      if (marked) {                                    // a chosen dot wears a cream ring: cream shows on the sea whatever the color of the dot
        ctx.strokeStyle = INK.land; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + halo + 1.6, 0, TAU); ctx.stroke();
      }
    }

    /* ====================================================================
       Globe 10. The dial around the Earth: an ornament, like the face of an instrument.
       A fine ring, a rim of small marks that is open at the top for the word GAIA in Greek
       capitals, and one wide ring with three small bodies on it. All of it is measured in DIAL.
       The rim of marks answers the Earth: it turns as the Earth turns, one degree for each degree
       of longitude, the way the ring of a compass would. The word and the wide ring stand still.
       ==================================================================== */
    var dialOpen = null;             // { at, half }: where the wide ring is left open for the word Pause (angles in radians), or null
    var moonLow = false;             // true on a screen too narrow to show the left side of the wide ring

    // The word is drawn in proportion to the dial, but its letters never get lower than SET.wordMin px.
    function wordScale() { return unit > 0 ? Math.max(1, SET.wordMin / (DIAL.letter * unit)) : 1; }

    function drawDial() {
      var u = unit, c = R, ws = wordScale(), i, k, a, t, r0, r1, kind, far, s, sn, cs, g, m, q;
      ctx.strokeStyle = INK.land;
      ctx.lineCap = 'butt';

      // 1. The wide ring, and the small bodies on it.
      ctx.globalAlpha = 0.2; ctx.lineWidth = 1;
      ctx.beginPath();
      if (dialOpen) ctx.arc(c, c, DIAL.orbit * u, dialOpen.at + dialOpen.half, dialOpen.at - dialOpen.half + TAU);
      else ctx.arc(c, c, DIAL.orbit * u, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = 1;
      for (i = 0; i < DIAL.moons.length; i++) {
        m = DIAL.moons[i];
        a = (i === 2 && moonLow ? DIAL.moonLow : m[0]) * RAD;
        ctx.fillStyle = m[2] ? INK.warm : INK.land;
        ctx.beginPath(); ctx.arc(c + DIAL.orbit * u * Math.sin(a), c - DIAL.orbit * u * Math.cos(a), Math.max(1.8, m[1] * u), 0, TAU); ctx.fill();
      }

      // 2. The fine ring just outside the Earth.
      ctx.globalAlpha = 0.4;
      ctx.beginPath(); ctx.arc(c, c, DIAL.line * u, 0, TAU); ctx.stroke();

      // 3. The rim of marks. Near the word they fade out, so none of them pops in or out as the rim turns.
      var turn = SET.dialTurns * view.lon, open = DIAL.gap * ws, soft = DIAL.gapFade;
      for (kind = 0; kind < 3; kind++) {
        r0 = DIAL.marks[kind][0] * u; r1 = DIAL.marks[kind][1] * u;
        g = kind === 2 ? 0.8 : 0.45;
        ctx.globalAlpha = g;
        ctx.beginPath();
        for (k = 0; k < 180; k++) {
          if ((k % 15 === 0 ? 2 : k % 5 === 0 ? 1 : 0) !== kind) continue;
          a = ((k * 2 + turn) % 360 + 360) % 360;      // where this mark stands now, clockwise from the top
          far = a > 180 ? 360 - a : a;                 // ...and how far that is from the top
          if (far <= open) continue;                   // behind the word
          sn = Math.sin(a * RAD); cs = Math.cos(a * RAD);
          if (far < open + soft) {                     // close to the word: one faint line of its own
            ctx.stroke();
            t = (far - open) / soft;
            ctx.globalAlpha = g * t * t;
            ctx.beginPath(); ctx.moveTo(c + r0 * sn, c - r0 * cs); ctx.lineTo(c + r1 * sn, c - r1 * cs); ctx.stroke();
            ctx.globalAlpha = g;
            ctx.beginPath();
            continue;
          }
          ctx.moveTo(c + r0 * sn, c - r0 * cs); ctx.lineTo(c + r1 * sn, c - r1 * cs);
        }
        ctx.stroke();
      }

      // 4. The word: four letters drawn as strokes, each turned a little so that it stands on the rim, and a small dot on either side.
      ctx.globalAlpha = 1;
      ctx.lineCap = 'square'; ctx.lineJoin = 'miter';
      ctx.lineWidth = DIAL.stroke;                     // in the units of the letter's own box: it grows and shrinks with the word
      for (i = 0; i < DIAL.letters.length; i++) {
        g = GLYPH[DIAL.letters[i][0]];
        ctx.save();
        ctx.translate(c, c);
        ctx.rotate(DIAL.letters[i][1] * ws * RAD);
        ctx.translate(0, -DIAL.word * u);
        ctx.scale(u * ws, u * ws);
        ctx.beginPath();
        for (k = 0; k < g.length; k++) {
          s = g[k];
          ctx.moveTo(s[0], s[1]);
          for (q = 2; q < s.length; q += 2) ctx.lineTo(s[q], s[q + 1]);
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = INK.land;
      for (i = -1; i <= 1; i += 2) {
        a = i * DIAL.stops * ws * RAD;
        ctx.beginPath(); ctx.arc(c + DIAL.word * u * Math.sin(a), c - DIAL.word * u * Math.cos(a), Math.max(1, DIAL.stop * u * ws), 0, TAU); ctx.fill();
      }
      ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    }

    /* ====================================================================
       Globe 11. Lights that travel along the threads
       While nothing is chosen, a light sets out now and then from someone on the near side, and
       may be passed on. When a place is chosen, lights set out once along its threads, and then
       the picture rests. No light moves while the globe is paused.
       ==================================================================== */
    var lights = [];                 // { th: thread, back: true if it runs from b to a, t0, dur, hops }
    var flares = [];                 // { dot, t0 }: a person that a light has just reached
    var send = [];                   // { dot, th, at }: lights that are still to set out from a chosen place
    var nextLight = 0;
    var seed = 7;                    // a small random number maker of our own, so every visit starts the same way
    function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }

    function sendLight(dot, ti, hops) {
      var th = threads[ti];
      lights.push({ th: ti, back: th.b === dot, t0: clock, dur: 420 + th.theta / SET.lightSpeed * 1000, hops: hops });
    }
    // A place has just been chosen: line up one light for each of its threads (not more than SET.roundMax).
    function queueLights() {
      send.length = 0;
      if (!chosen || paused) return;
      var ways = [], every, i;
      places[chosen.place].dots.forEach(function (d) {
        if (chosen.dot >= 0 && d !== chosen.dot) return;
        people[d].threads.forEach(function (t) { ways.push([d, t]); });
      });
      every = Math.max(1, ways.length / SET.roundMax);
      for (i = 0; i < ways.length && send.length < SET.roundMax; i += every) {
        send.push({ dot: ways[Math.floor(i)][0], th: ways[Math.floor(i)][1], at: clock + 350 + send.length * SET.roundGap });
      }
    }
    function stepLights() {
      var i, l, th, end, ways, pick, tries;
      for (i = lights.length - 1; i >= 0; i--) {
        l = lights[i];
        if (clock - l.t0 < l.dur) continue;
        th = threads[l.th]; end = l.back ? th.a : th.b;
        lights.splice(i, 1);
        flares.push({ dot: end, t0: clock });          // it has arrived: the dot answers
        ways = people[end].threads;
        if (l.hops > 0 && !chosen && ways.length > 1 && rand() < SET.lightOn) {      // and may pass the light on
          pick = ways[Math.floor(rand() * ways.length)];
          if (pick === l.th) pick = ways[(ways.indexOf(pick) + 1) % ways.length];
          sendLight(end, pick, l.hops - 1);
        }
      }
      for (i = flares.length - 1; i >= 0; i--) if (clock - flares[i].t0 > SET.flareMs) flares.splice(i, 1);
      if (!weave.done) return;
      if (chosen) {                                    // a place is chosen: its own lights set out, one after the other
        while (send.length && clock >= send[0].at) { sendLight(send[0].dot, send[0].th, 0); send.shift(); }
        return;
      }
      if (clock < nextLight) return;
      nextLight = clock + SET.lightEvery[0] + (SET.lightEvery[1] - SET.lightEvery[0]) * rand();
      if (lights.length < SET.lightMax) {              // from someone on the near side
        for (tries = 0; tries < 8; tries++) {
          i = Math.floor(rand() * people.length);
          if (people[i].z > 0.2 && people[i].threads.length) {
            ways = people[i].threads;
            sendLight(i, ways[Math.floor(rand() * ways.length)], SET.lightHops);
            break;
          }
        }
      }
    }
    // Is a light on its way, or about to set out? (While nothing is chosen there always is one.)
    function lightsBusy() { return !weave.done || !chosen || lights.length > 0 || flares.length > 0 || send.length > 0; }

    function drawLight(l, nearSide) {
      var th = threads[l.th], n = th.n - 1;
      var u = clamp((clock - l.t0) / l.dur, 0, 1);
      var s = u * u * (3 - 2 * u);                     // it sets out slowly and arrives slowly
      var head = s * n, tail = Math.max(0, head - Math.max(2, n * SET.lightTail));
      var f = l.back ? n - head : head;
      if ((tcode[th.at + Math.round(f)] >= NB) !== nearSide) return;
      var fade = Math.min(1, u * 6, (1 - u) * 6) * (nearSide ? 1 : 0.4), pieces = 5, m, g0, g1, sz;
      ctx.strokeStyle = INK.land;
      ctx.lineWidth = (nearSide ? 1.9 : 1.2) * fine;
      for (m = 0; m < pieces; m++) {                   // the tail: short pieces, each a little brighter than the one before
        g0 = tail + (head - tail) * m / pieces; g1 = tail + (head - tail) * (m + 1) / pieces;
        ctx.globalAlpha = fade * (m + 1) / pieces * 0.9;
        ctx.beginPath(); tracePiece(th, l.back ? n - g0 : g0, l.back ? n - g1 : g1); ctx.stroke();
      }
      spot(th, f);
      sz = (nearSide ? 13 : 7) * fine * Math.sqrt(zoom);
      ctx.globalAlpha = fade;
      ctx.drawImage(stamp.spark, spotAt.x - sz, spotAt.y - sz, 2 * sz, 2 * sz);
    }

    /* Which threads are lit up: those of the chosen person (or of everyone at the chosen place), and
       those of a dot under the mouse. The rest of the net steps back a little. */
    function wantGlow() {
      var i, th, e, k, g;
      for (i = 0; i < threads.length; i++) {
        th = threads[i]; g = 0;
        for (k = 0; k < 2; k++) {
          e = k ? th.b : th.a;
          if (chosen && (chosen.dot === e || (chosen.dot < 0 && people[e].place === chosen.place)) && g < 1) { g = 1; th.owner = e; }
          if (e === hover && g < SET.hoverGlow) { g = chosen ? 1 : SET.hoverGlow; th.owner = e; }
        }
        th.want = g;
      }
    }
    // Move every brightness a step toward what is wanted. Returns true while something is still changing.
    function stepFades(dt) {
      var k = reduced ? 1 : 1 - Math.exp(-dt / (SET.fadeMs / 3)), busy = false, i, th;
      var want = chosen ? SET.dimOthers : 1;
      if (Math.abs(want - dim) > 0.004) { dim += (want - dim) * k; busy = true; } else dim = want;
      for (i = 0; i < threads.length; i++) {
        th = threads[i];
        if (Math.abs(th.want - th.glow) > 0.004) { th.glow += (th.want - th.glow) * k; busy = true; } else th.glow = th.want;
      }
      return busy;
    }

    /* ====================================================================
       Globe 12. The label
       ==================================================================== */
    var label = { text: '', shown: '', name: '', where: '', dot: -1, place: -1, w: 0, h: 0, padX: 0, padY: 0, line: 0, font: '', at: '' };
    var widths = {};                                   // text -> width in px, so the page is never measured mid-turn

    function readLabelStyle() {
      var cs = getComputedStyle(labelText);
      label.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      label.padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      label.padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      label.line = parseFloat(cs.lineHeight);
      widths = {};
      sizeLabel();
    }
    /* What the label shows, and how large that is. On a small globe a name and its place are set
       as two short lines: as one line they would reach most of the way across the Earth. */
    function sizeLabel() {
      var two = !!label.name && size > 0 && size < SET.twoLines;
      var shown = two ? label.name + '\n' + label.where : label.text;
      if (shown !== label.shown) { label.shown = shown; labelText.textContent = shown; }
      label.w = !label.text ? 0 : two ? Math.max(widthOf(label.name), widthOf(label.where)) : widthOf(label.text);
      label.h = label.line * (two ? 2 : 1) + label.padY;
    }
    function widthOf(text) {
      if (widths[text] === undefined) {
        ruler.font = label.font;
        widths[text] = Math.ceil(ruler.measureText(text).width + label.padX);
      }
      return widths[text];
    }

    // Decide what the label says: the dot under the mouse first, then the chosen place.
    function syncLabel() {
      var dot = -1, place = -1, name = '', where = '', text;
      if (hover >= 0) dot = hover;
      else if (chosen) {
        dot = chosen.dot; place = chosen.place;
        if (dot < 0 && places[place].dots.length === 1) dot = places[place].dots[0];   // a place with one person: name that person as well
      }
      if (dot >= 0) { place = people[dot].place; name = people[dot].name; }
      if (place >= 0) where = places[place].name;
      text = name ? name + ' \u00B7 ' + where : where;
      label.dot = dot; label.place = place;
      if (text !== label.text) {
        label.text = text; label.name = name; label.where = where;
        sizeLabel();
      }
    }

    /* Find the label a place beside its dot (or beside the dots of a chosen place).
       Two rules hold wherever it goes: the whole label stays on the Earth (inside the circle the Earth
       fills when nothing is chosen), and it never covers a person. Of the places that keep both rules
       it takes the nearest one, above the dot if it can. The label of a chosen place also keeps off
       the card, off the thread that leads from its dot to the card, and inside the window.
       Where people stand so close together that there is no such place, it may reach past the edge of the Earth, over the dial. */
    function placeLabel() {
      if (!label.text) return;
      // While the globe turns to a chosen place the label waits. It appears when the place has arrived.
      if (ease && hover < 0) { hideLabel(); return; }
      var p, i, n = 0, ax = 0, top = 1e9, bottom = -1e9, left = 1e9, right = -1e9;
      var dots = label.dot >= 0 ? [label.dot] : places[label.place].dots;
      for (i = 0; i < dots.length; i++) {
        p = people[dots[i]];
        if (p.r <= 0) continue;
        n++; ax += p.x;
        top = Math.min(top, p.y - p.r); bottom = Math.max(bottom, p.y + p.r);
        left = Math.min(left, p.x - p.r); right = Math.max(right, p.x + p.r);
      }
      if (!n) { hideLabel(); return; }                 // everyone it names is on the far side
      ax /= n;
      var ay = (top + bottom) / 2, h = label.h, held = chosen && hover < 0;
      var rim, w, bandY, bandX;
      function setRim(r) {                             // the disc on which the label must stay
        rim = r;
        // A label too wide for the disc (a very long name on a very small globe) is placed as if it were
        // the widest that fits, and hangs over by the same amount on both sides.
        w = Math.min(label.w, 2 * Math.sqrt(Math.max(1, rim * rim - (h / 2 + 2) * (h / 2 + 2))));
        bandY = Math.sqrt(Math.max(0, rim * rim - w * w / 4));     // the box fits on the disc only this far above and below the middle
        bandX = Math.sqrt(Math.max(0, rim * rim - h * h / 4));     // ...and this far to the left and right of it
      }
      setRim(R - 4);                                   // the Earth, less 4 px
      var best = [ax - w / 2, top - 9 - h, w], bestCost = 1e9, bestHits = 1e9;

      // Half the width of the disc at the edge of the box that is further from the middle.
      function halfChord(a, b) {
        var far = Math.max(Math.abs(a - R), Math.abs(b - R));
        return far < rim ? Math.sqrt(rim * rim - far * far) : 0;
      }
      // Try one place for the box. First it is pushed back onto the disc: above and below a dot it
      // slides sideways (upright = false), beside a dot it slides up or down (upright = true).
      // Then the people under it are counted. "liking" orders the sides: above is liked best.
      function tryAt(x, y, upright, liking) {
        var c, dx, dy, m, cost, hits = 0, veiled = 0;
        if (upright) {
          x = clamp(x, R - bandX, R + bandX - w);
          c = halfChord(x, x + w);
          y = clamp(y, R - c, R + c - h);
        } else {
          y = clamp(y, R - bandY, R + bandY - h);
          c = halfChord(y, y + h);
          x = clamp(x, R - c, R + c - w);
        }
        for (i = 0; i < people.length; i++) {
          p = people[i];
          dx = p.x - clamp(p.x, x, x + w); dy = p.y - clamp(p.y, y, y + h);
          m = p.r > 0 ? p.r + halo + 2 : p.far;
          if (dx * dx + dy * dy >= m * m) continue;
          if (p.r <= 0) veiled++;                      // a faint dot on the far side: better not, but it may
          else if (++hits > bestHits) return;
        }
        if (held && y < roof && ++hits > bestHits) return;       // nor may it stick out of the window...
        if (held && geo.ok && x + w > geo.l - geo.x - 4 && x < geo.r - geo.x + 4 && y + h > geo.t - geo.y - 4 && y < geo.b - geo.y + 4 && ++hits > bestHits) return;     // ...or lie under the card...
        if (way.on && hover < 0) {                     // ...or on the thread that leads to it
          for (i = 0; i < way.n; i++) {
            if (way.x[i] > x - 4 && way.x[i] < x + w + 4 && way.y[i] > y - 4 && way.y[i] < y + h + 4) { if (++hits > bestHits) return; break; }
          }
        }
        // The cost of a place: how far the box is from its dots, how far off center, and which side it is on.
        dx = Math.max(left - x - w, x - right, 0); dy = Math.max(top - y - h, y - bottom, 0);
        cost = Math.sqrt(dx * dx + dy * dy) + liking + 6 * veiled + 0.2 * (upright ? Math.abs(y + h / 2 - ay) : Math.abs(x + w / 2 - ax));
        if (hits < bestHits || cost < bestCost) { bestHits = hits; bestCost = cost; best = [x, y, w]; }
      }

      if (n > 1) tryAt(ax - w / 2, ay - h / 2, false, 0);         // a place with several people: across the middle of them, if nobody is there
      var steps = [9, 14, 21, 29, 39, 51, 65, 81, 99];            // px between the dot and the box: close first, then further out
      var slides = [0, -0.2, 0.2, -0.38, 0.38], s, k, d, slide;
      function tryNear() {
        for (s = 0; s < steps.length; s++) {
          d = steps[s];
          for (k = 0; k < 7; k++) {                               // centered, then pushed to one side by degrees, then all the way
            slide = k < 5 ? slides[k] * w : (k === 5 ? 14 - w / 2 : w / 2 - 14);
            tryAt(ax - w / 2 + slide, top - d - h, false, 0);     // above
            tryAt(ax - w / 2 + slide, bottom + d, false, 4);      // below
          }
          for (k = 0; k < 5; k++) {
            tryAt(right + d + 1, ay - h / 2 + slides[k] * 2.5 * h, true, 8);        // to the right
            tryAt(left - d - 1 - w, ay - h / 2 + slides[k] * 2.5 * h, true, 10);    // to the left
          }
        }
      }
      tryNear();
      if (bestHits > 0) {                              // a crowd: every place near the dot is taken. Look over the whole disc for the nearest free one.
        for (d = R - bandY; d <= R + bandY - h; d += 5) {
          slide = halfChord(d, d + h);
          for (k = R - slide; k <= R + slide - w; k += 5) tryAt(k, d, false, 0);
        }
      }
      if (bestHits > 0) {                              // none on the whole Earth: beside the dot again, now also over the rim of the dial
        setRim(Math.min(500 * unit, Wx / 2) - 4);
        tryNear();
      }
      var bx = Math.round(best[0] - (label.w - best[2]) / 2), by = Math.round(best[1]);
      var at = 'translate(' + bx + 'px,' + by + 'px)';
      if (at !== label.at) {
        if (label.at === 'away' || label.at === '') labelBox.classList.remove('gaia-is-away');
        label.at = at;
        labelBox.style.transform = at;
      }
    }
    function hideLabel() {
      if (label.at !== 'away') { label.at = 'away'; labelBox.classList.add('gaia-is-away'); }
    }

    /* ====================================================================
       Globe 13. The card of the chosen place, and the thread that leads to it
       ==================================================================== */
    /* The card: the name of the place, how many people, and one row for each person.
       Every word comes from the list in the HTML (and the words for a kind from the legend). */
    function describe(p) {                             // "Student", or "Connection · Delegate from Brazil"
      var kind = kinds[p.type] ? kinds[p.type].one : '';
      return kind && p.note ? kind + ' \u00B7 ' + p.note : kind || p.note;
    }
    function cardWords(i) {                            // the same card as one sentence
      var place = places[i];
      return place.name + ': ' + place.dots.map(function (d) {
        var p = people[d], what = describe(p);
        return (p.name || unnamed) + (what ? ', ' + what : '');
      }).join('; ') + '.';
    }
    // For screen readers. It says the card of a chosen place, however the place was chosen, and nothing for a dot that the mouse only passes over.
    function syncStatus() {
      var words = chosen ? cardWords(chosen.place) : '';
      if (statusBox && statusBox.textContent !== words) statusBox.textContent = words;
    }
    function syncCard() {
      syncStatus();
      if (!card || !cardPlace || !cardPeople) return;
      root.classList.toggle('gaia-has-card', !!chosen);              // css/globe.css, part 11.10: in a low, wide window the card stands where the legend was
      if (!chosen) { card.hidden = true; return; }
      fillCard(chosen.place);
      card.hidden = false;
      fitCard();
    }
    function fillCard(i) {
      var place = places[i], seen = [], line;
      cardPlace.textContent = place.name;
      if (cardCount) cardCount.textContent = cardCount.getAttribute(place.dots.length === 1 ? 'data-one' : 'data-many').replace('{n}', String(place.dots.length));
      cardPeople.textContent = '';
      place.dots.forEach(function (d) {
        var p = people[d], li = document.createElement('li'), name = document.createElement('span'), what = document.createElement('span');
        li.setAttribute('data-type', p.type);
        name.className = 'gaia-card-name'; name.textContent = p.name || unnamed;
        what.className = 'gaia-card-what'; what.textContent = describe(p);
        li.appendChild(name); li.appendChild(what);
        cardPeople.appendChild(li);
        if (seen.indexOf(p.type) < 0) seen.push(p.type);
      });
      if (cardAbout) {                                 // one sentence for each kind of person in this place
        cardAbout.textContent = '';
        seen.forEach(function (type) {
          if (!kinds[type] || !kinds[type].about) return;
          line = document.createElement('span');
          line.textContent = kinds[type].about;
          cardAbout.appendChild(line);
        });
      }
      card.classList.toggle('gaia-card--many', place.dots.length > 4);   // many people: the card sets them in shorter rows
    }
    /* On a wide screen the card lies over the dial and may hang down past it. It must not pass the
       bottom of the section, where it would be cut off: a card that is too long for its place moves up. */
    var hold = root.closest ? root.closest('.network') : null;
    function fitCard() {
      if (!card || card.hidden || !hold) return;
      card.style.marginTop = '';
      if (getComputedStyle(card).position !== 'absolute') return;      // under the globe (a phone): the page simply grows
      var over = card.getBoundingClientRect().bottom - (hold.getBoundingClientRect().bottom - 16);
      if (over > 0) card.style.marginTop = -Math.ceil(over) + 'px';
    }
    /* After a press of Previous place or Next place, or a tap on a dot: is everything in the window that the reader
       needs now? That is the chosen dot and the pressed button; then the whole card or, in a window too low for it,
       the top of the card (the place and its people). If so, the page does not move. If not, it moves once, at once
       (like every jump on this site), and never again by itself.
       When a button was pressed, the page moves to where the button can stay for the places that follow: the tallest
       card and the most northern dot are counted in, so that the next press finds the button under the same finger. */
    var roof = -1e9;                                   // the upper edge of the window, measured like the dots, as reveal left it: the label stays below it
    function reveal(button) {
      if (!chosen || !size || !card || card.hidden) return;
      var high = window.innerHeight, at = globe.getBoundingClientRect().top, box = card.getBoundingClientRect(), press = button ? button.getBoundingClientRect() : null;
      var lat = ease ? ease.lat1 : view.lat, lon = ease ? ease.lon0 + ease.dLon : view.lon;    // how the Earth stands when the turn has ended
      var top = 1e9, foot = -1e9, north = 1e9, lo, hi, card1, card2;     // top and foot: from where to where the dot and the button reach. north: the highest that any dot will stand
      people.forEach(function (p, i) {
        var home = places[p.place], y;
        north = Math.min(north, at + endY(p.v, clamp(home.lat, -SET.maxTilt, SET.maxTilt), home.lon) - 12);
        if (p.place !== chosen.place || (chosen.dot >= 0 && chosen.dot !== i)) return;
        y = at + endY(p.v, lat, lon);
        top = Math.min(top, y - 12); foot = Math.max(foot, y + 12);
      });
      if (press) {
        if (press.bottom + 6 - top > high) top = north = press.top - 6;      // the dot and the button do not fit together (a page enlarged to 400%): the button and the card count
        top = Math.min(top, press.top - 6); foot = Math.max(foot, press.bottom + 6);
      }
      // The page may go down by any number of px from lo to hi (below 0: up): up to hi nothing is lost at the top, from lo on nothing is missing at the bottom.
      card1 = cardPeople.getBoundingClientRect().bottom + 6 - high; card2 = box.bottom + 6 - high;     // to see the top of the card, and all of it
      hi = Math.min(top, box.top - 6);
      lo = Math.min(hi, Math.max(foot - high, card2 <= hi ? card2 : card1 <= hi ? card1 : hi));
      if (lo > 1 || hi < -1) {
        // After a press the page goes far enough for the longest card, so the button can stay where it is at the next press.
        // But where the whole dial fits above this card, all of the dial is shown: then the first longer card moves the page once more.
        var dial = stage ? stage.getBoundingClientRect().top : north, goal = press ? Math.min(box.top + tallest() + 6 - high, north) : 0;
        if (lo <= dial) goal = Math.min(goal, dial);
        window.scrollBy(0, Math.round(press ? clamp(goal, lo, hi) : lo > 1 ? lo : hi));
      }
      roof = 2 - globe.getBoundingClientRect().top;
    }
    // How far down the globe's square a point of the Earth is when the Earth faces lat, lon and has come close.
    function endY(v, lat, lon) {
      var c = Math.cos(lat * RAD), s = Math.sin(lat * RAD), z1 = v[2] * Math.cos(lon * RAD) + v[0] * Math.sin(lon * RAD);
      return R - R * SET.zoomIn * (v[1] * c - z1 * s) * LENS / (EYE - v[1] * s - z1 * c);
    }
    // The height of the card of the place with the most people.
    function tallest() {
      var most = 0, height;
      places.forEach(function (place, i) { if (place.dots.length > places[most].dots.length) most = i; });
      fillCard(most); height = card.offsetHeight; fillCard(chosen.place);
      return height;
    }

    /* The thread from the chosen dot to the card. The page is measured only when the card opens or the
       window changes (measureLead). In a frame, findLead and placeLead only do sums.
       The card stands either to the right of the middle of the Earth (wide screens: the thread ends on
       its left edge, level with the name of the place) or below the Earth (the thread goes down to its
       top edge, through the gap between Previous place and Next place). */
    var geo = { x: 0, y: 0, l: 0, t: 0, r: 0, b: 0, name: 0, side: '', gapX: 0, gapY: 0, ok: false };
    var leadShown = { d: '', on: false, fresh: false };
    function measureLead() {
      geo.ok = false;
      if (!lead || !leadPath || !card || card.hidden || !size) return;
      var rb = root.getBoundingClientRect(), gb = globe.getBoundingClientRect(), cb = card.getBoundingClientRect(), nb, pb, xb;
      if (!cb.width) return;
      geo.x = gb.left - rb.left; geo.y = gb.top - rb.top;                 // where the globe's square is, inside the block
      geo.l = cb.left - rb.left; geo.t = cb.top - rb.top; geo.r = cb.right - rb.left; geo.b = cb.bottom - rb.top;
      nb = cardPlace ? cardPlace.getBoundingClientRect() : cb;
      geo.name = nb.height ? nb.top + nb.height / 2 - rb.top : geo.t + 34;
      geo.side = geo.l > geo.x + R ? 'right' : 'below';
      geo.gapX = clamp(geo.x + R, geo.l + 30, geo.r - 30); geo.gapY = geo.t;
      if (geo.side === 'below' && prevButton && nextButton) {
        pb = prevButton.getBoundingClientRect(); xb = nextButton.getBoundingClientRect();
        if (pb.width && xb.width && xb.left > pb.right && pb.bottom <= cb.top + 1 && pb.top >= gb.bottom) {   // the two buttons stand between the Earth and the card
          geo.gapX = clamp((pb.right + xb.left) / 2 - rb.left, geo.l + 12, geo.r - 12);
          geo.gapY = Math.min(pb.top, xb.top) - rb.top - 10;
        }
      }
      geo.ok = true;
    }
    var way = { on: false, x0: 0, y0: 0, c1x: 0, c1y: 0, c2x: 0, c2y: 0, x1: 0, y1: 0, down: false, n: 12, x: new Float32Array(12), y: new Float32Array(12) };
    // Where the thread runs in this frame: from the ring around the dot, in a soft curve, to the card.
    // way.x and way.y are a few points along it, measured like the dots (from the corner of the globe's square), for the label.
    function findLead() {
      var p = null, x0, y0, x1, y1, dx, dy, len, gap = 0, v, z1, z, k, i, t, u;
      way.on = false;
      if (!lead || !leadPath || !chosen || !geo.ok || ease || !card || card.hidden) return;
      if (chosen.dot >= 0) p = people[chosen.dot];
      else if (places[chosen.place].dots.length === 1) p = people[places[chosen.place].dots[0]];
      if (p) {
        if (p.r <= 0) return;                          // it has gone to the far side
        x0 = geo.x + p.x; y0 = geo.y + p.y; gap = p.r + halo + 4;
      } else {                                         // a place with several people, none picked: start in the middle of them
        v = places[chosen.place].v;
        z1 = v[2] * fcl + v[0] * fsl; z = v[1] * fst + z1 * fct; k = LENS / (EYE - z);
        if (z < 0.25) return;
        x0 = geo.x + R + Rz * (v[0] * fcl - v[2] * fsl) * k; y0 = geo.y + R - Rz * (v[1] * fct - z1 * fst) * k;
      }
      way.down = geo.side !== 'right';
      if (!way.down) {                                 // to the left edge of the card, level with the name of the place
        x1 = geo.l; y1 = geo.name;
        dx = x1 - x0;
        if (dx < 24) return;                           // the dot is under the card, or beyond it
        way.c1x = x0 + dx * 0.34; way.c1y = y0 + Math.min(70, dx * 0.13);        // it hangs a little, as a thread does
        way.c2x = x1 - dx * 0.36; way.c2y = y1 + Math.min(40, dx * 0.05);
      } else {                                         // down to the gap between the two buttons, and on to the top edge of the card
        x1 = geo.gapX; y1 = geo.gapY;
        dy = y1 - y0;
        if (dy < 24) return;
        way.c1x = x0; way.c1y = y0 + dy * 0.5;
        way.c2x = x1; way.c2y = y1 - dy * 0.5;
      }
      // Start at the ring around the dot, not in the middle of it.
      len = Math.sqrt((way.c1x - x0) * (way.c1x - x0) + (way.c1y - y0) * (way.c1y - y0)) || 1;
      way.x0 = x0 + (way.c1x - x0) / len * gap; way.y0 = y0 + (way.c1y - y0) / len * gap;
      way.x1 = x1; way.y1 = y1;
      for (i = 0; i < way.n; i++) {
        t = i / (way.n - 1); u = 1 - t;
        way.x[i] = u * u * u * way.x0 + 3 * u * u * t * way.c1x + 3 * u * t * t * way.c2x + t * t * t * x1 - geo.x;
        way.y[i] = u * u * u * way.y0 + 3 * u * u * t * way.c1y + 3 * u * t * t * way.c2y + t * t * t * y1 - geo.y;
      }
      way.on = true;
    }
    function placeLead() {
      if (!lead || !leadPath) return;
      if (!way.on) { hideLead(); return; }
      var end = way.down && geo.t > way.y1 ? geo.t : way.y1;      // below the gap the thread drops straight to the card
      var d = 'M' + way.x0.toFixed(1) + ' ' + way.y0.toFixed(1) + 'C' + way.c1x.toFixed(1) + ' ' + way.c1y.toFixed(1) + ' ' + way.c2x.toFixed(1) + ' ' + way.c2y.toFixed(1) + ' ' + way.x1.toFixed(1) + ' ' + way.y1.toFixed(1) +
        (end > way.y1 ? 'L' + way.x1.toFixed(1) + ' ' + end.toFixed(1) : '');
      if (d !== leadShown.d) {
        leadShown.d = d;
        leadPath.setAttribute('d', d);
        if (leadKnot) { leadKnot.setAttribute('cx', way.x1.toFixed(1)); leadKnot.setAttribute('cy', end.toFixed(1)); }
      }
      if (!leadShown.on) {
        leadShown.on = true;
        lead.classList.add('gaia-is-on');
        if (leadShown.fresh && !reduced && leadPath.animate) {      // the thread is spun from the dot to the card
          leadPath.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 520, easing: 'cubic-bezier(0.22, 0.8, 0.26, 1)' });
          if (leadKnot && leadKnot.animate) leadKnot.animate([{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], { duration: 520 });
        }
        leadShown.fresh = false;
      }
    }
    function hideLead() {
      if (leadShown.on) { leadShown.on = false; lead.classList.remove('gaia-is-on'); }
    }

    /* ====================================================================
       Globe 14. One animation loop. It runs only while something is changing.
       ==================================================================== */
    var raf = 0, last = 0;
    var speed = 360 / (SET.turnSeconds * 1000);        // degrees per millisecond

    function frame(now) {
      raf = 0;
      var dt = last ? Math.min(now - last, 64) : 16;
      last = now;
      var live = moving();

      if (ease) {
        stepEase(now);
      } else if (turningNow()) {
        view.lon = wrapLon(view.lon - speed * dt);     // the Earth turns to the east
        view.lat += (SET.restTilt - view.lat) * (1 - Math.exp(-dt / 10000));  // and slowly rights itself
      }
      stepZoom(now);
      if (live) {
        if (!weave.on && !weave.done) startWeave();
        clock += dt;
        if (!weave.done && clock - weave.t0 > SET.weaveMs + SET.weaveSpread) weave.done = true;
        stepLights();
      }
      var settling = stepFades(dt);

      draw();

      // A turn can carry a dot away from under a mouse that did not move.
      if (hover >= 0 && !drag) {
        var h = people[hover];
        if (h.r <= 0 || Math.hypot(h.x - pointer.x, h.y - pointer.y) > reach('mouse') + 4) setHover(-1);
      }

      if (ease || zoomEase || settling || turningNow() || (live && lightsBusy())) raf = requestAnimationFrame(frame);
      else last = 0;
    }
    function wake() { if (!raf) raf = requestAnimationFrame(frame); }

    /* The first time the globe is seen, the net is spun: threads grow out from the people in the
       middle of the view, and the rest follow, round to the far side. */
    function startWeave() {
      var v = toVector(view.lat, view.lon), far = 0.0001, i, a, b, d, e;
      weave.on = true; weave.t0 = clock;
      for (i = 0; i < threads.length; i++) {             // each thread starts at whichever of its two people is nearer to the middle of the view
        a = people[threads[i].a].v; b = people[threads[i].b].v;
        d = Math.acos(clamp(a[0] * v[0] + a[1] * v[1] + a[2] * v[2], -1, 1));
        e = Math.acos(clamp(b[0] * v[0] + b[1] * v[1] + b[2] * v[2], -1, 1));
        threads[i].back = e < d;
        threads[i].delay = Math.min(d, e); if (threads[i].delay > far) far = threads[i].delay;
      }
      for (i = 0; i < threads.length; i++) threads[i].delay = threads[i].delay / far * SET.weaveSpread;
    }

    // A turn to a chosen place goes by the clock, not by counting frames,
    // so it always ends on time and in the right place, however few frames were drawn.
    function inOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }      // slow, fast, slow
    function stepEase(now) {
      if (!ease) return;
      var t = clamp((now - ease.t0) / SET.easeMs, 0, 1), k = inOut(t);
      view.lat = ease.lat0 + (ease.lat1 - ease.lat0) * k;
      view.lon = wrapLon(ease.lon0 + ease.dLon * k);
      if (t >= 1) ease = null;
    }
    // The same for the zoom: the Earth comes closer when a place is chosen, and steps back when it is let go.
    function stepZoom(now) {
      if (!zoomEase) return;
      var t = clamp((now - zoomEase.t0) / SET.easeMs, 0, 1);
      zoom = zoomEase.from + (zoomEase.to - zoomEase.from) * inOut(t);
      if (t >= 1) { zoom = zoomEase.to; zoomEase = null; }
    }
    function zoomTo(z) {
      if (Math.abs(z - (zoomEase ? zoomEase.to : zoom)) < 0.0005) return;
      if (reduced || !size) { zoom = z; zoomEase = null; }       // reduced motion: no easing, the Earth is simply there
      else zoomEase = { t0: performance.now(), from: zoom, to: z };
      wake();
    }

    /* ====================================================================
       Globe 15. Turning, choosing, letting go
       ==================================================================== */
    function rotateTo(lat, lon, instant) {
      lat = clamp(+lat || 0, -SET.maxTilt, SET.maxTilt);
      lon = wrapLon(+lon || 0);
      var dLon = wrapLon(lon - view.lon);              // the short way round
      var near = Math.abs(dLon) < 0.5 && Math.abs(lat - view.lat) < 0.5;
      if (instant || near || reduced) {         // reduced motion: no easing, the globe is simply there
        ease = null;
        view.lat = lat; view.lon = lon;
      } else {
        ease = { t0: performance.now(), lat0: view.lat, lat1: lat, lon0: view.lon, dLon: dLon };
      }
      wake();
    }

    function syncButtons() {
      places.forEach(function (place, i) {
        place.button.setAttribute('aria-pressed', chosen && chosen.place === i ? 'true' : 'false');
      });
      var still = !spinning();
      var word = spinButton.getAttribute(still ? 'data-play' : 'data-pause') || (still ? 'Play' : 'Pause');
      if (spinButton.textContent !== word) { spinButton.textContent = word; measureSpin(); }
    }

    // Choose a place (and, when a dot was tapped, that one person in it).
    function choose(place, dot) {
      var samePlace = chosen !== null && chosen.place === place;
      chosen = { place: place, dot: dot === undefined ? -1 : dot };
      roof = -1e9;
      syncButtons(); syncLabel(); syncCard();
      wantGlow(); queueLights();
      if (!samePlace) { leadShown.fresh = true; hideLead(); }
      measureLead();
      zoomTo(SET.zoomIn);
      if (samePlace) wake();                           // another person of the place that is already facing us
      else rotateTo(places[place].lat, places[place].lon, false);
    }
    function letGo() {
      if (!chosen) return;
      chosen = null;
      syncButtons(); syncLabel(); syncCard();
      wantGlow(); send.length = 0;
      hideLead(); geo.ok = false;
      nextLight = clock + 600;                         // the lights of the whole net take up again, after a moment
      zoomTo(1);
      wake();
    }
    // Pause and Play. Play also lets go of a chosen place.
    function play(on) {
      paused = !on;
      if (on && chosen) { chosen = null; send.length = 0; hideLead(); geo.ok = false; zoomTo(1); }
      if (paused) { weave.done = true; lights.length = 0; flares.length = 0; send.length = 0; }   // stillness is complete: no half-spun net, no light caught in mid-air
      syncButtons(); syncLabel(); syncCard();
      wantGlow();
      wake();
    }
    // Previous place (-1) and Next place (+1). With no place chosen, the first step goes to the
    // nearest place in that direction from the middle of the globe as it faces the reader now.
    function step(dir) {
      var at = -1, i, d, best = 1e9;
      if (chosen) at = round.indexOf(chosen.place) + dir;
      else {
        for (i = 0; i < round.length; i++) {
          d = wrapLon(places[round[i]].lon - view.lon) * dir;
          if (d < 0) d += 360;
          if (d < best) { best = d; at = i; }
        }
      }
      choose(round[(at + round.length) % round.length]);
    }
    // The same, for the site. It may always stop the globe, but it may not start it for a
    // reader who asked their system for less motion: only that reader's own press of Play may.
    function setSpin(on) {
      if (on && reduced) return;
      play(!!on);
    }
    function setHover(i) {
      if (i === hover) return;
      hover = i;
      globe.classList.toggle('gaia-is-over-dot', i >= 0);
      syncLabel();
      wantGlow();
      wake();
    }

    /* ====================================================================
       Globe 16. Pointer: drag to turn, hover or tap a dot
       ==================================================================== */
    function reach(kind) { return kind === 'touch' ? 24 : Math.max(personDot + 6, 12); }

    // Visible dots within reach of a point, nearest first.
    function dotsNear(x, y, within) {
      var found = [];
      people.forEach(function (p, i) {
        if (p.r < 1) return;
        var d = Math.hypot(p.x - x, p.y - y);
        if (d <= within) found.push({ i: i, d: d });
      });
      found.sort(function (a, b) { return a.d - b.d; });
      return found.map(function (f) { return f.i; });
    }

    function endDrag() {
      if (!drag) return;
      try { globe.releasePointerCapture(drag.id); } catch (e) { /* already released */ }
      drag = null;
      globe.classList.remove('gaia-is-dragging');
      wake();                                          // afterwards the globe carries on
    }

    var tap = null;                                    // { x, y, kind }: the pointer came up without having dragged; the click that follows deals with it
    globe.addEventListener('pointerdown', function (e) {
      tap = null;
      if (!e.isPrimary) { dropDrag(); return; }        // a second finger: the reader is zooming the page, not turning the globe
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var box = globe.getBoundingClientRect();
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lat: view.lat, lon: view.lon, moved: false, left: box.left, top: box.top };
      try { globe.setPointerCapture(e.pointerId); } catch (err) { /* not supported: dragging still works inside the globe */ }
    });

    globe.addEventListener('pointermove', function (e) {
      if (drag && e.pointerId === drag.id && e.pointerType === 'mouse' && e.buttons === 0) endDrag();   // the button was let go where we could not see it
      if (drag && e.pointerId === drag.id) {
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved) {
          if (Math.hypot(dx, dy) < 5) return;          // a small wobble is still a tap
          drag.moved = true; drag.x = e.clientX; drag.y = e.clientY; dx = dy = 0;
          ease = null;
          globe.classList.add('gaia-is-dragging');
          setHover(-1);
        }
        var perPx = DEG * (EYE - 1) / (R * zoom * LENS);   // the ground under the pointer follows the pointer (exactly so in the middle of the Earth)
        var tilt = drag.lat + dy * perPx;
        view.lon = wrapLon(drag.lon - dx * perPx);
        view.lat = clamp(tilt, -SET.maxTilt, SET.maxTilt);
        drag.y += (tilt - view.lat) / perPx;           // at the limit of the tilt, keep hold of the pointer: the way back answers at once
        wake();
        return;
      }
      if (e.pointerType === 'touch') return;           // a finger has no hover
      var box = globe.getBoundingClientRect();
      pointer.x = e.clientX - box.left; pointer.y = e.clientY - box.top;
      var near = dotsNear(pointer.x, pointer.y, reach('mouse'));
      setHover(near.length ? near[0] : -1);
    });

    globe.addEventListener('pointerup', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved) tap = { x: e.clientX - drag.left, y: e.clientY - drag.top, kind: e.pointerType };
      endDrag();
    });
    /* A tap or a click. On a dot: choose its place and name the person. On open sea or land: let go.
       This waits for the click, because choosing can move the page (reveal) and open the card over the globe. Done
       already when the finger lifts, the click that the browser sends a moment later, to the same spot on the
       screen, would land on whatever has come under the finger: Previous place, Next place or Close. */
    var tapBefore = { x: 0, y: 0, at: -1e9 };
    globe.addEventListener('click', function (e) {
      var twice = e.timeStamp - tapBefore.at < 500 && Math.abs(e.clientX - tapBefore.x) < 24 && Math.abs(e.clientY - tapBefore.y) < 24;
      tapBefore = { x: e.clientX, y: e.clientY, at: e.timeStamp };
      if (!tap) return;                                // the end of a drag
      var near = dotsNear(tap.x, tap.y, reach(tap.kind));
      tap = null;
      if (twice) return;                               // the second tap of a double tap: it must not put away what the first one has just opened
      if (!near.length) { letGo(); return; }
      var pick = near[0];
      if (chosen && chosen.dot >= 0) {
        var k = near.indexOf(chosen.dot);
        if (k >= 0 && near.length === 1) { letGo(); return; }        // the same dot again: let go
        if (k === 0) pick = near[1];                                 // a tap on the named dot again takes its nearest neighbor
      }
      choose(people[pick].place, pick);
      reveal(null);
    });
    // The gesture was not for the globe (the browser scrolls or zooms the page with it): put back what its first few px had turned.
    function dropDrag() {
      if (drag && drag.moved) { view.lat = drag.lat; view.lon = drag.lon; }
      endDrag();
    }
    globe.addEventListener('pointercancel', dropDrag);
    globe.addEventListener('lostpointercapture', endDrag);   // for example when another view is shown in the middle of a drag
    window.addEventListener('pointerup', function (e) { if (drag && e.pointerId === drag.id) endDrag(); });   // the button came up somewhere else
    globe.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') setHover(-1); });

    /* ====================================================================
       Globe 17. Buttons and keys
       ==================================================================== */
    places.forEach(function (place, i) {
      place.button.addEventListener('click', function () {
        if (chosen && chosen.place === i) letGo();     // choosing it again lets go
        else {
          choose(i);
          // Where the globe is not all in view: bring all of it back, so the place can be seen turning.
          var box = globe.getBoundingClientRect();
          if (!onScreen || box.top < 0 || box.bottom > window.innerHeight) bringBack();
        }
      });
    });
    // Bring the picture back into the window: the whole dial where the window is high enough for it, else the Earth.
    function bringBack() {
      var box = stage ? stage.getBoundingClientRect() : null;
      (box && box.height && box.height <= window.innerHeight ? stage : globe).scrollIntoView({ block: 'nearest' });
    }
    spinButton.addEventListener('click', function () { play(!spinning()); });
    if (prevButton) prevButton.addEventListener('click', function () { step(-1); reveal(prevButton); });
    if (nextButton) nextButton.addEventListener('click', function () { step(1); reveal(nextButton); });
    // Close. The button has just left the page, so the focus needs a new place: the globe, where the window shows all of it.
    // Else Next place, right above the card. Where that is out of the window too, the globe is brought back.
    function closeCard() {
      letGo();
      var to = !inWindow(globe) && nextButton && inWindow(nextButton) ? nextButton : globe;
      if (!inWindow(to)) bringBack();
      to.focus({ preventScroll: true });
    }
    function inWindow(el) {                            // all of it, with its focus ring (6px)
      var box = el.getBoundingClientRect();
      return box.height > 0 && box.top >= 6 && box.bottom <= window.innerHeight - 6;
    }
    if (cardClose) cardClose.addEventListener('click', closeCard);

    globe.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      ease = null;
      view.lon = wrapLon(view.lon + (e.key === 'ArrowRight' ? SET.keyStep : -SET.keyStep));   // right arrow: look further east
      wake();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !chosen || e.defaultPrevented || !root.getClientRects().length) return;   // not when Escape closed the menu, and not while the globe's view is hidden
      if (card && card.contains(document.activeElement)) closeCard(); else letGo();
    });

    /* ====================================================================
       Globe 18. Size, and when to rest
       ==================================================================== */
    /* Is the word Pause (or Play) standing on the wide ring? Then the ring is left open behind it.
       Measured when the size changes and when the word changes, never in a frame. */
    function measureSpin() {
      dialOpen = null;
      if (!size || !unit) return;
      var gb = globe.getBoundingClientRect(), sb = spinButton.getBoundingClientRect();
      if (!sb.width || !gb.width) return;
      var dx = sb.left + sb.width / 2 - (gb.left + gb.width / 2), dy = sb.top + sb.height / 2 - (gb.top + gb.height / 2);
      var ring = DIAL.orbit * unit, d = Math.sqrt(dx * dx + dy * dy);
      if (Math.abs(d - ring) > sb.height / 2) return;                 // it stands somewhere else
      dialOpen = { at: Math.atan2(dy, dx), half: Math.asin(Math.min(1, (sb.width / 2 + 5) / ring)) };
    }

    function resize() {
      var box = globe.getBoundingClientRect();
      var w = Math.round(box.width * 100) / 100;
      var side = stage ? stage.getBoundingClientRect().width : 0;     // the side of the dial
      if (!side) side = w / 0.72;
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      var full = 2 * Math.ceil(0.546 * side + 2);                     // the canvas holds the wide ring and the bodies on it
      // ...but it is never wider than the window: on a phone the wide ring runs off both sides of the screen.
      var mid = box.left + box.width / 2, room = Math.min(mid, document.documentElement.clientWidth - mid);
      var wide = w && room > w / 2 ? Math.min(full, 2 * Math.floor(room)) : full;
      if (w !== size || ratio !== dpr || full !== W || wide !== Wx) {
        size = w; R = w / 2; dpr = ratio; W = full; Wx = wide; unit = side / 1000;
        roof = -1e9;                                   // a new size, for example a phone turned on its side: where the window ended before says nothing now
        if (!size) return;                             // hidden (another view is showing)
        canvas.width = Math.round(Wx * dpr);
        canvas.height = Math.round(W * dpr);
        canvas.style.width = Wx + 'px'; canvas.style.height = W + 'px';
        buildLand();
        buildStamps();
      }
      if (!size) return;
      // The canvas is centered on the Earth and set on whole screen pixels, so the drawing stays sharp.
      var real = window.devicePixelRatio || 1, offX = (Wx - size) / 2, offY = (W - size) / 2;
      var wantX = box.left + window.pageXOffset - offX, wantY = box.top + window.pageYOffset - offY;
      var snapX = Math.round(wantX * real) / real - wantX, snapY = Math.round(wantY * real) / real - wantY;
      canvas.style.left = (snapX - offX) + 'px'; canvas.style.top = (snapY - offY) + 'px';
      ox = offX - snapX; oy = offY - snapY;
      // A screen too narrow to show the left side of the wide ring: the body that stands there moves to the lower right.
      moonLow = mid - DIAL.orbit * unit < 8;
      readLabelStyle();
      label.at = '';
      measureSpin();
      fitCard();
      measureLead(); leadShown.d = '';
      draw();
      wake();
    }
    if ('ResizeObserver' in window) {
      var watcher = new ResizeObserver(resize);
      watcher.observe(globe);
      if (card) watcher.observe(card);                 // the card opens, closes, or changes size: the thread to it is measured again
    } else {                                           // very old browsers: also measure again when the view changes
      window.addEventListener('hashchange', function () { setTimeout(resize, 0); });
    }
    window.addEventListener('resize', resize);         // the globe may keep its size while everything around it moves

    // Move only while the globe is on screen and the tab is in front.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[entries.length - 1].isIntersecting;
        if (onScreen) wake();
      }).observe(globe);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });

    // The reader turned "reduce motion" on while the page is open: whatever is under way is at its end at once, and
    // the globe stops, as if Pause had been pressed. Turned off again: it stays as it is until the reader presses Play.
    var onReduce = function () {
      reduced = reduce.matches;
      if (!reduced) return;
      stepEase(Infinity); stepZoom(Infinity);
      [leadPath, leadKnot].forEach(function (el) { if (el && el.getAnimations) el.getAnimations().forEach(function (a) { a.finish(); }); });
      play(false);
    };
    if (reduce.addEventListener) reduce.addEventListener('change', onReduce);
    else if (reduce.addListener) reduce.addListener(onReduce);

    // The label is measured with the web font, so measure again when it arrives.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { readLabelStyle(); label.at = ''; measureSpin(); measureLead(); leadShown.d = ''; wake(); });

    /* ====================================================================
       Globe 19. Start, and a small API for the site and for tests
       ==================================================================== */
    root.classList.add('gaia-on');                     // shows the globe and its buttons, and takes the list off the screen (see css/globe.css, part 11.8)
    if (paused) weave.done = true;                     // stillness asked for: the net is simply there
    syncButtons();
    syncCard();
    resize();

    root.gaia = {
      rotateTo: rotateTo,                              // rotateTo(lat, lon, instant)
      setSpin: setSpin,                                // setSpin(true | false): Play | Pause (see Globe 15)
      step: step,                                      // step(1 | -1): Next place | Previous place
      state: function () {
        var now = performance.now();
        stepEase(now); stepZoom(now);                  // so a turn in progress is reported where it is now
        return {
          lat: Math.round(view.lat * 100) / 100,
          lon: Math.round(view.lon * 100) / 100,
          spinning: spinning(),
          selected: chosen ? places[chosen.place].name : null,
          places: places.length,                       // the two numbers
          people: people.length,
          label: label.text,                           // extra, for tests
          marks: marks,                                // extra: land dots drawn on the near side in the last frame
          zoom: Math.round(zoom * 1000) / 1000,        // extra: how much larger than usual the Earth is drawn
          threads: threads.length,                     // extra: threads in the net
          lit: threads.filter(function (th) { return th.glow > 0.01; }).length,     // extra: threads that are lit up now
          lights: lights.length                        // extra: lights on their way now
        };
      }
    };
  }

  initGaia(document.querySelector('.gaia'));
})();
