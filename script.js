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

    // Dünner Rauchfaden wie bei einer ausgeblasenen Kerze: unten fast gerade, nach oben hin
    // immer stärker verwirbelt. Ein kurzes Stück des Fadens wandert nach oben und löst sich auf.
    const SVG = "http://www.w3.org/2000/svg";
    let rauchNr = 0;
    function rauch(x, y, kraus = 1) {
      const hoehe = zufall(75, 145);
      const n = 16;
      const phase = zufall(0, 6.28);
      const freq = zufall(1.3, 2.1);
      const wind = zufall(-30, 30);
      const A = zufall(7, 14) * kraus;
      const pt = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const amp = A * t * t * (1 + t);
        const wink = phase + freq * 6.28 * t + t * t * 2;
        pt.push([amp * Math.sin(wink) + wind * t * t, -hoehe * t + amp * 0.3 * Math.cos(wink)]);
      }
      let d = `M${pt[0][0]} ${pt[0][1]}`;
      for (let i = 1; i < n; i++) {
        const mx = (pt[i][0] + pt[i + 1][0]) / 2;
        const my = (pt[i][1] + pt[i + 1][1]) / 2;
        d += `Q${pt[i][0]} ${pt[i][1]} ${mx} ${my}`;
      }
      d += `L${pt[n][0]} ${pt[n][1]}`;

      const s = document.createElementNS(SVG, "svg");
      s.setAttribute("class", "rauch");
      s.style.left = x + "px";
      s.style.top = y + "px";
      const dauer = zufall(3200, 5200);
      const laenge = zufall(0.6, 0.85); // sichtbares Stück des Fadens
      // Der Faden ist unten am kräftigsten und verliert nach oben hin an Farbe
      const verlauf = document.createElementNS(SVG, "linearGradient");
      const gid = "rauch" + ++rauchNr;
      verlauf.setAttribute("id", gid);
      verlauf.setAttribute("gradientUnits", "userSpaceOnUse");
      verlauf.setAttribute("x1", "0");
      verlauf.setAttribute("y1", "0");
      verlauf.setAttribute("x2", "0");
      verlauf.setAttribute("y2", String(-hoehe));
      [[0, 1], [0.5, 0.6], [1, 0]].forEach(([o, a]) => {
        const stopp = document.createElementNS(SVG, "stop");
        stopp.setAttribute("offset", String(o));
        stopp.setAttribute("style", `stop-color:var(--accent);stop-opacity:${a}`);
        verlauf.append(stopp);
      });
      const defs = document.createElementNS(SVG, "defs");
      defs.append(verlauf);
      s.append(defs);

      const teile = [
        ["hof", 0.35],
        ["kern", zufall(0.6, 0.8)]
      ].map(([klasse, spitze]) => {
        const p = document.createElementNS(SVG, "path");
        p.setAttribute("class", klasse);
        p.setAttribute("d", d);
        p.setAttribute("pathLength", "1");
        p.setAttribute("stroke", `url(#${gid})`);
        p.style.strokeDasharray = `${laenge} 2`;
        s.append(p);
        return [p, spitze];
      });
      ebene.append(s);

      teile.forEach(([p, spitze]) =>
        p.animate(
          [
            { strokeDashoffset: laenge, opacity: 0 },
            { opacity: spitze, offset: 0.18 },
            { opacity: spitze * 0.7, offset: 0.6 },
            { strokeDashoffset: -1, opacity: 0 }
          ],
          { duration: dauer, easing: "cubic-bezier(.25,.6,.35,1)" }
        )
      );
      // der Wind trägt den ganzen Faden ein Stück zur Seite
      s.animate(
        [{ transform: "translate(0,0)" }, { transform: `translate(${zufall(-25, 25)}px,${zufall(-18, 0)}px)` }],
        { duration: dauer, easing: "linear" }
      ).onfinish = () => s.remove();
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
        while (w.q.length < 4) w.q.push(neuerPunkt());
        schritt();
      };

      // Kurzes Verharren: der Duft kreiselt an einer Stelle, dann geht es eifrig weiter
      const schnuppern = (p, ort) => {
        const dauer = zufall(1400, 3200);
        let a = zufall(0, 6.28);
        for (let t = 0; t < dauer; t += 520) {
          warte(t + zufall(0, 120), () => {
            a += zufall(0.9, 1.5);
            const r = zufall(12, 30);
            rauch(ort.x + Math.cos(a) * r * 0.6, ort.y + Math.sin(a) * r * 0.6, 1.7);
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

        // Der Duft steigt zwei Schritte voraus auf, ab und zu auch direkt vor der Pfote
        const ort = w.q[1];
        if (Math.random() < 0.45) rauch(ort.x + zufall(-8, 8), ort.y + zufall(-8, 8));
        if (Math.random() < 0.2) rauch(w.q[0].x + zufall(-10, 10), w.q[0].y + zufall(-10, 10));

        // Tempo schwankt sanft, ab und zu ein Ruck
        w.tempo = klemme(w.tempo + zufall(-0.07, 0.07), 0.22, 0.7);
        if (Math.random() < 0.08) w.tempo = zufall(0.22, 0.7);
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