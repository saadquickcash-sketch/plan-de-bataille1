/* =========================================================================
   Brio — EXAMENS BLANCS de Français (1re Bac, format de l'examen régional normalisé)
   ⚠ Sujets d'ENTRAÎNEMENT rédigés par Brio : ils ne sont PAS des sujets officiels et ne sont attribués
     à aucune académie ni session réelle (kind:"blanc", official:false).
   Texte support : « La Boîte à merveilles » (1954) et « Antigone » (1944) sont protégées par le droit
     d'auteur → Brio indique le passage à lire dans le livre de l'élève et en donne un rappel (résumé)
     rédigé par Brio, sans recopier l'œuvre. Pour « Le Dernier Jour d'un condamné » (domaine public),
     le passage est aussi désigné dans le livre, pour que l'élève travaille sur une version exacte.
   Barème de la production écrite : grille officielle (5 pts discours + 5 pts langue).
========================================================================= */
window.PB_EXAMS = window.PB_EXAMS || [];
(function () {
  var GRILLE = '<b>Barème de la production écrite (10 pts).</b><br><u>Discours (5 pts)</u> : conformité à la consigne 1 pt · cohérence de l\'argumentation (connecteurs) 1 pt · structure du texte 1 pt · progression des idées 2 pts.<br><u>Langue (5 pts)</u> : vocabulaire précis et varié 1 pt · syntaxe 1 pt · ponctuation 1 pt · orthographe 1 pt · conjugaison (emploi des temps) 1 pt.';
  function note(why) { return '<p class="fn"><b>Pourquoi le texte n\'est pas recopié ici :</b> ' + why + ' Ouvre ton livre au passage indiqué : l\'examen se traite sur le texte exact. Les sujets officiels de Brio, eux, reproduisent l\'extrait donné le jour de l\'examen.</p>'; }

  /* ===================== 1. La Boîte à merveilles — chapitre III ===================== */
  window.PB_EXAMS.push({
    id: 'fr-blanc-bam-1', subject: 'francais', matiere: 'Français', coef: 4, official: false, kind: 'blanc',
    region: '', annee: '', session: 'Entraînement', theme: 'La Boîte à merveilles',
    label: 'Examen blanc Brio n°1 — La Boîte à merveilles (chapitre III : la lampe à pétrole)',
    durationMin: 120, total: 20,
    consignes: 'Examen blanc conforme au cadre de référence de l\'examen régional. Durée : 2 h. Lis le passage indiqué dans ton livre, puis traite l\'étude de texte (10 pts) et la production écrite (10 pts).',
    texte: {
      titre: 'Texte support',
      html: '<div class="bs-ref"><b>Passage à lire dans ton livre :</b> chapitre III, depuis le soir où la chambre de Fatma Bziouya brille de l\'éclat d\'une lampe à pétrole neuve, jusqu\'au moment où la lampe achetée pour la mère est allumée et admirée par les voisines (environ 25 lignes).</div>'
        + '<p><b>Rappel du passage (résumé Brio — ne remplace pas le texte) :</b> un soir, la chambre de Fatma Bziouya, au premier étage de Dar Chouafa, s\'illumine d\'une lumière inhabituelle : elle a acheté une lampe à pétrole munie d\'une glace réfléchissante. Les habitantes de la maison s\'émerveillent. Lalla Zoubida, la mère du narrateur, feint l\'indifférence et parle avec dédain de cet achat, mais elle est piquée au vif. Dès le lendemain, elle obtient qu\'on lui achète une lampe identique ; le soir, la lampe allumée remplit la chambre de lumière, la mère rayonne de fierté et l\'enfant partage cette joie, qu\'il observe avec son regard émerveillé.</p>'
        + note('« La Boîte à merveilles » (1954) est encore protégée par le droit d\'auteur ; Brio ne recopie pas de longs extraits.'),
      source: 'Ahmed Sefrioui, La Boîte à merveilles (1954), chapitre III.'
    },
    sections: [
      { titre: 'I. Étude de texte', points: 10, questions: [
        { q: 'Recopie et complète le tableau : Auteur — Titre de l\'œuvre — Genre — Siècle de publication. (0,25 × 4)', points: 1, lines: 3,
          correction: '<b>Ahmed Sefrioui</b> (0,25) · <b>La Boîte à merveilles</b> (0,25) · <b>roman autobiographique</b> (accepter « autobiographie romancée », « récit autobiographique ») (0,25) · <b>XXᵉ siècle</b> (1954) (0,25).' },
        { q: 'Situe le passage dans l\'œuvre : a) Qui est Fatma Bziouya et où habite-t-elle ? (0,5) b) Quel événement grave survient le même jour, juste après l\'épisode de la lampe ? (0,5)', points: 1, lines: 3,
          correction: 'a) Une <b>voisine</b> de Dar Chouafa, femme d\'Abdelkader le marchand de légumes, qui habite <b>au premier étage</b> (0,5). b) <b>Rahma rentre en pleurs : sa fille Zineb a disparu</b> (elle s\'est perdue en ville) (0,5).' },
        { q: 'Quel objet provoque l\'émerveillement des habitantes de Dar Chouafa ? Quelle qualité particulière a-t-il ?', points: 1, lines: 2,
          correction: 'Une <b>lampe à pétrole</b> (0,5) munie d\'une <b>glace réfléchissante</b> qui donne une lumière éclatante, inhabituelle dans la maison (0,5).' },
        { q: 'Quels sentiments contradictoires la mère éprouve-t-elle face à la lampe de Fatma ? Comment les manifeste-t-elle ?', points: 1, lines: 3,
          correction: 'Elle est à la fois <b>émerveillée</b> et <b>jalouse</b> (0,5) ; elle <b>feint le dédain / l\'indifférence</b> en minimisant l\'achat, puis s\'empresse d\'en obtenir une identique (0,5).' },
        { q: 'Pourquoi la mère veut-elle absolument une lampe semblable ? Que révèle ce comportement des rapports entre voisines à Dar Chouafa ?', points: 1, lines: 3,
          correction: 'Pour <b>ne pas être inférieure</b> à sa voisine et retrouver son <b>prestige</b> (0,5). Cela révèle la <b>rivalité</b> et l\'esprit de comparaison entre voisines, qui vivent sous le regard les unes des autres dans une maison commune (0,5).' },
        { q: 'Quelle réaction a l\'enfant quand la lampe de sa mère est allumée ? Relève (ou cite) un élément du passage qui le montre.', points: 1, lines: 3,
          correction: 'Il éprouve une <b>joie immense / un émerveillement</b> (0,5) ; accepter tout relevé pertinent montrant la lumière, la fierté ou la joie partagée (0,5).' },
        { q: 'Qui raconte ? Quel est le point de vue (la focalisation) adopté ? Justifie.', points: 1, lines: 3,
          correction: 'C\'est le <b>narrateur adulte</b> (Sidi Mohamed) qui se souvient de son enfance, récit à la <b>1ʳᵉ personne</b> (0,5). <b>Focalisation interne</b> : les faits sont vus à travers le regard et les impressions de l\'enfant (0,5).' },
        { q: 'Relève dans le passage deux mots ou expressions appartenant au champ lexical de la lumière. Quel effet produisent-ils ?', points: 1, lines: 3,
          correction: 'Tout relevé pertinent du champ lexical de la lumière (briller, éclat, lumière, allumer, éclairer…) (0,25 × 2) ; effet : souligner l\'<b>éblouissement</b> et le caractère presque <b>magique</b> de cet objet moderne aux yeux de l\'enfant et des voisines (0,5).' },
        { q: 'Quelle tonalité domine le passage ? Justifie ta réponse par deux indices.', points: 1, lines: 3,
          correction: 'Tonalité <b>réaliste teintée d\'humour</b> (peinture de la vie quotidienne, petite comédie de la jalousie) — accepter aussi <b>lyrique</b> si l\'élève insiste sur les émotions de l\'enfant (0,5) ; deux indices pertinents (0,25 × 2).' },
        { q: 'À ton avis, vouloir posséder ce que possède le voisin est-il un défaut ou une motivation positive ? Justifie par un argument et un exemple.', points: 1, lines: 4,
          correction: 'Toute position <b>clairement exprimée</b> (0,5) justifiée par un <b>argument pertinent illustré</b> (0,5).' }
      ]},
      { titre: 'II. Production écrite', points: 10, questions: [
        { q: 'Sujet : Dans La Boîte à merveilles, la mère veut une lampe comme celle de sa voisine. Aujourd\'hui encore, beaucoup de jeunes achètent des téléphones, des vêtements ou des marques pour « faire comme les autres ». Selon toi, faut-il suivre la mode pour être accepté par les autres ? Rédige un texte argumentatif d\'une vingtaine de lignes dans lequel tu exprimes ton point de vue en l\'appuyant sur des arguments et des exemples précis.', points: 10, redaction: true, lines: 24,
          correction: GRILLE + '<br><br><b>Exemple de rédaction (une position possible, nuancée) :</b>'
            + '<p><i>Introduction.</i> Dans <i>La Boîte à merveilles</i>, Lalla Zoubida ne supporte pas que sa voisine possède une lampe plus belle que la sienne : elle exige aussitôt la même. Ce petit épisode pose une question toujours actuelle : faut-il suivre la mode pour être accepté par les autres ? Je pense qu\'on peut s\'intéresser à la mode, mais qu\'il est dangereux d\'en faire une condition de son acceptation.</p>'
            + '<p><i>Développement.</i> <b>D\'abord</b>, il faut reconnaître que la mode joue un rôle social. À l\'adolescence, porter les mêmes vêtements que ses amis donne le sentiment d\'appartenir à un groupe et rassure. <b>Par exemple</b>, un élève qui arrive dans un nouveau lycée peut se sentir moins étranger s\'il partage les goûts de ses camarades.</p>'
            + '<p><b>Cependant</b>, suivre la mode à tout prix entraîne de nombreux problèmes. <b>En effet</b>, elle coûte cher et pousse certaines familles à des dépenses qu\'elles ne peuvent pas assumer, comme la mère du narrateur qui veut une lampe alors que le père gagne modestement sa vie. <b>De plus</b>, elle crée une compétition permanente : il faut toujours le dernier téléphone, sinon on se sent inférieur. Cette course n\'a pas de fin.</p>'
            + '<p><b>Enfin</b>, une amitié qui dépend d\'une marque n\'est pas une vraie amitié. On est apprécié pour sa personnalité, son humour, sa fidélité et ses qualités morales, non pour son apparence. Les grands modèles que nous admirons — un savant, un sportif généreux, un professeur passionné — ne sont pas respectés pour leurs vêtements.</p>'
            + '<p><i>Conclusion.</i> <b>En somme</b>, la mode peut être un plaisir et un moyen de s\'exprimer, à condition de rester libre de ses choix. Être accepté pour ce que l\'on possède est fragile ; être accepté pour ce que l\'on est est durable. C\'est peut-être la leçon souriante que nous donne la lampe de Lalla Zoubida.</p>' }
      ]}
    ]
  });

  /* ===================== 2. Antigone — le Prologue ===================== */
  window.PB_EXAMS.push({
    id: 'fr-blanc-ant-1', subject: 'francais', matiere: 'Français', coef: 4, official: false, kind: 'blanc',
    region: '', annee: '', session: 'Entraînement', theme: 'Antigone',
    label: 'Examen blanc Brio n°2 — Antigone (le Prologue)',
    durationMin: 120, total: 20,
    consignes: 'Examen blanc conforme au cadre de référence de l\'examen régional. Durée : 2 h. Lis le passage indiqué dans ton livre, puis traite l\'étude de texte (10 pts) et la production écrite (10 pts).',
    texte: {
      titre: 'Texte support',
      html: '<div class="bs-ref"><b>Passage à lire dans ton livre :</b> le Prologue, depuis l\'entrée en scène de tous les personnages jusqu\'à la fin de la présentation d\'Antigone (« la petite maigre » assise à l\'écart) et d\'Ismène.</div>'
        + '<p><b>Rappel du passage (résumé Brio — ne remplace pas le texte) :</b> le rideau s\'ouvre sur un décor neutre ; tous les personnages sont en scène et bavardent, tricotent ou jouent aux cartes. Un personnage, le Prologue, se détache et s\'adresse directement au public. Il désigne Antigone, assise seule, silencieuse, « la petite maigre », et annonce qu\'elle va se dresser seule contre le monde et contre Créon, et qu\'elle va mourir, alors qu\'elle aurait aimé vivre. Il présente ensuite Ismène, sa sœur, la blonde, la belle, qui bavarde et rit avec un jeune homme : c\'est Hémon, le fils de Créon et le fiancé d\'Antigone.</p>'
        + note('« Antigone » de Jean Anouilh (1944) est encore protégée par le droit d\'auteur ; Brio ne recopie pas de longs extraits.'),
      source: 'Jean Anouilh, Antigone (1944), le Prologue.'
    },
    sections: [
      { titre: 'I. Étude de texte', points: 10, questions: [
        { q: 'Recopie et complète le tableau : Auteur — Titre — Genre — Siècle. (0,25 × 4)', points: 1, lines: 3,
          correction: '<b>Jean Anouilh</b> (0,25) · <b>Antigone</b> (0,25) · <b>tragédie</b> (moderne, en un acte) (0,25) · <b>XXᵉ siècle</b> (1944) (0,25).' },
        { q: 'Situe le passage : à quel moment de la pièce se trouve-t-il ? De quel mythe antique la pièce s\'inspire-t-elle ?', points: 1, lines: 3,
          correction: 'C\'est l\'<b>ouverture</b> de la pièce, avant le début de l\'action (0,5). Elle s\'inspire du <b>mythe grec d\'Antigone</b>, fille d\'Œdipe, repris de la tragédie de <b>Sophocle</b> (0,5).' },
        { q: 'Qui est « le Prologue » ? À qui s\'adresse-t-il ?', points: 1, lines: 2,
          correction: 'Un <b>personnage-narrateur</b> qui présente la pièce et les personnages (0,5) ; il s\'adresse <b>directement aux spectateurs</b> (0,5).' },
        { q: 'Que révèle le Prologue sur le destin d\'Antigone ? Quel est l\'effet de cette révélation sur le spectateur ?', points: 1, lines: 3,
          correction: 'Il annonce qu\'elle va <b>se dresser contre Créon et mourir</b> (0,5). Effet : le spectateur connaît la fin ; le suspense disparaît au profit du <b>sentiment tragique de la fatalité</b> (on s\'intéresse au « comment » et au « pourquoi ») (0,5).' },
        { q: 'Compare Antigone et Ismène telles que le Prologue les présente (deux différences).', points: 1, lines: 3,
          correction: 'Antigone : <b>petite, maigre, noiraude, renfermée, silencieuse, à l\'écart</b> ; Ismène : <b>blonde, belle, rieuse, sociable, heureuse</b> (0,5 par différence pertinente).' },
        { q: 'Relève dans la présentation d\'Antigone le paradoxe de son personnage : que veut-elle et que va-t-elle faire ?', points: 1, lines: 3,
          correction: 'Elle <b>aimerait vivre</b>, mais elle va <b>choisir de mourir</b> en s\'opposant à Créon (0,5) : le Prologue souligne qu\'elle ne peut échapper à son rôle (0,5).' },
        { q: 'Pourquoi peut-on parler de « théâtre dans le théâtre » dans ce passage ?', points: 1, lines: 3,
          correction: 'Les comédiens sont présentés comme des <b>acteurs qui vont jouer un rôle</b>, la pièce se commente elle-même et le spectateur voit le jeu se préparer (0,5) : c\'est un procédé de <b>mise en abyme / distanciation</b> (0,5).' },
        { q: 'Identifie le type de phrase et le temps dominants quand le Prologue annonce l\'avenir des personnages. Quelle valeur ont-ils ?', points: 1, lines: 3,
          correction: 'Phrases <b>déclaratives</b> au <b>futur</b> (ou futur proche « elle va… ») (0,5) : valeur de <b>certitude</b> qui exprime la fatalité, l\'avenir déjà écrit (0,5).' },
        { q: 'Quelle tonalité domine ce passage ? Justifie.', points: 1, lines: 3,
          correction: 'Tonalité <b>tragique</b> (annonce de la mort, fatalité), mêlée de <b>familiarité</b> moderne (langage simple, détails quotidiens) (0,5 + 0,5 pour la justification).' },
        { q: 'Selon toi, connaître la fin d\'une histoire dès le début diminue-t-il l\'intérêt du spectateur ? Justifie ta réponse.', points: 1, lines: 4,
          correction: 'Toute réponse <b>claire</b> (0,5) justifiée par un <b>argument pertinent</b> (0,5).' }
      ]},
      { titre: 'II. Production écrite', points: 10, questions: [
        { q: 'Sujet : Antigone désobéit à la loi de Créon au nom de ce qu\'elle croit juste. Pour certains, la loi doit toujours être respectée pour que la société reste en ordre ; pour d\'autres, on peut refuser une loi que l\'on juge injuste. Et toi, qu\'en penses-tu ? Rédige un texte argumentatif d\'une vingtaine de lignes en appuyant ton point de vue sur des arguments et des exemples précis.', points: 10, redaction: true, lines: 24,
          correction: GRILLE + '<br><br><b>Exemple de rédaction (position nuancée) :</b>'
            + '<p><i>Introduction.</i> Dans la tragédie de Jean Anouilh, Antigone recouvre le corps de son frère Polynice malgré l\'interdiction du roi Créon. Elle préfère mourir plutôt que d\'obéir à une loi qu\'elle trouve injuste. Faut-il toujours respecter la loi, ou peut-on la refuser au nom de la justice ? Je pense que la loi doit être respectée, mais que la conscience garde le droit de s\'opposer à l\'injustice par des moyens légitimes.</p>'
            + '<p><i>Développement.</i> <b>Tout d\'abord</b>, la loi est indispensable à la vie en société. Elle protège les plus faibles et évite la loi du plus fort. <b>Par exemple</b>, sans le code de la route, chacun conduirait comme il veut et les accidents se multiplieraient. Créon le dit à sa manière : il faut que quelqu\'un dirige le navire, sinon tout sombre.</p>'
            + '<p><b>Néanmoins</b>, une loi est écrite par des hommes et peut être injuste. L\'histoire montre que des femmes et des hommes courageux ont fait progresser la justice en refusant d\'obéir : les militants de l\'abolition de l\'esclavage ou les résistants face à l\'occupant. <b>Ainsi</b>, obéir aveuglément peut rendre complice du mal.</p>'
            + '<p><b>Toutefois</b>, désobéir ne veut pas dire faire n\'importe quoi. Il faut que l\'injustice soit grave et que l\'on agisse à visage découvert, en acceptant les conséquences, comme Antigone qui ne cache pas son acte. Aujourd\'hui, dans un pays de droit, il existe d\'autres moyens : le débat, la pétition, le vote, la justice.</p>'
            + '<p><i>Conclusion.</i> <b>En définitive</b>, la loi mérite le respect parce qu\'elle garantit la paix commune ; mais la conscience humaine reste le dernier juge face à une injustice grave. Le personnage d\'Antigone nous rappelle que la dignité consiste parfois à dire « non ».</p>' }
      ]}
    ]
  });

  /* ===================== 3. Le Dernier Jour d'un condamné — chapitre XLIII ===================== */
  window.PB_EXAMS.push({
    id: 'fr-blanc-djc-1', subject: 'francais', matiere: 'Français', coef: 4, official: false, kind: 'blanc',
    region: '', annee: '', session: 'Entraînement', theme: 'Le Dernier Jour d\'un condamné',
    label: 'Examen blanc Brio n°3 — Le Dernier Jour d\'un condamné (chapitre XLIII : la visite de Marie)',
    durationMin: 120, total: 20,
    consignes: 'Examen blanc conforme au cadre de référence de l\'examen régional. Durée : 2 h. Lis le chapitre indiqué dans ton livre, puis traite l\'étude de texte (10 pts) et la production écrite (10 pts).',
    texte: {
      titre: 'Texte support',
      html: '<div class="bs-ref"><b>Passage à lire dans ton livre :</b> chapitre XLIII en entier (la visite de Marie, la fille du condamné, quelques heures avant l\'exécution).</div>'
        + '<p><b>Rappel du passage (résumé Brio — ne remplace pas le texte) :</b> on amène au condamné sa fille Marie, âgée de trois ans, fraîche et rose. Il la prend sur ses genoux, la couvre de baisers, mais l\'enfant ne le reconnaît pas : avec sa barbe et sa pâleur, il n\'est pour elle qu\'« un monsieur ». Elle affirme que son papa est mort et qu\'elle prie pour lui chaque jour. Puis elle lit fièrement, en épelant, une feuille achetée un sou par sa bonne : c\'est l\'arrêt de mort de son propre père. Désespéré, le condamné la fait emmener.</p>'
        + note('le roman est du domaine public, mais Brio ne recopie pas de mémoire un texte littéraire : travaille sur le texte exact de ton édition.'),
      source: 'Victor Hugo, Le Dernier Jour d\'un condamné (1829), chapitre XLIII.'
    },
    sections: [
      { titre: 'I. Étude de texte', points: 10, questions: [
        { q: 'Recopie et complète le tableau : Auteur — Titre — Genre — Siècle. (0,25 × 4)', points: 1, lines: 3,
          correction: '<b>Victor Hugo</b> (0,25) · <b>Le Dernier Jour d\'un condamné</b> (0,25) · <b>roman à thèse</b> (accepter « roman », « journal intime fictif ») (0,25) · <b>XIXᵉ siècle</b> (1829) (0,25).' },
        { q: 'Situe le chapitre : où se trouve le condamné et combien de temps lui reste-t-il à vivre environ ? Qu\'a-t-il fait juste avant cette visite ?', points: 1, lines: 3,
          correction: 'Il est à la <b>Conciergerie</b>, le <b>jour de son exécution</b> (il doit mourir à quatre heures, quelques heures plus tard) (0,5). Il venait de <b>s\'endormir et de faire un cauchemar</b> (la vieille femme dans l\'armoire) ; l\'aumônier le réveille pour lui annoncer sa fille (0,5).' },
        { q: 'Qui est Marie ? Fais son portrait physique en deux traits.', points: 1, lines: 2,
          correction: 'Sa <b>fille de trois ans</b> (0,5) ; enfant <b>fraîche, rose, aux grands yeux</b>, bien habillée (accepter deux traits pertinents) (0,5).' },
        { q: 'Pourquoi Marie ne reconnaît-elle pas son père ? Quel effet cela produit-il sur lui ?', points: 1, lines: 3,
          correction: 'Il est <b>changé</b> par la prison : barbe, pâleur, maigreur ; elle ne l\'a pas vu depuis longtemps (0,5). C\'est pour lui un <b>déchirement</b> : il est déjà « mort » pour sa propre fille (0,5).' },
        { q: 'Que dit Marie de son « papa » ? En quoi cette réponse est-elle tragique ?', points: 1, lines: 3,
          correction: 'Elle dit que son papa <b>est mort</b> et qu\'elle <b>prie pour lui</b> (0,5). Tragique : elle parle de sa mort à l\'homme qui va mourir, sans le savoir ; elle le croit mort alors qu\'il est devant elle (ironie tragique) (0,5).' },
        { q: 'Quel papier Marie lit-elle ? Pourquoi ce détail est-il particulièrement cruel ?', points: 1, lines: 3,
          correction: 'L\'<b>arrêt de condamnation à mort</b> de son père, vendu un sou dans la rue (0,5). Cruel : l\'enfant innocente <b>épelle elle-même la sentence de son père</b>, et la mort d\'un homme est devenue un objet de curiosité publique (0,5).' },
        { q: 'Quels sentiments successifs le condamné éprouve-t-il au cours de la visite ? (deux sentiments)', points: 1, lines: 3,
          correction: 'D\'abord la <b>joie / l\'émotion / la tendresse</b> en voyant sa fille ; puis la <b>douleur, le désespoir</b> quand elle ne le reconnaît pas et lit l\'arrêt (0,5 + 0,5).' },
        { q: 'Quelle est la focalisation du récit ? Quel est l\'intérêt de ce choix dans ce chapitre ?', points: 1, lines: 3,
          correction: '<b>Focalisation interne</b>, récit à la 1ʳᵉ personne (journal du condamné) (0,5) ; le lecteur vit de l\'intérieur la souffrance du personnage, ce qui renforce l\'<b>émotion</b> et l\'identification (0,5).' },
        { q: 'Quel registre domine ce chapitre ? Relève deux procédés qui le créent.', points: 1, lines: 3,
          correction: 'Registre <b>pathétique</b> (0,5) ; procédés : phrases exclamatives, répétitions, contraste entre l\'innocence de l\'enfant et l\'horreur de la situation, lexique de la douleur… (0,25 × 2).' },
        { q: 'En quoi ce chapitre sert-il l\'argumentation de Victor Hugo contre la peine de mort ? Donne ton avis en une ou deux phrases justifiées.', points: 1, lines: 4,
          correction: 'Il montre que la peine de mort <b>punit aussi des innocents : la famille</b> du condamné, ici une enfant qui devient orpheline (« veuve du fait de la loi ») (0,5) ; avis personnel justifié (0,5).' }
      ]},
      { titre: 'II. Production écrite', points: 10, questions: [
        { q: 'Sujet : Dans ce chapitre, Victor Hugo montre que la condamnation d\'un homme fait souffrir toute sa famille, et d\'abord ses enfants. Selon toi, une sanction doit-elle seulement punir le coupable, ou doit-elle surtout lui permettre de changer ? Rédige un texte argumentatif d\'une vingtaine de lignes en appuyant ton point de vue sur des arguments et des exemples précis.', points: 10, redaction: true, lines: 24,
          correction: GRILLE + '<br><br><b>Exemple de rédaction :</b>'
            + '<p><i>Introduction.</i> Au chapitre XLIII du <i>Dernier Jour d\'un condamné</i>, la petite Marie ne reconnaît plus son père et lit, sans le savoir, l\'arrêt qui le condamne à mort. Victor Hugo nous fait comprendre qu\'une sanction ne frappe jamais un seul homme. Dès lors, à quoi doit servir une punition : seulement punir, ou permettre au coupable de changer ? Je pense qu\'une sanction juste doit punir, mais surtout réparer et transformer.</p>'
            + '<p><i>Développement.</i> <b>Certes</b>, la sanction est nécessaire. Elle rappelle que la loi s\'applique à tous et elle répond à la souffrance des victimes, qui ont droit à la justice. Une société qui ne punirait pas les crimes encouragerait la violence.</p>'
            + '<p><b>Pourtant</b>, une punition qui ne cherche qu\'à faire souffrir est inefficace. <b>En effet</b>, un prisonnier humilié et abandonné sort souvent plus violent qu\'il n\'est entré. Le vieux forçat que rencontre le narrateur à la Conciergerie en est l\'exemple : rejeté depuis l\'enfance, passé par le bagne, il a fini assassin. <b>Au contraire</b>, l\'éducation, la formation professionnelle et le travail en prison permettent à beaucoup de détenus de se réinsérer.</p>'
            + '<p><b>De plus</b>, une sanction qui vise le changement protège aussi les innocents qui entourent le coupable : ses enfants retrouvent un parent capable de les élever honnêtement, au lieu de porter toute leur vie un nom « sanglant », comme le craint le condamné pour Marie. <b>Enfin</b>, la peine de mort, elle, supprime toute possibilité de changer et ne répare rien.</p>'
            + '<p><i>Conclusion.</i> <b>Pour conclure</b>, punir est nécessaire, mais une justice humaine doit garder l\'espoir que le coupable devienne meilleur. C\'est le message que Hugo adresse à « quiconque juge » : la société se grandit quand elle punit sans détruire.</p>' }
      ]}
    ]
  });
})();
