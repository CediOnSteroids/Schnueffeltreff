(() => {
  "use strict";

  const seiten = [
    ["index.html", "Home"],
    ["aktuelles.html", "Aktuelles"],
    ["angebot.html", "Angebot"],
    ["ueber-uns.html", "Über uns"],
    ["kontakt.html", "Kontakt"]
  ];

  let aktuell = location.pathname.split("/").pop() || "index.html";
  if (!aktuell.includes(".")) aktuell += ".html";

  // Name des Abschnitts kommt aus dem Seitentitel ("Angebot – Name des Treffs")
  const abschnittName = document.title.split(" – ")[0];

  const el = (tag, klasse, attrs = {}) => {
    const e = document.createElement(tag);
    if (klasse) e.className = klasse;
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
    return e;
  };

  /* ---------- Kopfleiste: Abschnitt links, Menü rechts ---------- */
  const kopf = el("header", "kopf");

  const abschnitt = el("div", "abschnitt", { "aria-hidden": "true" });
  abschnitt.textContent = abschnittName;

  const wrapper = el("div", "menu-wrapper");

  const btn = el("button", "menu-btn", {
    type: "button",
    "aria-label": "Menü öffnen",
    "aria-expanded": "false",
    "aria-controls": "menu"
  });
  btn.innerHTML = "<span></span><span></span><span></span>";

  const nav = el("nav", "", { id: "menu", "aria-label": "Hauptmenü" });
  nav.innerHTML = seiten
    .map(
      ([url, text], i) =>
        `<a href="${url}" style="--i:${i}"${url === aktuell ? ' aria-current="page"' : ""}>${text}</a>`
    )
    .join("");

  wrapper.append(btn, nav);
  kopf.append(abschnitt, wrapper);
  document.body.prepend(kopf);

  const istOffen = () => nav.classList.contains("offen");

  function schalte(an, fokusZurueck = false) {
    nav.classList.toggle("offen", an);
    btn.setAttribute("aria-expanded", String(an));
    btn.setAttribute("aria-label", an ? "Menü schliessen" : "Menü öffnen");
    if (!an && fokusZurueck) btn.focus();
  }

  btn.addEventListener("click", () => schalte(!istOffen()));

  document.addEventListener("click", (e) => {
    if (istOffen() && !wrapper.contains(e.target)) schalte(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && istOffen()) schalte(false, true);
  });

  // Hairline unter der Kopfleiste erst, wenn gescrollt wurde
  let wartet = false;
  const pruefeScroll = () => {
    kopf.classList.toggle("gescrollt", window.scrollY > 8);
    wartet = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!wartet) {
        wartet = true;
        requestAnimationFrame(pruefeScroll);
      }
    },
    { passive: true }
  );
  pruefeScroll();

  /* ---------- Einblenden beim Laden und Scrollen ---------- */
  const ziele = document.querySelectorAll(
    "main > :not(.hero):not(.grid), .hero > *, .grid > *"
  );

  /* ---------- Pfotenspur: zwei Hunde folgen einer Duftwolke (nur breite Bildschirme) ---------- */
  function starteSpur() {
    const mq = matchMedia("(min-width: 78rem) and (prefers-reduced-motion: no-preference)");
    const hauptteil = document.querySelector("main");
    if (!hauptteil || !Element.prototype.animate) return;

    const ebene = el("div", "spur", { "aria-hidden": "true" });
    document.body.append(ebene);

    const vorlage = document.createElement("template");
    vorlage.innerHTML =
      '<svg class="pfote" viewBox="-28 -30 56 58"><path d="M0 -2C-9 -2 -17 8 -17 16C-17 23 -11 26 -6 25C-3 24.5 -2 24 0 24C2 24 3 24.5 6 25C11 26 17 23 17 16C17 8 9 -2 0 -2Z"/>' +
      '<ellipse cx="-21" cy="-8" rx="6.5" ry="9" transform="rotate(-20 -21 -8)"/>' +
      '<ellipse cx="-8" cy="-20" rx="6.5" ry="9.5" transform="rotate(-6 -8 -20)"/>' +
      '<ellipse cx="8" cy="-20" rx="6.5" ry="9.5" transform="rotate(6 8 -20)"/>' +
      '<ellipse cx="21" cy="-8" rx="6.5" ry="9" transform="rotate(20 21 -8)"/></svg>';

    const zufall = (a, b) => a + Math.random() * (b - a);
    const klemme = (v, a, b) => Math.min(b, Math.max(a, v));
    let generation = 0;

    function duft(x, y, groesse) {
      const d = el("i", "duft");
      d.style.cssText = `left:${x}px;top:${y}px;width:${groesse}px;height:${groesse * zufall(0.6, 1)}px`;
      ebene.append(d);
      const dauer = zufall(4500, 8000);
      const spitze = zufall(0.1, 0.19);
      const dreh = zufall(-40, 40);
      const dx = zufall(-35, 35);
      const dy = zufall(-45, 10);
      d.animate(
        [
          { opacity: 0, transform: `translate(-50%,-50%) rotate(${dreh}deg) scale(.45)` },
          { opacity: spitze, offset: 0.22 },
          { opacity: spitze * 0.55, offset: 0.6 },
          {
            opacity: 0,
            transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) rotate(${dreh + zufall(-30, 30)}deg) scale(${zufall(1.5, 2)})`
          }
        ],
        { duration: dauer, easing: "ease-out" }
      ).onfinish = () => d.remove();
    }

    function pfote(p, fuss) {
      const f = vorlage.content.firstChild.cloneNode(true);
      // links/rechts neben der Laufrichtung, leicht unregelmässig
      const v = fuss * 12;
      f.style.left = p.x + Math.cos(p.h) * v + zufall(-3, 3) + "px";
      f.style.top = p.y + Math.sin(p.h) * v + zufall(-3, 3) + "px";
      ebene.append(f);
      const dauer = zufall(7000, 9500);
      const gr = zufall(0.9, 1.1);
      const basis = `translate(-50%,-50%) rotate(${(p.h * 180) / Math.PI + zufall(-6, 6)}deg)`;
      f.animate(
        [
          { opacity: 0, transform: `${basis} scale(${gr * 0.6})`, easing: "ease-out" },
          { opacity: 0.18, transform: `${basis} scale(${gr * 1.1})`, offset: 160 / dauer },
          { opacity: 0.15, transform: `${basis} scale(${gr})`, offset: 420 / dauer },
          { opacity: 0, transform: `${basis} scale(${gr})` }
        ],
        { duration: dauer }
      ).onfinish = () => f.remove();
    }

    function hund(seite, id, verzoegerung) {
      const runter = seite < 0; // links läuft nach unten, rechts nach oben
      const richtung = runter ? 1 : -1;
      const basis = runter ? Math.PI : 0;
      let w;

      const warte = (ms, f) => setTimeout(() => id === generation && f(), ms);

      // freier Streifen neben dem Inhalt
      const streifen = () => {
        const r = hauptteil.getBoundingClientRect();
        const von = seite < 0 ? 0 : r.right;
        const bis = seite < 0 ? r.left : document.documentElement.clientWidth;
        return { cx: (von + bis) / 2, A: Math.min(46, (bis - von - 70) / 2) };
      };

      // nächster Punkt der Spur: Kurs driftet zufällig, wird sanft zur Streifenmitte gezogen
      const neuerPunkt = () => {
        const { cx, A } = streifen();
        w.dev += (Math.random() - 0.5) * 0.34 - w.dev * 0.12 + richtung * ((w.x - cx) / A) * 0.2;
        w.dev = klemme(w.dev, -0.62, 0.62);
        const h = basis + w.dev;
        // schnelle Phasen = längere Schritte
        const laenge = 55 + ((1 - w.tempo) / 0.68) * 40 + zufall(-6, 6);
        w.x = klemme(w.x + Math.sin(h) * laenge, cx - A * 1.25, cx + A * 1.25);
        w.y -= Math.cos(h) * laenge;
        return { x: w.x, y: w.y, h };
      };

      const start = () => {
        const { cx, A } = streifen();
        if (A < 10) return warte(3000, start);
        w = {
          x: cx + zufall(-A, A) * 0.5,
          y: runter ? -30 : innerHeight + 30,
          dev: zufall(-0.2, 0.2),
          tempo: zufall(0.45, 0.8),
          fuss: Math.random() < 0.5 ? 1 : -1,
          seit: 0,
          q: []
        };
        while (w.q.length < 4) w.q.push(neuerPunkt());
        schritt();
      };

      // Kurzes Verharren: der Duft kreiselt an einer Stelle, dann geht es eifrig weiter
      const schnuppern = (p, ort) => {
        const dauer = zufall(1600, 3800);
        let a = zufall(0, 6.28);
        for (let t = 0; t < dauer; t += 520) {
          warte(t + zufall(0, 120), () => {
            a += zufall(0.9, 1.5);
            const r = zufall(12, 30);
            duft(ort.x + Math.cos(a) * r, ort.y + Math.sin(a) * r, zufall(45, 95));
          });
        }
        if (Math.random() < 0.5) {
          warte(dauer * 0.55, () => {
            w.fuss = -w.fuss;
            pfote({ x: p.x + (ort.x - p.x) * 0.3, y: p.y + (ort.y - p.y) * 0.3, h: p.h + zufall(-0.3, 0.3) }, w.fuss);
          });
        }
        warte(dauer, () => {
          w.tempo = zufall(0.32, 0.5);
          schritt();
        });
      };

      const schritt = () => {
        if (document.hidden) return warte(1000, schritt);

        const p = w.q.shift();
        w.q.push(neuerPunkt());
        const draussen = runter ? p.y > innerHeight + 60 : p.y < -60;
        if (draussen) return warte(zufall(5000, 12000), start);

        w.fuss = -w.fuss;
        pfote(p, w.fuss);

        // Duft liegt zwei Schritte voraus, ein wenig bleibt hinter der Pfote hängen
        const ort = w.q[1];
        duft(ort.x + zufall(-10, 10), ort.y + zufall(-10, 10), zufall(55, 110));
        if (Math.random() < 0.6) duft(w.q[0].x + zufall(-14, 14), w.q[0].y + zufall(-14, 14), zufall(40, 80));

        // Tempo schwankt sanft, ab und zu ein Ruck
        w.tempo = klemme(w.tempo + zufall(-0.11, 0.11), 0.32, 1);
        if (Math.random() < 0.08) w.tempo = zufall(0.32, 1);
        w.seit++;

        if (w.seit > 4 && Math.random() < 0.14) {
          w.seit = 0;
          return schnuppern(p, ort);
        }
        warte(w.tempo * 1000 * zufall(0.85, 1.15), schritt);
      };

      warte(verzoegerung, start);
    }

    const fahre = () => {
      const id = ++generation;
      ebene.replaceChildren();
      if (!mq.matches) return;
      hund(-1, id, 700);
      hund(1, id, zufall(5000, 9000));
    };
    mq.addEventListener("change", fahre);
    fahre();
  }

  function starteEinblenden() {
    starteSpur();
    if (!("IntersectionObserver" in window)) {
      ziele.forEach((z) => z.classList.add("sichtbar"));
      return;
    }
    const beobachter = new IntersectionObserver(
      (eintraege) => {
        // Elemente, die gleichzeitig erscheinen, leicht versetzt einblenden
        let n = 0;
        eintraege
          .filter((e) => e.isIntersecting)
          .forEach((e) => {
            e.target.style.setProperty("--d", Math.min(n++, 6) * 80 + "ms");
            e.target.classList.add("sichtbar");
            beobachter.unobserve(e.target);
          });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );
    ziele.forEach((z) => beobachter.observe(z));
  }

  /* ---------- Start-Animation nur einmal pro Sitzung ---------- */
  const splash = document.getElementById("splash");
  const splashLaeuft =
    splash &&
    !document.documentElement.classList.contains("kein-splash") &&
    getComputedStyle(splash).display !== "none";

  try {
    sessionStorage.setItem("splash", "1");
  } catch (_) {}

  if (splashLaeuft) {
    let gestartet = false;
    const los = () => {
      if (gestartet) return;
      gestartet = true;
      splash.remove();
      starteEinblenden();
    };
    splash.addEventListener("animationend", (e) => {
      if (e.target === splash && e.animationName === "weg") los();
    });
    setTimeout(los, 3500); // Sicherheitsnetz
  } else {
    splash?.remove();
    starteEinblenden();
  }

  /* ---------- Kontaktdaten erst nach Klick zusammensetzen (Schutz vor Bots) ---------- */
  document.querySelectorAll(".zeige").forEach((b) =>
    b.addEventListener("click", () => {
      const mail = b.dataset.u + "@" + b.dataset.d;
      const tel = b.dataset.t.split("|").join(" ");

      const p = el("p", "kontakt-daten");
      const a = el("a", "", { href: "mailto:" + mail });
      a.textContent = mail;
      const c = el("a", "", { href: "tel:" + tel.replace(/ /g, "") });
      c.textContent = tel;
      p.append(a, document.createElement("br"), c);

      b.replaceWith(p);
      a.focus({ preventScroll: true });
    })
  );
})();