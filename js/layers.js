/* ==========================================================================
   GenGaia: js/layers.js
   Home: the four circles of the logo, on the right of the intro. Point at a circle or its name
   (or choose it with a tap or the keyboard) to read what it means. The point where all four circles
   touch can be chosen in the same ways.
   The words and the drawing are in index.html (the section with id="layers"). The look is in css/layers.css.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- The four circles of the logo ---------- */
  function initLayers(root) {
    // Careful: inside this function "root" is the section of the four circles (#layers), not <html>.
    if (!root || root.layers) return;                 // nothing to do, or already done

    const all = (selector) => Array.from(root.querySelectorAll(selector));
    const keyBox = root.querySelector('.layers__keys');
    const keys   = all('.layers__key');               // the name buttons: Individual, Humanity, Living World, Planet, Shared Point
    const rings  = all('.layers__figure .layers__ring');   // the four circles of the large drawing
    const panels = all('.layers__panel');             // the five texts
    if (!keyBox || !keys.length || !panels.length) return;

    const names = keys.map((key) => key.dataset.layer);    // ['self', 'community', 'world', 'planet', 'point']: the names the code uses
    let chosen = null;
    let timer = 0;                                    // the wait before pointing counts (part 3)

    /* --- 1. Say what these elements are, for screen readers --- */
    keyBox.setAttribute('role', 'tablist');
    keyBox.setAttribute('aria-orientation', 'vertical');   // the names are stacked, so Up and Down are the natural keys
    keys.forEach((key) => {
      const panel = panels.find((p) => p.dataset.layer === key.dataset.layer);
      key.setAttribute('role', 'tab');
      if (!panel) return;
      key.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', key.id);
      panel.setAttribute('tabindex', '0');            // so a keyboard reader can step into the text
    });

    /* --- 2. Choose one circle, or the shared point --- */
    // The shared point has no circle of its own. When it is chosen, data-layer="point" on the section
    // makes all four circles show their color (css/layers.css).
    function choose(name, moveFocus) {
      if (!names.includes(name)) return;
      clearTimeout(timer);
      chosen = name;
      root.dataset.layer = name;
      keys.forEach((key) => {
        const on = key.dataset.layer === name;
        key.classList.toggle('is-chosen', on);
        key.setAttribute('aria-selected', on ? 'true' : 'false');
        key.tabIndex = on ? 0 : -1;                   // only the chosen name is a Tab stop
        if (on && moveFocus) key.focus();
      });
      rings.forEach((ring) => ring.classList.toggle('is-chosen', ring.dataset.layer === name));
      panels.forEach((panel) => panel.classList.toggle('is-chosen', panel.dataset.layer === name));
    }

    /* --- 3. Pointing at a circle, a name or the shared point chooses it (mouse only).
              It stays chosen when the mouse leaves. --- */
    // Three things look like pointing and are not:
    //   The mouse only passes. On its way down to the text it crosses other circles and names.
    //     So pointing counts when the mouse has been on the same circle for a moment (DWELL).
    //   The reader has clicked and now moves down to read. A click holds its choice until the mouse has reached
    //     the text, or has left this part of the page and comes back (held). Another click always works.
    //   The page scrolls under a mouse that rests. The browser then also reports "the mouse entered a circle",
    //     but with the very position of the last real movement: that is how it is told apart (rested).
    //     That circle is remembered (under) and counts as soon as the mouse really moves on it.
    const DWELL = 120;                                // milliseconds
    let held = false;
    let under = null;
    let restX = null, restY = null;                   // where the mouse was when it last moved
    const rested = (event) => event.clientX === restX && event.clientY === restY;
    document.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'mouse') { restX = event.clientX; restY = event.clientY; }
    }, { passive: true });   // this runs after the listeners below, so they still see the position before the move

    const pointAt = (el) => {
      under = null;
      clearTimeout(timer);
      timer = setTimeout(() => choose(el.dataset.layer, false), DWELL);
    };
    [root, panels[0].parentElement].forEach((el) => el.addEventListener('pointerenter', () => { held = false; }));   // the whole part, and the box of the texts

    const linked = keys.concat(rings);
    linked.forEach((el) => {
      el.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse' || held) return;
        if (rested(event)) under = el;                // the page moved, not the mouse
        else pointAt(el);
      });
      el.addEventListener('pointermove', (event) => {
        if (under === el && event.pointerType === 'mouse' && !held && !rested(event)) pointAt(el);
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        clearTimeout(timer);
        if (under === el) under = null;
      });
    });

    /* --- 4. Taps, clicks and keys --- */
    linked.forEach((el) => el.addEventListener('click', () => { held = true; choose(el.dataset.layer, false); }));

    keyBox.addEventListener('keydown', (event) => {
      const at = names.indexOf(chosen);
      let to;
      switch (event.key) {
        case 'ArrowUp':   case 'ArrowRight': to = (at + 1) % names.length; break;                 // up the figure: one circle outward. After Planet comes the shared point
        case 'ArrowDown': case 'ArrowLeft':  to = (at - 1 + names.length) % names.length; break;  // down the figure: one circle inward. Under Individual lies the shared point
        case 'Home': to = 0; break;                   // the innermost circle
        case 'End':  to = names.length - 1; break;    // the shared point
        default: return;                              // every other key keeps its usual job
      }
      event.preventDefault();                         // do not scroll the page as well
      choose(names[to], true);
    });

    /* --- 5. Start --- */
    root.classList.add('is-live');
    choose(names.includes(root.dataset.layer) ? root.dataset.layer : names[0], false);

    /* --- 6. A small handle for tests --- */
    root.layers = {
      choose: (name) => choose(name, false),
      state: () => ({ chosen: chosen })
    };
  }

  initLayers(document.getElementById('layers'));
})();
