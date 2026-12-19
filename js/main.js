/* =========================================================
   EVA — Web-documentaire · scripts

   SOMMAIRE RAPIDE
   Ligne 28 : configuration des interviews
   Ligne 80 : mode jour/nuit
   Ligne 110 : accessibilité : texte et animations
   Ligne 163 : en-tête, menu mobile et lien actif
   Ligne 203 : apparitions au défilement
   Ligne 223 : lecteur MP3
   Ligne 346 : interviews YouTube
   Ligne 513 : comparateur salle / jeu
   Ligne 529 : fenêtres (articles, mentions légales)
   Ligne 563 : galerie photo
   Ligne 606 : graphiques et tableaux de données

   Les grosses variables de contenu (notamment INTERVIEWS) se trouvent
   tout en haut du fichier.
   ========================================================= */

/* ---------------------------------------------------------
   ⚙️ CONFIGURATION — c'est ici que tu modifies le contenu
   --------------------------------------------------------- */

// Les 4 interviews vidéo. Pour chacune, colle l'identifiant YouTube dans "youtubeId" :
// c'est la partie après "watch?v=" dans l'URL.
// Exemple : https://www.youtube.com/watch?v=AbCdEf12345  →  "AbCdEf12345"
// (un lien youtu.be/AbCdEf12345 ou un lien complet fonctionne aussi)
const INTERVIEWS = [
  {
    youtubeId: "3clYbaZtBvg",
    name: "Bastien",
    role: "Game Master",
    desc: "Son rôle au quotidien : accueil des joueurs, briefing, sécurité et animation des parties.",
    thumb: "img/itw-gamemaster.jpg"
  },
  {
    youtubeId: "G0OCawwzCaQ",
    name: "Anthony",
    role: "Joueur",
    desc: "Ses premières sensations sous le casque et son regard sur l'expérience.",
    thumb: "img/itw-joueur1.jpg"
  },
  {
    youtubeId: "SmPV95mH750",
    name: "Alan",
    role: "Joueur",
    desc: "Sa pratique en équipe : stratégie, communication et compétition.",
    thumb: "img/itw-joueur2.jpg"
  },
  {
    youtubeId: "t5Rn-7KCmgs",
    name: "Mathis",
    role: "Joueur",
    desc: "Son regard sur la réalité virtuelle comme pratique sportive.",
    thumb: "img/itw-joueur3.jpg"
  }
];

/* --------------------------------------------------------- */

const root = document.documentElement;
root.classList.add("js");

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* stockage indisponible */ } }
};

const fmt = (s) => {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
};

/* =========================================================
   1. Mode jour / nuit
   ========================================================= */
(function themeSwitcher() {
  const btn = $("#themeToggle");
  const label = $(".theme-label", btn);
  const meta = $('meta[name="theme-color"]');

  function apply(theme, save) {
    root.setAttribute("data-theme", theme);
    const isLight = theme === "light";
    btn.setAttribute("aria-label", isLight ? "Passer en mode nuit" : "Passer en mode jour");
    label.textContent = isLight ? "Jour" : "Nuit";
    meta.setAttribute("content", isLight ? "#f4f5f8" : "#0b0b10");
    if (save) store.set("eva-theme", theme);
  }

  apply(root.getAttribute("data-theme") || "dark", false);

  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    apply(next, true);
  });

  // Suit le réglage du système tant que l'utilisateur n'a rien choisi
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", (e) => {
    if (!store.get("eva-theme")) apply(e.matches ? "light" : "dark", false);
  });
})();

/* =========================================================
   2. Accessibilité : taille du texte & animations
   ========================================================= */
const heroVideo = $("#heroVideo");
const heroPause = $("#heroPause");

function setHeroVideo(paused) {
  if (!heroVideo) return;
  if (paused) heroVideo.pause();
  else heroVideo.play().catch(() => {});
  heroPause.setAttribute("aria-pressed", String(paused));
  $(".hero-pause-label", heroPause).textContent = paused
    ? "Relancer la vidéo de fond"
    : "Mettre la vidéo de fond en pause";
}

