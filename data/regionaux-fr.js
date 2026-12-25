/* =========================================================================
   Brio — EXAMENS RÉGIONAUX OFFICIELS de Français (1re année du baccalauréat)
   Transcription fidèle des sujets officiels fournis en PDF (texte, consignes, questions, barème).
   Corrigés : pour Casablanca-Settat 2025, Oriental 2025, Marrakech-Safi 2024 et Souss-Massa 2024, documents fournis
   « proposés par Said El Alami » (NON officiels, présentés comme tels) ; pour Tanger-Tétouan-Al Hoceïma 2023/2024 et
   Rabat-Salé-Kénitra 2024, corrigés officiels des académies.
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

  /* ---------- grille officielle (Tanger-Tétouan-Al Hoceïma 2023 et 2024) ---------- */
  var GRILLE_TT = '<p><i><b>La correction de l\'épreuve de production écrite tiendra compte des critères suivants :</b></i></p><table><thead><tr><th colspan="3">Barème de notation</th></tr></thead><tbody>'
    + '<tr><td><b>Critères d\'évaluation du discours :</b><br>- Conformité de la production à la consigne d\'écriture<br>- Cohérence de l\'argumentation<br>- Structure du texte (organisation et progression du texte)</td><td><br>1 pt<br>2 pts<br>2 pts</td><td>5 points</td></tr>'
    + '<tr><td><b>Critères d\'évaluation de la langue :</b><br>- Syntaxe (construction de phrases correctes)<br>- Vocabulaire (usage de termes précis et variés)<br>Orthographe d\'usage et grammaticale (respect des règles)<br>- Conjugaison (emploi des temps)<br>- Ponctuation (usage d\'une ponctuation adéquate)</td><td><br>1 pt<br>1 pt<br>1 pt<br>1 pt<br>1 pt</td><td>5 points</td></tr></tbody></table>';
  var IMPORTANT_TT = '<br><b>IMPORTANT :</b><br>• Les correcteurs sont priés de respecter le barème de notation de l\'épreuve de production écrite avec la précision et la rigueur requises.<br>• Les correcteurs sont invités à accepter <u>tout plan argumentatif mis en œuvre par le candidat (binaire, dialectique, analytique, …)</u>.<br>• La note globale de la production écrite doit correspondre à la somme des notes partielles (les critères).<br>• Il est recommandé d\'éviter tout recours <u><b>injustifié</b></u> à la mention « hors sujet ».';
  var OFF_TT = '<p class="fn"><i>Éléments de réponse (à titre indicatif) et barème de notation : corrigé officiel de l\'Académie régionale d\'éducation et de formation de Tanger-Tétouan-Al Hoceïma.</i></p>';
  var OFF_RSK = '<p class="fn"><i>Éléments de réponse : corrigé officiel (ERSN 01) — Académie régionale d\'éducation et de formation de Rabat-Salé-Kénitra, Centre régional des examens.</i></p>';

  /* ================= 5. Tanger-Tétouan-Al Hoceïma — session ordinaire 2024 ================= */
  window.PB_EXAMS.push({
    id: 'fr-tangertetouan-2024', subject: 'francais', matiere: 'Français', lang: 'fr', official: true, statutOfficiel: 'officiel',
    region: 'Tanger-Tétouan-Al Hoceïma', annee: 2024, session: 'Ordinaire', theme: 'La Boîte à merveilles',
    coef: '4/3', filiere: 'Toutes les options des filières scientifiques, techniques et littéraires (جميع مسالك الشعبة العلمية والتقنية والادبية)',
    label: 'Régional Tanger-Tétouan-Al Hoceïma 2024 — officiel', durationMin: 120, total: 20,
    consignes: 'Examen régional unifié de la 1re année du cycle du baccalauréat — session ordinaire 2024, Académie de Tanger-Tétouan-Al Hoceïma. Matière : première langue étrangère (français). Toutes les options des filières scientifiques, techniques et littéraires. Coefficient : 4/3. Durée : 2 heures.',
    texte: {
      titre: 'TEXTE',
      html: '<p>Des mains s\'agrippèrent à ma balayette. Je résistai de toutes mes forces, mais la lutte s\'avérait inégale. Je lâchai le précieux instrument et me trouvai assis dans une flaque d\'eau qui me gelait le derrière. Je ne songeai pas à pleurer, je me relevai, décidé à reprendre mon bien. Je me jetai dans la mêlée, mais la voix du maître domina le tumulte. [...]</p>'
        + '<p>Le maître nous imposa silence, nous releva de nos fonctions et voyant nos mines dépitées, nous conseilla d\'attendre qu\'il eût besoin de nous. Nous attendîmes dans un coin. Le fqih décréta que, seuls, les grands étaient admis à passer les murs au lait de chaux. Nous attendîmes jusqu\'au soir que le maître nous chargeât de rendre le moindre service. Il n\'en fut rien.</p>'
        + '<p>Les murs étaient blanchis. Le lendemain, des équipes furent de nouveau constituées, chaque groupe avait sa spécialité. Je devins un personnage important. Je fus nommé chef des frotteurs. On procéda au lavage du sol. Une vingtaine d\'élèves, chargés d\'énormes seaux, faisait la corvée d\'eau. Ils allaient la chercher à la fontaine d\'une zaouïa située à cinquante pas de notre école.</p>'
        + '<p>Le sol fut inondé. Je pris très au sérieux mon travail et, pour donner l\'exemple, je maniai avec énergie ma balayette. J\'en avais mal aux reins. De temps à autre, je me redressais tout rouge. Les muscles des bras me faisaient mal. Au repos, je les sentais trembler. Dans l\'eau jusqu\'aux chevilles, pieds nus, bousculé par celui-ci, insulté par celui-là, j\'étais heureux ! Adieu les leçons, les récitations collectives, les planchettes rigides, rébarbatives, inhumaines ! [...]</p>'
        + '<p>Le soir, je revins à la maison mort de fatigue, mais très fier de ma journée.</p>'
        + '<p>Devant mes parents je me vantai de mes multiples exploits. Je réussis à les convaincre que sans moi aucun résultat sérieux n\'aurait été obtenu. Mon père me félicita. Il dit à ma mère que je devenais vraiment un homme. Je me mis au lit.</p>',
      source: 'Ahmed Sefrioui, La Boîte à merveilles — la source n\'est pas imprimée sur le sujet. Question 6 : « De type de proposition… » (coquille du sujet) rétabli d\'après le sens en « De quel type de proposition… ».'
    },
    sections: [
      { titre: 'I - ETUDE DE TEXTE (10 points)', points: 10, questions: [
        { q: 'Pour identifier l\'auteur et son œuvre, complétez le tableau ci-dessous. (0,25 pt x 4)', points: 1, lines: 2,
          qHtml: tab(['Auteur', 'Titre', 'Genre littéraire', 'Date d\'écriture']),
          correction: 'Ahmed Sefrioui – La boîte à merveilles – Roman autobiographique – 1952. (0,25 pt ×4)' + OFF_TT },
        { num: '2-a', q: 'Pour situer le passage dans l\'œuvre, répondez aux questions suivantes : a. Quel événement les élèves du Msid se préparaient-ils à célébrer ? (0,5 pt)', points: 0.5, lines: 1,
          correction: 'a) Achoura. (0,5 pt)' },
        { num: '2-b', q: 'b. Qui a fait don au Msid d\'une charge d\'âne de chaux? (0,5 pt)', points: 0.5, lines: 1,
          correction: 'b) Le père d\'un élève. (0,5 pt)' },
        { num: '3', q: 'Comment Sidi Mohammed a-t-il réagi quand on lui a pris sa balayette ? (1pt)', points: 1, lines: 2,
          correction: 'Il a résisté / Il a décidé de reprendre son bien / Il se jeta dans la mêlée / Il a réagi avec acharnement, force et énergie... (1 pt)' },
        { num: '4-a', q: 'a. Qui a mis fin à la dispute des enfants ? (0,5 pt)', points: 0.5, lines: 1,
          correction: 'a) Le fqih / le maitre. (0,5 pt)' },
        { num: '4-b', q: 'b. De quoi a-t-il chargé les grands et que devaient faire les petits ? Les grands : (0,25 pt) Les petits : (0,25 pt)', points: 0.5, lines: 2,
          correction: 'b) Les grands : Ils étaient chargés de blanchir les murs au lait de chaux. (0,25 pt)<br>Les petits : Ils devaient attendre. (0,25 pt)' },
        { num: '5-a', q: 'a. Quelle était la nouvelle fonction de Sidi Mohammed? (0,5 pt)', points: 0.5, lines: 1,
          correction: 'a) Chef des frotteurs. (0,5 pt)' },
        { num: '5-b', q: 'b. Ce nouveau travail était dur pour Sidi Mohammed. Citez deux énoncés du texte qui le montrent. Énoncé 1 : (0,25 pt) Énoncé 2 : (0,25 pt)', points: 0.5, lines: 2,
          correction: 'b) J\'en avais mal aux reins - Je me redressais tout rouge - Les muscles des bras me faisaient mal - Je les sentais trembler - Mort de fatigue ... (0,25 pt x 2)' },
        { num: '6', q: '« Il dit à ma mère que je devenais vraiment un homme.» De quel type de proposition subordonnée s\'agit-il dans cette phrase ? (1 pt)', points: 1, lines: 1,
          correction: 'Proposition subordonnée complétive. (1 pt)' },
        { num: '7', q: 'Relevez, dans le texte, quatre mots ou expressions appartenant au champ lexical "du travail". (0,25 pt x 4)', points: 1, lines: 2,
          correction: 'ma balayette – instrument - fonctions - chef – lavage- la corvée - spécialité - groupe - service - exploits - chargeât ... (0,25 pt x 4)' },
        { num: '8', q: '« Le soir, je revins à la maison mort de fatigue. » Quelle figure de style reconnaissez-vous dans cet énoncé ? (1pt)', points: 1, lines: 1,
          correction: 'Une hyperbole. (1pt)' },
        { num: '9', q: 'Maâlem Abdeslem félicitait et encourageait son fils. Comment trouvez-vous son comportement ? Justifiez votre réponse. (1pt)', points: 1, lines: 3,
          correction: 'Accepter toute réponse convenablement justifiée. (1pt)' },
        { num: '10', q: 'Sidi Mohammed accomplissait des tâches dures, et pourtant il était heureux. À sa place auriez-vous eu la même attitude? Justifiez votre réponse. (1pt)', points: 1, lines: 3,
          correction: 'Accepter toute réponse convenablement justifiée. (1pt)' }
      ]},
      { titre: 'II- PRODUCTION ECRITE (10 points)', points: 10, questions: [
        { q: 'Sujet : Pour plus de confiance, de productivité et de réussite, certains préfèrent le travail en groupe, tandis que d\'autres optent pour le travail individuel. Et vous, que choisissez-vous ? Rédigez un texte argumentatif dans lequel vous développez votre point de vue en l\'appuyant par des arguments pertinents et des exemples précis.', points: 10, redaction: true, lines: 24,
          qHtml: GRILLE_TT,
          correction: GRILLE_TT + IMPORTANT_TT + OFF_TT
            + propo('<p>À l\'école comme au travail, une question revient souvent : vaut-il mieux travailler seul ou en groupe ? Si le travail individuel a ses mérites, je pense que le travail en groupe apporte davantage de confiance, de productivité et de réussite.</p>'
              + '<p><b>D\'abord</b>, le groupe donne confiance. <b>En effet</b>, quand un élève hésite, ses camarades l\'encouragent et l\'aident à dépasser ses difficultés. <b>Par exemple</b>, un élève timide ose plus facilement présenter un exposé lorsqu\'il le prépare avec d\'autres.</p>'
              + '<p><b>Ensuite</b>, le travail en groupe est plus productif. Chacun apporte ses idées et ses compétences : l\'un est fort en recherche, l\'autre en rédaction, un troisième en présentation. <b>Ainsi</b>, un projet de club scientifique avance plus vite quand les tâches sont partagées.</p>'
              + '<p><b>Certes</b>, le travail individuel favorise la concentration et l\'autonomie, et il est parfois nécessaire, comme le jour de l\'examen. <b>Cependant</b>, c\'est souvent en révisant en groupe que l\'on comprend ses erreurs et que l\'on progresse.</p>'
              + '<p><b>En conclusion</b>, je préfère le travail en groupe, à condition qu\'il soit bien organisé et que chacun prenne sa part ; il prépare aussi à la vie professionnelle, où l\'on réussit rarement seul.</p>') }
      ]}
    ]
  });

  /* ================= 6. Rabat-Salé-Kénitra — session ordinaire 2024 (RSN 01) ================= */
  window.PB_EXAMS.push({
    id: 'fr-rabatsale-2024', subject: 'francais', matiere: 'Français', lang: 'fr', official: true, statutOfficiel: 'officiel',
    region: 'Rabat-Salé-Kénitra', annee: 2024, session: 'Ordinaire', theme: 'La Boîte à merveilles',
    coef: '—', filiere: 'Filières littéraires, scientifiques et techniques – candidats officiels (الشعب الأدبية والعلمية والتقنية - رسميون)',
    label: 'Régional Rabat-Salé-Kénitra 2024 — officiel', durationMin: 120, total: 20,
    consignes: 'Examen régional unifié du baccalauréat — session ordinaire 2024 — sujet principal ordinaire (RSN 01), Académie régionale de Rabat-Salé-Kénitra, Centre régional des examens. Matière : langue française. Catégorie : filières littéraires, scientifiques et techniques – candidats officiels. Durée : de 8 h à 10 h (2 heures). Le coefficient n\'est pas imprimé sur le sujet.',
    texte: {
      titre: 'Texte',
      html: '<p>« Tout le monde soupira de nouveau et Salama poursuivit :<br>- Tout commença le jour où Kebira, la fille de mon vénéré maître Moulay Abdeslem, me chargea de lui acheter du henné. J\'étais à peine arrivée au souk des épices que quelqu\'un me toucha discrètement l\'épaule. Je me retournai, Moulay Larbi se tenait devant moi, souriant et affable comme à l\'ordinaire. Nous échangeâmes les salutations d\'usage. Nous parlâmes longuement du mauvais temps qui avait sévi, si vous vous en souvenez bien, un mois durant. Je lui demandai de tes nouvelles, Lalla Aïcha !<br>- Elle va bien, me dit-il. Il baissa ensuite les yeux et prit une attitude résignée.<br>- Qu\'as-tu, Moulay Larbi ? Me cacherais-tu quelque chose de grave sur les gens de ta maison ?<br>- Non, répondit Moulay Larbi, je ne te cache rien, mais tu l\'as deviné, je suis bien tourmenté. Si tu le voulais, tu pourrais m\'aider à calmer mon âme. Comme vous le pensez, j\'étais de plus en plus intriguée. Un âne chargé de sacs de sucre passa entre nous deux, nous sépara. Je me plaquai contre le mur et fis signe à Moulay Larbi de me rejoindre. Il échangea quelques insultes avec un passant qui l\'avait bousculé et vint finalement tout près de moi pour m\'entretenir de ce qui le préoccupait.<br>- Oui, me dit-il, tu pourrais m\'aider. Ma situation prospère de jour en jour. Je gagne largement de quoi faire vivre une famille et même plusieurs ménages. La grande douleur de ma vie, c\'est de n\'avoir pas d\'enfant. Bien sûr, j\'estime et je respecte Lalla Aicha, mon épouse actuelle ; cette estime et ce respect, je les crois partagés, mais je ne peux envisager avec sérénité l\'avenir tant que je n\'ai pas d\'héritier. Je l\'interrompis pour lui conseiller de voir un médecin.<br>- Ne m\'interromps pas, Salama, me dit-il, je ne crois ni aux médecins, ni aux remèdes. Dans mon cas, il n\'y a qu\'un seul remède, et si tu voulais, tu pourrais m\'aider à me le procurer. J\'ouvris de grands yeux et fis celle qui ne comprenait pas.<br>- Le remède, poursuivit Moulay Larbi, consiste à me trouver une seconde épouse.<br>- Je ne peux faire cela, Moulay Larbi, j\'aime trop Lalla Aïcha pour être à l\'origine de son chagrin.<br>- Lalla Aicha n\'aura pas de chagrin, elle souhaite me voir père d\'un enfant. Pourtant, je te demanderais de tenir secrète notre conversation. Il ne serait pas convenable de la mettre au courant d\'un événement dont les conséquences pourraient blesser son amour-propre.</p>'
        + '<p>Avant que j\'aie pu répondre à son argument, il me glissa entre les doigts une pièce d\'argent toute neuve. Il s\'en alla en me recommandant de bien réfléchir à cette affaire et de passer le voir à son atelier dans le courant de la semaine. »</p>',
      source: 'Ahmed Sefrioui, La Boîte à merveilles — la source n\'est pas imprimée sur le sujet.'
    },
    sections: [
      { titre: 'I. ETUDE DE TEXTE : (10 points) — A. Contextualiser (2points)', points: 2, questions: [
        { q: 'Complétez le tableau ci-dessous : (0.25 x4)', points: 1, lines: 2,
          qHtml: tab(['Titre de l\'œuvre', 'Auteur', 'Genre littéraire', 'Date de parution']),
          correction: '<table><tr><th>Titre de l\'œuvre</th><th>Auteur</th><th>Genre littéraire</th><th>Date de parution</th></tr><tr><td><u><i>La Boîte A Merveilles</i></u></td><td>Ahmed SEFRIOUI</td><td>Roman autobiographique</td><td>1954</td></tr></table>' + OFF_RSK },
        { q: 'Pour situer le passage, cochez vrai ou faux : (0.25x4)', points: 1, lines: 1,
          qHtml: '<table><thead><tr><th style="width:62%">Enoncés</th><th style="width:19%">Vrai</th><th style="width:19%">Faux</th></tr></thead><tbody>'
            + ['-L\'action racontée dans le texte se déroule au printemps.', '-Le narrateur et sa mère ont été invités chez Lalla Aicha.', '-Poussées par leur malheur, Lalla Aicha et Lalla Zoubida ont visité le voyant Sidi El Arafi.', '-Moulay Larbi est un tisserand.'].map(function (e, i) { return '<tr><td>' + e + '</td><td>' + cell('Vrai ' + (i + 1), 1).replace('<textarea ', '<textarea style="min-width:0;padding:4px" ') + '</td><td>' + cell('Faux ' + (i + 1), 1).replace('<textarea ', '<textarea style="min-width:0;padding:4px" ') + '</td></tr>'; }).join('') + '</tbody></table>',
          correction: '<table><tr><th style="width:62%">Enoncés</th><th style="width:19%">Vrai</th><th style="width:19%">Faux</th></tr><tr><td>-L\'action racontée dans le texte se déroule en printemps.</td><td></td><td>X</td></tr><tr><td>-Le narrateur et sa mère ont été invités chez Lalla Aicha.</td><td>X</td><td></td></tr><tr><td>-Poussées par leur malheur, Lalla Aicha et Lalla Zoubida ont visité le voyant Sidi El Arafi.</td><td>X</td><td></td></tr><tr><td>-Moulay Larbi est un tisserand.</td><td></td><td>X</td></tr></table>' }
      ]},
      { titre: 'B. Analyser (6 points)', points: 6, questions: [
        { num: '3', q: 'Que comptait faire Salama avant de rencontrer Moulay Larbi ? (1pt)', points: 1, lines: 2,
          correction: 'Avant de rencontrer Moulay Laarbi, Salama se trouvait au souk des épices et comptait acheter du henné pour Kebira. (1pt)' },
        { num: '4', q: 'Dans le texte, Salama raconte une scène où Moulay Larbi lui demande un « remède ». a- Lequel ? b. Quelle en est la principale raison ? (0.5x2)', points: 1, lines: 2,
          correction: 'a. Le remède que demande Moulay Laarbi est de lui trouver une seconde épouse.<br>b. La principale raison est son désir d\'avoir un enfant. (0.5x2)' },
        { num: '5', q: 'Relevez, dans le texte, un indice justifiant chacune des affirmations suivantes : (0.5x2)', points: 1, lines: 2,
          qHtml: '<table><thead><tr><th>Affirmation</th><th>Indice du texte</th></tr></thead><tbody><tr><td>-Moulay Larbi préfère la discrétion dans sa demande pour ne pas offenser sa femme.</td><td>' + cell('Indice 1', 3) + '</td></tr><tr><td>-Salama hésite à aider Moulay Larbi dans la réalisation de son projet.</td><td>' + cell('Indice 2', 3) + '</td></tr></tbody></table>',
          correction: '<table><tr><th>Affirmation</th><th>Indice du texte</th></tr><tr><td>-Moulay Larbi préfère la discrétion dans sa demande pour ne pas offenser sa femme.</td><td><i>« je te demanderais de tenir secrète notre conversation » , « Il ne serait pas convenable de la mettre au courant d\'un événement dont les conséquences pourraient blesser son amour-propre »</i> <b>Accepter les deux indices</b></td></tr><tr><td>-Salama hésite à aider Moulay Larbi dans la réalisation de son projet.</td><td><i>« - Je ne peux faire cela », « j\'aime trop Lalla Aïcha pour être à l\'origine de son chagrin »</i> <b>Accepter les deux indices</b></td></tr></table>' },
        { num: '6', q: 'Pour persuader Salama, Moulay Larbi avance plusieurs arguments. Relevez-en deux. (0.5x2)', points: 1, lines: 2,
          correction: 'Parmi les arguments de Moulay Laarbi : (0.5x2)<br>✓ <i>« Ma situation prospère de jour en jour »</i><br>✓ <i>« Je gagne largement de quoi faire vivre une famille et même plusieurs ménages »</i><br>✓ <i>« Lalla Aicha n\'aura pas de chagrin, elle souhaite me voir père d\'un enfant »</i><br>✓ Il veut avoir un héritier.' },
        { num: '7', q: 'Relevez dans le texte quatre mots appartenant au champ lexical des sentiments. (1pt)', points: 1, lines: 1,
          correction: 'Champ lexical des sentiments : « chagrin, douleur, tourmenté, souriant » (1pt)' },
        { num: '8', q: 'Mettez au discours indirect la phrase suivante : Moulay Larbi poursuivit : « Le remède, consiste à me trouver une seconde épouse » (1pt)', points: 1, lines: 2,
          correction: 'Discours indirect : Moulay Laarbi poursuivit que le remède consistait à lui trouver une seconde épouse (1pt)' }
      ]},
      { titre: 'C. Réagir : (2points)', points: 2, questions: [
        { num: '9', q: 'Moulay Larbi estime convenable de ne rien dire à sa femme au sujet de son projet. Lui donneriez-vous raison ? Justifiez votre point de vue à l\'aide d\'un argument. (1pt)', points: 1, lines: 3,
          correction: 'Accepter toute réponse plausible et correctement formulée. (1pt)' },
        { num: '10', q: 'Eu égard à la raison principale de Moulay Larbi, trouvez-vous Lalla Aicha capable d\'approuver sa décision ? Justifiez votre point de vue à l\'aide d\'un argument. (1pt)', points: 1, lines: 3,
          correction: 'Accepter toute réponse plausible et correctement formulée. (1pt)' }
      ]},
      { titre: 'II. PRODUCTION ECRITE (10 points)', points: 10, questions: [
        { q: 'Sujet : Dans La Boîte A Merveilles, les parents de Zineb lui ont adopté un chat et Sidi Mohammed désire attraper un moineau pour en faire son compagnon. Ainsi, de nos jours, certaines familles ont tendance à autoriser un animal de compagnie à l\'un de leurs membres. Approuvez-vous ce choix ? Développez votre réflexion en l\'appuyant à l\'aide d\'arguments pertinents et d\'exemples précis.', points: 10, redaction: true, lines: 24,
          correction: '<b>Les critères d\'évaluation</b><table><tr><td>Respect de la consigne : <b>1 pt</b></td></tr><tr><td>Cohérence de l\'argumentation : <b>2 pts</b></td></tr><tr><td>Respect de la structure argumentative du texte : <b>2pts</b></td></tr><tr><td>Langue correcte (vocabulaire, syntaxe, orthographe, conjugaison et ponctuation) : <b>5pts</b></td></tr></table>' + OFF_RSK
            + propo('<p>Dans <i>La Boîte à merveilles</i>, Zineb reçoit un chat et Sidi Mohammed rêve d\'un moineau pour compagnon. Aujourd\'hui encore, beaucoup de familles autorisent un enfant à avoir un animal. J\'approuve ce choix, à condition que l\'animal soit bien traité.</p>'
              + '<p><b>Tout d\'abord</b>, l\'animal de compagnie est un ami fidèle. <b>En effet</b>, il tient compagnie à l\'enfant, le console quand il est triste et lui apporte de la joie, comme le moineau dont rêvait le petit Sidi Mohammed, souvent seul.</p>'
              + '<p><b>De plus</b>, s\'occuper d\'un animal rend responsable. L\'enfant apprend à le nourrir, à le soigner et à respecter des horaires. <b>Par exemple</b>, promener un chien chaque jour développe la régularité et le sens du devoir.</p>'
              + '<p><b>Certes</b>, un animal coûte de l\'argent, demande du temps et peut poser des problèmes d\'hygiène ou d\'allergie. <b>Toutefois</b>, ces difficultés disparaissent si la famille choisit un animal adapté à son logement et partage les tâches.</p>'
              + '<p><b>En définitive</b>, accueillir un animal est une bonne décision lorsqu\'elle est réfléchie : l\'enfant y gagne un compagnon et une leçon de responsabilité.</p>') }
      ]}
    ]
  });

  /* ================= 7. Tanger-Tétouan-Al Hoceïma — session ordinaire 2023 ================= */
  window.PB_EXAMS.push({
    id: 'fr-tangertetouan-2023', subject: 'francais', matiere: 'Français', lang: 'fr', official: true, statutOfficiel: 'officiel',
    region: 'Tanger-Tétouan-Al Hoceïma', annee: 2023, session: 'Ordinaire', theme: 'Antigone',
    coef: '4/3', filiere: 'Toutes les options des filières scientifiques et techniques (جميع مسالك الشعب العلمية والتقنية)',
    label: 'Régional Tanger-Tétouan-Al Hoceïma 2023 — officiel', durationMin: 120, total: 20,
    consignes: 'Examen régional unifié de la 1re année du cycle du baccalauréat — session ordinaire 2023, Académie de Tanger-Tétouan-Al Hoceïma. Matière : première langue étrangère (français). Toutes les options des filières scientifiques et techniques. Coefficient : 4/3. Durée : 2 heures.',
    texte: {
      titre: 'TEXTE',
      html: '<p style="text-align:center"><b>CRÉON</b>, <i>lui serre le bras.</i></p><p>Ecoute-moi bien. J\'ai le mauvais rôle, c\'est entendu, et tu as le bon. Et tu le sens. Mais n\'en profite tout de même pas trop, petite peste... Si j\'étais une bonne brute ordinaire de tyran, il y aurait déjà longtemps qu\'on t\'aurait arraché la langue, tiré les membres aux tenailles, ou jetée dans un trou. Mais tu vois dans mes yeux quelque chose qui hésite, tu vois que je te laisse parler au lieu d\'appeler mes soldats ; alors, tu nargues, tu attaques tant que tu peux. Où veux-tu en venir, petite furie ?</p>'
        + '<p style="text-align:center"><b>ANTIGONE</b></p><p>Lâchez-moi. Vous me faites mal au bras avec votre main.</p>'
        + '<p style="text-align:center"><b>CRÉON</b>, <i>qui serre plus fort.</i></p><p>Non. Moi, je suis le plus fort comme cela, j\'en profite aussi.</p>'
        + '<p style="text-align:center"><b>ANTIGONE</b>, <i>pousse un petit cri.</i></p><p>Aïe !</p>'
        + '<p style="text-align:center"><b>CRÉON</b>, <i>dont les yeux rient.</i></p><p>C\'est peut-être ce que je devrais faire après tout, tout simplement, te tordre le poignet, te tirer les cheveux comme on fait aux filles dans les jeux. <i>(Il la regarde encore. Il redevient grave. Il lui dit tout près.)</i> Je suis ton oncle, c\'est entendu, mais nous ne sommes pas tendres les uns pour les autres, dans la famille. Cela ne te semble pas drôle, tout de même, ce roi bafoué qui t\'écoute, ce vieil homme qui peut tout et qui en a vu tuer d\'autres, je t\'assure, et d\'aussi attendrissants que toi, et qui est là, à se donner toute cette peine pour essayer de t\'empêcher de mourir ?</p>'
        + '<p style="text-align:center"><b>ANTIGONE</b>, <i>après un temps.</i></p><p>Vous serrez trop, maintenant. Cela ne me fait même plus mal. Je n\'ai plus de bras.</p>'
        + '<p style="text-align:center"><b>CRÉON</b>, <i>la regarde et la lâche avec un petit sourire. Il murmure.</i></p><p>Dieu sait pourtant si j\'ai autre chose à faire aujourd\'hui, mais je vais tout de même perdre le temps qu\'il faudra et te sauver, petite peste. […] Au lendemain d\'une révolution ratée, il y a du pain sur la planche, je te l\'assure. Mais les affaires urgentes attendront. Je ne veux pas te laisser mourir dans une histoire de politique. Tu vaux mieux que cela. […] Tu crois que cela ne me dégoûte pas autant que toi, cette viande qui pourrit au soleil ? Le soir, quand le vent vient de la mer, on la sent déjà du palais. Cela me soulève le coeur. Pourtant, je ne vais même pas fermer ma fenêtre. C\'est ignoble, et je peux même le dire à toi, c\'est bête, monstrueusement bête, mais il faut que tout Thèbes sente cela pendant quelque temps. Tu penses bien que je l\'aurais fait enterrer, ton frère, ne fût-ce que pour l\'hygiène ! Mais pour que les brutes que je gouverne comprennent, il faut que cela pue le cadavre de Polynice dans toute la ville, pendant un mois.</p>'
        + '<p style="text-align:center"><b>ANTIGONE</b></p><p>Vous êtes odieux !</p>',
      source: 'Jean Anouilh, Antigone — la source n\'est pas imprimée sur le sujet.'
    },
    sections: [
      { titre: 'I - ETUDE DE TEXTE (10 points)', points: 10, questions: [
        { q: 'Lisez attentivement le texte et répondez à ces questions. Pour identifier l\'auteur et son œuvre, complétez le tableau suivant : (0,25 pt x 4)', points: 1, lines: 2,
          qHtml: tab(['Auteur', 'Titre de l\'œuvre', 'Genre littéraire', 'Date d\'écriture']),
          correction: 'Jean Anouilh – Antigone – Tragédie moderne – 1942 (0,25 pt ×4)' + OFF_TT },
        { q: 'Pour situer le passage dans l\'œuvre, répondez par « vrai » ou par « faux ». a- Antigone a été arrêtée lors de sa première tentative d\'enterrement. (0,5 pt) b-Créon veut faire disparaître les gardes pour étouffer l\'affaire. (0,5 pt)', points: 1, lines: 1,
          correction: 'a) Faux b) Vrai. (0,5 pt ×2)' },
        { q: 'Dans sa première réplique, de quoi Créon menace-t-il Antigone ? Menace 1 : (0,5 pt) Menace 2 : (0,5 pt)', points: 1, lines: 2,
          correction: '« arraché la langue » / « tiré les membres aux tenailles » /« jetée dans un trou » (0,5pt x 2)' },
        { q: 'Que reproche Créon à Antigone ? (1 pt)', points: 1, lines: 2,
          correction: 'Il lui reproche de profiter de son hésitation/ de l\'attaquer / de le narguer... (1 pt)' },
        { q: 'Relevez, dans le texte, deux énoncés qui montrent que Créon veut sauver Antigone ? (0,5 pt x 2)', points: 1, lines: 2,
          correction: '« se donner toute cette peine pour essayer de t\'empêcher de mourir? », « je vais tout de même perdre le temps qu\'il faudra et te sauver », «Je ne veux pas te laisser mourir », « Tu vaux mieux que cela » (0,5 pt x 2)' },
        { q: 'Pour quelle raison, Créon ne voulait-il pas enterrer le cadavre Polynice ? (1 pt)', points: 1, lines: 2,
          correction: 'Pour une raison politique / à cause de la politique / pour donner l\'exemple / pour que les brutes comprennent / pour servir de leçon...' },
        { q: '« Il y\'a du pain sur la planche.» Cette phrase signifie : - Une tâche complexe et difficile. - Une tâche unique et difficile. - Une tâche ennuyeuse et inutile. Choisissez la bonne réponse. (1 pt)', points: 1, lines: 1,
          correction: 'Une tâche complexe et difficile. (1 pt)' },
        { q: '« Cela me soulève le cœur. » La figure de style employée dans cet énoncé est : a- Une anaphore. b- Une antithèse. c- Une hyperbole. Recopiez la bonne réponse. (1pt)', points: 1, lines: 1,
          correction: 'c- Une hyperbole. (1pt)' },
        { q: 'Antigone insulte son oncle en le traitant d\'odieux ? Approuvez-vous cet acte ? Justifiez votre réponse. (1pt)', points: 1, lines: 3,
          correction: 'Accepter toute réponse convenablement justifiée. (1pt)' },
        { q: 'Créon reconnaît que la relation entre les membres de sa famille n\'est pas tendre. Trouvez-vous cela normal ? Justifiez votre réponse. (1pt)', points: 1, lines: 3,
          correction: 'Accepter toute réponse convenablement justifiée. (1pt)' }
      ]},
      { titre: 'II - PRODUCTION ECRITE (10 points)', points: 10, questions: [
        { q: 'Sujet : Obsédées et aveuglées par la richesse, la célébrité et le pouvoir, certaines personnes renoncent facilement aux principes et aux valeurs auxquels ils ont toujours cru. Qu\'en pensez-vous? Rédigez un texte argumentatif dans lequel vous développez votre point de vue en l\'appuyant par des arguments pertinents et des exemples précis.', points: 10, redaction: true, lines: 24,
          qHtml: GRILLE_TT,
          correction: GRILLE_TT + IMPORTANT_TT + OFF_TT
            + propo('<p>Richesse, célébrité, pouvoir : ces ambitions font rêver beaucoup de monde. Pourtant, certains finissent par trahir leurs principes pour les obtenir. Je pense qu\'il s\'agit d\'un vrai danger, même si l\'ambition n\'est pas mauvaise en soi.</p>'
              + '<p><b>D\'abord</b>, l\'attrait de l\'argent pousse parfois à abandonner l\'honnêteté. <b>En effet</b>, des responsables acceptent des pots-de-vin, des commerçants trompent leurs clients pour gagner plus. <b>Ainsi</b>, la soif de richesse fait oublier le respect des autres.</p>'
              + '<p><b>Ensuite</b>, la célébrité peut aveugler. Sur les réseaux sociaux, certaines personnes sont prêtes à mentir, à se moquer des plus faibles ou à exposer leur vie privée pour obtenir des abonnés. <b>De même</b>, le pouvoir peut corrompre : dans <i>Antigone</i>, Créon laisse pourrir le corps de Polynice pour imposer son autorité, au mépris de la morale et de la famille.</p>'
              + '<p><b>Cependant</b>, tout le monde ne cède pas. De nombreux sportifs, artistes ou dirigeants restent fidèles à leurs valeurs et utilisent leur réussite pour aider les autres. Cela prouve que l\'éducation, la conscience et l\'entourage protègent contre la tentation.</p>'
              + '<p><b>En conclusion</b>, la richesse, la célébrité et le pouvoir sont de bons serviteurs mais de mauvais maîtres : il faut les rechercher sans jamais sacrifier ses principes.</p>') }
      ]}
    ]
  });
})();
