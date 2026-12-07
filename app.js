(() => {
  "use strict";

  const STORAGE_KEY = "lueur_app_state_v1";
  const DATA = window.LUEUR_DATA;

  // --- État par défaut chaleureux et inclusif ---
  function createDefaultState() {
    const today = new Date().toISOString().slice(0, 10);
    return {
      onboarded: false,
      activeMode: "together", // "together" | "partnerA" | "partnerB"
      activeTab: "home",      // "home" | "advice" | "play" | "talk" | "space"
      subTabs: {
        advicePillar: "recommended",
        playSection: "questions",
        talkSection: "checkin",
        spaceSection: "memories",
        spaceFilter: "all"
      },
      couple: {
        stage: "living_together",
        sharedNeeds: ["communication", "quality_time", "affection"],
        country: "France",
        pinCode: "",
        reminders: {
          enabled: true,
          frequency: "weekly",
          day: "Dimanche",
          time: "19:00",
          topic: "Petit bilan doux & moment à deux"
        }
      },
      partners: {
        partnerA: {
          name: "Camille",
          pronouns: "Neutre",
          loveLanguage: "time",
          energyStyle: "calm",
          needs: ["communication", "quality_time"],
          mood: "serene"
        },
        partnerB: {
          name: "Sacha",
          pronouns: "Neutre",
          loveLanguage: "words",
          energyStyle: "active",
          needs: ["affection", "projects"],
          mood: "tender"
        }
      },
      favorites: ["adv-comm-1"],
      acceptedChallenges: ["ch2"],
      completedChallenges: [],
      questionDeck: {
        level: "Toutes",
        index: 0,
        separateMode: false,
        answers: {
          partnerA: "",
          partnerB: "",
          lockedA: false,
          lockedB: false,
          revealed: false
        }
      },
      dateFilter: {
        budget: "Tous",
        energy: "Tous"
      },
      checkIns: [
        {
          id: "chk-demo-1",
          date: today,
          author: "partnerA",
          visibility: "shared",
          connection: 4,
          good: "Notre café tranquille de samedi matin sans regarder nos téléphones.",
          need: "J'aimerais qu'on garde 30 minutes calmes mercredi soir pour discuter de nos vacances.",
          gratitude: "Merci d'avoir pris le relais pour les courses quand j'étais épuisé·e."
        }
      ],
      cnvDrafts: [],
      memories: [
        {
          id: "mem-1",
          date: today,
          title: "Soirée cuisine improvisée",
          emotion: "Complicité",
          note: "On a ri pendant vingt minutes en essayant de faire des pâtes maison.",
          author: "partnerA",
          visibility: "shared"
        }
      ],
      goals: [
        {
          id: "goal-1",
          title: "Planifier un week-end nature sans écran",
          category: "Temps ensemble",
          done: false,
          author: "partnerB",
          visibility: "shared"
        },
        {
          id: "goal-2",
          title: "Instaurer un bilan doux chaque dimanche soir",
          category: "Communication",
          done: true,
          author: "partnerA",
          visibility: "shared"
        }
      ],
      outings: [
        {
          id: "out-1",
          title: "Pique-nique au coucher du soleil",
          budget: "Gratuit",
          done: false,
          author: "partnerA",
          visibility: "shared"
        }
      ],
      timer: {
        durationSec: 120,
        remainingSec: 120,
        running: false,
        speaker: "partnerA"
      },
      subscription: {
        active: false,
        planLabel: "Essentiel (Gratuit)",
        method: ""
      },
      payments: []
    };
  }

  let state = loadState();
  let timerInterval = null;
  let pinBuffer = "";
  let toastTimeout = null;

  // --- Utilitaires ---
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return deepMerge(createDefaultState(), parsed);
    } catch (e) {
      return createDefaultState();
    }
  }

  function deepMerge(target, source) {
    if (typeof target !== "object" || target === null) return source;
    if (Array.isArray(target)) return Array.isArray(source) ? source : target;
    const out = { ...target };
    if (source && typeof source === "object") {
      Object.keys(source).forEach((key) => {
        if (key in target && typeof target[key] === "object" && !Array.isArray(target[key])) {
          out[key] = deepMerge(target[key], source[key]);
        } else {
          out[key] = source[key];
        }
      });
    }
    return out;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Silencieux si le stockage local est restreint
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    const toast = document.getElementById("app-toast");
    toast.textContent = message;
    toast.classList.remove("hidden");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.add("hidden");
    }, 2800);
  }

  function getPartnerName(key) {
    if (key === "partnerA") return state.partners.partnerA.name || "Partenaire 1";
    if (key === "partnerB") return state.partners.partnerB.name || "Partenaire 2";
    return `${state.partners.partnerA.name} & ${state.partners.partnerB.name}`;
  }

  function getActiveAuthorKey() {
    return state.activeMode === "partnerB" ? "partnerB" : "partnerA";
  }

  function canViewItem(item) {
    if (item.visibility === "shared") return true;
    if (state.activeMode === "together") return false; // Les notes privées restent masquées en mode partagé
    return item.author === state.activeMode;
  }

  function defaultVisibilityForCurrentMode() {
    return state.activeMode === "together" ? "shared" : "private";
  }

  // --- Détection bienveillante de sécurité (locale uniquement) ---
  function checkSafetyText(text) {
    if (!text || typeof text !== "string") return false;
    const normalized = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const detected = DATA.safetyKeywords.some((kw) => {
      const cleanKw = kw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      return normalized.includes(cleanKw);
    });
    if (detected) {
      document.getElementById("safety-inline-banner").classList.remove("hidden");
    }
    return detected;
  }

  // --- Moteur de personnalisation adaptative ---
  function scoreAdvice(item) {
    let score = 0;
    const reasons = [];
    const activePartner = state.activeMode === "partnerB"
      ? state.partners.partnerB
      : state.partners.partnerA;

    if (item.stages.includes(state.couple.stage)) {
      score += 3;
      const st = DATA.relationshipStages.find((s) => s.id === state.couple.stage);
      if (st) reasons.push(st.label);
    }
    if (state.couple.sharedNeeds.includes(item.pillar)) {
      score += 3;
      const pl = DATA.pillars.find((p) => p.id === item.pillar);
      if (pl) reasons.push(pl.label);
    }
    if (state.activeMode !== "together" && activePartner.needs.includes(item.pillar)) {
      score += 2;
    }
    if (item.energy.includes(activePartner.energyStyle)) {
      score += 1;
    }
    if (activePartner.mood === "tired" && item.energy.includes("calm")) {
      score += 2;
      reasons.push("Doux pour aujourd'hui");
    }
    if (activePartner.mood === "thoughtful" && (item.pillar === "communication" || item.pillar === "conflict")) {
      score += 2;
    }
    return { item, score, reasons: Array.from(new Set(reasons)).slice(0, 2) };
  }

  function getPersonalizedAdvice() {
    return DATA.adviceList
      .map(scoreAdvice)
      .sort((a, b) => b.score - a.score);
  }

  function getDailySuggestion() {
    const a = state.partners.partnerA;
    const b = state.partners.partnerB;
    const sameEnergy = a.energyStyle === b.energyStyle;

    // Si énergie différente, proposer un compromis doux
    if (!sameEnergy && state.activeMode === "together") {
      return {
        tag: "Compromis doux adapté à vous deux",
        title: "Balade calme + moment discussion à la maison",
        desc: `${a.name} préfère plutôt « ${labelOf(DATA.energyStyles, a.energyStyle)} » et ${b.name} « ${labelOf(DATA.energyStyles, b.energyStyle)} » : marchez 20 min dehors puis rentrez au chaud pour un thé et une question complice.`,
        actionLabel: "Piocher une question",
        goTo: { tab: "play", sub: { playSection: "questions" } }
      };
    }

    const topAdvice = getPersonalizedAdvice()[0];
    return {
      tag: "Conseil personnalisé du jour",
      title: topAdvice.item.title,
      desc: topAdvice.item.summary,
      actionLabel: "Voir la mise en pratique",
      goTo: { tab: "advice", sub: { advicePillar: topAdvice.item.pillar } }
    };
  }

  function labelOf(list, id) {
    const found = list.find((x) => x.id === id);
    return found ? found.label : id;
  }

  // --- Rendu principal & en-tête ---
  function renderHeader() {
    document.getElementById("label-partner-a").textContent = state.partners.partnerA.name || "Partenaire 1";
    document.getElementById("label-partner-b").textContent = state.partners.partnerB.name || "Partenaire 2";

    const stageLabel = labelOf(DATA.relationshipStages, state.couple.stage);
    document.getElementById("header-subtitle").textContent =
      state.activeMode === "together"
        ? `${getPartnerName("together")} · ${stageLabel}`
        : `Espace privé de ${getPartnerName(state.activeMode)}`;

    document.querySelectorAll(".mode-pill").forEach((btn) => {
      const active = btn.dataset.mode === state.activeMode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    const ribbon = document.getElementById("privacy-ribbon-text");
    if (state.activeMode === "together") {
      ribbon.textContent = "Mode Ensemble · Les notes privées individuelles restent masquées";
    } else {
      ribbon.textContent = `Mode Séparé (${getPartnerName(state.activeMode)}) · Vous choisissez quoi partager`;
    }

    document.querySelectorAll(".nav-item").forEach((nav) => {
      const active = nav.dataset.tab === state.activeTab;
      nav.classList.toggle("active", active);
      nav.setAttribute("aria-current", active ? "page" : "false");
    });
  }

  // --- PUBLICITÉ (Google AdSense) ---
  // Remplacez ces identifiants fictifs par les vrais "data-ad-slot" créés dans
  // AdSense > Annonces > Par bloc d'annonces (un bloc responsive par onglet).
  const ADSENSE_CLIENT = "ca-pub-7887787402224878";
  const AD_SLOTS = {
    home: "1000000001",
    advice: "1000000002",
    play: "1000000003",
    talk: "1000000004",
    space: "1000000005",
  };
  // render() est appelé à chaque interaction : chaque onglet garde son propre
  // bloc d'annonce, placé hors de la vue reconstruite et simplement masqué/affiché,
  // afin de ne jamais recharger ni redemander une annonce à chaque rendu.
  const adUnitCache = {};

  function getViewContainer() {
    const main = document.getElementById("app-main");
    let view = document.getElementById("app-view");
    if (!view) {
      view = document.createElement("div");
      view.id = "app-view";
      main.prepend(view);
    }
    return view;
  }

  function createAdUnit(tab) {
    const unit = document.createElement("aside");
    unit.className = "ad-unit";
    unit.dataset.adTab = tab;
    unit.setAttribute("aria-label", "Publicité");
    unit.innerHTML = `
      <span class="ad-unit-label">Publicité</span>
      <ins class="adsbygoogle"
        style="display:block"
        data-ad-client="${ADSENSE_CLIENT}"
        data-ad-slot="${AD_SLOTS[tab]}"
        data-ad-format="auto"
        data-full-width-responsive="true"></ins>
    `;
    return unit;
  }

  function showAdForTab(tab) {
    Object.values(adUnitCache).forEach((unit) => {
      unit.hidden = unit.dataset.adTab !== tab;
    });
    if (!AD_SLOTS[tab] || adUnitCache[tab]) return;

    const unit = createAdUnit(tab);
    adUnitCache[tab] = unit;
    document.getElementById("app-main").append(unit);
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      // Bloqueur de publicité ou script indisponible : l'application continue normalement.
    }
  }

  function render() {
    renderHeader();
    const views = {
      home: renderHome,
      advice: renderAdvice,
      play: renderPlay,
      talk: renderTalk,
      space: renderSpace,
    };
    const tab = views[state.activeTab] ? state.activeTab : "home";
    getViewContainer().innerHTML = views[tab]();
    showAdForTab(tab);
    bindViewEvents();
  }

  // --- VUE 1 : ACCUEIL PERSONNALISÉ ---
  function renderHome() {
    const activeKey = getActiveAuthorKey();
    const activePartner = state.partners[activeKey];
    const suggestion = getDailySuggestion();
    const sharedCount = state.memories.filter((m) => m.visibility === "shared").length
      + state.goals.filter((g) => g.visibility === "shared").length;

    const greetingName = state.activeMode === "together"
      ? `${escapeHtml(state.partners.partnerA.name)} & ${escapeHtml(state.partners.partnerB.name)}`
      : escapeHtml(activePartner.name);

    const reminderHtml = state.couple.reminders.enabled
      ? `<div class="card-soft" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <div class="eyebrow">🔔 Rappel facultatif actif</div>
            <p class="muted-text" style="margin-top:3px;">${escapeHtml(state.couple.reminders.day)} à ${escapeHtml(state.couple.reminders.time)} · ${escapeHtml(state.couple.reminders.topic)}</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-action="open-settings">Régler</button>
        </div>`
      : "";

    const onboardingCallout = !state.onboarded
      ? `<div class="card" style="border-color: var(--terra); background: #FFF9F6;">
          <div class="eyebrow">Bienvenue dans Lueur</div>
          <h3 style="margin:6px 0 4px;font-size:1rem;">Personnalisez votre couple en 30 secondes</h3>
          <p class="muted-text">Prénoms, étape de relation, besoins prioritaires et mode d'utilisation (ensemble ou séparément).</p>
          <div class="row-actions">
            <button type="button" class="btn btn-primary btn-sm" data-action="open-onboarding">Configurer notre profil</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="dismiss-onboarding">Plus tard</button>
          </div>
        </div>`
      : "";

    const moodSectionTitle = state.activeMode === "together"
      ? `Comment vous sentez-vous aujourd'hui ? (${escapeHtml(activePartner.name)})`
      : `Votre météo intérieure, ${escapeHtml(activePartner.name)}`;

    return `
      ${onboardingCallout}

      <div class="card-hero">
        <span class="eyebrow">✦ Bonjour ${greetingName}</span>
        <h2>Cultivez votre complicité, à votre rythme</h2>
        <p class="muted-text">${escapeHtml(suggestion.desc)}</p>
        <div class="row-actions">
          <button type="button" class="btn btn-primary btn-sm" data-action="go-suggestion">${escapeHtml(suggestion.actionLabel)}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-action="open-onboarding">Profil &amp; besoins</button>
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:0.88rem;">${moodSectionTitle}</strong>
          <span class="badge badge-sage">${escapeHtml(labelOf(DATA.loveLanguages, activePartner.loveLanguage))}</span>
        </div>
        <div class="mood-grid">
          ${DATA.moods.map((m) => `
            <button type="button" class="mood-btn ${activePartner.mood === m.id ? "active" : ""}" data-mood="${m.id}">
              <span>${m.emoji}</span>
              <span>${escapeHtml(m.label)}</span>
            </button>
          `).join("")}
        </div>
      </div>

      <div class="quick-grid">
        <button type="button" class="quick-tile" data-nav="talk" data-sub='{"talkSection":"checkin"}'>
          <span class="quick-tile-icon">📝</span>
          <strong>Bilan de la semaine</strong>
          <span>Faire le point en douceur</span>
        </button>
        <button type="button" class="quick-tile" data-nav="play" data-sub='{"playSection":"questions"}'>
          <span class="quick-tile-icon">🃏</span>
          <strong>Questions à deux</strong>
          <span>Ensemble ou chacun son tour</span>
        </button>
        <button type="button" class="quick-tile" data-nav="talk" data-sub='{"talkSection":"needs"}'>
          <span class="quick-tile-icon">🌱</span>
          <strong>Exprimer un besoin</strong>
          <span>Parler sans jugement</span>
        </button>
        <button type="button" class="quick-tile" data-nav="space" data-sub='{"spaceSection":"memories"}'>
          <span class="quick-tile-icon">📖</span>
          <strong>Espace Nous</strong>
          <span>${sharedCount} souvenir(s) &amp; projets</span>
        </button>
      </div>

      ${reminderHtml}

      <div class="card-soft">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;">
          <div>
            <div class="eyebrow">💳 Soutenir Lueur · Mobile Money</div>
            <p class="muted-text" style="margin-top:2px;">Formule actuelle : <strong>${escapeHtml(state.subscription.planLabel)}</strong></p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-action="open-payment">Wave / Orange Money</button>
        </div>
        <div class="divider"></div>
        <div class="eyebrow">🔒 Vie privée &amp; consentement</div>
        <p class="muted-text" style="margin-top:4px;">
          Toutes vos réponses restent stockées localement sur cet appareil. Vous pouvez utiliser Lueur <strong>ensemble</strong> ou <strong>séparément</strong> et décider pour chaque note ce qui reste privé.
        </p>
        <div class="disclaimer-box">
          Lueur est un compagnon bienveillant du quotidien et <strong>ne remplace pas un thérapeute ou un conseiller professionnel</strong>. En cas de peur, violence ou danger, touchez 🛡️ en haut à droite.
        </div>
      </div>
    `;
  }

  // --- VUE 2 : CONSEILS PERSONNALISÉS (6 PILIERS) ---
  function renderAdvice() {
    const currentFilter = state.subTabs.advicePillar;
    const ranked = getPersonalizedAdvice();
    const filtered = ranked.filter(({ item }) => {
      if (currentFilter === "recommended") return true;
      if (currentFilter === "favorites") return state.favorites.includes(item.id);
      return item.pillar === currentFilter;
    });

    return `
      <h2 class="section-title">Conseils personnalisés</h2>
      <p class="section-sub">Classés selon vos besoins (${state.couple.sharedNeeds.map((id) => labelOf(DATA.pillars, id)).join(", ") || "tous"}) et votre étape de vie.</p>

      <div class="chip-scroll">
        <button type="button" class="chip ${currentFilter === "recommended" ? "active" : ""}" data-advice-filter="recommended">✨ Pour vous</button>
        <button type="button" class="chip ${currentFilter === "favorites" ? "active" : ""}" data-advice-filter="favorites">💛 Favoris (${state.favorites.length})</button>
        ${DATA.pillars.map((p) => `
          <button type="button" class="chip ${currentFilter === p.id ? "active" : ""}" data-advice-filter="${p.id}">${p.icon} ${escapeHtml(p.label)}</button>
        `).join("")}
      </div>

      ${filtered.length === 0 ? `<div class="card"><p class="muted-text">Aucun conseil dans cette catégorie pour le moment.</p></div>` : ""}

      ${filtered.map(({ item, reasons }) => {
        const pillar = DATA.pillars.find((p) => p.id === item.pillar);
        const isFav = state.favorites.includes(item.id);
        return `
          <article class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
              <span class="badge badge-${pillar.color}">${pillar.icon} ${escapeHtml(pillar.label)}</span>
              <span class="badge">⏱ ${escapeHtml(item.duration)}</span>
            </div>
            <h3 style="margin:0 0 6px;font-size:1rem;">${escapeHtml(item.title)}</h3>
            <p class="muted-text" style="margin-bottom:10px;">${escapeHtml(item.summary)}</p>
            <div class="consent-note">
              <strong>À tester :</strong> ${escapeHtml(item.action)}
            </div>
            ${reasons.length ? `<div style="margin-bottom:8px;display:flex;gap:6px;flex-wrap:wrap;">${reasons.map((r) => `<span class="badge badge-sage">✓ ${escapeHtml(r)}</span>`).join("")}</div>` : ""}
            <div class="row-actions" style="margin-top:8px;">
              <button type="button" class="btn btn-secondary btn-sm" data-toggle-fav="${item.id}">${isFav ? "💛 Enregistré" : "🤍 Enregistrer"}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-advice-to-goal="${escapeHtml(item.title)}" data-pillar="${escapeHtml(pillar.label)}">+ Ajouter en objectif</button>
            </div>
          </article>
        `;
      }).join("")}
    `;
  }

  // --- VUE 3 : JEUX ET ACTIVITÉS À DEUX ---
  function renderPlay() {
    const sec = state.subTabs.playSection;
    let body = "";

    if (sec === "questions") {
      const levels = ["Toutes", "Léger & Sourire", "Complicité", "Profond & Rêves"];
      const deck = DATA.knowEachOtherQuestions.filter((q) => state.questionDeck.level === "Toutes" || q.level === state.questionDeck.level);
      const idx = state.questionDeck.index % deck.length;
      const currentQ = deck[idx];
      const sep = state.questionDeck.separateMode;
      const ans = state.questionDeck.answers;

      body = `
        <div class="chip-scroll">
          ${levels.map((lv) => `<button type="button" class="chip ${state.questionDeck.level === lv ? "active" : ""}" data-q-level="${lv}">${escapeHtml(lv)}</button>`).join("")}
        </div>

        <div class="card-soft" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <strong style="font-size:0.84rem;">Mode « Chacun de son côté puis révéler »</strong>
            <p class="muted-text" style="font-size:0.74rem;">Idéal pour répondre librement sans s'influencer, même à distance.</p>
          </div>
          <button type="button" class="btn btn-sm ${sep ? "btn-sage" : "btn-secondary"}" data-action="toggle-separate-q">${sep ? "Activé" : "Activer"}</button>
        </div>

        <div class="question-deck">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="badge badge-plum">${escapeHtml(currentQ.level)}</span>
            <span class="muted-text" style="font-size:0.75rem;">Carte ${idx + 1} / ${deck.length}</span>
          </div>
          <p class="question-prompt">« ${escapeHtml(currentQ.text)} »</p>
          <div class="consent-note">Consentement : vous pouvez toujours passer une question sans avoir à vous justifier.</div>

          ${sep ? renderSeparateQuestionBox(ans) : ""}

          <div class="row-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-action="prev-q">← Précédente</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="next-q">Question suivante →</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="random-q">🎲 Hasard</button>
          </div>
        </div>
      `;
    } else if (sec === "challenges") {
      body = `
        <p class="section-sub">Des défis doux et consentis pour insuffler de la nouveauté dans le quotidien.</p>
        ${DATA.challenges.map((ch) => {
          const accepted = state.acceptedChallenges.includes(ch.id);
          const done = state.completedChallenges.includes(ch.id);
          return `
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <span class="badge badge-amber">⏱ ${escapeHtml(ch.duration)}</span>
                ${done ? `<span class="badge badge-sage">✓ Relevé ensemble</span>` : accepted ? `<span class="badge badge-terra">En cours</span>` : ""}
              </div>
              <h3 style="margin:0 0 5px;font-size:1rem;">${escapeHtml(ch.title)}</h3>
              <p class="muted-text">${escapeHtml(ch.desc)}</p>
              <div class="row-actions">
                <button type="button" class="btn btn-sm ${accepted ? "btn-secondary" : "btn-primary"}" data-accept-ch="${ch.id}">
                  ${accepted ? "Retirer" : "Relever ce défi"}
                </button>
                ${accepted ? `<button type="button" class="btn btn-sm ${done ? "btn-sage" : "btn-secondary"}" data-done-ch="${ch.id}">${done ? "✓ Terminé" : "Marquer terminé"}</button>` : ""}
              </div>
            </div>
          `;
        }).join("")}
      `;
    } else if (sec === "dates" || sec === "home_act") {
      const isDate = sec === "dates";
      const list = isDate ? DATA.dateIdeas : DATA.homeActivities;
      const budgets = ["Tous", "Gratuit", "Doux", "Festif"];
      const filtered = list.filter((x) => state.dateFilter.budget === "Tous" || x.budget === state.dateFilter.budget);

      body = `
        <div class="chip-scroll">
          ${budgets.map((b) => `<button type="button" class="chip ${state.dateFilter.budget === b ? "active" : ""}" data-budget-filter="${b}">${b === "Tous" ? "Tous budgets" : b}</button>`).join("")}
        </div>
        ${filtered.map((item) => {
          const matchesA = item.energy === state.partners.partnerA.energyStyle;
          const matchesB = item.energy === state.partners.partnerB.energyStyle;
          const matchBadge = (matchesA && matchesB)
            ? "✨ Parfait pour vous deux"
            : matchesA
              ? `🌿 Plaira à ${state.partners.partnerA.name}`
              : matchesB
                ? `☀️ Plaira à ${state.partners.partnerB.name}`
                : "";
          return `
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
                <span class="badge badge-sage">${escapeHtml(item.budget)}</span>
                ${matchBadge ? `<span class="badge badge-terra">${escapeHtml(matchBadge)}</span>` : ""}
              </div>
              <h3 style="margin:0 0 5px;font-size:1rem;">${escapeHtml(item.title)}</h3>
              <p class="muted-text">${escapeHtml(item.desc)}</p>
              <div class="row-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-save-outing="${escapeHtml(item.title)}" data-outing-budget="${escapeHtml(item.budget)}">+ Ajouter à nos sorties</button>
              </div>
            </div>
          `;
        }).join("")}
      `;
    }

    return `
      <h2 class="section-title">Jeux &amp; activités à deux</h2>
      <div class="segmented">
        <button type="button" class="${sec === "questions" ? "active" : ""}" data-play-sec="questions">Questions</button>
        <button type="button" class="${sec === "challenges" ? "active" : ""}" data-play-sec="challenges">Défis</button>
        <button type="button" class="${sec === "dates" ? "active" : ""}" data-play-sec="dates">Rendez-vous</button>
        <button type="button" class="${sec === "home_act" ? "active" : ""}" data-play-sec="home_act">Maison</button>
      </div>
      ${body}
    `;
  }

  function renderSeparateQuestionBox(ans) {
    const nameA = escapeHtml(state.partners.partnerA.name);
    const nameB = escapeHtml(state.partners.partnerB.name);

    if (ans.revealed) {
      return `
        <div class="card-soft" style="margin:10px 0;">
          <strong style="font-size:0.84rem;color:var(--sage-dark);">✨ Réponses révélées</strong>
          <div class="divider"></div>
          <p style="margin:0 0 8px;font-size:0.85rem;"><strong>${nameA} :</strong> ${escapeHtml(ans.partnerA || "A choisi de passer / rien noté")}</p>
          <p style="margin:0;font-size:0.85rem;"><strong>${nameB} :</strong> ${escapeHtml(ans.partnerB || "A choisi de passer / rien noté")}</p>
          <div class="row-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-action="reset-sep-answers">Nouvelle manche</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="card-soft" style="margin:10px 0;">
        <div class="field">
          <label>Réponse secrète de ${nameA} ${ans.lockedA ? "🔒 (verrouillée)" : ""}</label>
          ${ans.lockedA
            ? `<p class="muted-text">Réponse enregistrée et masquée jusqu'à la révélation.</p>`
            : `<textarea class="textarea" id="sep-ans-a" placeholder="Écrivez puis verrouillez avant de passer le téléphone...">${escapeHtml(ans.partnerA)}</textarea>
               <button type="button" class="btn btn-secondary btn-sm" style="margin-top:6px;" data-action="lock-sep-a">Verrouiller ma réponse</button>`}
        </div>
        <div class="divider"></div>
        <div class="field" style="margin-bottom:6px;">
          <label>Réponse secrète de ${nameB} ${ans.lockedB ? "🔒 (verrouillée)" : ""}</label>
          ${ans.lockedB
            ? `<p class="muted-text">Réponse enregistrée et masquée jusqu'à la révélation.</p>`
            : `<textarea class="textarea" id="sep-ans-b" placeholder="Écrivez puis verrouillez...">${escapeHtml(ans.partnerB)}</textarea>
               <button type="button" class="btn btn-secondary btn-sm" style="margin-top:6px;" data-action="lock-sep-b">Verrouiller ma réponse</button>`}
        </div>
        <button type="button" class="btn btn-sage btn-block btn-sm" style="margin-top:10px;" data-action="reveal-sep">Révéler les deux réponses</button>
      </div>
    `;
  }

  // --- VUE 4 : OUTILS DE COMMUNICATION ---
  function renderTalk() {
    const sec = state.subTabs.talkSection;
    const activeAuthor = getActiveAuthorKey();
    const activeName = escapeHtml(getPartnerName(activeAuthor));
    const otherName = escapeHtml(getPartnerName(activeAuthor === "partnerA" ? "partnerB" : "partnerA"));

    let body = "";

    if (sec === "checkin") {
      const visibleCheckins = state.checkIns.filter(canViewItem);
      body = `
        <div class="card">
          <h3 style="margin:0 0 6px;font-size:1rem;">Nouveau bilan hebdomadaire (${activeName})</h3>
          <p class="muted-text" style="margin-bottom:10px;">Prenez 5 minutes pour observer votre semaine sans jugement.</p>

          <form id="form-checkin">
            <div class="field">
              <label for="chk-conn">Niveau de connexion cette semaine (1 à 5)</label>
              <input type="range" id="chk-conn" min="1" max="5" value="4" style="width:100%;accent-color:var(--terra);" />
            </div>
            <div class="field">
              <label for="chk-good">Ce qui m'a fait du bien cette semaine</label>
              <textarea class="textarea" id="chk-good" placeholder="Un moment, une parole, une pause..."></textarea>
            </div>
            <div class="field">
              <label for="chk-need">Un besoin ou une envie pour la semaine prochaine</label>
              <textarea class="textarea" id="chk-need" placeholder="Ex : 30 min au calme mercredi, clarifier le planning..."></textarea>
            </div>
            <div class="field">
              <label for="chk-grat">Une gratitude envers ${otherName}</label>
              <input type="text" class="input" id="chk-grat" placeholder="Merci pour..." />
            </div>

            <label style="font-size:0.8rem;font-weight:600;">Confidentialité de ce bilan :</label>
            <div class="visibility-toggle">
              <button type="button" class="vis-option ${defaultVisibilityForCurrentMode() === "private" ? "active-private" : ""}" data-vis-choice="private" id="chk-vis-private">🔒 Privé (moi seul·e)</button>
              <button type="button" class="vis-option ${defaultVisibilityForCurrentMode() === "shared" ? "active-shared" : ""}" data-vis-choice="shared" id="chk-vis-shared">🤝 Partager avec ${otherName}</button>
            </div>
            <input type="hidden" id="chk-visibility" value="${defaultVisibilityForCurrentMode()}" />

            <button type="submit" class="btn btn-primary btn-block">Enregistrer mon bilan</button>
          </form>
        </div>

        <h3 style="font-size:0.95rem;margin:14px 0 8px;">Bilans enregistrés</h3>
        ${visibleCheckins.length === 0 ? `<div class="card-soft"><p class="muted-text">Aucun bilan visible dans ce mode. Les bilans privés sont accessibles depuis l'espace de chaque partenaire.</p></div>` : ""}
        ${visibleCheckins.map((c) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span class="badge badge-terra">${escapeHtml(getPartnerName(c.author))} · ${escapeHtml(c.date)}</span>
              <span class="badge ${c.visibility === "shared" ? "badge-sage" : "badge-plum"}">${c.visibility === "shared" ? "🤝 Partagé" : "🔒 Privé"}</span>
            </div>
            <p style="margin:4px 0;font-size:0.84rem;"><strong>Connexion :</strong> ${"●".repeat(c.connection)}${"○".repeat(5 - c.connection)}</p>
            ${c.good ? `<p style="margin:4px 0;font-size:0.84rem;"><strong>Bienfaits :</strong> ${escapeHtml(c.good)}</p>` : ""}
            ${c.need ? `<p style="margin:4px 0;font-size:0.84rem;"><strong>Besoin :</strong> ${escapeHtml(c.need)}</p>` : ""}
            ${c.gratitude ? `<p style="margin:4px 0;font-size:0.84rem;"><strong>Gratitude :</strong> ${escapeHtml(c.gratitude)}</p>` : ""}
            ${c.visibility === "private" && state.activeMode === c.author
              ? `<div class="row-actions"><button type="button" class="btn btn-sage btn-sm" data-share-checkin="${c.id}">Partager avec ${otherName}</button></div>`
              : ""}
          </div>
        `).join("")}
      `;
    } else if (sec === "needs") {
      body = `
        <div class="card">
          <h3 style="margin:0 0 6px;font-size:1rem;">Exprimer un besoin sans jugement</h3>
          <p class="muted-text" style="margin-bottom:10px;">Formulez un ressenti en « Je » (inspiré de la Communication Non-Violente) pour faciliter l'écoute.</p>
          <form id="form-cnv">
            <div class="field">
              <label for="cnv-obs">1. Situation observée (faits neutres, sans reproche)</label>
              <input type="text" class="input" id="cnv-obs" placeholder="Ex : Quand nos soirées s'enchaînent avec du travail..." />
            </div>
            <div class="field">
              <label for="cnv-feel">2. Ce que je ressens</label>
              <input type="text" class="input" id="cnv-feel" placeholder="Ex : je me sens un peu seul·e et tendu·e..." />
            </div>
            <div class="field">
              <label for="cnv-need">3. Mon besoin important</label>
              <input type="text" class="input" id="cnv-need" placeholder="Ex : j'ai besoin de me sentir connecté·e à toi..." />
            </div>
            <div class="field">
              <label for="cnv-req">4. Ma demande claire et négociable</label>
              <input type="text" class="input" id="cnv-req" placeholder="Ex : Est-ce qu'on pourrait bloquer jeudi soir sans écrans ?" />
            </div>
            <button type="submit" class="btn btn-primary btn-block">Générer ma formulation bienveillante</button>
          </form>
          <div id="cnv-result" class="hidden" style="margin-top:12px;"></div>
        </div>
      `;
    } else if (sec === "listen") {
      const mm = String(Math.floor(state.timer.remainingSec / 60)).padStart(2, "0");
      const ss = String(state.timer.remainingSec % 60).padStart(2, "0");
      const speakerName = escapeHtml(getPartnerName(state.timer.speaker));
      const listenerName = escapeHtml(getPartnerName(state.timer.speaker === "partnerA" ? "partnerB" : "partnerA"));

      body = `
        <div class="card">
          <h3 style="margin:0 0 6px;font-size:1rem;">Exercice d'écoute active (Mode Miroir)</h3>
          <p class="muted-text">Pendant le minuteur, <strong>${speakerName}</strong> s'exprime librement et <strong>${listenerName}</strong> écoute sans interrompre ni se défendre.</p>

          <div class="timer-display" id="timer-display">${mm}:${ss}</div>

          <div style="display:flex;justify-content:center;gap:8px;margin-bottom:12px;">
            <button type="button" class="chip ${state.timer.durationSec === 120 ? "active" : ""}" data-timer-set="120">2 min</button>
            <button type="button" class="chip ${state.timer.durationSec === 180 ? "active" : ""}" data-timer-set="180">3 min</button>
            <button type="button" class="chip ${state.timer.durationSec === 300 ? "active" : ""}" data-timer-set="300">5 min</button>
          </div>

          <div class="row-actions" style="justify-content:center;">
            <button type="button" class="btn btn-sage btn-sm" data-action="timer-toggle">${state.timer.running ? "⏸ Pause" : "▶ Démarrer"}</button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="timer-reset">↺ Réinitialiser</button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="timer-swap">⇄ Inverser les rôles</button>
          </div>

          <div class="divider"></div>
          <strong style="font-size:0.84rem;">Ensuite, ${listenerName} reformule avec douceur :</strong>
          <ul style="margin:6px 0 0;padding-left:18px;font-size:0.82rem;color:var(--text-muted);">
            <li>« Si je t'ai bien compris·e, tu ressens… »</li>
            <li>« Ce qui est important pour toi dans cette situation, c'est… »</li>
            <li>« Est-ce que c'est bien cela, ou veux-tu préciser ? »</li>
          </ul>
        </div>
      `;
    } else if (sec === "prompts") {
      body = `
        <div class="consent-note">
          <strong>3 repères de dialogue :</strong> 1. Parler en « Je » · 2. Écouter pour comprendre, pas pour gagner · 3. Droit de pause à tout moment.
        </div>
        ${DATA.discussionPrompts.map((dp) => `
          <div class="card">
            <span class="badge badge-plum">${escapeHtml(dp.tag)}</span>
            <p style="margin:8px 0 0;font-family:var(--font-serif);font-size:1.02rem;">« ${escapeHtml(dp.prompt)} »</p>
          </div>
        `).join("")}
      `;
    }

    return `
      <h2 class="section-title">Outils de communication</h2>
      <div class="segmented">
        <button type="button" class="${sec === "checkin" ? "active" : ""}" data-talk-sec="checkin">Bilan hebdo</button>
        <button type="button" class="${sec === "needs" ? "active" : ""}" data-talk-sec="needs">Besoins</button>
        <button type="button" class="${sec === "listen" ? "active" : ""}" data-talk-sec="listen">Écoute</button>
        <button type="button" class="${sec === "prompts" ? "active" : ""}" data-talk-sec="prompts">Questions</button>
      </div>
      ${body}
      <div class="disclaimer-box">
        Ces outils soutiennent le dialogue quotidien mais ne remplacent pas un accompagnement thérapeutique ou médical en cas de souffrance profonde.
      </div>
    `;
  }

  // --- VUE 5 : ESPACE COMMUN (« NOUS ») ---
  function renderSpace() {
    const sec = state.subTabs.spaceSection;
    const filter = state.subTabs.spaceFilter;
    const activeAuthor = getActiveAuthorKey();
    const otherName = escapeHtml(getPartnerName(activeAuthor === "partnerA" ? "partnerB" : "partnerA"));

    function filterList(list) {
      return list.filter((item) => {
        if (!canViewItem(item)) return false;
        if (filter === "shared") return item.visibility === "shared";
        if (filter === "private") return item.visibility === "private";
        return true;
      });
    }

    let content = "";
    if (sec === "memories") {
      const items = filterList(state.memories);
      content = `
        <div class="card">
          <h3 style="margin:0 0 8px;font-size:0.98rem;">Noter un souvenir précieux</h3>
          <form id="form-memory">
            <div class="field">
              <label for="mem-title">Titre du moment</label>
              <input type="text" class="input" id="mem-title" placeholder="Ex : Notre fou rire sous la pluie" required />
            </div>
            <div class="field">
              <label for="mem-note">Ce que vous voulez retenir</label>
              <textarea class="textarea" id="mem-note" placeholder="Un détail, une phrase, une sensation..."></textarea>
            </div>
            <div class="visibility-toggle">
              <button type="button" class="vis-option ${defaultVisibilityForCurrentMode() === "private" ? "active-private" : ""}" data-mem-vis="private" id="mem-vis-private">🔒 Privé</button>
              <button type="button" class="vis-option ${defaultVisibilityForCurrentMode() === "shared" ? "active-shared" : ""}" data-mem-vis="shared" id="mem-vis-shared">🤝 Espace commun</button>
            </div>
            <input type="hidden" id="mem-visibility" value="${defaultVisibilityForCurrentMode()}" />
            <button type="submit" class="btn btn-primary btn-block btn-sm">Enregistrer le souvenir</button>
          </form>
        </div>

        ${items.map((m) => `
          <div class="item-row">
            <div style="flex:1;">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                <span class="badge">${escapeHtml(m.date)}</span>
                <span class="badge ${m.visibility === "shared" ? "badge-sage" : "badge-plum"}">${m.visibility === "shared" ? "🤝 Commun" : "🔒 Privé"}</span>
              </div>
              <strong style="font-size:0.95rem;">${escapeHtml(m.title)}</strong>
              ${m.note ? `<p class="muted-text" style="margin-top:3px;">${escapeHtml(m.note)}</p>` : ""}
              ${m.visibility === "private" && state.activeMode === m.author
                ? `<button type="button" class="btn btn-sage btn-sm" style="margin-top:8px;" data-share-item="memories:${m.id}">Partager avec ${otherName}</button>`
                : ""}
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-delete-item="memories:${m.id}" aria-label="Supprimer">🗑️</button>
          </div>
        `).join("")}
      `;
    } else if (sec === "goals") {
      const items = filterList(state.goals);
      content = `
        <div class="card">
          <h3 style="margin:0 0 8px;font-size:0.98rem;">Ajouter un objectif ou projet</h3>
          <form id="form-goal">
            <div class="field">
              <label for="goal-title">Projet ou intention</label>
              <input type="text" class="input" id="goal-title" placeholder="Ex : Épargner pour un voyage d'automne" required />
            </div>
            <div class="field">
              <label for="goal-cat">Domaine</label>
              <select class="select" id="goal-cat">
                ${DATA.pillars.map((p) => `<option value="${escapeHtml(p.label)}">${escapeHtml(p.label)}</option>`).join("")}
              </select>
            </div>
            <div class="visibility-toggle">
              <button type="button" class="vis-option ${defaultVisibilityForCurrentMode() === "private" ? "active-private" : ""}" data-goal-vis="private" id="goal-vis-private">🔒 Privé</button>
              <button type="button" class="vis-option ${defaultVisibilityForCurrentMode() === "shared" ? "active-shared" : ""}" data-goal-vis="shared" id="goal-vis-shared">🤝 Espace commun</button>
            </div>
            <input type="hidden" id="goal-visibility" value="${defaultVisibilityForCurrentMode()}" />
            <button type="submit" class="btn btn-primary btn-block btn-sm">Ajouter l'objectif</button>
          </form>
        </div>

        ${items.map((g) => `
          <div class="item-row">
            <button type="button" class="check-circle ${g.done ? "done" : ""}" data-toggle-done="goals:${g.id}" aria-label="Basculer terminé">${g.done ? "✓" : ""}</button>
            <div style="flex:1;">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
                <span class="badge badge-amber">${escapeHtml(g.category)}</span>
                <span class="badge ${g.visibility === "shared" ? "badge-sage" : "badge-plum"}">${g.visibility === "shared" ? "🤝 Commun" : "🔒 Privé"}</span>
              </div>
              <strong style="font-size:0.92rem;${g.done ? "text-decoration:line-through;opacity:0.65;" : ""}">${escapeHtml(g.title)}</strong>
              ${g.visibility === "private" && state.activeMode === g.author
                ? `<div style="margin-top:6px;"><button type="button" class="btn btn-sage btn-sm" data-share-item="goals:${g.id}">Partager avec ${otherName}</button></div>`
                : ""}
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-delete-item="goals:${g.id}" aria-label="Supprimer">🗑️</button>
          </div>
        `).join("")}
      `;
    } else if (sec === "outings") {
      const items = filterList(state.outings);
      content = `
        <div class="card">
          <h3 style="margin:0 0 8px;font-size:0.98rem;">Noter une idée de sortie</h3>
          <form id="form-outing">
            <div class="field">
              <label for="out-title">Idée de sortie ou rendez-vous</label>
              <input type="text" class="input" id="out-title" placeholder="Ex : Cinéma plein air ou brunch dimanche" required />
            </div>
            <div class="field">
              <label for="out-budget">Budget</label>
              <select class="select" id="out-budget">
                <option value="Gratuit">Gratuit</option>
                <option value="Doux">Doux</option>
                <option value="Festif">Festif</option>
              </select>
            </div>
            <div class="visibility-toggle">
              <button type="button" class="vis-option ${defaultVisibilityForCurrentMode() === "private" ? "active-private" : ""}" data-out-vis="private" id="out-vis-private">🔒 Privé</button>
              <button type="button" class="vis-option ${defaultVisibilityForCurrentMode() === "shared" ? "active-shared" : ""}" data-out-vis="shared" id="out-vis-shared">🤝 Espace commun</button>
            </div>
            <input type="hidden" id="out-visibility" value="${defaultVisibilityForCurrentMode()}" />
            <button type="submit" class="btn btn-primary btn-block btn-sm">Ajouter à notre liste</button>
          </form>
        </div>

        ${items.map((o) => `
          <div class="item-row">
            <button type="button" class="check-circle ${o.done ? "done" : ""}" data-toggle-done="outings:${o.id}" aria-label="Basculer réalisé">${o.done ? "✓" : ""}</button>
            <div style="flex:1;">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
                <span class="badge badge-sage">${escapeHtml(o.budget)}</span>
                <span class="badge ${o.visibility === "shared" ? "badge-sage" : "badge-plum"}">${o.visibility === "shared" ? "🤝 Commun" : "🔒 Privé"}</span>
              </div>
              <strong style="font-size:0.92rem;${o.done ? "text-decoration:line-through;opacity:0.65;" : ""}">${escapeHtml(o.title)}</strong>
              ${o.visibility === "private" && state.activeMode === o.author
                ? `<div style="margin-top:6px;"><button type="button" class="btn btn-sage btn-sm" data-share-item="outings:${o.id}">Partager avec ${otherName}</button></div>`
                : ""}
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-delete-item="outings:${o.id}" aria-label="Supprimer">🗑️</button>
          </div>
        `).join("")}
      `;
    }

    return `
      <h2 class="section-title">Notre espace « Nous »</h2>
      <p class="section-sub">Souvenirs, objectifs communs et idées de sorties, avec contrôle total sur ce qui reste privé.</p>

      <div class="segmented">
        <button type="button" class="${sec === "memories" ? "active" : ""}" data-space-sec="memories">Souvenirs</button>
        <button type="button" class="${sec === "goals" ? "active" : ""}" data-space-sec="goals">Objectifs</button>
        <button type="button" class="${sec === "outings" ? "active" : ""}" data-space-sec="outings">Sorties</button>
      </div>

      <div class="chip-scroll">
        <button type="button" class="chip ${filter === "all" ? "active" : ""}" data-space-filter="all">Tout afficher</button>
        <button type="button" class="chip ${filter === "shared" ? "active" : ""}" data-space-filter="shared">🤝 Partagés ensemble</button>
        ${state.activeMode !== "together" ? `<button type="button" class="chip ${filter === "private" ? "active" : ""}" data-space-filter="private">🔒 Mes notes privées</button>` : ""}
      </div>

      ${content}
    `;
  }

  // --- FEUILLES MODALES : PROFIL, CONFIDENTIALITÉ, RAPPELS & SÉCURITÉ ---
  function openSheet(title, html) {
    document.getElementById("sheet-title").textContent = title;
    document.getElementById("sheet-body").innerHTML = html;
    document.getElementById("sheet-backdrop").classList.remove("hidden");
  }

  function closeSheet() {
    document.getElementById("sheet-backdrop").classList.add("hidden");
  }

  function openOnboardingSheet() {
    const a = state.partners.partnerA;
    const b = state.partners.partnerB;

    openSheet("Profil du couple & préférences", `
      <form id="form-profile">
        <div class="field">
          <label for="prof-stage">Étape ou situation du couple</label>
          <select class="select" id="prof-stage">
            ${DATA.relationshipStages.map((s) => `<option value="${s.id}" ${state.couple.stage === s.id ? "selected" : ""}>${escapeHtml(s.label)} — ${escapeHtml(s.desc)}</option>`).join("")}
          </select>
        </div>

        <div class="field">
          <label>Besoins prioritaires du couple</label>
          <div class="pill-select-group" id="prof-needs">
            ${DATA.pillars.map((p) => `
              <button type="button" class="pill-check ${state.couple.sharedNeeds.includes(p.id) ? "selected" : ""}" data-need-pill="${p.id}">${p.icon} ${escapeHtml(p.label)}</button>
            `).join("")}
          </div>
        </div>

        <div class="divider"></div>
        <h3 style="margin:0 0 8px;font-size:0.95rem;">🌿 Partenaire 1</h3>
        <div class="field">
          <label for="a-name">Prénom ou pseudo</label>
          <input type="text" class="input" id="a-name" value="${escapeHtml(a.name)}" required />
        </div>
        <div class="field">
          <label for="a-love">Langage d'affection préféré</label>
          <select class="select" id="a-love">
            ${DATA.loveLanguages.map((l) => `<option value="${l.id}" ${a.loveLanguage === l.id ? "selected" : ""}>${escapeHtml(l.label)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label for="a-energy">Style d'activités</label>
          <select class="select" id="a-energy">
            ${DATA.energyStyles.map((e) => `<option value="${e.id}" ${a.energyStyle === e.id ? "selected" : ""}>${escapeHtml(e.label)}</option>`).join("")}
          </select>
        </div>

        <div class="divider"></div>
        <h3 style="margin:0 0 8px;font-size:0.95rem;">☀️ Partenaire 2</h3>
        <div class="field">
          <label for="b-name">Prénom ou pseudo</label>
          <input type="text" class="input" id="b-name" value="${escapeHtml(b.name)}" required />
        </div>
        <div class="field">
          <label for="b-love">Langage d'affection préféré</label>
          <select class="select" id="b-love">
            ${DATA.loveLanguages.map((l) => `<option value="${l.id}" ${b.loveLanguage === l.id ? "selected" : ""}>${escapeHtml(l.label)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label for="b-energy">Style d'activités</label>
          <select class="select" id="b-energy">
            ${DATA.energyStyles.map((e) => `<option value="${e.id}" ${b.energyStyle === e.id ? "selected" : ""}>${escapeHtml(e.label)}</option>`).join("")}
          </select>
        </div>

        <button type="submit" class="btn btn-primary btn-block" style="margin-top:8px;">Enregistrer nos préférences</button>
      </form>
    `);

    document.querySelectorAll("[data-need-pill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.classList.toggle("selected");
      });
    });

    document.getElementById("form-profile").addEventListener("submit", (e) => {
      e.preventDefault();
      const selectedNeeds = Array.from(document.querySelectorAll("[data-need-pill].selected")).map((el) => el.dataset.needPill);
      state.couple.stage = document.getElementById("prof-stage").value;
      state.couple.sharedNeeds = selectedNeeds.length ? selectedNeeds : ["communication"];
      state.partners.partnerA.name = document.getElementById("a-name").value.trim() || "Camille";
      state.partners.partnerA.loveLanguage = document.getElementById("a-love").value;
      state.partners.partnerA.energyStyle = document.getElementById("a-energy").value;
      state.partners.partnerB.name = document.getElementById("b-name").value.trim() || "Sacha";
      state.partners.partnerB.loveLanguage = document.getElementById("b-love").value;
      state.partners.partnerB.energyStyle = document.getElementById("b-energy").value;
      state.onboarded = true;
      saveState();
      closeSheet();
      render();
      showToast("Profil du couple mis à jour ✨");
    });
  }

  function openSettingsSheet() {
    const rem = state.couple.reminders;
    openSheet("Confidentialité, rappels & réglages", `
      <div class="card-soft">
        <strong style="font-size:0.88rem;">🔒 Confidentialité locale</strong>
        <p class="muted-text" style="margin-top:4px;">Aucune donnée n'est envoyée sur Internet. Tout reste dans votre navigateur/appareil.</p>
      </div>

      <form id="form-settings">
        <h3 style="margin:12px 0 8px;font-size:0.95rem;">🔔 Rappels doux facultatifs</h3>
        <div class="field" style="display:flex;align-items:center;justify-content:space-between;">
          <label for="rem-enabled" style="margin:0;">Activer un rappel hebdomadaire</label>
          <input type="checkbox" id="rem-enabled" ${rem.enabled ? "checked" : ""} style="width:20px;height:20px;accent-color:var(--terra);" />
        </div>
        <div class="field">
          <label for="rem-day">Jour souhaité</label>
          <select class="select" id="rem-day">
            ${["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"].map((d) => `<option value="${d}" ${rem.day === d ? "selected" : ""}>${d}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label for="rem-time">Heure douce</label>
          <input type="time" class="input" id="rem-time" value="${escapeHtml(rem.time)}" />
        </div>
        <div class="field">
          <label for="rem-topic">Intention du rappel</label>
          <input type="text" class="input" id="rem-topic" value="${escapeHtml(rem.topic)}" />
        </div>

        <div class="divider"></div>
        <h3 style="margin:0 0 8px;font-size:0.95rem;">🔐 Verrouillage par code PIN (optionnel)</h3>
        <div class="field">
          <label for="set-pin">Code à 4 chiffres (laisser vide pour désactiver)</label>
          <input type="password" inputmode="numeric" maxlength="4" pattern="\\d{4}" class="input" id="set-pin" value="${escapeHtml(state.couple.pinCode)}" placeholder="Ex : 1234" />
        </div>

        <div class="field">
          <label for="set-country">Pays pour les numéros d'aide &amp; sécurité</label>
          <select class="select" id="set-country">
            ${DATA.safetyResources.map((r) => `<option value="${escapeHtml(r.country)}" ${state.couple.country === r.country ? "selected" : ""}>${r.flag} ${escapeHtml(r.country)}</option>`).join("")}
          </select>
        </div>

        <button type="submit" class="btn btn-primary btn-block">Sauvegarder les réglages</button>
      </form>

      <div class="row-actions" style="margin-top:12px;">
        <button type="button" class="btn btn-primary btn-sm" id="btn-open-pay-from-settings">💳 Paiements (Wave / Orange Money)</button>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-test-reminder">Tester un rappel</button>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-edit-couple">Modifier le couple</button>
        <button type="button" class="btn btn-ghost btn-sm" style="color:var(--safety);" id="btn-reset-all">Effacer mes données</button>
      </div>

      <div class="disclaimer-box">
        Lueur encourage le respect, le consentement et l'écoute mutuelle. Elle ne remplace pas un·e professionnel·le de santé mentale ou un·e thérapeute de couple.
      </div>
    `);

    document.getElementById("form-settings").addEventListener("submit", (e) => {
      e.preventDefault();
      const pinVal = document.getElementById("set-pin").value.trim();
      if (pinVal && !/^\d{4}$/.test(pinVal)) {
        showToast("Le code PIN doit contenir exactement 4 chiffres.");
        return;
      }
      state.couple.reminders.enabled = document.getElementById("rem-enabled").checked;
      state.couple.reminders.day = document.getElementById("rem-day").value;
      state.couple.reminders.time = document.getElementById("rem-time").value || "19:00";
      state.couple.reminders.topic = document.getElementById("rem-topic").value.trim() || "Moment à deux";
      state.couple.pinCode = pinVal;
      state.couple.country = document.getElementById("set-country").value;
      saveState();
      closeSheet();
      render();
      showToast("Réglages enregistrés 🔒");
    });

    document.getElementById("btn-open-pay-from-settings").addEventListener("click", () => {
      openPaymentSheet();
    });

    document.getElementById("btn-test-reminder").addEventListener("click", () => {
      const msg = `✦ Lueur (${state.couple.reminders.day} ${state.couple.reminders.time}) : ${state.couple.reminders.topic}`;
      if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission().then((perm) => {
          if (perm === "granted") {
            new Notification("Lueur — Rappel doux", { body: state.couple.reminders.topic });
          } else {
            showToast(msg);
          }
        });
      } else if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Lueur — Rappel doux", { body: state.couple.reminders.topic });
      } else {
        showToast(msg);
      }
    });

    document.getElementById("btn-edit-couple").addEventListener("click", () => {
      openOnboardingSheet();
    });

    document.getElementById("btn-reset-all").addEventListener("click", () => {
      if (confirm("Effacer toutes vos données enregistrées sur cet appareil ? Cette action est définitive.")) {
        localStorage.removeItem(STORAGE_KEY);
        state = createDefaultState();
        closeSheet();
        render();
        showToast("Données effacées localement.");
      }
    });
  }

  function openPaymentSheet() {
    let selectedPlan = DATA.paymentPlans[0];
    let selectedMethod = "wave";

    openSheet("💳 Paiement Wave & Orange Money", `
      <div class="pay-demo-note">
        <strong>Aperçu interactif (sans débit réel) :</strong> cette interface simule localement le parcours Wave et Orange Money. Les outils de dialogue et d'aide sécurité (🛡️) restent toujours 100 % gratuits.
      </div>

      <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:6px;">1. Choisir une formule ou un soutien</label>
      <div class="plan-grid" id="pay-plan-grid">
        ${DATA.paymentPlans.map((p, idx) => `
          <button type="button" class="plan-card ${idx === 0 ? "active" : ""}" data-plan-id="${p.id}">
            <strong>${escapeHtml(p.label)}</strong>
            <span>${p.amount.toLocaleString("fr-FR")} FCFA</span>
          </button>
        `).join("")}
      </div>

      <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:6px;">2. Choisir la méthode de paiement</label>
      <div class="pay-method-grid">
        <button type="button" class="pay-method-card active-wave" id="pick-wave" data-pay-method="wave">
          <span class="pay-logo pay-logo-wave" aria-hidden="true">W</span>
          <strong style="font-size:0.86rem;">Wave</strong>
          <span class="muted-text" style="font-size:0.72rem;">Zéro frais · Validation rapide</span>
        </button>
        <button type="button" class="pay-method-card" id="pick-om" data-pay-method="orange_money">
          <span class="pay-logo pay-logo-om" aria-hidden="true">OM</span>
          <strong style="font-size:0.86rem;">Orange Money</strong>
          <span class="muted-text" style="font-size:0.72rem;">Numéro + code #144#</span>
        </button>
      </div>

      <form id="form-payment">
        <div class="field">
          <label for="pay-prefix">Pays / Indicatif</label>
          <select class="select" id="pay-prefix">
            ${DATA.mobileMoneyPrefixes.map((c) => `<option value="${c.code}">${escapeHtml(c.label)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label for="pay-phone">Numéro Mobile Money</label>
          <input type="tel" inputmode="numeric" class="input" id="pay-phone" placeholder="Ex : 77 123 45 67" required />
        </div>
        <div class="field" id="pay-otp-wrap">
          <label for="pay-code" id="pay-code-label">Code de confirmation Wave (4 chiffres, simulation)</label>
          <input type="text" inputmode="numeric" maxlength="6" class="input" id="pay-code" placeholder="Ex : 1234" required />
        </div>
        <button type="submit" class="btn btn-primary btn-block" id="btn-pay-submit">Valider avec Wave (1 500 FCFA)</button>
      </form>

      ${state.payments.length ? `
        <div class="divider"></div>
        <strong style="font-size:0.85rem;">Reçus récents (enregistrés localement)</strong>
        <div style="margin-top:8px;">
          ${state.payments.slice(0, 3).map((pm) => `
            <div class="card-soft" style="margin-bottom:8px;padding:10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:0.82rem;">${escapeHtml(pm.methodLabel)} · ${pm.amount.toLocaleString("fr-FR")} FCFA</strong>
                <span class="badge badge-sage">✓ Simulé</span>
              </div>
              <p class="muted-text" style="font-size:0.74rem;margin-top:3px;">${escapeHtml(pm.planLabel)} · ${escapeHtml(pm.phone)} · ${escapeHtml(pm.date)}</p>
            </div>
          `).join("")}
        </div>
      ` : ""}
    `);

    const updatePayUi = () => {
      const methodLabel = selectedMethod === "wave" ? "Wave" : "Orange Money";
      document.getElementById("pick-wave").classList.toggle("active-wave", selectedMethod === "wave");
      document.getElementById("pick-om").classList.toggle("active-om", selectedMethod === "orange_money");
      document.getElementById("pay-code-label").textContent = selectedMethod === "wave"
        ? "Code de validation Wave (simulation locale)"
        : "Code temporaire Orange Money #144# (simulation locale)";
      document.getElementById("btn-pay-submit").textContent =
        `Valider avec ${methodLabel} (${selectedPlan.amount.toLocaleString("fr-FR")} FCFA)`;
    };

    document.querySelectorAll("[data-plan-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-plan-id]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        selectedPlan = DATA.paymentPlans.find((p) => p.id === btn.dataset.planId) || DATA.paymentPlans[0];
        updatePayUi();
      });
    });

    document.querySelectorAll("[data-pay-method]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedMethod = btn.dataset.payMethod;
        updatePayUi();
      });
    });

    document.getElementById("form-payment").addEventListener("submit", (e) => {
      e.preventDefault();
      const prefix = document.getElementById("pay-prefix").value;
      const phone = document.getElementById("pay-phone").value.replace(/\s+/g, "").trim();
      const code = document.getElementById("pay-code").value.trim();

      if (!/^\d{8,10}$/.test(phone)) {
        showToast("Veuillez saisir un numéro mobile valide (8 à 10 chiffres).");
        return;
      }
      if (!/^\d{4,6}$/.test(code)) {
        showToast("Veuillez saisir un code de confirmation de 4 à 6 chiffres.");
        return;
      }

      const methodLabel = selectedMethod === "wave" ? "Wave" : "Orange Money";
      state.subscription = {
        active: true,
        planLabel: selectedPlan.label,
        method: methodLabel
      };
      state.payments.unshift({
        id: "pay-" + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        planLabel: selectedPlan.label,
        amount: selectedPlan.amount,
        method: selectedMethod,
        methodLabel,
        phone: `${prefix} ${phone.slice(0, 2)} *** ${phone.slice(-2)}`
      });
      saveState();
      closeSheet();
      render();
      showToast(`Paiement ${methodLabel} simulé avec succès ✨`);
    });
  }

  function openSafetySheet() {
    const selectedCountry = state.couple.country || "France";
    openSheet("🛡️ Soutien, écoute & sécurité", `
      <div class="card" style="background:var(--bg-safety-soft);border-color:rgba(166,61,64,0.3);">
        <strong style="color:var(--safety);font-size:0.95rem;">Votre sécurité passe avant tout.</strong>
        <p style="margin:6px 0 0;font-size:0.84rem;">
          Une relation saine repose toujours sur le respect et l'absence de peur. Si vous subissez des violences (physiques, verbales, psychologiques, économiques), des menaces ou ressentez un danger immédiat :
        </p>
        <ul style="margin:8px 0 0;padding-left:18px;font-size:0.82rem;">
          <li><strong>En danger immédiat :</strong> mettez-vous à l'abri si possible et appelez les secours de votre pays.</li>
          <li><strong>Ne restez pas isolé·e :</strong> parlez à une personne de confiance (proche, médecin, collègue, voisin·e).</li>
          <li><strong>Discrétion :</strong> utilisez le bouton « Masquer rapidement » ci-dessous si quelqu'un s'approche de votre écran.</li>
        </ul>
      </div>

      <div class="field">
        <label for="safety-country-select">Afficher les services de votre pays :</label>
        <select class="select" id="safety-country-select">
          ${DATA.safetyResources.map((r) => `<option value="${escapeHtml(r.country)}" ${selectedCountry === r.country ? "selected" : ""}>${r.flag} ${escapeHtml(r.country)}</option>`).join("")}
        </select>
      </div>

      <div id="safety-country-list"></div>

      <div class="row-actions" style="margin-top:12px;">
        <button type="button" class="btn btn-primary btn-block" id="btn-quick-hide">Masquer rapidement cet écran</button>
      </div>

      <div class="disclaimer-box">
        Lueur est une application d'entraide relationnelle du quotidien ; elle ne fournit pas de prise en charge d'urgence ni de suivi médical ou thérapeutique.
      </div>
    `);

    function renderCountryServices(countryName) {
      const resource = DATA.safetyResources.find((r) => r.country === countryName) || DATA.safetyResources[0];
      document.getElementById("safety-country-list").innerHTML = resource.services.map((srv) => `
        <div class="card" style="margin-bottom:8px;padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong style="font-size:0.86rem;">${escapeHtml(srv.name)}</strong>
            <span class="badge badge-terra" style="font-weight:700;">${escapeHtml(srv.number)}</span>
          </div>
          <p class="muted-text" style="margin-top:4px;font-size:0.78rem;">${escapeHtml(srv.note)}</p>
        </div>
      `).join("");
    }

    renderCountryServices(selectedCountry);

    document.getElementById("safety-country-select").addEventListener("change", (e) => {
      state.couple.country = e.target.value;
      saveState();
      renderCountryServices(e.target.value);
    });

    document.getElementById("btn-quick-hide").addEventListener("click", () => {
      document.getElementById("safety-inline-banner").classList.add("hidden");
      closeSheet();
      state.activeTab = "home";
      render();
    });
  }

  // --- GESTION DES ÉVÉNEMENTS DE VUE ---
  function bindViewEvents() {
    // Onboarding, Settings & Paiements
    document.querySelectorAll('[data-action="open-onboarding"]').forEach((el) => el.addEventListener("click", openOnboardingSheet));
    document.querySelectorAll('[data-action="open-settings"]').forEach((el) => el.addEventListener("click", openSettingsSheet));
    document.querySelectorAll('[data-action="open-payment"]').forEach((el) => el.addEventListener("click", openPaymentSheet));
    document.querySelectorAll('[data-action="dismiss-onboarding"]').forEach((el) => el.addEventListener("click", () => {
      state.onboarded = true;
      saveState();
      render();
    }));

    document.querySelectorAll('[data-action="go-suggestion"]').forEach((el) => el.addEventListener("click", () => {
      const sug = getDailySuggestion();
      state.activeTab = sug.goTo.tab;
      Object.assign(state.subTabs, sug.goTo.sub);
      saveState();
      render();
    }));

    // Mood buttons
    document.querySelectorAll("[data-mood]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = getActiveAuthorKey();
        state.partners[key].mood = btn.dataset.mood;
        saveState();
        render();
        showToast("Météo intérieure enregistrée ✨");
      });
    });

    // Quick tiles
    document.querySelectorAll("[data-nav]").forEach((tile) => {
      tile.addEventListener("click", () => {
        state.activeTab = tile.dataset.nav;
        if (tile.dataset.sub) {
          Object.assign(state.subTabs, JSON.parse(tile.dataset.sub));
        }
        saveState();
        render();
      });
    });

    // Conseils : filtres, favoris, ajout objectif
    document.querySelectorAll("[data-advice-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.subTabs.advicePillar = btn.dataset.adviceFilter;
        saveState();
        render();
      });
    });

    document.querySelectorAll("[data-toggle-fav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleFav;
        if (state.favorites.includes(id)) {
          state.favorites = state.favorites.filter((x) => x !== id);
          showToast("Retiré des favoris");
        } else {
          state.favorites.push(id);
          showToast("Ajouté aux favoris 💛");
        }
        saveState();
        render();
      });
    });

    document.querySelectorAll("[data-advice-to-goal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.goals.unshift({
          id: "goal-" + Date.now(),
          title: btn.dataset.adviceToGoal,
          category: btn.dataset.pillar,
          done: false,
          author: getActiveAuthorKey(),
          visibility: defaultVisibilityForCurrentMode()
        });
        saveState();
        showToast("Ajouté dans « Nous > Objectifs »");
      });
    });

    // À deux : sous-onglets & jeux
    document.querySelectorAll("[data-play-sec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.subTabs.playSection = btn.dataset.playSec;
        saveState();
        render();
      });
    });

    document.querySelectorAll("[data-q-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.questionDeck.level = btn.dataset.qLevel;
        state.questionDeck.index = 0;
        saveState();
        render();
      });
    });

    const toggleSepQ = document.querySelector('[data-action="toggle-separate-q"]');
    if (toggleSepQ) {
      toggleSepQ.addEventListener("click", () => {
        state.questionDeck.separateMode = !state.questionDeck.separateMode;
        saveState();
        render();
      });
    }

    const nextQ = document.querySelector('[data-action="next-q"]');
    const prevQ = document.querySelector('[data-action="prev-q"]');
    const randQ = document.querySelector('[data-action="random-q"]');
    if (nextQ) nextQ.addEventListener("click", () => { state.questionDeck.index += 1; resetSepAnswers(false); saveState(); render(); });
    if (prevQ) prevQ.addEventListener("click", () => { state.questionDeck.index = Math.max(0, state.questionDeck.index - 1); resetSepAnswers(false); saveState(); render(); });
    if (randQ) randQ.addEventListener("click", () => {
      const deckLen = DATA.knowEachOtherQuestions.filter((q) => state.questionDeck.level === "Toutes" || q.level === state.questionDeck.level).length || 1;
      state.questionDeck.index = Math.floor(Math.random() * deckLen);
      resetSepAnswers(false);
      saveState();
      render();
    });

    const lockA = document.querySelector('[data-action="lock-sep-a"]');
    const lockB = document.querySelector('[data-action="lock-sep-b"]');
    const revealSep = document.querySelector('[data-action="reveal-sep"]');
    const resetSep = document.querySelector('[data-action="reset-sep-answers"]');
    if (lockA) lockA.addEventListener("click", () => {
      const val = document.getElementById("sep-ans-a").value.trim();
      checkSafetyText(val);
      state.questionDeck.answers.partnerA = val;
      state.questionDeck.answers.lockedA = true;
      saveState();
      render();
    });
    if (lockB) lockB.addEventListener("click", () => {
      const val = document.getElementById("sep-ans-b").value.trim();
      checkSafetyText(val);
      state.questionDeck.answers.partnerB = val;
      state.questionDeck.answers.lockedB = true;
      saveState();
      render();
    });
    if (revealSep) revealSep.addEventListener("click", () => {
      const elA = document.getElementById("sep-ans-a");
      const elB = document.getElementById("sep-ans-b");
      if (elA) { checkSafetyText(elA.value); state.questionDeck.answers.partnerA = elA.value.trim(); }
      if (elB) { checkSafetyText(elB.value); state.questionDeck.answers.partnerB = elB.value.trim(); }
      state.questionDeck.answers.revealed = true;
      saveState();
      render();
    });
    if (resetSep) resetSep.addEventListener("click", () => { resetSepAnswers(true); });

    document.querySelectorAll("[data-accept-ch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.acceptCh;
        if (state.acceptedChallenges.includes(id)) {
          state.acceptedChallenges = state.acceptedChallenges.filter((x) => x !== id);
        } else {
          state.acceptedChallenges.push(id);
          showToast("Défi accepté ensemble !");
        }
        saveState();
        render();
      });
    });

    document.querySelectorAll("[data-done-ch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.doneCh;
        if (!state.completedChallenges.includes(id)) {
          state.completedChallenges.push(id);
          showToast("Bravo pour ce beau moment ✨");
        } else {
          state.completedChallenges = state.completedChallenges.filter((x) => x !== id);
        }
        saveState();
        render();
      });
    });

    document.querySelectorAll("[data-budget-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.dateFilter.budget = btn.dataset.budgetFilter;
        saveState();
        render();
      });
    });

    document.querySelectorAll("[data-save-outing]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.outings.unshift({
          id: "out-" + Date.now(),
          title: btn.dataset.saveOuting,
          budget: btn.dataset.outingBudget,
          done: false,
          author: getActiveAuthorKey(),
          visibility: defaultVisibilityForCurrentMode()
        });
        saveState();
        showToast("Ajouté dans « Nous > Sorties »");
      });
    });

    // Dialoguer : sous-onglets
    document.querySelectorAll("[data-talk-sec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.subTabs.talkSection = btn.dataset.talkSec;
        saveState();
        render();
      });
    });

    // Formulaire Bilan hebdomadaire
    bindVisToggle("chk-vis-private", "chk-vis-shared", "chk-visibility");
    const formCheckin = document.getElementById("form-checkin");
    if (formCheckin) {
      formCheckin.addEventListener("submit", (e) => {
        e.preventDefault();
        const good = document.getElementById("chk-good").value.trim();
        const need = document.getElementById("chk-need").value.trim();
        const grat = document.getElementById("chk-grat").value.trim();
        checkSafetyText(`${good} ${need} ${grat}`);

        state.checkIns.unshift({
          id: "chk-" + Date.now(),
          date: new Date().toISOString().slice(0, 10),
          author: getActiveAuthorKey(),
          visibility: document.getElementById("chk-visibility").value,
          connection: Number(document.getElementById("chk-conn").value),
          good,
          need,
          gratitude: grat
        });
        saveState();
        render();
        showToast("Bilan enregistré avec douceur 🌿");
      });
    }

    document.querySelectorAll("[data-share-checkin]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = state.checkIns.find((c) => c.id === btn.dataset.shareCheckin);
        if (target) {
          target.visibility = "shared";
          saveState();
          render();
          showToast("Bilan partagé avec votre partenaire 🤝");
        }
      });
    });

    // Formulaire CNV
    const formCnv = document.getElementById("form-cnv");
    if (formCnv) {
      formCnv.addEventListener("submit", (e) => {
        e.preventDefault();
        const obs = document.getElementById("cnv-obs").value.trim();
        const feel = document.getElementById("cnv-feel").value.trim();
        const need = document.getElementById("cnv-need").value.trim();
        const req = document.getElementById("cnv-req").value.trim();
        checkSafetyText(`${obs} ${feel} ${need} ${req}`);

        const sentence = `${obs ? obs + ", " : ""}${feel ? feel + ", " : ""}${need ? "parce que " + need + ". " : ""}${req || ""}`.trim();
        const resBox = document.getElementById("cnv-result");
        resBox.classList.remove("hidden");
        resBox.innerHTML = `
          <div class="card-soft">
            <strong style="font-size:0.84rem;color:var(--sage-dark);">Formulation suggérée :</strong>
            <p style="margin:6px 0 10px;font-family:var(--font-serif);font-size:0.98rem;">« ${escapeHtml(sentence || "Prenez le temps de remplir au moins un champ.")} »</p>
            <div class="row-actions">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-cnv">Copier</button>
              <button type="button" class="btn btn-sage btn-sm" id="btn-save-cnv-goal">Enregistrer en privé dans Nous</button>
            </div>
          </div>
        `;
        document.getElementById("btn-copy-cnv").addEventListener("click", () => {
          if (navigator.clipboard) navigator.clipboard.writeText(sentence);
          showToast("Message copié !");
        });
        document.getElementById("btn-save-cnv-goal").addEventListener("click", () => {
          state.memories.unshift({
            id: "mem-" + Date.now(),
            date: new Date().toISOString().slice(0, 10),
            title: "Note pour dialoguer",
            emotion: "Besoin",
            note: sentence,
            author: getActiveAuthorKey(),
            visibility: "private"
          });
          saveState();
          showToast("Sauvegardé dans vos notes privées 🔒");
        });
      });
    }

    // Minuteur d'écoute active
    document.querySelectorAll("[data-timer-set]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopTimer();
        const sec = Number(btn.dataset.timerSet);
        state.timer.durationSec = sec;
        state.timer.remainingSec = sec;
        saveState();
        render();
      });
    });

    const tToggle = document.querySelector('[data-action="timer-toggle"]');
    const tReset = document.querySelector('[data-action="timer-reset"]');
    const tSwap = document.querySelector('[data-action="timer-swap"]');
    if (tToggle) tToggle.addEventListener("click", () => { state.timer.running ? stopTimer() : startTimer(); render(); });
    if (tReset) tReset.addEventListener("click", () => { stopTimer(); state.timer.remainingSec = state.timer.durationSec; saveState(); render(); });
    if (tSwap) tSwap.addEventListener("click", () => {
      state.timer.speaker = state.timer.speaker === "partnerA" ? "partnerB" : "partnerA";
      saveState();
      render();
    });

    // Espace Nous
    document.querySelectorAll("[data-space-sec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.subTabs.spaceSection = btn.dataset.spaceSec;
        saveState();
        render();
      });
    });

    document.querySelectorAll("[data-space-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.subTabs.spaceFilter = btn.dataset.spaceFilter;
        saveState();
        render();
      });
    });

    bindVisToggle("mem-vis-private", "mem-vis-shared", "mem-visibility");
    bindVisToggle("goal-vis-private", "goal-vis-shared", "goal-visibility");
    bindVisToggle("out-vis-private", "out-vis-shared", "out-visibility");

    const formMem = document.getElementById("form-memory");
    if (formMem) {
      formMem.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("mem-title").value.trim();
        const note = document.getElementById("mem-note").value.trim();
        checkSafetyText(`${title} ${note}`);
        state.memories.unshift({
          id: "mem-" + Date.now(),
          date: new Date().toISOString().slice(0, 10),
          title,
          emotion: "Souvenir",
          note,
          author: getActiveAuthorKey(),
          visibility: document.getElementById("mem-visibility").value
        });
        saveState();
        render();
        showToast("Souvenir ajouté ✨");
      });
    }

    const formGoal = document.getElementById("form-goal");
    if (formGoal) {
      formGoal.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("goal-title").value.trim();
        checkSafetyText(title);
        state.goals.unshift({
          id: "goal-" + Date.now(),
          title,
          category: document.getElementById("goal-cat").value,
          done: false,
          author: getActiveAuthorKey(),
          visibility: document.getElementById("goal-visibility").value
        });
        saveState();
        render();
        showToast("Objectif ajouté 🧭");
      });
    }

    const formOut = document.getElementById("form-outing");
    if (formOut) {
      formOut.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("out-title").value.trim();
        checkSafetyText(title);
        state.outings.unshift({
          id: "out-" + Date.now(),
          title,
          budget: document.getElementById("out-budget").value,
          done: false,
          author: getActiveAuthorKey(),
          visibility: document.getElementById("out-visibility").value
        });
        saveState();
        render();
        showToast("Idée de sortie ajoutée !");
      });
    }

    document.querySelectorAll("[data-toggle-done]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [col, id] = btn.dataset.toggleDone.split(":");
        const target = state[col].find((x) => x.id === id);
        if (target) {
          target.done = !target.done;
          saveState();
          render();
        }
      });
    });

    document.querySelectorAll("[data-share-item]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [col, id] = btn.dataset.shareItem.split(":");
        const target = state[col].find((x) => x.id === id);
        if (target) {
          target.visibility = "shared";
          saveState();
          render();
          showToast("Partagé dans l'espace commun 🤝");
        }
      });
    });

    document.querySelectorAll("[data-delete-item]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [col, id] = btn.dataset.deleteItem.split(":");
        state[col] = state[col].filter((x) => x.id !== id);
        saveState();
        render();
        showToast("Élément supprimé");
      });
    });
  }

  function bindVisToggle(privId, sharedId, inputId) {
    const pBtn = document.getElementById(privId);
    const sBtn = document.getElementById(sharedId);
    const hidden = document.getElementById(inputId);
    if (!pBtn || !sBtn || !hidden) return;
    pBtn.addEventListener("click", () => {
      hidden.value = "private";
      pBtn.classList.add("active-private");
      sBtn.classList.remove("active-shared");
    });
    sBtn.addEventListener("click", () => {
      hidden.value = "shared";
      sBtn.classList.add("active-shared");
      pBtn.classList.remove("active-private");
    });
  }

  function resetSepAnswers(shouldRender) {
    state.questionDeck.answers = { partnerA: "", partnerB: "", lockedA: false, lockedB: false, revealed: false };
    if (shouldRender) {
      saveState();
      render();
    }
  }

  function startTimer() {
    if (state.timer.running) return;
    state.timer.running = true;
    timerInterval = setInterval(() => {
      if (state.timer.remainingSec > 0) {
        state.timer.remainingSec -= 1;
        const disp = document.getElementById("timer-display");
        if (disp) {
          const mm = String(Math.floor(state.timer.remainingSec / 60)).padStart(2, "0");
          const ss = String(state.timer.remainingSec % 60).padStart(2, "0");
          disp.textContent = `${mm}:${ss}`;
        }
      } else {
        stopTimer();
        render();
        showToast("Temps écoulé ! Place à la reformulation bienveillante 🌿");
      }
    }, 1000);
  }

  function stopTimer() {
    state.timer.running = false;
    clearInterval(timerInterval);
  }

  // --- PIN LOCK ---
  function initPinOverlay() {
    if (!state.couple.pinCode) return;
    const overlay = document.getElementById("pin-overlay");
    overlay.classList.remove("hidden");

    const updateDots = () => {
      const dots = document.querySelectorAll("#pin-dots span");
      dots.forEach((d, i) => d.classList.toggle("filled", i < pinBuffer.length));
    };

    document.getElementById("pin-keypad").addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      if (btn.dataset.action === "safety") {
        openSafetySheet();
        return;
      }
      if (btn.dataset.action === "back") {
        pinBuffer = pinBuffer.slice(0, -1);
        updateDots();
        return;
      }
      if (btn.dataset.digit && pinBuffer.length < 4) {
        pinBuffer += btn.dataset.digit;
        updateDots();
        if (pinBuffer.length === 4) {
          if (pinBuffer === state.couple.pinCode) {
            overlay.classList.add("hidden");
            pinBuffer = "";
          } else {
            document.getElementById("pin-error").classList.remove("hidden");
            pinBuffer = "";
            setTimeout(updateDots, 250);
          }
        }
      }
    });
  }

  // --- INITIALISATION GLOBALE ---
  function init() {
    document.querySelectorAll(".mode-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeMode = btn.dataset.mode;
        if (state.activeMode === "together" && state.subTabs.spaceFilter === "private") {
          state.subTabs.spaceFilter = "all";
        }
        saveState();
        render();
      });
    });

    document.querySelectorAll(".nav-item").forEach((nav) => {
      nav.addEventListener("click", () => {
        state.activeTab = nav.dataset.tab;
        saveState();
        render();
      });
    });

    document.getElementById("btn-open-settings").addEventListener("click", openSettingsSheet);
    document.getElementById("btn-open-safety").addEventListener("click", openSafetySheet);
    document.getElementById("btn-banner-safety").addEventListener("click", openSafetySheet);
    document.getElementById("btn-banner-dismiss").addEventListener("click", () => {
      document.getElementById("safety-inline-banner").classList.add("hidden");
    });

    document.getElementById("sheet-close").addEventListener("click", closeSheet);
    document.getElementById("sheet-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "sheet-backdrop") closeSheet();
    });

    document.getElementById("app-main").addEventListener("input", (e) => {
      if (e.target && (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT")) {
        checkSafetyText(e.target.value);
      }
    });

    initPinOverlay();
    render();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