(function a11yTools() {
  const textBtn = $("#textSizeBtn");
  const motionBtn = $("#motionBtn");

  // Texte agrandi
  const syncText = () => {
    const on = root.classList.contains("big-text");
    textBtn.setAttribute("aria-pressed", String(on));
    textBtn.title = on ? "Taille de texte normale" : "Agrandir le texte";
  };
  textBtn.addEventListener("click", () => {
    root.classList.toggle("big-text");
    store.set("eva-bigtext", root.classList.contains("big-text") ? "1" : "0");
    syncText();
  });
  syncText();

  // Animations réduites (préférence système par défaut)
  if (store.get("eva-motion") === null && matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("reduce-motion");
  }
  const syncMotion = () => {
    const on = root.classList.contains("reduce-motion");
    motionBtn.setAttribute("aria-pressed", String(on));
    motionBtn.title = on ? "Réactiver les animations" : "Réduire les animations";
    setHeroVideo(on);
  };
  motionBtn.addEventListener("click", () => {
    root.classList.toggle("reduce-motion");
    store.set("eva-motion", root.classList.contains("reduce-motion") ? "reduce" : "full");
    syncMotion();
  });
  syncMotion();

  heroPause.addEventListener("click", () => setHeroVideo(!heroVideo.paused));
})();

/* =========================================================
   3. En-tête, menu mobile, lien actif
   ========================================================= */
(function header() {
  const headerEl = $(".site-header");
  const menuBtn = $("#menuBtn");
  const nav = $("#menu");

  const onScroll = () => headerEl.classList.toggle("scrolled", window.scrollY > 30);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const closeMenu = () => {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  };
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$("a", nav).forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) { closeMenu(); menuBtn.focus(); }
  });

  // Surligne la section en cours dans le menu
  const links = $$("a", nav);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((l) => {
        const active = l.getAttribute("href") === `#${entry.target.id}`;
        l.classList.toggle("active", active);
        if (active) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => spy.observe(s));
})();

/* =========================================================
   4. Apparitions au défilement
   ========================================================= */
