/* =========================================================================
   Brio — EXAMENS RÉGIONAUX OFFICIELS de Français (1re année du baccalauréat)
   Transcription fidèle des sujets officiels fournis en PDF (texte, consignes, questions, barème).
   Corrigés : documents fournis, « proposés par Said El Alami, professeur de français » — ce ne sont PAS
   des corrigés officiels du ministère et ils sont présentés comme tels.
   Les rédactions modèles sont des « Propositions de rédaction conformes au barème officiel » rédigées par Brio.
   Mot abîmé sur un scan : rétabli d'après le sens et signalé dans la note de source (ex. Oriental 2025 : « larmes »).
========================================================================= */
window.PB_EXAMS = window.PB_EXAMS || [];
(function () {
  function cell(l, rows) { return rows ? '<textarea class="tcell" data-cell="' + l + '" rows="' + rows + '" aria-label="' + l + '"></textarea>' : '<input class="tcell" data-cell="' + l + '" aria-label="' + l + '">'; }
  function tab(heads, pre) { return '<table><thead><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody><tr>' + heads.map(function (h, i) { return '<td>' + ((pre && pre[i]) || '') + cell(h) + '</td>'; }).join('') + '</tr></tbody></table>'; }
  var CORR_SRC = '<p class="fn"><i>Corrigé et barème proposés par Said El Alami, professeur de français (document fourni avec le sujet) — ce n\'est pas un corrigé officiel du ministère. Pour les questions d\'opinion, toute réponse argumentée et correcte est acceptée.</i></p>';
  function propo(html) { return '<br><br><b>Proposition de rédaction conforme au barème officiel</b> <i>(rédigée par Brio — une réponse possible parmi d\'autres)</i> :' + html; }

  /* ================= 1. Casablanca-Settat — session normale 2025 ================= */
  window.PB_EXAMS.push({
    id: 'fr-casasettat-2025', subject: 'francais', matiere: 'Français', lang: 'fr', official: true, statutOfficiel: 'officiel',
    region: 'Casablanca-Settat', annee: 2025, session: 'Ordinaire', theme: 'Le Dernier Jour d\'un condamné',
    coef: '3/4', filiere: 'Filières scientifiques et littéraires, arts appliqués, sciences économiques et gestion, sciences et technologies (candidats scolarisés)',
    label: 'Régional Casablanca-Settat 2025 — officiel', durationMin: 120, total: 20,
    consignes: 'Examen régional unifié du baccalauréat, 1re année — session ordinaire 2025 (candidats scolarisés), Académie Casablanca-Settat. Durée : 2 heures. Coefficient : 3/4. Le sujet se compose sur la feuille de réponse (« ورقة الإجابة »).',
    texte: {
      titre: 'Texte :',
      html: '<p>Il s\'était établi entre la foule et les charrettes je ne sais quel horrible dialogue : injures d\'un côté, bravades de l\'autre, imprécations des deux parts ; mais, à un signe du capitaine, je vis les coups de bâton pleuvoir au hasard dans les charrettes, sur les épaules ou sur les têtes, et tout rentra dans cette espèce de calme extérieur qu\'on appelle l\'<i>ordre</i>. Mais les yeux étaient pleins de vengeance, et les poings des misérables se crispaient sur leurs genoux.</p>'
        + '<p>Les cinq charrettes, escortées de gendarmes à cheval et d\'argousins à pied, disparurent successivement sous la haute porte cintrée de bicêtre ; une sixième les suivit, dans laquelle ballottaient pêle-mêle les chaudières, les gamelles de cuivre et les chaînes de rechange. Quelques <u>gardes-chiourme</u> qui s\'étaient attardés à la cantine sortirent en courant pour rejoindre leur escouade. La foule s\'écoula. Tout ce spectacle s\'évanouit comme une fantasmagorie. On entendit s\'affaiblir par degrés dans l\'air le bruit lourd des roues et des pieds des chevaux sur la route pavée de Fontainebleau, le claquement des fouets, le cliquetis des chaînes, et les hurlements du peuple qui souhaitait malheur au voyage des galériens.</p>'
        + '<p>Et c\'est là pour eux le commencement !</p>'
        + '<p>Que me disait-il donc, l\'avocat ? <u>Les galères</u> ! Ah ! oui, plutôt mille fois la mort ! plutôt l\'échafaud que le bagne, plutôt le néant que l\'enfer ; plutôt livrer mon cou au couteau de Guillotin qu\'au <u>carcan de la chiourme</u> ! Les galères, juste ciel !</p>'
        + '<p class="fn"><u>Gardes-chiourme</u> : gardiens de prison<br><u>Carcan de la chiourme</u> : chaine de fer que l\'on mettait aux galériens pour qu\'ils ne s\'échappent pas.<br><u>Les galères</u> : peine que subissait ceux qui étaient condamnés à ramer sur les galères.</p>',
      source: 'Victor Hugo, Le Dernier Jour d\'un condamné (1829) — la source n\'est pas imprimée sur le sujet ; chapitre XIII selon le corrigé.'
    },
    sections: [
      { titre: 'I. Etude de texte', points: 10, questions: [
        { q: 'Complétez le tableau suivant par les informations qui conviennent. (0.25x4)', points: 1, lines: 2,
          qHtml: tab(['Titre de l\'œuvre', 'Nom de l\'auteur', 'Son genre', 'Date de sa parution']),
          correction: '<table><tr><th>Titre de l\'œuvre</th><th>Nom de l\'auteur</th><th>Son genre</th><th>Date de parution</th></tr><tr><td>Le Dernier Jour d\'un condamné</td><td>Victor Hugo</td><td>Roman (roman à thèse, plaidoyer contre la peine de mort)</td><td>1829</td></tr></table>' + CORR_SRC },
        { q: 'Pour situer cet extrait par rapport à l\'œuvre, cochez la bonne réponse : (1pt)', points: 1, lines: 1,
          qHtml: '<table><thead><tr><th>Le narrateur se trouve :</th><th>dans sa cellule ?</th><th>au tribunal ?</th><th>à l\'infirmerie ?</th></tr></thead><tbody><tr><td></td><td>' + cell('dans sa cellule') + '</td><td>' + cell('au tribunal') + '</td><td>' + cell('à l\'infirmerie') + '</td></tr></tbody></table>',
          correction: 'Dans sa cellule, à Bicêtre : il assiste au départ des forçats depuis la fenêtre d\'une cellule donnant sur la cour.' },
        { q: 'Qu\'est ce qu\'on transportait dans les charrettes évoquées dans le texte ? (1pt)', points: 1, lines: 2,
          correction: 'Les forçats (galériens) enchaînés, envoyés au bagne ; la sixième charrette transportait le matériel : chaudières, gamelles de cuivre et chaînes de rechange.' },
        { q: 'Par quelle intervention des gardes/soldats, l\'ordre a été rétabli ? justifiez votre réponse à partir du texte (0.5x2) — Réponse / Justification', points: 1, lines: 3,
          correction: 'Par les coups de bâton des gardes sur les forçats. Justification : « je vis les coups de bâton pleuvoir au hasard dans les charrettes ».' },
        { q: 'Qui a donné l\'ordre aux soldats d\'intervenir ? Justifiez votre réponse à partir du texte. (0.5x2) — Réponse / Justification', points: 1, lines: 3,
          correction: 'Le capitaine. Justification : « à un signe du capitaine ».' },
        { q: 'Le narrateur préfère-t-il les galères à la guillotine ? Justifiez votre réponse à partir du texte (0.5x2) — Réponse / Justification', points: 1, lines: 3,
          correction: 'Non, il préfère la mort (la guillotine) au bagne. Justification : « plutôt l\'échafaud que le bagne ».' },
        { q: 'Qu\'elle est la tonalité du dernier paragraphe ? Justifiez votre réponse. (0.5x2) — Réponse / Justification', points: 1, lines: 3,
          correction: 'Tonalité pathétique (tragique) : le narrateur exprime son horreur et son désespoir. Justification : les exclamations et les interjections (« Ah ! », « juste ciel ! »), la répétition de « plutôt ».' },
        { q: '« je vis les coups de bâton pleuvoir au hasard dans les charrettes » : quelle figure de style reconnaissait-vous dans cette phrase ? Quelle en est l\'effet recherché ? — La figure de style (0.5) / L\'effet recherché (0.5)', points: 1, lines: 3,
          correction: 'Une métaphore (les coups sont comparés implicitement à une pluie). Effet : suggérer le grand nombre et la violence des coups, et la brutalité des gardiens.' },
        { q: 'Dans cet extrait les galériens sont maltraités par les gardiens et par le peuple. Approuvez-vous cette conduite ? Justifiez brièvement votre réponse. — Réponse (0.5) / Justification (0.5)', points: 1, lines: 3,
          correction: 'Réponse personnelle. Exemple : Non, je ne l\'approuve pas, car même un condamné garde sa dignité humaine ; la violence et les insultes n\'apportent aucune justice.' },
        { q: 'Le voyage des galériens est présenté dans ce texte comme un spectacle pour la foule. Partagez-vous l\'idée de se distraire des misères et des souffrances des gens? Justifiez votre réponse. — Réponse (0.5) / Justification (0.5)', points: 1, lines: 3,
          correction: 'Réponse personnelle. Exemple : Je refuse cette idée, car faire de la souffrance d\'autrui un spectacle déshumanise la victime et le spectateur ; c\'est d\'ailleurs ce que dénonce Victor Hugo.' }
      ]},
      { titre: 'II. Production de l\'écrit', points: 10, questions: [
        { q: 'Sujet : Certaines personnes pensent qu\'il faut durcir les jugements et les peines pour réduire la délinquance et la criminalité. Qu\'en pensez-vous ? Rédigez un texte argumentatif dans lequel vous développez votre point de vue à l\'aide d\'arguments et d\'exemples précis.', points: 10, redaction: true, lines: 24,
          qHtml: '<table><thead><tr><th>Critères d\'évaluation (la correction de la production écrite tiendra compte des critères suivants)</th><th>Note à accorder</th></tr></thead><tbody><tr><td>Respect de la consigne : traiter le sujet proposé et non un autre</td><td>1 point</td></tr><tr><td>Produire un texte argumentatif cohérent et bien structuré</td><td>4 points</td></tr><tr><td>Langue, vocabulaire, syntaxe, orthographe, conjugaison et ponctuatio.</td><td>5 points</td></tr></tbody></table>',
          correction: '<b>Barème (sujet officiel)</b> : respect de la consigne 1 pt · texte argumentatif cohérent et bien structuré 4 pts · langue (vocabulaire, syntaxe, orthographe, conjugaison, ponctuation) 5 pts.<br><br><b>Plan conseillé (corrigé fourni)</b> — <i>Introduction</i> : présenter la question (hausse de la délinquance, débat sur la sévérité des peines) et annoncer sa position. <i>Développement</i> : 1) arguments en faveur d\'une justice ferme (dissuasion, protection des victimes, sentiment de sécurité), avec exemples ; 2) limites de la seule sévérité (récidive, prison qui « fabrique » des délinquants, causes sociales : pauvreté, décrochage scolaire) et solutions complémentaires (prévention, éducation, réinsertion, peines alternatives). <i>Conclusion</i> : une position nuancée, par exemple « une justice ferme mais juste et éducative », en lien avec le plaidoyer de Victor Hugo contre la peine de mort.<br>Connecteurs utiles : d\'abord, de plus, en outre, certes… mais, cependant, par conséquent, en somme.'
            + propo('<p>Ces dernières années, de nombreux faits divers alimentent un sentiment d\'insécurité, et beaucoup réclament des jugements plus sévères pour faire reculer la délinquance. Faut-il vraiment durcir les peines pour réduire la criminalité ? Je pense qu\'une justice ferme est nécessaire, mais que la seule sévérité ne suffit pas.</p>'
              + '<p><b>Certes</b>, des peines fermes ont un rôle utile. <b>D\'abord</b>, elles dissuadent une partie des délinquants : celui qui sait qu\'un vol sera réellement puni hésite davantage. <b>De plus</b>, elles protègent les victimes et la société en mettant hors d\'état de nuire les personnes dangereuses. <b>En outre</b>, elles rassurent les citoyens, qui ont besoin de sentir que la loi est appliquée.</p>'
              + '<p><b>Cependant</b>, durcir les peines ne règle pas les causes de la délinquance. <b>En effet</b>, beaucoup de jeunes basculent dans le crime à cause de la pauvreté, du chômage ou de l\'abandon scolaire. <b>Par ailleurs</b>, une prison surpeuplée peut « fabriquer » des récidivistes : le détenu y côtoie des criminels endurcis et en sort plus violent. C\'est ce que montre Victor Hugo à travers les forçats humiliés de son roman. <b>Par conséquent</b>, il faut compléter la sanction par la prévention, l\'éducation, la formation des détenus et des peines alternatives comme le travail d\'intérêt général.</p>'
              + '<p><b>En somme</b>, la fermeté est indispensable, mais elle doit être juste et éducative. Une société sûre est celle qui punit sans détruire et qui donne à chacun une chance de ne pas devenir délinquant.</p>') }
      ]}
    ]
  });

  /* ================= 2. Oriental — session normale 2025 ================= */
  window.PB_EXAMS.push({
    id: 'fr-oriental-2025', subject: 'francais', matiere: 'Français', lang: 'fr', official: true, statutOfficiel: 'officiel',
    region: 'Oriental', annee: 2025, session: 'Ordinaire', theme: 'La Boîte à merveilles',
    coef: 4, filiere: 'Filières et options scientifiques, littéraires et techniques',
    label: 'Régional Oriental 2025 — officiel', durationMin: 120, total: 20,
    consignes: 'Examen régional unifié du baccalauréat — session ordinaire 2025, Académie de l\'Oriental. Niveau : 1re année du baccalauréat. Durée : 2 heures. Coefficient : 4.',
    texte: {
      titre: 'TEXTE',
      html: '<p>Mon père arriva après la prière de l\'Aacha. Le repas se déroula simplement, mais à l\'heure du thé, maman parla des événements de la journée. Elle commença :</p>'
        + '<p>- Cette pauvre Rahma a passé une journée dans les <b>affres de l\'angoisse</b><sup>1</sup>. Nous avons toutes été bouleversées.</p>'
        + '<p>- Que s\'est-il passé ? demanda mon père.</p>'
        + '<p>Ma mère reprit :</p>'
        + '<p>- Tu connais Allal le fournier qui demeure à Kalklyine ? Si, si, tu dois le connaître. Il est marié à Khadija, la sœur de notre voisine Rahma. Ce sont des gens honnêtes, pieux et bien élevés. Mariés depuis trois ans, ils désiraient vivement avoir un enfant. La pauvre Khadija a consulté les guérisseurs, les fqihs, les sorciers et les chouafas sans résultat. Il y a un an, ils sont allés en pèlerinage à Sidi Ali Bou Serghine. Khadija se baigna dans la source, promit au saint de sacrifier un agneau si Dieu exauçait son vœu. Elle a eu son bébé. Depuis six jours, la joie du <b>ménage</b><sup>2</sup> est à son comble. Rahma était donc invitée au baptême et à la cérémonie du Nom. Elle habilla de neuf sa fille Zineb et elles partirent de bonne heure ce matin. Elles arrivèrent à Rsif. La foule barrait le chemin. Rahma et sa fille furent prises dans cette <b>cohue</b><sup>3</sup>. Une fois à l\'air libre, Rahma constata la disparition de Zineb ! Elle appela, cria, ... Les gens vinrent au secours de la mère affligée, mais la fille restait introuvable.</p>'
        + '<p>Rahma revint tout en larmes, nous la consolâmes de notre mieux. Allal le jardinier se dépêcha de prévenir le mari de Rahma. Pendant ce temps, nous, faibles femmes, nous ne pouvions que pleurer, offrir notre <b>compassion</b><sup>4</sup> à la malheureuse mère.</p>'
        + '<p>J\'avais le cœur gros. Fatma Bziouya et moi, nous partîmes à Moulay Idriss. Dans de pareilles circonstances, il faut frapper à la porte de Dieu et de ses Saints. Une vieille femme surprit notre douleur, elle nous en demanda le motif. Nous la mîmes au courant du triste événement. Elle nous prit par la main et nous emmena à Dar Kitoun, la maison des Idrissides, lieu d\'asile de toutes les abandonnées. Là, nous trouvâmes Zineb. Rahma retrouva toute sa gaieté lorsque sa fille lui fut rendue.</p>'
        + '<p class="fn"><sup>1</sup> <b>affres de l\'angoisse</b> : douleurs, fortes souffrances morales.<br><sup>2</sup> <b>ménage</b> : couple (ici Allal et Khadija).<br><sup>3</sup> <b>cohue</b> : foule, grand nombre de personnes.<br><sup>4</sup> <b>compassion</b> : partage de la souffrance des autres.</p>',
      source: 'Ahmed Sefrioui, La Boîte à merveilles (1954) — la source n\'est pas imprimée sur le sujet. Le mot « larmes » (abîmé sur la photo du sujet) a été rétabli d\'après le sens.'
    },
    sections: [
      { titre: 'I. ETUDE DE TEXTE', points: 10, questions: [
        { q: 'Recopiez et complétez le tableau suivant : (1pt)', points: 1, lines: 2,
          qHtml: tab(['Titre de l\'œuvre d\'où est tiré ce texte', 'Auteur de l\'œuvre', 'Genre de l\'œuvre', 'Personnage principal de l\'œuvre']),
          correction: '<table><tr><th>Titre de l\'œuvre</th><th>Auteur</th><th>Genre</th><th>Personnage principal</th></tr><tr><td>La Boîte à merveilles</td><td>Ahmed Sefrioui</td><td>Roman autobiographique</td><td>Sidi Mohammed (le narrateur enfant)</td></tr></table>' + CORR_SRC },
        { q: 'D\'après votre lecture de l\'œuvre, lalla Zoubida et Fatma Bziouya sont : a. des sœurs. b. des cousines. c. des voisines. — Recopiez la bonne proposition. (1pt)', points: 1, lines: 1,
          correction: 'c. des voisines.' },
        { q: 'Pour avoir un enfant, Allal et Khadija recourent à plusieurs moyens. Citez-en deux. (1pt)', points: 1, lines: 2,
          correction: 'Ils ont consulté des guérisseurs, des fqihs, des sorciers et des chouafas ; ils sont allés en pèlerinage à Sidi Ali Bou Serghine, où Khadija s\'est baignée dans la source et a promis le sacrifice d\'un agneau (deux au choix).' },
        { q: 'Rahma habille de neuf sa fille Zineb et sortent de bonne heure. Dites pourquoi. (1pt)', points: 1, lines: 2,
          correction: 'Parce qu\'elles sont invitées au baptême, la cérémonie du Nom, du bébé d\'Allal et de Khadija.' },
        { q: 'a. Quel événement bouleverse Rahma ? (0.5pt) b. Comment réagit-elle ? (0.5pt)', points: 1, lines: 3,
          correction: 'a) La disparition de sa fille Zineb dans la foule. b) Elle appelle et crie, désespérée ; elle cherche sa fille avec l\'aide des gens, puis rentre bouleversée.' },
        { q: 'Zoubida et Fatma Bziouya partagent profondément la douleur de Rahma. a. Qu\'ont-elles fait pour l\'aider ? (0.5pt) b. Ont-elles réussi leur mission ? Justifiez votre réponse à partir du texte. (0.5pt)', points: 1, lines: 3,
          correction: 'a) Elles sont allées à Moulay Idriss pour prier et demander l\'aide de Dieu et des Saints ; une vieille femme les a conduites à Dar Kitoun. b) Oui. Justification : « Là, nous trouvâmes Zineb. »' },
        { q: 'Relevez dans le texte quatre mots ou expressions appartenant au champ lexical de la tristesse. (1pt)', points: 1, lines: 2,
          correction: 'Les affres de l\'angoisse, la malheureuse mère, pleurer, le cœur gros, affligée, la douleur, le triste événement (quatre au choix).' },
        { q: '« Rahma a passé une journée dans les affres de l\'angoisse », affirma lalla Zoubida. — Réécrivez cet énoncé au discours indirect. (1pt)', points: 1, lines: 2,
          correction: 'Lalla Zoubida affirma que Rahma avait passé une journée dans les affres de l\'angoisse.' },
        { q: 'Tous les gens viennent au secours de Rahma, la mère bouleversée. — Dites, en une ou deux phrases, ce que vous en pensez. (1pt)', points: 1, lines: 3,
          correction: 'Réponse personnelle. Exemple : C\'est une belle preuve de solidarité ; dans la médina, les voisins partagent les joies comme les peines, une valeur qu\'il faut préserver.' },
        { q: 'Selon lalla Zoubida, dans les moments difficiles, il faut recourir à Dieu et à ses Saints aussi. — Dites, en une ou deux phrases, ce que vous en pensez. (1pt)', points: 1, lines: 3,
          correction: 'Réponse personnelle et argumentée. Exemple : La prière apporte du réconfort et de l\'espoir, mais elle doit s\'accompagner d\'actions concrètes, comme chercher l\'enfant et demander de l\'aide.' }
      ]},
      { titre: 'II. PRODUCTION ECRITE', points: 10, questions: [
        { q: 'Sujet : Comme Allal et khadija, certains individus recourent aux sorciers, aux chouafas ou aux guérisseurs, dans l\'espoir de voir se réaliser leurs vœux et/ou leurs projets. — Selon vous, ces individus, ont-ils raison d\'agir ainsi ? — Rédigez un texte dans lequel vous développerez votre point de vue à l\'aide d\'arguments et d\'exemples.', points: 10, redaction: true, lines: 24,
          correction: '<b>Barème</b> : le sujet officiel n\'imprime pas de grille. Grille proposée par le corrigé fourni : respect de la consigne et du type de texte 2 pts · cohérence de l\'argumentation (thèse, arguments, exemples, connecteurs) 4 pts · correction de la langue (vocabulaire, syntaxe, orthographe, ponctuation) 4 pts.<br><br><b>Plan conseillé (corrigé fourni)</b> — <i>Introduction</i> : rappeler que ces pratiques existent encore (comme chez Allal et Khadija) et poser la question. <i>Développement</i> : 1) pourquoi certains y recourent (désespoir, tradition, croyances, coût ou éloignement des services de santé) ; 2) pourquoi c\'est une erreur (absence de résultats prouvés, exploitation financière, dangers pour la santé, retard d\'un vrai traitement), avec des exemples précis. <i>Conclusion</i> : privilégier la médecine, l\'éducation et la confiance en Dieu sans charlatanisme.'
            + propo('<p>Dans <i>La Boîte à merveilles</i>, Allal et Khadija consultent guérisseurs, sorciers et chouafas pour avoir un enfant. Aujourd\'hui encore, certaines personnes confient leurs espoirs à ces pratiques. Ont-elles raison d\'agir ainsi ? Je ne le pense pas, même si je comprends ce qui les pousse.</p>'
              + '<p><b>Certes</b>, on peut comprendre ces personnes. <b>D\'abord</b>, le désespoir pousse à essayer toutes les solutions, surtout quand un problème dure depuis des années. <b>Ensuite</b>, ces pratiques font partie de traditions anciennes transmises dans certaines familles. <b>Enfin</b>, dans des régions éloignées, il est parfois plus facile de trouver un guérisseur qu\'un médecin.</p>'
              + '<p><b>Cependant</b>, recourir aux sorciers et aux chouafas est une erreur. <b>En effet</b>, aucune preuve sérieuse ne montre l\'efficacité de leurs promesses. <b>De plus</b>, beaucoup de charlatans exploitent la détresse des gens et leur prennent beaucoup d\'argent. <b>Pire encore</b>, ces pratiques peuvent être dangereuses : un malade qui préfère une amulette ou une potion à un traitement retarde ses soins, et sa maladie s\'aggrave. Par exemple, un couple qui désire un enfant a tout intérêt à consulter un médecin spécialiste, qui pourra trouver la cause du problème.</p>'
              + '<p><b>En conclusion</b>, ces individus ont tort : il vaut mieux faire confiance à la science, à l\'éducation et à la foi sincère, qui apporte la paix intérieure sans tomber dans le charlatanisme.</p>') }
      ]}
    ]
  });

  /* ================= 3. Marrakech-Safi — session normale (juin) 2024 ================= */
  window.PB_EXAMS.push({
    id: 'fr-marrakechsafi-2024', subject: 'francais', matiere: 'Français', lang: 'fr', official: true, statutOfficiel: 'officiel',
    region: 'Marrakech-Safi', annee: 2024, session: 'Ordinaire', theme: 'La Boîte à merveilles',
    coef: '4 (3 en sc. économiques et gestion)', filiere: 'Lettres et sciences humaines, sciences expérimentales, sciences mathématiques, sciences économiques et gestion, sciences et technologies électriques et mécaniques, arts appliqués (candidats scolarisés)',
    label: 'Régional Marrakech-Safi 2024 — officiel', durationMin: 120, total: 20,
    consignes: 'Examen régional unifié du baccalauréat — session ordinaire (juin 2024), Académie Marrakech-Safi, sujet réservé aux candidats scolarisés (C : RS 29). Durée : 2 heures. Coefficient : 3 (sciences économiques et gestion) / 4 (autres filières).',
    texte: {
      titre: 'Texte',
      html: '<p>Le soleil était clair et chaud. Un chat blanc et noir reposait sur le mur et suivait mes mouvements de ses yeux à demi fermés. Je ne m\'en approchai point. Le coup de griffe du matou pensionnaire de Sidi Ali Boughaleb m\'avait appris à me méfier des chats qui ronronnent au soleil.</p>'
        + '<p>Ma mère s\'inquiétait déjà de mon absence, elle m\'appelait à la cantonade. Je m\'engageai dans l\'escalier pour redescendre. Quelqu\'un montait pieds nus. Les pas mous et le froufrou des vêtements se rapprochaient. Apparut Rahma. Ma mère ne lui parlait plus depuis leur dispute. Les deux femmes évitaient de se rencontrer, moi, je ne savais pas s\'il fallait lui sourire ou me sauver. Je me plaquai contre le mur et attendis que les événements décidassent pour moi. En arrivant à ma hauteur, Rahma s\'arrêta, me caressa la joue et me glissa un objet dans la main, un objet lisse et froid, mais dont le toucher me plongea dans un bain de délice.</p>'
        + '<p>- C\'est pour toi, me murmura notre voisine.</p>'
        + '<p>Je ne répondis rien et courus rejoindre ma mère qui s\'impatientait. L\'objet était toujours dans le creux de ma main et dégageait une fraîcheur d\'eau de source.</p>'
        + '<p>Installé dans un coin de la pièce, j\'osai enfin le regarder. C\'était un gros cabochon de verre à facettes taillé en diamant, un bijou fabuleux et barbare, provenant à n\'en pas douter de quelque palais souterrain où demeurent les puissances de l\'Invisible. Était-ce un message de ces lointains royaumes? Était-ce un talisman? Était-ce une pierre maudite qui m\'était remise par notre ennemie pour attirer sur nous la colère des démons ? Que m\'importait la colère de tous les démons de la terre !</p>'
        + '<p>Je tenais dans mes mains un objet d\'une richesse insoupçonnable. Il prendra place dans ma Boîte à Merveilles et je saurai découvrir toutes ses vertus.</p>'
        + '<p>Ma mère me trouva dans mon coin. Elle me jeta un regard négligent et dit :</p>'
        + '<p>- Encore un bout de verre ! Fais attention de ne pas te blesser.</p>',
      source: 'D\'après « La Boîte à merveilles » (Ahmed Sefrioui).'
    },
    sections: [
      { titre: 'I- Étude de texte', points: 10, questions: [
        { q: 'Recopiez et complétez le tableau suivant : (1pt)', points: 1, lines: 2,
          qHtml: tab(['Prénom et nom de l\'auteur', 'Genre littéraire de l\'œuvre', 'Titre d\'une autre œuvre du même auteur', 'Prénom de la mère du narrateur'], ['', '', '« Le chapelet……………… »', '']),
          correction: '<table><tr><th>Prénom et nom de l\'auteur</th><th>Genre littéraire</th><th>Autre œuvre du même auteur</th><th>Prénom de la mère du narrateur</th></tr><tr><td>Ahmed Sefrioui</td><td>Roman autobiographique</td><td>Le Chapelet d\'ambre</td><td>Lalla Zoubida</td></tr></table>' + CORR_SRC },
        { q: 'Lequel de ces événements a eu lieu avant ce texte ? a. La mère de Sidi Mohammed découvre les ennuis de Lalla Aicha ? b. La mère de Sidi Mohammed se dispute avec sa voisine, Rahma ? c. La mère de Sidi Mohammed consulte le voyant, Sidi Arafi ? d. La mère de Sidi Mohammed reçoit des nouvelles de son mari ? — Recopiez la bonne réponse. (1pt)', points: 1, lines: 1,
          correction: 'b. La mère de Sidi Mohammed se dispute avec sa voisine, Rahma (le texte le rappelle : « Ma mère ne lui parlait plus depuis leur dispute »).' },
        { q: 'Pourquoi Sidi Mohammed évite-t-il le chat blanc et noir ? (1pt)', points: 1, lines: 2,
          correction: 'Parce que le coup de griffe du matou de Sidi Ali Boughaleb lui a appris à se méfier des chats qui ronronnent au soleil.' },
        { q: 'Qu\'est-ce que Rahma a offert à Sidi Mohammed ? (1pt)', points: 1, lines: 2,
          correction: 'Un objet lisse et froid : un gros cabochon de verre à facettes, taillé en diamant.' },
        { q: 'Mettez Vrai ou Faux devant chacune des affirmations suivantes : (1pt) a- La mère de Sidi Mohammed et Rahma évitent de se croiser. b- Rahma, la voisine, n\'apprécie pas Sidi Mohammed.', points: 1, lines: 2,
          correction: 'a) Vrai (« Les deux femmes évitaient de se rencontrer ») ; b) Faux (elle lui caresse la joue et lui offre un cadeau). (0,5 pt × 2)' },
        { q: 'Relevez dans le texte quatre mots appartenant au champ lexical du corps. (1pt)', points: 1, lines: 2,
          correction: 'Yeux, pieds, joue, main, mains (quatre au choix ; « crâne » ou « creux de ma main » sont aussi acceptables). (0,25 pt × 4)' },
        { q: '« je saurai découvrir toutes ses vertus. » Que signifie cet énoncé employé dans les dernières lignes du texte ? a- j\'arriverai à découvrir toutes ses vertus ? b- je demanderai de découvrir toutes ses vertus ? c- j\'hésiterai à découvrir toutes ses vertus ? d- je refuserai de découvrir toutes ses vertus ? — Recopiez la réponse juste. (1pt)', points: 1, lines: 1,
          correction: 'a. j\'arriverai à découvrir toutes ses vertus.' },
        { qHtml: '<p>« <u>Était-ce</u> un message de ces lointains royaumes ?  <u>Était-ce</u> un talisman ?  <u>Était-ce</u> une pierre maudite… ?»</p>', q: 'Quelle figure de style est exprimée par les éléments soulignés dans cet énoncé ? a- Une comparaison ? b- Une anaphore ? c- Une personnification ? d- Une antithèse ? — Retenez la bonne réponse. (1pt)', points: 1, lines: 1,
          correction: 'b. Une anaphore (répétition de « Était-ce » en tête de phrase).' },
        { q: 'Comme dit dans ce texte, Sidi Mohammed accepte l\'objet que lui « glissa » Rahma dans sa main. À sa place, auriez-vous accepté ce cadeau de Rahma ? Justifiez votre réponse en une phrase ou deux. (1pt)', points: 1, lines: 3,
          correction: 'Réponse personnelle justifiée. Exemple : Oui, car c\'est un geste de gentillesse qui pouvait aider les deux familles à se réconcilier. / Non, par respect pour ma mère, qui était fâchée avec cette voisine.' },
        { q: 'D\'après votre lecture de l\'œuvre, pensez-vous que la mère de Sidi Mohammed soit une personne méchante ? Justifiez votre réponse en une phrase ou deux. (1pt)', points: 1, lines: 3,
          correction: 'Réponse personnelle justifiée. Exemple : Non, elle est susceptible et bavarde, mais elle est pieuse, aime profondément son fils et finit par se réconcilier avec Rahma.' }
      ]},
      { titre: 'II- Production écrite', points: 10, questions: [
        { q: 'Sujet : « Même si une personne te fait du mal, ne pense jamais à la punir, tu peux en faire une grande ennemie. Il vaut mieux pardonner ! », dit une mère à sa fille. Partagez-vous l\'affirmation de cette mère ? Rédigez, en une quinzaine de lignes, un texte dans lequel vous exprimerez votre point de vue à l\'aide d\'arguments et d\'exemples précis et pertinents.', points: 10, redaction: true, lines: 20,
          qHtml: '<p><i>N.B : Lors de la correction de votre production, il sera tenu compte des critères suivants :</i></p><table><thead><tr><th>Critères d\'évaluation</th></tr></thead><tbody><tr><td><b>Respect</b> de la <b>consigne</b> (répondre exactement à ce qui est demandé dans le sujet) ;</td></tr><tr><td><b>Organisation</b> cohérente des <b>étapes</b> de <b>votre</b> réflexion (<i>introduction, développement, conclusion</i>) ;</td></tr><tr><td><b>Précision</b> des <i>arguments</i>, des <i>exemples</i> et des <i>liens logiques</i> employés ;</td></tr><tr><td><b>Choix pertinent</b> des <i>moyens</i> de la <i>langue</i> permettant d\'<i>exprimer votre opinion</i> (types de phrases, expressions, temps …) ;</td></tr><tr><td><b>Correction</b> de la <b>langue</b> (syntaxe, vocabulaire, orthographe, conjugaison, ponctuation) ;</td></tr><tr><td><b>Présentation</b> convenable de votre <i>production</i>.</td></tr></tbody></table>',
          correction: '<b>Barème</b> (corrigé fourni, d\'après les critères du sujet officiel) : respect de la consigne, organisation (introduction, développement, conclusion), précision des arguments et des exemples, liens logiques 5 pts · moyens de la langue pour exprimer son opinion, correction de la langue (syntaxe, vocabulaire, orthographe, conjugaison, ponctuation) et présentation 5 pts.<br><br><b>Plan conseillé (corrigé fourni)</b> — <i>Introduction</i> : citer l\'affirmation et poser la question : faut-il toujours pardonner ? <i>Développement</i> : 1) les vertus du pardon (il apaise les conflits, évite la rancune et la vengeance, préserve les relations familiales et de voisinage – exemple : la réconciliation de Lalla Zoubida et de Rahma) ; 2) ses limites (le pardon ne doit pas encourager l\'injustice ; certaines fautes graves relèvent de la justice ; on peut pardonner sans oublier). <i>Conclusion</i> : une position nuancée : pardonner le plus souvent, mais sans renoncer à ses droits.'
            + propo('<p>« Il vaut mieux pardonner ! » conseille une mère à sa fille, de peur qu\'une punition ne transforme quelqu\'un en ennemi. Faut-il vraiment toujours pardonner à ceux qui nous font du mal ? Je partage en grande partie cet avis, à condition que le pardon ne devienne pas une faiblesse.</p>'
              + '<p><b>D\'abord</b>, le pardon apaise les conflits. Répondre au mal par le mal entraîne une suite de vengeances sans fin, alors que pardonner arrête la querelle. <b>Par exemple</b>, dans <i>La Boîte à merveilles</i>, Lalla Zoubida et Rahma, brouillées après une dispute, finissent par se réconcilier, et la vie de Dar Chouafa redevient paisible. <b>De plus</b>, le pardon libère celui qui pardonne : la rancune ronge le cœur, tandis que l\'indulgence apporte la paix intérieure.</p>'
              + '<p><b>Cependant</b>, pardonner ne veut pas dire tout accepter. <b>En effet</b>, certaines fautes graves, comme une agression ou un vol, doivent être jugées par la justice, sinon on encourage l\'injustice. On peut <b>aussi</b> pardonner sans oublier : je pardonne à un ami qui m\'a trahi, mais je reste prudent avec lui.</p>'
              + '<p><b>En conclusion</b>, la mère a raison de prôner le pardon, qui rapproche les gens et évite les haines ; mais il faut savoir défendre ses droits quand la faute est trop grave.</p>') }
      ]}
    ]
  });
  /* ================= 4. Souss-Massa — session normale (juin) 2024 ================= */
  window.PB_EXAMS.push({
    id: 'fr-soussmassa-2024', subject: 'francais', matiere: 'Français', lang: 'fr', official: true, statutOfficiel: 'officiel',
    region: 'Souss-Massa', annee: 2024, session: 'Ordinaire', theme: 'La Boîte à merveilles',
    coef: '4 (3 en sc. économiques et gestion)', filiere: 'Lettres et sciences humaines, sciences expérimentales, sciences mathématiques, technologies, arts appliqués, sciences économiques et gestion (candidats scolarisés)',
    label: 'Régional Souss-Massa 2024 — officiel', durationMin: 120, total: 20,
    consignes: 'Examen régional unifié du baccalauréat — session ordinaire (juin 2024), Académie Souss-Massa, 1re année du baccalauréat (candidats scolarisés), sujet SR02. Durée : 2 heures. Coefficient : sciences économiques et gestion (3), autres filières (4).',
    texte: {
      titre: 'TEXTE',
      html: '<p>Après les jours de liesse de l\'Achoura, la vie reprit son cours normal, c\'est-à-dire retomba dans sa grisaille, retrouva sa monotonie. La chaleur commença à sévir. Des colonies de mouches envahirent la maison, la remplirent de leurs chiures. Les punaises qui sommeillaient dans les vieilles boiseries firent leur apparition. C\'étaient de pauvres punaises épuisées par le jeûne et le froid de l\'hiver. Elles étaient d\'un brun poussiéreux et toutes plates, comme vidées de leur sang.</p>'
        + '<p>Quand nous nous installâmes dans cette pièce, leur tribu jouissait d\'une grande prospérité. Ma mère leur déclara une guerre totale. Elle utilisa tous les moyens pour en venir à bout. Elle employa des méthodes brutales : chaux vive, talismans*, poudres diverses achetées chez un faiseur de miracles, invocations*. Seules quelques familles avaient résisté au massacre. Leurs membres dégénérés traînaient une existence lamentable le long des chevrons et des solives de notre plafond. Ils ne se reproduisaient plus et quand par inadvertance l\'un d\'eux s\'aventurait loin des hauteurs, il se savait condamné. Venir à portée des doigts de l\'homme était une manière de suicide, une façon comme une autre de fuir au plus vite ce monde et ses misères.</p>'
        + '<p><u>Cependant</u>, les mouches prospéraient de jour en jour. Tous les matins, ma mère les chassait à grands coups de torchon. Elles sortaient par la fenêtre avec le bourdonnement de colère. Le rideau déplié, nous étions à l\'abri de ces déplaisantes bestioles. Quelques-unes plus rusées continuaient à faire des rondes dans la pénombre de la pièce.</p>'
        + '<p>Dès la première journée de chaleur, ma mère enleva la natte de jonc, la roula et la cacha derrière le lit. Les matelas reposaient directement sur le sol lavé à grande eau.</p>'
        + '<p class="fn">*<b>Un talisman</b> : objet préparé rituellement pour lui conférer une action magique (amulette, fétiche, porte-bonheur)<br>*<b>Invocations</b> : prières et appels adressés à certains saints ou <i>chorfas</i> ou être invisibles pour obtenir leur soutien.</p>',
      source: 'Ahmed Sefrioui, La Boîte à merveilles (1954) — la source n\'est pas imprimée sur le sujet.'
    },
    sections: [
      { titre: 'I- ÉTUDE DE TEXTE : 10 points (01pt. X 10)', points: 10, questions: [
        { q: 'Recopiez et complétez le tableau suivant : (01pt.)', points: 1, lines: 2,
          qHtml: tab(['Titre de l\'œuvre', 'Auteur', 'Genre littéraire', 'La Ville où se déroule l\'histoire']),
          correction: '<table><tr><th>Titre de l\'œuvre</th><th>Auteur</th><th>Genre littéraire</th><th>Ville de l\'histoire</th></tr><tr><td>La Boîte à merveilles</td><td>Ahmed Sefrioui</td><td>Roman autobiographique</td><td>Fès</td></tr></table>' + CORR_SRC },
        { q: 'A partir de votre lecture de l\'œuvre, répondez par Vrai ou Faux : a- L\'auteur est un écrivain marocain d\'expression arabe ; b- Les événements racontés dans l\'œuvre se déroulent après l\'indépendance du Maroc ; c- Le narrateur est aussi personnage principal ; d- Le personnage principal passe la majorité de son temps avec les femmes. (01pt.)', points: 1, lines: 2,
          correction: 'a) Faux (Sefrioui écrit en français) ; b) Faux (l\'histoire se passe pendant le Protectorat, dans les années 1920-1930) ; c) Vrai ; d) Vrai.' },
        { q: 'L\'ambiance de la fête s\'est-elle prolongée après l\'Achoura ? (0,5pt.) Justifiez votre réponse à partir du texte. (0,5pt.)', points: 1, lines: 3,
          correction: 'Non. Justification : la vie « reprit son cours normal », « retrouva sa monotonie ».' },
        { q: 'Est-ce que la mère a pu réduire le nombre de punaises ? (0,5pt.) Justifiez votre réponse à partir du texte. (0,5pt.)', points: 1, lines: 3,
          correction: 'Oui. Justification : « Seules quelques familles avaient résisté au massacre. »' },
        { q: 'A) Le mot "cependant" souligné dans le texte exprime un rapport logique de : a- simultanéité ; b- opposition ; c- cause ; d- conséquence. Recopiez la bonne réponse. (0,5pt.) B) Donnez un équivalent de "cependant" qui exprime le même rapport logique. (0,5pt.)', points: 1, lines: 2,
          correction: 'A) b. l\'opposition. B) pourtant, néanmoins, toutefois.' },
        { q: 'Relevez et recopiez deux mots intrus (qui n\'appartiennent pas) au champ lexical de la guerre : chassait ; massacre ; monotonie ; envahirent ; prospéraient ; grands coups. (01pt.)', points: 1, lines: 2,
          correction: 'Monotonie ; prospéraient.' },
        { q: '« Elle employa des méthodes brutales : chaux vive, talismans, poudres diverses achetées chez un faiseur de miracles, invocations. » A) Quelle figure de style reconnaissez-vous dans l\'énoncé ci-dessus ? (0,5pt.) B) Cette figure de style met en valeur : a- la détermination de la mère à éliminer ces bestioles ; b- la détermination de la mère à préserver ces bestioles ; c- la détermination de la mère à favoriser la reproduction de ces bestioles. Recopiez la bonne réponse. (0,5pt.)', points: 1, lines: 2,
          correction: 'A) Une énumération (accumulation). B) a. la détermination de la mère à éliminer ces bestioles.' },
        { q: 'Le passé simple dans l\'énoncé ci-dessus exprime : a- La durée des actions ; b- la succession des actions ; c- la répétition des actions. Recopiez la bonne réponse. (01pt.)', points: 1, lines: 1,
          qHtml: '<p>[…<i>ma mère <u>enleva</u> la natte de jonc, la <u>roula</u> et la <u>cacha</u> derrière le lit.</i>]</p>',
          correction: 'b. la succession des actions.' },
        { q: 'Proposez un titre convenable au texte. (01pt.)', points: 1, lines: 1,
          correction: 'Exemples : « La guerre contre les punaises » ; « Le retour de la monotonie ».' },
        { q: 'Pour combattre les punaises, la mère utilise les talismans et les invocations. Approuvez-vous ce comportement superstitieux de la mère? Justifiez par un argument. (01pt.)', points: 1, lines: 3,
          correction: 'Réponse personnelle. Exemple : Non, car les talismans n\'ont aucune efficacité prouvée ; ce sont l\'hygiène et les produits adaptés qui éliminent les insectes.' }
      ]},
      { titre: 'II. PRODUCTION ÉCRITE : (10 points)', points: 10, questions: [
        { q: 'Sujet : Certains pensent que les vacances d\'été sont une occasion pour que les élèves se reposent et s\'amusent pleinement. Rédigez un texte argumentatif où vous développez ce point de vue en se demandant si les vacances estivales ne seraient pas aussi le seul moment convenable pour se préparer, avec plaisir, à l\'année scolaire suivante (lectures, écritures, révisions…).', points: 10, redaction: true, lines: 22,
          qHtml: '<p><i><b>Lors de la rédaction, vous tenez compte des critères suivants</b></i></p><table><thead><tr><th>Critères d\'évaluation du discours</th><th></th><th>Critères d\'évaluation de la langue</th><th></th></tr></thead><tbody><tr><td>Conformité de la production à la consigne d\'écriture<br>Cohérence de l\'argumentation<br>Structure du texte (organisation et progression du texte)</td><td>5 pts</td><td>Vocabulaire (usage de termes précis et variés)<br>Syntaxe (construction des phrases correctes)<br>Ponctuation (usage d\'une ponctuation adéquate)<br>Respect des règles orthographiques et grammaticales.<br>Conjugaison (emploi des temps verbaux)</td><td>5 pts</td></tr></tbody></table>',
          correction: '<b>Barème (sujet officiel)</b> : discours (conformité à la consigne, cohérence de l\'argumentation, structure du texte) 5 pts · langue (vocabulaire, syntaxe, ponctuation, orthographe et grammaire, conjugaison) 5 pts.<br><br><b>Plan conseillé (corrigé fourni)</b> — <i>Introduction</i> : poser le débat. <i>Développement</i> : 1) les vacances, temps nécessaire de repos, de loisirs et de vie familiale (exemples) ; 2) un temps utile aussi pour lire, écrire, revoir les bases, à condition de rester modéré (une heure par jour, lectures plaisir). <i>Conclusion</i> : défendre un équilibre entre détente et préparation.'
            + propo('<p>Après une année d\'efforts, de cours et de contrôles, beaucoup pensent que les vacances d\'été doivent servir uniquement à se reposer et à s\'amuser. Mais ne sont-elles pas aussi le moment idéal pour se préparer, avec plaisir, à l\'année suivante ? Je pense que les vacances doivent d\'abord reposer, mais qu\'elles peuvent aussi être utiles.</p>'
              + '<p><b>D\'abord</b>, le repos est indispensable. <b>En effet</b>, le corps et l\'esprit ont besoin de récupérer après dix mois de travail. Dormir suffisamment, faire du sport, aller à la plage ou voyager avec sa famille permet de retrouver de l\'énergie. <b>De plus</b>, les vacances sont un temps précieux pour la vie familiale et l\'amitié, que l\'année scolaire laisse souvent de côté.</p>'
              + '<p><b>Cependant</b>, trois mois sans aucune activité intellectuelle font oublier beaucoup de connaissances. <b>C\'est pourquoi</b> les vacances sont aussi le moment convenable pour lire des romans choisis librement, écrire un journal de voyage ou revoir quelques bases en mathématiques et en langues. <b>Par exemple</b>, lire à l\'avance l\'œuvre au programme permet d\'aborder l\'année avec confiance. Il suffit d\'y consacrer une heure par jour, sans pression, pour que ce travail reste un plaisir.</p>'
              + '<p><b>En somme</b>, les vacances réussies sont celles qui équilibrent détente et préparation : on se repose, on s\'amuse, mais on garde le goût d\'apprendre pour revenir en classe reposé et prêt.</p>') }
      ]}
    ]
  });
})();
