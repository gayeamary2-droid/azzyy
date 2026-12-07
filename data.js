/**
 * Données et contenus inclusifs pour l'application Lueur.
 * Aucun contenu médical ou thérapeutique : accompagnement relationnel bienveillant du quotidien.
 */

window.LUEUR_DATA = {
  relationshipStages: [
    { id: "new", label: "Début de relation", desc: "Apprendre à se découvrir et poser des bases saines" },
    { id: "living_together", label: "Vie commune", desc: "Équilibrer quotidien, logistique et moments doux" },
    { id: "long_distance", label: "À distance", desc: "Entretenir le lien malgré les kilomètres" },
    { id: "parents", label: "Avec enfant(s)", desc: "Retrouver du temps à deux au cœur de la vie de famille" },
    { id: "long_term", label: "Relation longue", desc: "Renouveler la curiosité et cultiver de nouveaux élans" },
    { id: "rebuilding", label: "Période de transition", desc: "Se réécouter avec patience et douceur" }
  ],

  pillars: [
    { id: "communication", label: "Communication", icon: "💬", color: "terra" },
    { id: "trust", label: "Confiance", icon: "🤍", color: "sage" },
    { id: "conflict", label: "Gestion des désaccords", icon: "🌊", color: "plum" },
    { id: "affection", label: "Affection", icon: "✨", color: "terra" },
    { id: "quality_time", label: "Temps ensemble", icon: "🕰️", color: "amber" },
    { id: "projects", label: "Projets communs", icon: "🧭", color: "sage" }
  ],

  loveLanguages: [
    { id: "words", label: "Mots doux & encouragements" },
    { id: "time", label: "Moments d'attention" },
    { id: "touch", label: "Tendresse & proximité" },
    { id: "acts", label: "Petits gestes du quotidien" },
    { id: "gifts", label: "Attentions symboliques" }
  ],

  energyStyles: [
    { id: "calm", label: "Plutôt calme & cocon" },
    { id: "balanced", label: "Équilibre calme / sorties" },
    { id: "active", label: "Plutôt dynamique & curieux" }
  ],

  moods: [
    { id: "serene", emoji: "🌿", label: "Serein·e" },
    { id: "tender", emoji: "💛", label: "Tendre" },
    { id: "tired", emoji: "☁️", label: "Fatigué·e" },
    { id: "thoughtful", emoji: "🌊", label: "Préoccupé·e" },
    { id: "joyful", emoji: "☀️", label: "Joyeux·se" }
  ],

  adviceList: [
    // Communication
    {
      id: "adv-comm-1",
      pillar: "communication",
      title: "Le sas de décompression de 10 minutes",
      duration: "10 min",
      stages: ["living_together", "parents", "long_term"],
      energy: ["calm", "balanced"],
      summary: "Avant de parler logistique ou tâches du soir, prenez 10 minutes pour écouter la journée de l'autre sans chercher à résoudre immédiatement.",
      action: "Demandez : « Tu veux plutôt une oreille attentive ou des idées ensemble ? »"
    },
    {
      id: "adv-comm-2",
      pillar: "communication",
      title: "Parler en « Je » plutôt qu'en reproche",
      duration: "5 min",
      stages: ["new", "living_together", "long_distance", "parents", "long_term", "rebuilding"],
      energy: ["calm", "balanced", "active"],
      summary: "Remplacer « Tu ne fais jamais… » par « Quand il se passe X, je me sens Y et j'aurais besoin de Z » réduit immédiatement la défensive.",
      action: "Utilisez l'outil « Exprimer un besoin » dans l'onglet Dialoguer."
    },
    {
      id: "adv-comm-3",
      pillar: "communication",
      title: "Messages vocaux doux pour les journées chargées",
      duration: "2 min",
      stages: ["long_distance", "new", "parents"],
      energy: ["calm", "balanced", "active"],
      summary: "À distance ou lors de semaines intenses, entendre la voix de l'autre rassure souvent plus qu'un long texte.",
      action: "Envoyez un vocal de 30 secondes sur un petit détail qui vous a fait sourire."
    },
    // Confiance
    {
      id: "adv-trust-1",
      pillar: "trust",
      title: "Nommer ses limites avec clarté et bienveillance",
      duration: "15 min",
      stages: ["new", "rebuilding", "living_together"],
      energy: ["calm", "balanced"],
      summary: "La confiance grandit quand chacun sait que son « non » ou son besoin d'espace est respecté sans culpabilité.",
      action: "Partagez chacun un besoin d'espace personnel cette semaine (temps seul, calme, amis)."
    },
    {
      id: "adv-trust-2",
      pillar: "trust",
      title: "Honorer les micro-promesses",
      duration: "Quotidien",
      stages: ["new", "living_together", "long_distance", "rebuilding", "long_term"],
      energy: ["calm", "balanced", "active"],
      summary: "La sécurité émotionnelle se construit dans la fiabilité des petites choses : prévenir si on a du retard, tenir un engagement simple.",
      action: "Choisissez une petite promesse concrète à tenir jusqu'à dimanche."
    },
    {
      id: "adv-trust-3",
      pillar: "trust",
      title: "Partager une vulnérabilité sans masque",
      duration: "15 min",
      stages: ["new", "long_term", "rebuilding"],
      energy: ["calm"],
      summary: "Dire « J'ai un peu douté de moi aujourd'hui » invite l'autre à vous rejoindre avec douceur plutôt qu'à rester à distance.",
      action: "Commencez une phrase par : « Ce qui me touche ou m'inquiète un peu en ce moment, c'est… »"
    },
    // Gestion des désaccords
    {
      id: "adv-conf-1",
      pillar: "conflict",
      title: "Le mot-code pour faire une pause saine",
      duration: "Sur le moment",
      stages: ["living_together", "parents", "long_term", "rebuilding"],
      energy: ["calm", "balanced", "active"],
      summary: "Quand la tension monte, faire une pause de 20 minutes évite les mots blessants. Ce n'est pas fuir : c'est protéger le dialogue.",
      action: "Convenez ensemble d'une phrase bienveillante : « Je t'écoute, mais j'ai besoin de 20 min pour respirer et revenir posé·e. »"
    },
    {
      id: "adv-conf-2",
      pillar: "conflict",
      title: "Nous deux face au problème, pas l'un contre l'autre",
      duration: "15 min",
      stages: ["living_together", "parents", "long_term", "rebuilding"],
      energy: ["calm", "balanced"],
      summary: "Reformuler un désaccord comme une énigme commune change la posture : vous cherchez une solution vivable pour les deux.",
      action: "Écrivez le sujet sur une note neutre et listez deux options qui respectent chaque partenaire."
    },
    {
      id: "adv-conf-3",
      pillar: "conflict",
      title: "Réparer après une incompréhension",
      duration: "10 min",
      stages: ["new", "living_together", "long_distance", "parents", "long_term", "rebuilding"],
      energy: ["calm", "balanced"],
      summary: "Il n'est pas nécessaire d'être d'accord sur chaque détail pour reconnaître que l'autre a été blessé·e ou fatigué·e.",
      action: "Dites : « Ce que je retiens de ton ressenti, c'est… Est-ce que j'ai bien compris ? »"
    },
    // Affection
    {
      id: "adv-aff-1",
      pillar: "affection",
      title: "Parler le langage d'affection de l'autre",
      duration: "5 min",
      stages: ["new", "living_together", "long_term", "parents"],
      energy: ["calm", "balanced", "active"],
      summary: "On exprime souvent l'affection comme on aime la recevoir. Adapter un geste au besoin de l'autre multiplie son impact.",
      action: "Consultez les préférences de votre partenaire et offrez-lui un geste dans son langage aujourd'hui."
    },
    {
      id: "adv-aff-2",
      pillar: "affection",
      title: "Le geste de tendresse de 20 secondes",
      duration: "1 min",
      stages: ["living_together", "parents", "long_term"],
      energy: ["calm", "balanced"],
      summary: "Une étreinte consentie ou un moment main dans la main de 20 secondes suffit à faire baisser le stress de la journée.",
      action: "Demandez simplement : « Tu as envie d'un câlin ou d'un moment tranquille ? »"
    },
    {
      id: "adv-aff-3",
      pillar: "affection",
      title: "Célébrer l'ordinaire par la gratitude",
      duration: "3 min",
      stages: ["living_together", "long_term", "parents", "long_distance"],
      energy: ["calm", "balanced", "active"],
      summary: "Remercier pour les gestes habituels (un café préparé, un message rassurant) empêche l'affection de devenir invisible.",
      action: "Notez une chose que vous appréciez chez l'autre dans votre bilan ou vos souvenirs."
    },
    // Temps passé ensemble
    {
      id: "adv-time-1",
      pillar: "quality_time",
      title: "Micro-rendez-vous de 30 minutes sans écran",
      duration: "30 min",
      stages: ["parents", "living_together", "long_term"],
      energy: ["calm", "balanced"],
      summary: "Pas besoin d'une soirée complète : 30 minutes avec les téléphones en mode silencieux créent une vraie présence.",
      action: "Bloquez un créneau cette semaine pour un thé, une marche ou un jeu de cartes."
    },
    {
      id: "adv-time-2",
      pillar: "quality_time",
      title: "Synchroniser un rituel à distance",
      duration: "20 min",
      stages: ["long_distance"],
      energy: ["calm", "balanced"],
      summary: "Regarder le même épisode, cuisiner la même recette en appel ou lire ensemble en silence recrée un sentiment de foyer.",
      action: "Choisissez une activité calme à faire « côte à côte » en visio cette semaine."
    },
    {
      id: "adv-time-3",
      pillar: "quality_time",
      title: "Alterner initiatives et surprises douces",
      duration: "Variable",
      stages: ["new", "living_together", "long_term"],
      energy: ["balanced", "active"],
      summary: "Quand la charge d'organiser les sorties repose toujours sur la même personne, la spontanéité s'essouffle.",
      action: "Piochez une idée dans « À deux » selon vos deux énergies du moment."
    },
    // Projets communs
    {
      id: "adv-proj-1",
      pillar: "projects",
      title: "Le point mensuel sérénité & organisation",
      duration: "20 min",
      stages: ["living_together", "parents", "long_term"],
      energy: ["calm", "balanced"],
      summary: "Regrouper budget, agenda et tâches dans un rendez-vous dédié évite que la logistique n'envahisse tous vos dîners.",
      action: "Ajoutez un objectif concret dans l'onglet « Nous » et célébrez chaque étape."
    },
    {
      id: "adv-proj-2",
      pillar: "projects",
      title: "Rêver à court, moyen et long terme",
      duration: "25 min",
      stages: ["new", "long_distance", "long_term"],
      energy: ["calm", "balanced", "active"],
      summary: "Partager vos envies (un week-end nature, un projet créatif, un apprentissage) donne un cap enthousiasmant au couple.",
      action: "Ajoutez chacun une envie dans « Nous > Objectifs » sans pression de calendrier."
    },
    {
      id: "adv-proj-3",
      pillar: "projects",
      title: "Clarifier la charge mentale invisible",
      duration: "15 min",
      stages: ["living_together", "parents"],
      energy: ["calm", "balanced"],
      summary: "Lister ensemble ce que chacun anticipe au quotidien permet de rééquilibrer avec gratitude et réalisme.",
      action: "Choisissez une tâche à échanger ou à alléger cette semaine."
    }
  ],

  knowEachOtherQuestions: [
    { id: "q1", level: "Léger & Sourire", text: "Quel petit plaisir gratuit de ta journée te met instantanément de bonne humeur ?" },
    { id: "q2", level: "Léger & Sourire", text: "Si nous avions une journée sans aucune obligation demain, à quoi ressemblerait le matin idéal ?" },
    { id: "q3", level: "Léger & Sourire", text: "Quelle chanson ou odeur te ramène tout de suite à un souvenir heureux ?" },
    { id: "q4", level: "Léger & Sourire", text: "Quel plat ou dessert pourrais-tu cuisiner ou partager avec moi ce week-end ?" },
    { id: "q5", level: "Complicité", text: "Quand tu es fatigué·e ou stressé·e, quel geste de ma part t'apaise le plus (sans que tu aies à demander) ?" },
    { id: "q6", level: "Complicité", text: "Quel souvenir de nous deux te fait encore sourire quand tu y repenses ?" },
    { id: "q7", level: "Complicité", text: "En quoi as-tu l'impression que nous formons une bonne équipe tous les deux ?" },
    { id: "q8", level: "Complicité", text: "Y a-t-il une attention que j'ai eue récemment et que tu n'as pas encore eu l'occasion de me remercier pour ?" },
    { id: "q9", level: "Complicité", text: "Comment préfères-tu qu'on célèbre tes réussites, grandes ou petites ?" },
    { id: "q10", level: "Profond & Rêves", text: "De quoi te sens-tu le plus fier·ère dans ton parcours personnel ces derniers mois ?" },
    { id: "q11", level: "Profond & Rêves", text: "Quelle peur ou pression aimerais-tu déposer un peu plus souvent à deux ?" },
    { id: "q12", level: "Profond & Rêves", text: "À quoi aimerais-tu que notre quotidien ressemble dans deux ans ?" },
    { id: "q13", level: "Profond & Rêves", text: "Qu'est-ce qui te fait te sentir vraiment écouté·e et compris·e par moi ?" },
    { id: "q14", level: "Profond & Rêves", text: "Y a-t-il un sujet que tu hésites parfois à aborder par peur de déranger ou de blesser ?" },
    { id: "q15", level: "Profond & Rêves", text: "Quel équilibre entre notre « nous » et ton jardin personnel te semble juste en ce moment ?" }
  ],

  challenges: [
    {
      id: "ch1",
      title: "24h d'appréciation consciente",
      duration: "1 jour",
      pillar: "affection",
      desc: "Pendant 24 heures, dites à voix haute chaque petite chose que vous appréciez chez votre partenaire, même la plus simple."
    },
    {
      id: "ch2",
      title: "Soirée cocon sans écrans",
      duration: "2 heures",
      pillar: "quality_time",
      desc: "Mettez les téléphones dans une autre pièce pendant deux heures : musique douce, discussion, jeu ou silence confortable."
    },
    {
      id: "ch3",
      title: "Le petit mot glissé",
      duration: "5 min",
      pillar: "affection",
      desc: "Laissez un mot gentil (papier sur la table, message vocal ou note) expliquant une qualité que vous admirez chez l'autre."
    },
    {
      id: "ch4",
      title: "Échange de rôles bienveillant",
      duration: "1 soirée",
      pillar: "projects",
      desc: "Prenez volontairement en charge une petite tâche habituellement gérée par votre partenaire pour alléger sa journée."
    },
    {
      id: "ch5",
      title: "Marche curieuse à deux",
      duration: "30 min",
      pillar: "communication",
      desc: "Marchez 30 minutes ensemble (ou en appel si à distance) en vous posant trois questions de l'onglet « À deux »."
    },
    {
      id: "ch6",
      title: "Playlist de nos souvenirs",
      duration: "20 min",
      pillar: "quality_time",
      desc: "Choisissez chacun 3 morceaux qui racontent votre histoire ou votre humeur du moment et écoutez-les ensemble."
    }
  ],

  dateIdeas: [
    { id: "d1", title: "Pique-nique au coucher du soleil", budget: "Gratuit", energy: "calm", setting: "Extérieur", desc: "Deux boissons chaudes ou fraîches, un plaid et un coin calme pour observer la fin de journée." },
    { id: "d2", title: "Balade photo dans un quartier inconnu", budget: "Gratuit", energy: "active", setting: "Extérieur", desc: "Choisissez un thème couleur ou architecture et prenez chacun 5 photos insolites." },
    { id: "d3", title: "Café & librairie complice", budget: "Doux", energy: "calm", setting: "Sortie", desc: "Prenez un café et choisissez chacun un livre ou une BD que vous aimeriez faire découvrir à l'autre." },
    { id: "d4", title: "Atelier dégustation à petit prix", budget: "Doux", energy: "balanced", setting: "Sortie", desc: "Testez deux saveurs nouvelles (thés, pâtisseries, fromages ou cuisine du monde) et notez vos coups de cœur." },
    { id: "d5", title: "Musée ou expo + débrief gourmand", budget: "Doux", energy: "balanced", setting: "Sortie", desc: "Visitez une expo locale puis partagez votre œuvre préférée autour d'un goûter." },
    { id: "d6", title: "Lever tôt & petit-déjeuner surprise", budget: "Doux", energy: "active", setting: "Sortie", desc: "Commencez la journée par une boulangerie artisanale ou un marché local avant l'agitation." },
    { id: "d7", title: "Soirée spectacle, théâtre ou concert local", budget: "Festif", energy: "active", setting: "Sortie", desc: "Une sortie planifiée à l'avance pour se préparer ensemble et sortir de la routine." },
    { id: "d8", title: "Micro-escapade nature d'une demi-journée", budget: "Gratuit", energy: "active", setting: "Extérieur", desc: "Forêt, parc botanique ou bord de l'eau avec thermos et questions de discussion." }
  ],

  homeActivities: [
    { id: "h1", title: "Cuisine mystère à quatre mains", budget: "Doux", energy: "balanced", desc: "L'un choisit 3 ingrédients du placard, l'autre imagine la recette et on cuisine en musique." },
    { id: "h2", title: "Spa maison & relaxation mutuelle", budget: "Gratuit", energy: "calm", desc: "Lumière tamisée, tisane, musique douce et 10 minutes de massage des épaules ou des mains (toujours avec consentement)." },
    { id: "h3", title: "Soirée cinéma thématique sous plaid", budget: "Gratuit", energy: "calm", desc: "Chacun propose deux films, on tire au sort et on prépare un encas maison." },
    { id: "h4", title: "Tableau de rêves de l'année", budget: "Gratuit", energy: "calm", desc: "Listez 5 envies simples pour les 6 prochains mois et ajoutez-les à votre espace « Nous »." },
    { id: "h5", title: "Dégustation à l'aveugle rigolote", budget: "Doux", energy: "active", desc: "Faites deviner les yeux bandés 5 aliments ou boissons du quotidien (chocolats, épices, fruits)." },
    { id: "h6", title: "Lecture partagée au coin du canapé", budget: "Gratuit", energy: "calm", desc: "Lisez un passage d'un livre ou un article inspirant à voix haute puis échangez vos impressions." },
    { id: "h7", title: "Tournoi jeux de société ou cartes", budget: "Gratuit", energy: "active", desc: "Un classique à deux avec un gage bienveillant pour le gagnant (ex : choisir le film du dimanche)." },
    { id: "h8", title: "Trier vos photos & créer un souvenir", budget: "Gratuit", energy: "calm", desc: "Retrouvez 3 photos que vous aimez et consignez l'histoire derrière l'une d'elles dans l'espace « Nous »." }
  ],

  discussionPrompts: [
    { id: "dp1", tag: "Écoute", prompt: "En ce moment, qu'est-ce qui te demande le plus d'énergie dans ta semaine, et comment puis-je t'alléger ?" },
    { id: "dp2", tag: "Lien", prompt: "Qu'est-ce qui t'a fait te sentir proche de moi ces derniers jours ?" },
    { id: "dp3", tag: "Besoin", prompt: "Y a-t-il un besoin personnel (repos, temps ensemble, tendresse, clarté) qui mérite plus de place ?" },
    { id: "dp4", tag: "Équilibre", prompt: "Comment trouves-tu la répartition entre nos moments à deux, nos obligations et notre temps personnel ?" },
    { id: "dp5", tag: "Projets", prompt: "Quelle petite chose aimerais-tu qu'on mette en place d'ici la fin du mois ?" },
    { id: "dp6", tag: "Douceur", prompt: "Comment puis-je mieux réagir quand tu es contrarié·e ou sous pression ?" }
  ],

  safetyKeywords: [
    "violence", "violent", "violente", "frappe", "frapper", "coup", "coups", "cogne",
    "peur de lui", "peur d'elle", "j'ai peur", "terreur", "menace", "menacer",
    "danger", "en danger", "pas en sécurité", "étrangle", "étrangler", "enferme", "enfermer",
    "hurler", "insulte", "humilie", "emprise", "contrôle", "m'oblige", "force", "forcé", "forcée",
    "me fait mal", "blessé", "blesser", "gifle", "gifler", "pousse", "pousser", "suicidaire", "mourir"
  ],

  safetyResources: [
    {
      country: "Sénégal",
      flag: "🇸🇳",
      services: [
        { name: "Police Secours (urgence immédiate)", number: "17", note: "En cas de danger immédiat, 24h/24" },
        { name: "Sapeurs-Pompiers / Secours", number: "18", note: "Urgences médicales et secours" },
        { name: "Répertoire d'écoute confidentiel", number: "findahelpline.com", note: "Associations et soutien local" }
      ]
    },
    {
      country: "Côte d'Ivoire",
      flag: "🇨🇮",
      services: [
        { name: "Police Secours (urgence immédiate)", number: "111 ou 170", note: "En cas de danger immédiat" },
        { name: "Gendarmerie / Secours", number: "180", note: "Urgences et assistance" },
        { name: "Répertoire d'écoute confidentiel", number: "findahelpline.com", note: "Associations et soutien local" }
      ]
    },
    {
      country: "France",
      flag: "🇫🇷",
      services: [
        { name: "Urgences police / secours", number: "17 ou 112", note: "En cas de danger immédiat, 24h/24" },
        { name: "Urgence par SMS (si parler est risqué)", number: "114", note: "Gratuit, 24h/24, discret par SMS" },
        { name: "Violences Femmes Info (écoute & orientation)", number: "3919", note: "Anonyme et gratuit (aussi pour proches)" },
        { name: "Prévention suicide / détresse", number: "3114", note: "Gratuit, confidentiel, 24h/24" }
      ]
    },
    {
      country: "Belgique",
      flag: "🇧🇪",
      services: [
        { name: "Urgences police / secours", number: "101 ou 112", note: "En cas de danger immédiat" },
        { name: "Écoute Violences Conjugales", number: "0800 30 030", note: "Gratuit, anonyme, 24h/24" },
        { name: "Télé-Accueil", number: "107", note: "Écoute bienveillante et confidentielle" }
      ]
    },
    {
      country: "Suisse",
      flag: "🇨🇭",
      services: [
        { name: "Urgences police / secours", number: "117 ou 112", note: "En cas de danger immédiat" },
        { name: "La Main Tendue", number: "143", note: "Écoute anonyme 24h/24" },
        { name: "Aide aux victimes (LAVI)", number: "aide-aux-victimes.ch", note: "Soutien confidentiel cantonal" }
      ]
    },
    {
      country: "Canada",
      flag: "🇨🇦",
      services: [
        { name: "Urgences", number: "911", note: "En cas de danger immédiat" },
        { name: "SOS violence conjugale (Québec)", number: "1-800-363-9010", note: "Confidentiel, 24h/24, bilingue" },
        { name: "Ligne d'aide en cas de crise", number: "988", note: "Appel ou SMS, 24h/24" }
      ]
    },
    {
      country: "International / Autre pays",
      flag: "🌍",
      services: [
        { name: "Numéro d'urgence européen / international", number: "112 ou 911", note: "Contactez les services locaux d'urgence" },
        { name: "Répertoire mondial (Hotpeachpages / Find A Helpline)", number: "findahelpline.com", note: "Trouvez une ligne d'écoute gratuite dans votre pays" }
      ]
    }
  ],

  paymentPlans: [
    { id: "duo_monthly", label: "Lueur+ Duo Mensuel", amount: 1500, desc: "Accès complet sans engagement (2 profils)" },
    { id: "duo_yearly", label: "Lueur+ Duo Annuel", amount: 12000, desc: "Économisez 33% sur l'année pour le couple" },
    { id: "support_gift", label: "Soutien ponctuel", amount: 1000, desc: "Encourager le projet Lueur librement" }
  ],

  mobileMoneyPrefixes: [
    { code: "+221", label: "🇸🇳 +221 (Sénégal)" },
    { code: "+225", label: "🇨🇮 +225 (Côte d'Ivoire)" },
    { code: "+223", label: "🇲🇱 +223 (Mali)" },
    { code: "+226", label: "🇧🇫 +226 (Burkina Faso)" },
    { code: "+237", label: "🇨🇲 +237 (Cameroun)" }
  ]
};