(function reveals() {
  // Décale légèrement les éléments d'un même groupe
  $$(".steps, .lexicon, .art-grid, .g-grid, .kpis, .charts, .src-grid").forEach((group) => {
    $$(".reveal", group).forEach((el, i) => el.style.setProperty("--delay", `${i * 0.08}s`));
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => io.observe(el));
})();

/* =========================================================
   5. Lecteur MP3 — « Qu'est-ce que EVA ? »
   ========================================================= */
(function audioPlayer() {
  const audio = $("#audio");
  const playerEl = $("#player");
  if (!audio || !playerEl) return;
  const els = {
    play: $("#pPlay"), back: $("#pBack"), fwd: $("#pFwd"),
    seek: $("#pSeek"), cur: $("#pCurrent"), dur: $("#pDuration"),
    vol: $("#pVolume"), mute: $("#pMute"), speed: $("#pSpeed"),
    desc: $("#pDesc"), bars: $("#waveBars"), status: $("#pStatus")
  };
  const speeds = [0.75, 1, 1.25, 1.5];
  let speedIndex = 1;
  let seeking = false;

  // Forme d'onde décorative (hauteurs pseudo-aléatoires mais stables)
  const BAR_COUNT = window.innerWidth < 640 ? 42 : 72;
  let seed = 7;
  const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let i = 0; i < BAR_COUNT; i++) {
    const span = document.createElement("span");
    const wave = Math.sin(i / BAR_COUNT * Math.PI) * 0.55 + 0.25;
    span.style.setProperty("--h", `${Math.round((wave + rand() * 0.35) * 100)}%`);
    span.style.setProperty("--d", `${(rand() * -1.1).toFixed(2)}s`);
    els.bars.appendChild(span);
  }
  const bars = [...els.bars.children];
  const paintProgress = (ratio) => {
    const lit = Math.round(ratio * bars.length);
    bars.forEach((b, i) => b.classList.toggle("on", i < lit));
  };

  const announce = (msg) => { els.status.textContent = msg; };

  const play = () => {
    if (window.evaPauseVideo) window.evaPauseVideo();
    audio.play().catch(() => announce("Lecture impossible pour le moment."));
  };
  const togglePlay = () => (audio.paused ? play() : audio.pause());

  audio.addEventListener("play", () => {
    playerEl.classList.add("playing");
    els.play.setAttribute("aria-label", "Pause");
    announce("Lecture : Qu'est-ce que EVA ?");
  });
  audio.addEventListener("pause", () => {
    playerEl.classList.remove("playing");
    els.play.setAttribute("aria-label", "Lecture");
    announce("En pause");
  });
  audio.addEventListener("ended", () => { announce("Fin de l'extrait"); });
  audio.addEventListener("loadedmetadata", () => { els.dur.textContent = fmt(audio.duration); });
  audio.addEventListener("timeupdate", () => {
    if (seeking || !audio.duration) return;
    const ratio = audio.currentTime / audio.duration;
    els.seek.value = Math.round(ratio * 1000);
    els.cur.textContent = fmt(audio.currentTime);
    els.seek.setAttribute("aria-valuetext", `${fmt(audio.currentTime)} sur ${fmt(audio.duration)}`);
    paintProgress(ratio);
  });
  audio.addEventListener("error", () => {
    announce("Fichier audio introuvable.");
    els.desc.textContent = `⚠ Fichier introuvable : ${audio.getAttribute("src")}`;
  });

  els.play.addEventListener("click", togglePlay);
  els.back.addEventListener("click", () => { audio.currentTime = Math.max(0, audio.currentTime - 10); });
  els.fwd.addEventListener("click", () => { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10); });

  els.seek.addEventListener("input", () => {
    seeking = true;
    const ratio = els.seek.value / 1000;
    const t = ratio * (audio.duration || 0);
    els.cur.textContent = fmt(t);
    els.seek.setAttribute("aria-valuetext", `${fmt(t)} sur ${fmt(audio.duration)}`);
    paintProgress(ratio);
  });
  els.seek.addEventListener("change", () => {
    if (audio.duration) audio.currentTime = (els.seek.value / 1000) * audio.duration;
    seeking = false;
  });

  const setVolume = (v) => {
    audio.volume = v / 100;
    els.vol.style.setProperty("--val", `${v}%`);
    els.vol.setAttribute("aria-valuetext", `${v} %`);
  };
  els.vol.addEventListener("input", () => {
    setVolume(Number(els.vol.value));
    if (audio.muted && els.vol.value > 0) els.mute.click();
  });
  setVolume(Number(els.vol.value));

  els.mute.addEventListener("click", () => {
    audio.muted = !audio.muted;
    els.mute.setAttribute("aria-pressed", String(audio.muted));
    els.mute.setAttribute("aria-label", audio.muted ? "Remettre le son" : "Couper le son");
  });

  els.speed.addEventListener("click", () => {
    speedIndex = (speedIndex + 1) % speeds.length;
    const s = speeds[speedIndex];
    audio.playbackRate = s;
    const txt = String(s).replace(".", ",");
    els.speed.textContent = `${txt}×`;
    els.speed.setAttribute("aria-label", `Vitesse de lecture : ${txt} fois`);
    announce(`Vitesse ${txt}`);
  });

  // Barre d'espace = lecture / pause quand le focus est dans le lecteur
  playerEl.addEventListener("keydown", (e) => {
    const tag = e.target.tagName;
    if (e.key === " " && tag !== "BUTTON" && tag !== "SUMMARY" && tag !== "INPUT") {
      e.preventDefault();
      togglePlay();
    }
  });

  window.evaPauseAudio = () => { if (!audio.paused) audio.pause(); };
})();

/* =========================================================
   6. Interviews vidéo — lecteur YouTube + liste
   ========================================================= */
