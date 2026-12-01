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

  /* ---------- Pfotenspur: zwei Hunde folgen einem Duftfaden (nur breite Bildschirme) ---------- */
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

    // Duftspur: ein dünner Rauchfaden läuft der Pfote voraus und löst sich auf,
    // bevor die Pfote ihn erreicht. Zwei Hilfsfunktionen: Faden (Strecke) und Kringel (beim Schnuppern).
    const SVG = "http://www.w3.org/2000/svg";

    function rauchzug(d, leben, zeichnen) {
      const s = document.createElementNS(SVG, "svg");
      s.setAttribute("class", "rauch");
      const teile = [
        ["hof", 0.2],
        ["kern", zufall(0.45, 0.6)]
      ].map(([klasse, spitze]) => {
        const p = document.createElementNS(SVG, "path");
        p.setAttribute("class", klasse);
        p.setAttribute("d", d);
        p.setAttribute("pathLength", "1");
        p.style.strokeDasharray = "1 2";
        s.append(p);
        return [p, spitze];
      });
      ebene.append(s);
      teile.forEach(([p, spitze]) => {
        // der Faden wächst nach vorn ...
        p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
          duration: zeichnen,
          easing: "cubic-bezier(.3,.5,.4,1)",
          fill: "forwards"
        });
        // ... und verblasst, solange die Pfote noch hinterherläuft
        p.animate(
          [
            { opacity: 0 },
            { opacity: spitze, offset: 0.2 },
            { opacity: spitze * 0.75, offset: 0.55 },
            { opacity: 0 }
          ],
          { duration: leben }
        );
      });
      s.animate(
        [{ transform: "translate(0,0)" }, { transform: `translate(${zufall(-8, 8)}px,${zufall(-12, 2)}px)` }],
        { duration: leben, easing: "linear" }
      ).onfinish = () => s.remove();
    }

    // sanft geschwungenes Stück zwischen b und c (a und d geben die Richtung vor)
    function faden(a, b, c, d, leben, zeichnen) {
      const dx = c.x - b.x;
      const dy = c.y - b.y;
      const l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l;
      const ny = dx / l;
      const w1 = zufall(5, 13) * (Math.random() < 0.5 ? -1 : 1);
      const w2 = -w1 * zufall(0.5, 1);
      const x1 = b.x + (c.x - a.x) / 6 + nx * w1;
      const y1 = b.y + (c.y - a.y) / 6 + ny * w1;
      const x2 = c.x - (d.x - b.x) / 6 + nx * w2;
      const y2 = c.y - (d.y - b.y) / 6 + ny * w2;
      rauchzug(`M${b.x} ${b.y}C${x1} ${y1} ${x2} ${y2} ${c.x} ${c.y}`, leben, zeichnen);
    }

    // kleiner Rauchkringel: unten ein ruhiger Faden, der oben ins Schlingern kommt und sich einrollt
    function kringel(x, y) {
      const pt = [];
      const phase = zufall(0, 6.28);
      const vorz = Math.random() < 0.5 ? 1 : -1;
      const A = zufall(11, 16);
      const hoehe = zufall(42, 58);
      for (let i = 0; i <= 28; i++) {
        const t = i / 28;
        const amp = A * Math.pow(t, 1.4);
        const wink = phase + vorz * t * 6.28 * 1.7;
        pt.push([x + amp * Math.sin(wink), y + 12 - hoehe * t + amp * 0.95 * Math.cos(wink)]);
      }
      let d = `M${pt[0][0]} ${pt[0][1]}`;
      for (let i = 1; i < pt.length - 1; i++) {
        d += `Q${pt[i][0]} ${pt[i][1]} ${(pt[i][0] + pt[i + 1][0]) / 2} ${(pt[i][1] + pt[i + 1][1]) / 2}`;
      }
      rauchzug(d, zufall(1700, 2500), zufall(900, 1300));
    }

    function pfote(p, fuss) {
      const f = vorlage.content.firstChild.cloneNode(true);
      // links/rechts neben der Laufrichtung, leicht unregelmässig
      const v = fuss * 9;
      f.style.left = p.x + Math.cos(p.h) * v + zufall(-3, 3) + "px";
      f.style.top = p.y + Math.sin(p.h) * v + zufall(-3, 3) + "px";
      ebene.append(f);
      const dauer = zufall(5000, 7000);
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
        // schnelle Phasen = etwas längere Schritte
        const laenge = 46 + ((0.7 - w.tempo) / 0.48) * 20 + zufall(-5, 5);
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
          tempo: zufall(0.3, 0.5),
          fuss: Math.random() < 0.5 ? 1 : -1,
          seit: 0,
          q: []
        };
        while (w.q.length < 6) w.q.push(neuerPunkt());
        schritt();
      };

      // Kurzes Verharren: der Duft kreiselt an einer Stelle, dann geht es eifrig weiter
      const schnuppern = (p, ort) => {
        const dauer = zufall(1400, 3200);
        let a = zufall(0, 6.28);
        for (let t = 0; t < dauer - 600; t += 700) {
          warte(t + zufall(0, 120), () => {
            a += zufall(0.9, 1.5);
            const r = zufall(12, 30);
            kringel(ort.x + Math.cos(a) * r * 0.5, ort.y + Math.sin(a) * r * 0.5);
          });
        }
        if (Math.random() < 0.5) {
          warte(dauer * 0.55, () => {
            w.fuss = -w.fuss;
            pfote({ x: p.x + (ort.x - p.x) * 0.3, y: p.y + (ort.y - p.y) * 0.3, h: p.h + zufall(-0.3, 0.3) }, w.fuss);
          });
        }
        warte(dauer, () => {
          w.tempo = zufall(0.22, 0.32);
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

        // Der Rauchfaden wächst vier Schritte voraus und ist weg, bevor die Pfote dort ankommt
        const q = w.q;
        const takt = w.tempo * 1000;
        faden(q[2], q[3], q[4], q[5], Math.max(700, takt * 3.4), Math.max(260, takt * 1.05));

        // Tempo schwankt sanft, ab und zu ein Ruck
        w.tempo = klemme(w.tempo + zufall(-0.07, 0.07), 0.22, 0.7);
        if (Math.random() < 0.08) w.tempo = zufall(0.22, 0.7);
        w.seit++;

        if (w.seit > 4 && Math.random() < 0.14) {
          w.seit = 0;
          return schnuppern(p, q[1]);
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