(function interviews() {
  const frame = $("#ytFrame");
  const facade = $("#ytFacade");
  const list = $("#itwList");
  if (!frame || !facade || !list) return;
  const els = {
    thumb: $("#ytThumb"), badge: $("#ytBadge"), title: $("#ytTitle"),
    vTitle: $("#vTitle"), vDesc: $("#vDesc"), note: $("#ytNote")
  };
  let current = 0;
  let player = null;
  let playerReady = false;
  let apiPromise = null;

  // Accepte un ID seul ou un lien YouTube complet
  const parseId = (value) => {
    const v = (value || "").trim();
    if (!v) return "";
    const m = v.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : v;
  };
  INTERVIEWS.forEach((itw) => { itw.youtubeId = parseId(itw.youtubeId); });

  // Construit la liste
  INTERVIEWS.forEach((itw, i) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "itw-item";
    btn.dataset.index = i;
    btn.innerHTML = `
      <span class="itw-thumb"><img src="" alt="" loading="lazy" width="1280" height="720"></span>
      <span class="itw-text">
        <span class="itw-num">${String(i + 1).padStart(2, "0")}</span>
        <span class="itw-name"></span>
        <span class="itw-role"></span>
        ${itw.youtubeId ? "" : '<span class="itw-soon">Vidéo à venir</span>'}
      </span>`;
    $("img", btn).src = itw.thumb;
    $(".itw-name", btn).textContent = itw.name;
    $(".itw-role", btn).textContent = itw.role;
    btn.setAttribute("aria-label", `Interview ${i + 1} : ${itw.name}, ${itw.role}${itw.youtubeId ? "" : " — vidéo à venir"}`);
    btn.addEventListener("click", () => select(i, true));
    li.appendChild(btn);
    list.appendChild(li);
  });

  function loadApi() {
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve, reject) => {
      if (window.YT && window.YT.Player) return resolve(window.YT);
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.onerror = () => { apiPromise = null; reject(new Error("API YouTube injoignable")); };
      document.head.appendChild(s);
    });
    return apiPromise;
  }

  function showFacade() {
    frame.classList.remove("is-playing");
    if (player && playerReady) player.stopVideo();
  }

  // Met à jour l'affichage pour l'interview choisie
  function render(i) {
    const itw = INTERVIEWS[i];
    els.thumb.src = itw.thumb;
    els.badge.textContent = `Interview ${i + 1}/${INTERVIEWS.length}`;
    els.title.textContent = itw.name;
    els.vTitle.textContent = itw.name;
    els.vDesc.textContent = itw.desc;
    facade.setAttribute("aria-label", `Lancer l'interview : ${itw.name}`);
    els.note.textContent = "";
    $$(".itw-item", list).forEach((b) => {
      if (Number(b.dataset.index) === i) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
  }

  function select(i, autoplay) {
    current = i;
    render(i);
    if (autoplay) {
      play();
      if (window.innerWidth < 900) {
        frame.scrollIntoView({ behavior: root.classList.contains("reduce-motion") ? "auto" : "smooth", block: "center" });
      }
    } else {
      showFacade();
    }
  }

  async function play() {
    const itw = INTERVIEWS[current];
    if (!itw.youtubeId) {
      showFacade();
      els.note.textContent = `L'interview « ${itw.name} » sera bientôt disponible.`;
      return;
    }
    if (location.protocol === "file:") {
      els.note.textContent = "Astuce : YouTube refuse souvent de se lancer depuis un fichier local. Ouvre le site via un petit serveur (ex. Live Server dans VS Code).";
    }
    if (window.evaPauseAudio) window.evaPauseAudio();

    // Le lecteur existe déjà : on change simplement de vidéo
    if (player && playerReady) {
      frame.classList.add("is-playing");
      player.loadVideoById(itw.youtubeId);
      return;
    }
    if (player) return; // en cours de création

    facade.setAttribute("aria-busy", "true");
    try {
      const YT = await loadApi();
      player = new YT.Player("ytPlayer", {
        host: "https://www.youtube-nocookie.com",
        videoId: itw.youtubeId,
        playerVars: {
          autoplay: 1,
          rel: 0,
          playsinline: 1,
          cc_load_policy: 1,   // affiche les sous-titres s'ils existent
          hl: "fr",
          cc_lang_pref: "fr"
        },
        events: {
          onReady: (e) => {
            playerReady = true;
            frame.classList.add("is-playing");
            // Si l'utilisateur a changé d'interview pendant le chargement
            if (INTERVIEWS[current].youtubeId !== itw.youtubeId) e.target.loadVideoById(INTERVIEWS[current].youtubeId);
            else e.target.playVideo();
            const iframe = $("iframe", frame);
            if (iframe) { iframe.title = "Interviews EVA — lecteur YouTube"; iframe.focus(); }
          },
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.PLAYING && window.evaPauseAudio) window.evaPauseAudio();
            // À la fin d'une interview, on propose la suivante
            if (e.data === YT.PlayerState.ENDED) {
              const next = INTERVIEWS.findIndex((x, k) => k > current && x.youtubeId);
              if (next > -1) select(next, true);
            }
          },
          onError: () => {
            els.note.textContent = "Cette vidéo ne peut pas être lue pour le moment.";
          }
        }
      });
    } catch (err) {
      els.note.textContent = "Le lecteur YouTube n'a pas pu se charger. Vérifiez votre connexion internet.";
    } finally {
      facade.removeAttribute("aria-busy");
    }
  }

  facade.addEventListener("click", play);
  window.evaPauseVideo = () => { if (player && playerReady) player.pauseVideo(); };

  select(0, false);
})();

/* =========================================================
   7. Comparateur salle / jeu
   ========================================================= */
(function compare() {
  const box = $("#compare");
  const range = $("#compareRange");
  if (!box || !range) return;
  const update = () => {
    const v = Number(range.value);
    box.style.setProperty("--pos", `${v}%`);
    range.setAttribute("aria-valuetext", `${v} % salle, ${100 - v} % jeu`);
  };
  range.addEventListener("input", update);
  update();
})();

/* =========================================================
   8. Fenêtres (mentions légales, articles)
   Un bouton data-dialog="id" ouvre la fenêtre <dialog id="id">,
   un bouton data-dialog-close la ferme.
   ========================================================= */
(function dialogs() {
  const supported = typeof HTMLDialogElement === "function";
  if (!supported) return;

  $$("[data-dialog]").forEach((btn) => {
    const dialog = document.getElementById(btn.dataset.dialog);
    if (!dialog) return;
    btn.addEventListener("click", () => {
      dialog._opener = btn;
      dialog.showModal();                       // Échap ferme la fenêtre
      const body = $(".legal-body", dialog);
      if (body) body.scrollTop = 0;
      const close = $("[data-dialog-close]", dialog);
      if (close) close.focus();
    });
  });

  $$("dialog.legal").forEach((dialog) => {
    $$("[data-dialog-close]", dialog).forEach((b) => b.addEventListener("click", () => dialog.close()));
    // Clic sur le fond assombri = fermeture
    dialog.addEventListener("click", (e) => {
      const r = dialog.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) dialog.close();
    });
    dialog.addEventListener("close", () => { if (dialog._opener) dialog._opener.focus(); });
  });
})();

/* =========================================================
   9. Galerie photo + visionneuse
   ========================================================= */
(function gallery() {
  const box = $("#lightbox");
  const items = $$(".g-open");
  if (!box || !items.length || typeof box.showModal !== "function") return;
  const img = $("#lbImg");
  const cap = $("#lbCaption");
  let index = 0;
  let opener = null;

  function show(i) {
    index = (i + items.length) % items.length;
    const btn = items[index];
    const thumb = $("img", btn);
    const figcap = $("figcaption", btn.closest("figure"));
    img.src = btn.dataset.full;
    img.alt = thumb.alt;
    cap.innerHTML = figcap ? figcap.innerHTML : "";
  }

  items.forEach((btn, i) => btn.addEventListener("click", () => {
    opener = btn;
    show(i);
    box.showModal();
    $(".lb-close", box).focus();
  }));

  $(".lb-prev", box).addEventListener("click", () => show(index - 1));
  $(".lb-next", box).addEventListener("click", () => show(index + 1));
  $(".lb-close", box).addEventListener("click", () => box.close());
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
  });
  // Clic à côté de la photo = fermeture
  box.addEventListener("click", (e) => {
    if (e.target === box || e.target.classList.contains("lb-figure")) box.close();
  });
  box.addEventListener("close", () => { if (opener) opener.focus(); });
})();

/* =========================================================
   10. Visualisation de données
   Les chiffres viennent des sources citées sous chaque graphique.
   ========================================================= */
(function dataviz() {
  const nf = (v, d = 1) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const money = (v) => `${Math.round(v).toLocaleString("fr-FR")} $`;

  // Infobulle partagée (survol souris + focus clavier)
  function attachTip(chart, el, html) {
    let tip = $(".chart-tip", chart);
    if (!tip) {
      tip = document.createElement("div");
      tip.className = "chart-tip";
      tip.setAttribute("aria-hidden", "true");
      chart.appendChild(tip);
    }
    const place = () => {
      const c = chart.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      tip.innerHTML = html;
      const x = Math.min(Math.max(r.left + r.width / 2 - c.left, 120), c.width - 120);
      tip.style.left = `${x}px`;
      tip.style.top = `${r.top - c.top}px`;
      tip.classList.add("show");
    };
    const hide = () => tip.classList.remove("show");
    el.addEventListener("mouseenter", place);
    el.addEventListener("focus", place);
    el.addEventListener("mouseleave", hide);
    el.addEventListener("blur", hide);
  }

  function table(target, head, rows) {
    const t = document.createElement("table");
    t.innerHTML = `<thead><tr>${head.map((h, i) => `<th scope="col"${i ? ' class="num"' : ""}>${h}</th>`).join("")}</tr></thead>` +
      `<tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td class="num">${c}</td>` : `<th scope="row">${c}</th>`)).join("")}</tr>`).join("")}</tbody>`;
    target.appendChild(t);
  }

  /* --- Graphique 1 : casques AR/VR livrés dans le monde (IDC) --- */
  const headsets = [
    { year: "2021", value: 11.2, estimate: false, note: "Record, pendant la pandémie (IDC)" },
    { year: "2022", value: 8.8, estimate: false, note: "−20,9 % par rapport à 2021 (IDC)" },
    { year: "2023", value: 8.8 * (1 - 0.235), estimate: true, note: "Estimation : 8,8 M × (1 − 23,5 %), baisse publiée par IDC" },
    { year: "2024", value: 8.8 * (1 - 0.235) * 1.10, estimate: true, note: "Estimation : valeur 2023 × 1,10 (+10 % selon IDC)" }
  ];
  const c1 = $("#chartHeadsets");
  if (c1) {
    const max = 12;
    const plot = document.createElement("div");
    plot.className = "col-plot";
    [0, 4, 8, 12].forEach((t) => {
      const g = document.createElement("div");
      g.className = "col-grid";
      g.style.bottom = `${(t / max) * 100}%`;
      g.innerHTML = `<span>${t}</span>`;
      if (t === 0) g.style.borderTop = "0";
      plot.appendChild(g);
    });
    headsets.forEach((d) => {
      const slot = document.createElement("div");
      slot.className = "col-slot";
      const col = document.createElement("div");
      col.className = "col" + (d.estimate ? " is-estimate" : "");
      col.style.setProperty("--h", `${(d.value / max) * 100}%`);
      col.tabIndex = 0;
      const label = `${d.estimate ? "≈ " : ""}${nf(d.value)}`;
      col.setAttribute("role", "img");
      col.setAttribute("aria-label", `${d.year} : ${label} millions de casques. ${d.note}`);
      col.innerHTML = `<span class="col-val">${label}</span>`;
      slot.appendChild(col);
      plot.appendChild(slot);
      attachTip(c1, col, `<strong>${d.year} · ${label} M</strong>${d.note}`);
    });
    const x = document.createElement("div");
    x.className = "col-x";
    x.setAttribute("aria-hidden", "true");
    x.innerHTML = headsets.map((d) => `<span>${d.year}</span>`).join("");
    c1.append(plot, x);
    table($("#tableHeadsets"), ["Année", "Millions de casques", "Statut"],
      headsets.map((d) => [d.year, `${d.estimate ? "≈ " : ""}${nf(d.value)}`, d.estimate ? "Estimation calculée" : "Publié par IDC"]));
  }

  /* --- Graphique 2 : plus gros cash prizes d'After-H (Esports Earnings) --- */
  const prizes = [
    { name: "EVA CDF 2024", value: 21600, teams: 4 },
    { name: "EVA CDF 2023", value: 18360, teams: 4 },
    { name: "EVA Coupe de France", value: 17436.22, teams: 4 },
    { name: "EVA League", value: 13300.96, teams: 8 },
    { name: "League 1", value: 13080, teams: 4 },
    { name: "ELITE CUP 2025", value: 11372, teams: 3 },
    { name: "EL1", value: 10900, teams: 4 }
  ];
  const c2 = $("#chartPrizes");
  if (c2) {
    const max = 22000;
    prizes.forEach((d) => {
      const row = document.createElement("div");
      row.className = "bar-row";
      row.innerHTML = `<span class="bar-name">${d.name}</span>
        <span class="bar-track"><span class="bar" style="--w:calc((100% - 4.5rem) * ${(d.value / max).toFixed(4)})"></span><span class="bar-val">${money(d.value)}</span></span>`;
      const bar = $(".bar", row);
      bar.tabIndex = 0;
      bar.setAttribute("role", "img");
      bar.setAttribute("aria-label", `${d.name} : ${money(d.value)}, ${d.teams} équipes classées`);
      c2.appendChild(row);
      attachTip(c2, bar, `<strong>${d.name}</strong>${money(d.value)} · ${d.teams} équipes récompensées`);
    });
    table($("#tablePrizes"), ["Tournoi", "Cash prize (USD)", "Équipes"],
      prizes.map((d) => [d.name, money(d.value), d.teams]));
  }
})();
