/* ===================================================================
   Brio — BANQUE DE CONTRÔLES de PHYSIQUE-CHIMIE (1ère Bac Sciences Maths)
   Format des vrais contrôles marocains : une partie PHYSIQUE (≈ 12-13 pts)
   et une partie CHIMIE (≈ 7-8 pts), données numériques, unités exigées.
   Chapitres (ch) : 0-9 = EDU_SUBJECTS.pc.chapters (semestre 1) ;
   10-18 = chapitres du semestre 2 (voir PB_CTRL_EXTRA_CH ci-dessous).
   Valeurs numériques vérifiées par calcul.
   =================================================================== */
(function () {
  var E = (window.PB_EXAMS = window.PB_EXAMS || []);
  /* chapitres du 2nd semestre (absents des cours de Brio pour l'instant) */
  window.PB_CTRL_EXTRA_CH = window.PB_CTRL_EXTRA_CH || {};
  window.PB_CTRL_EXTRA_CH.pc = {
    10: `Physique — Transfert d'énergie dans un circuit électrique`,
    11: `Physique — Comportement global d'un circuit électrique`,
    12: `Physique — Champ magnétique et champ créé par un courant`,
    13: `Physique — Forces électromagnétiques (loi de Laplace)`,
    14: `Physique — Lentilles minces et instruments d'optique`,
    15: `Chimie — Réactions acido-basiques`,
    16: `Chimie — Réactions d'oxydoréduction`,
    17: `Chimie — Dosages directs`,
    18: `Chimie — Chimie organique (squelette carboné, groupes caractéristiques)`
  };
  var DEF = `Contrôle de physique-chimie, 1ère année du baccalauréat Sciences Maths. Durée : 2 h. La calculatrice scientifique non programmable est autorisée. Donner les expressions littérales avant toute application numérique, et les résultats avec leur unité.`;
  function C(o) { o.subject = 'pc'; o.matiere = 'Physique-Chimie'; o.coef = 7; o.official = false; o.kind = 'contrôle'; o.ctrl = true; o.session = 'Contrôle'; o.total = 20; o.durationMin = o.durationMin || 120; o.consignes = o.consignes || DEF; E.push(o); }
  function S(titre, points, ch, qs) { return { titre: titre, points: points, ch: ch, questions: qs }; }
  function Q(q, points, correction, lines) { return { q: q, points: points, lines: lines || 5, correction: correction }; }

  /* ============================ SEMESTRE 1 ============================ */

  C({ id: 'ctrl-pc-rotation', semestre: 1, chapters: [0, 6], label: `Contrôle — Rotation d'un solide · Mesure en chimie`, sections: [
    S(`Physique — Rotation d'un disque autour d'un axe fixe`, 12, [0], [
      Q(`Un disque de rayon R = 20 cm tourne autour de son axe fixe à la vitesse constante de 1200 tr/min. Calculer sa vitesse angulaire ω en rad/s.`, 1.5,
        `ω = 2π × N/60 = 2π × 1200/60 = <b>40π rad/s ≈ 125,7 rad/s</b>.`, 3),
      Q(`Calculer la fréquence f et la période T du mouvement.`, 1.5, `f = 1200/60 = <b>20 Hz</b> ; T = 1/f = <b>0,05 s</b>.`, 3),
      Q(`Calculer la vitesse linéaire d'un point M de la périphérie du disque.`, 2, `v_M = R ω = 0,20 × 40π = <b>8π m/s ≈ 25,1 m/s</b>.`, 3),
      Q(`Un point N est situé à 5 cm de l'axe. Calculer v_N et le rapport v_M/v_N.`, 2, `v_N = 0,05 × 40π = <b>2π m/s ≈ 6,28 m/s</b> ; v_M/v_N = R_M/R_N = <b>4</b> (même ω pour tous les points).`, 4),
      Q(`Calculer l'angle balayé par un rayon du disque en 3 s et le nombre de tours effectués.`, 2, `Δθ = ω Δt = 40π × 3 = <b>120π rad</b>, soit 120π/2π = <b>60 tours</b>.`, 3),
      Q(`À t = 0, le point M a pour abscisse angulaire θ₀ = π/6 rad. Écrire l'équation horaire θ(t), puis l'abscisse curviligne s(t) de M.`, 3,
        `Mouvement de rotation uniforme : <b>θ(t) = 40π t + π/6</b> (rad).<br>s(t) = R θ(t) = 0,20(40π t + π/6), soit <b>s(t) = 8π t + π/30</b> (m).`, 5)
    ]),
    S(`Chimie — La mesure en chimie : quantité de matière`, 8, [6, 7], [
      Q(`Données : M(C) = 12 g/mol, M(H) = 1 g/mol, M(O) = 16 g/mol, N_A = 6,02 × 10²³ mol⁻¹. Calculer la masse molaire du glucose C₆H₁₂O₆.`, 2, `M = 6 × 12 + 12 × 1 + 6 × 16 = <b>180 g/mol</b>.`, 3),
      Q(`Calculer la quantité de matière contenue dans m = 9,0 g de glucose.`, 2, `n = m/M = 9,0/180 = <b>5,0 × 10⁻² mol</b>.`, 3),
      Q(`En déduire le nombre de molécules de glucose dans cet échantillon.`, 2, `N = n × N_A = 0,050 × 6,02 × 10²³ = <b>3,01 × 10²² molécules</b>.`, 3),
      Q(`Calculer la masse d'une molécule de glucose.`, 2, `m₁ = M/N_A = 180/(6,02 × 10²³) ≈ <b>2,99 × 10⁻²² g</b>.`, 3)
    ])
  ]});

  C({ id: 'ctrl-pc-travail', semestre: 1, chapters: [1, 7], label: `Contrôle — Travail et puissance d'une force · Gaz et quantité de matière`, sections: [
    S(`Physique — Un skieur tiré par un téléski`, 12, [1], [
      Q(`Un skieur de masse m = 70 kg est tiré à vitesse constante v = 2,5 m/s sur une piste rectiligne de longueur L = 300 m inclinée de α = 20° sur l'horizontale. La force F du câble fait un angle β = 30° avec la piste ; les frottements sont équivalents à une force f = 50 N opposée au mouvement. Faire le bilan des forces appliquées au skieur.`, 2,
        `Le poids P (vertical, vers le bas), la réaction normale R_N de la piste (perpendiculaire à la piste), la force de frottement f (parallèle à la piste, opposée au mouvement) et la force F du câble (inclinée de β sur la piste).`, 4),
      Q(`Calculer le travail du poids au cours de la montée (g = 10 N/kg ; sin 20° = 0,342).`, 2,
        `Le skieur monte d'une hauteur h = L sin α : W(P) = −m g L sin α = −70 × 10 × 300 × 0,342 = <b>−7,18 × 10⁴ J</b> (travail résistant).`, 4),
      Q(`Calculer le travail de la force de frottement et celui de la réaction normale.`, 1.5,
        `W(f) = −f L = −50 × 300 = <b>−1,5 × 10⁴ J</b> ; W(R_N) = <b>0</b> (force perpendiculaire au déplacement).`, 3),
      Q(`En utilisant le principe d'inertie, calculer l'intensité de F (cos 30° = 0,866).`, 2.5,
        `Vitesse constante : la somme des forces est nulle. En projetant sur l'axe de la piste : F cos β − m g sin α − f = 0, donc F = (m g sin α + f)/cos β = (239,4 + 50)/0,866 ≈ <b>334 N</b>.`, 5),
      Q(`Calculer le travail de F, et vérifier que la somme des travaux est nulle.`, 2,
        `W(F) = F L cos β = 289,4 × 300 = <b>8,68 × 10⁴ J</b> (moteur). Somme : 86 820 − 71 820 − 15 000 + 0 = 0 ✓ (cohérent avec Ec constante).`, 4),
      Q(`Calculer la durée de la montée et la puissance moyenne développée par la force F, puis celle du poids.`, 2,
        `Δt = L/v = 300/2,5 = <b>120 s</b>. P(F) = W(F)/Δt = 86 820/120 ≈ <b>724 W</b> (aussi F v cos β). P(P) = −71 820/120 ≈ <b>−599 W</b>.`, 4)
    ]),
    S(`Chimie — Quantité de matière d'un gaz et d'un liquide`, 8, [7], [
      Q(`Un flacon de volume V = 2,0 L contient du dioxygène à θ = 27 °C sous P = 1,5 × 10⁵ Pa. Calculer la quantité de matière de gaz (R = 8,31 SI).`, 2,
        `Loi des gaz parfaits : n = PV/(RT) = (1,5 × 10⁵ × 2,0 × 10⁻³)/(8,31 × 300) ≈ <b>0,120 mol</b>. (T = 27 + 273 = 300 K, V en m³.)`, 4),
      Q(`En déduire la masse de dioxygène contenue dans le flacon (M(O) = 16 g/mol).`, 2, `M(O₂) = 32 g/mol : m = n M = 0,120 × 32 ≈ <b>3,85 g</b>.`, 3),
      Q(`Calculer la densité du dioxygène par rapport à l'air.`, 2, `d = M/29 = 32/29 ≈ <b>1,10</b> : le dioxygène est un peu plus dense que l'air.`, 3),
      Q(`On prélève 10,0 mL d'éthanol C₂H₆O liquide (masse volumique ρ = 0,79 g/mL). Calculer la quantité de matière prélevée.`, 2,
        `m = ρ V = 0,79 × 10,0 = 7,9 g ; M = 2 × 12 + 6 + 16 = 46 g/mol ; n = 7,9/46 ≈ <b>0,172 mol</b>.`, 4)
    ])
  ]});

  C({ id: 'ctrl-pc-ec', semestre: 1, chapters: [2, 7], label: `Contrôle — Travail et énergie cinétique · Solutions`, sections: [
    S(`Physique — Plan incliné puis plan horizontal`, 13, [2], [
      Q(`Énoncer le théorème de l'énergie cinétique pour un solide en translation.`, 1.5,
        `Dans un référentiel galiléen, la variation de l'énergie cinétique d'un solide entre deux instants est égale à la somme des travaux des forces qui lui sont appliquées entre ces instants : <b>ΔEc = Ec(B) − Ec(A) = Σ W(F)</b>.`, 4),
      Q(`Un solide S de masse m = 0,50 kg est lâché sans vitesse du point A d'un plan incliné AB (α = 30°, AB = 2,0 m) ; les frottements sont négligés sur AB. Calculer sa vitesse en B (g = 10 N/kg).`, 2.5,
        `TEC entre A et B : ½ m v_B² − 0 = W(P) + W(R) = m g AB sin α + 0.<br>v_B = √(2 g AB sin α) = √(2 × 10 × 2,0 × 0,5) = √20 ≈ <b>4,47 m/s</b>.`, 5),
      Q(`Sur le plan horizontal BC, le solide est soumis à une force de frottement constante f et s'arrête en C, avec BC = 4,0 m. Calculer f.`, 2.5,
        `TEC entre B et C : 0 − ½ m v_B² = −f × BC, donc f = m v_B²/(2 BC) = (0,5 × 20)/(2 × 4) = <b>1,25 N</b>.`, 4),
      Q(`Calculer la vitesse du solide au milieu I de [BC].`, 2,
        `½ m v_I² = ½ m v_B² − f × BC/2 = 5,0 − 2,5 = 2,5 J, donc v_I = √(2 × 2,5/0,5) = √10 ≈ <b>3,16 m/s</b>.`, 4),
      Q(`En réalité, on mesure v_B = 4,0 m/s : il existe des frottements f' sur AB. Calculer f'.`, 2.5,
        `½ m v_B² = m g AB sin α − f' AB, donc 4,0 = 5,0 − 2,0 f' et <b>f' = 0,50 N</b>.`, 4),
      Q(`Dans ce cas, calculer le travail de la réaction R du plan incliné sur AB.`, 2,
        `R = R_N + f' : R_N ne travaille pas, donc W(R) = W(f') = −f' × AB = −0,50 × 2,0 = <b>−1,0 J</b>.`, 3)
    ]),
    S(`Chimie — Préparation d'une solution de sulfate de cuivre`, 7, [7], [
      Q(`On veut préparer V = 250 mL de solution de sulfate de cuivre de concentration C = 0,10 mol/L à partir du solide hydraté CuSO₄,5H₂O. Calculer sa masse molaire (M(Cu) = 63,5 ; M(S) = 32 ; M(O) = 16 ; M(H) = 1 g/mol).`, 1.5,
        `M = 63,5 + 32 + 4 × 16 + 5 × 18 = <b>249,5 g/mol</b>.`, 3),
      Q(`Calculer la masse de solide à peser.`, 1.5, `m = C V M = 0,10 × 0,250 × 249,5 ≈ <b>6,24 g</b>.`, 3),
      Q(`Écrire l'équation de dissolution et donner les concentrations effectives des ions.`, 1.5,
        `<b>CuSO₄(s) → Cu²⁺(aq) + SO₄²⁻(aq)</b> ; [Cu²⁺] = [SO₄²⁻] = C = <b>0,10 mol/L</b>.`, 3),
      Q(`On prélève 10,0 mL de cette solution et on complète à 100,0 mL avec de l'eau distillée. Calculer la nouvelle concentration et le facteur de dilution.`, 2.5,
        `Conservation de la quantité de matière : C V₀ = C' V₁, donc C' = 0,10 × 10/100 = <b>1,0 × 10⁻² mol/L</b> ; facteur de dilution F = V₁/V₀ = <b>10</b>.`, 4)
    ])
  ]});

  C({ id: 'ctrl-pc-em', semestre: 1, chapters: [3, 8], label: `Contrôle — Énergie potentielle et énergie mécanique · Conductance`, sections: [
    S(`Physique — Lancer vertical d'une bille`, 12, [3], [
      Q(`Une bille de masse m = 200 g est lancée verticalement vers le haut depuis un point A situé à h_A = 1,5 m du sol, avec v_A = 8,0 m/s. L'état de référence de l'énergie potentielle de pesanteur est le sol (g = 10 N/kg). Calculer Ep(A).`, 1.5, `Ep(A) = m g h_A = 0,2 × 10 × 1,5 = <b>3,0 J</b>.`, 3),
      Q(`Calculer Ec(A) et l'énergie mécanique Em(A).`, 1.5, `Ec(A) = ½ × 0,2 × 8² = <b>6,4 J</b> ; Em(A) = 6,4 + 3,0 = <b>9,4 J</b>.`, 3),
      Q(`Les frottements étant négligés, calculer l'altitude maximale atteinte.`, 2, `Conservation de Em : au sommet v = 0, donc m g h_max = 9,4 et h_max = 9,4/2 = <b>4,7 m</b>.`, 4),
      Q(`Calculer la vitesse de la bille quand elle arrive au sol.`, 2, `Au sol Ep = 0 : ½ m v² = 9,4, donc v = √94 ≈ <b>9,7 m/s</b>.`, 3),
      Q(`On choisit maintenant l'origine des Ep au point A. Que deviennent Ep(sol) et Em ? Que reste-t-il inchangé ?`, 2,
        `Ep(sol) = −m g h_A = <b>−3,0 J</b>, Em = Ec(A) + 0 = <b>6,4 J</b>. Les valeurs dépendent de la référence, mais les <b>variations</b> ΔEp et ΔEm (et donc les vitesses calculées) sont inchangées.`, 4),
      Q(`En réalité, la bille ne monte qu'à 4,2 m. Calculer la variation de l'énergie mécanique au cours de la montée, puis l'intensité de la force de frottement supposée constante.`, 3,
        `Em(sommet) = m g × 4,2 = 8,4 J, donc ΔEm = 8,4 − 9,4 = <b>−1,0 J</b>. ΔEm = W(f) = −f (4,2 − 1,5), donc f = 1,0/2,7 ≈ <b>0,37 N</b>.`, 5)
    ]),
    S(`Chimie — Conductance d'une solution`, 8, [8], [
      Q(`Une cellule conductimétrique (plaques de surface S = 1,0 cm², distantes de L = 1,0 cm) plonge dans une solution de chlorure de sodium. Sous U = 1,20 V, l'intensité vaut I = 4,8 mA. Calculer la conductance G.`, 2, `G = I/U = 4,8 × 10⁻³/1,20 = <b>4,0 × 10⁻³ S</b>.`, 3),
      Q(`Calculer la constante de cellule k = S/L puis la conductivité σ.`, 2, `k = 1,0 × 10⁻⁴/1,0 × 10⁻² = <b>1,0 × 10⁻² m</b> ; σ = G/k = <b>0,40 S/m</b>.`, 3),
      Q(`Sachant que λ(Na⁺) = 5,01 mS·m²/mol et λ(Cl⁻) = 7,63 mS·m²/mol, calculer la concentration C de la solution.`, 2,
        `σ = (λ(Na⁺) + λ(Cl⁻)) C, donc C = 0,40/(12,64 × 10⁻³) ≈ 31,6 mol/m³ = <b>3,2 × 10⁻² mol/L</b>.`, 4),
      Q(`On dilue la solution deux fois. Quelle conductance mesure-t-on avec la même cellule ?`, 2, `σ est proportionnelle à C (solution diluée) : G' = G/2 = <b>2,0 × 10⁻³ S</b>.`, 3)
    ])
  ]});

  C({ id: 'ctrl-pc-thermique', semestre: 1, chapters: [4, 5, 9], label: `Contrôle — Énergie interne, transferts thermiques · Suivi d'une transformation`, sections: [
    S(`Physique 1 — Travail et énergie interne`, 6, [4], [
      Q(`Un gaz est comprimé dans un cylindre : le piston, de section S = 20 cm², se déplace de d = 5,0 cm sous une pression extérieure constante P = 2,0 × 10⁵ Pa. Calculer le travail reçu par le gaz.`, 2, `F = P S = 2,0 × 10⁵ × 20 × 10⁻⁴ = 400 N ; W = F d = 400 × 0,05 = <b>20 J</b> (reçu).`, 4),
      Q(`La transformation est rapide (pas de transfert thermique). Quelle est la variation d'énergie interne du gaz ?`, 2, `Premier principe : ΔU = W + Q = 20 + 0 = <b>20 J</b> : l'énergie interne augmente (le gaz s'échauffe).`, 3),
      Q(`Une boule de pâte à modeler de 50 g tombe de 2,0 m et s'immobilise au sol. En supposant que toute l'énergie mécanique perdue sert à augmenter son énergie interne, calculer ΔU.`, 2, `ΔU = m g h = 0,05 × 10 × 2,0 = <b>1,0 J</b>.`, 3)
    ]),
    S(`Physique 2 — Transferts thermiques`, 6, [5], [
      Q(`Calculer l'énergie nécessaire pour chauffer 2,0 kg d'eau de 20 °C à 80 °C (c_eau = 4185 J·kg⁻¹·°C⁻¹).`, 2, `Q = m c Δθ = 2,0 × 4185 × 60 ≈ <b>5,02 × 10⁵ J</b>.`, 3),
      Q(`On plonge un bloc de fer (m = 0,50 kg, θ = 200 °C, c_fer = 450 J·kg⁻¹·°C⁻¹) dans 1,0 kg d'eau à 20 °C (calorimètre parfait, de capacité négligeable). Calculer la température d'équilibre.`, 2,
        `Σ Q = 0 : 0,5 × 450 × (θ_f − 200) + 1,0 × 4185 × (θ_f − 20) = 0, d'où θ_f = (225 × 200 + 4185 × 20)/(225 + 4185) = 128 700/4410 ≈ <b>29,2 °C</b>.`, 5),
      Q(`Une bouilloire de 2000 W chauffe 1,0 L d'eau de 20 °C à 100 °C sans pertes. Calculer la durée de chauffage.`, 2, `Q = 1,0 × 4185 × 80 = 334 800 J ; Δt = Q/P ≈ <b>167 s</b> (≈ 2 min 47 s).`, 3)
    ]),
    S(`Chimie — Suivi d'une transformation : zinc et acide`, 8, [9], [
      Q(`On fait réagir m = 1,30 g de zinc avec V = 100 mL d'acide chlorhydrique de concentration C = 0,30 mol/L : Zn(s) + 2H⁺(aq) → Zn²⁺(aq) + H₂(g). Calculer les quantités de matière initiales (M(Zn) = 65 g/mol).`, 1.5,
        `n(Zn) = 1,30/65 = <b>2,0 × 10⁻² mol</b> ; n(H⁺) = C V = 0,30 × 0,100 = <b>3,0 × 10⁻² mol</b>.`, 3),
      Q(`Dresser le tableau d'avancement, déterminer l'avancement maximal et le réactif limitant.`, 2.5,
        `État intermédiaire : n(Zn) = 0,020 − x ; n(H⁺) = 0,030 − 2x ; n(Zn²⁺) = n(H₂) = x.<br>0,020 − x = 0 ⟹ x = 0,020 ; 0,030 − 2x = 0 ⟹ x = 0,015. <b>x_max = 1,5 × 10⁻² mol</b> : le réactif limitant est <b>H⁺</b>.`, 6),
      Q(`Donner la composition du système à l'état final et le volume de dihydrogène dégagé (V_m = 24 L/mol).`, 2,
        `n(Zn) = 5,0 × 10⁻³ mol ; n(H⁺) = 0 ; n(Zn²⁺) = n(H₂) = 1,5 × 10⁻² mol. V(H₂) = 0,015 × 24 = <b>0,36 L</b>.`, 4),
      Q(`Calculer la masse de zinc restante et la concentration finale des ions Zn²⁺.`, 2, `m = 5,0 × 10⁻³ × 65 ≈ <b>0,33 g</b> ; [Zn²⁺] = 0,015/0,100 = <b>0,15 mol/L</b>.`, 3)
    ])
  ]});

  C({ id: 'ctrl-pc-synthese1', semestre: 1, chapters: [2, 3, 8, 9], label: `Contrôle de synthèse (semestre 1) — Énergie · Précipitation et conductivité`, sections: [
    S(`Physique — Un solide sur un parcours`, 13, [2, 3], [
      Q(`Un solide de masse m = 2,0 kg est lancé en A avec v_A = 6,0 m/s sur une piste horizontale AB (AB = 5,0 m) où il subit une force de frottement constante f = 4,0 N. Calculer sa vitesse en B.`, 2.5,
        `TEC : ½ m v_B² = ½ m v_A² − f × AB = 36 − 20 = 16 J, donc v_B = √(2 × 16/2) = <b>4,0 m/s</b>.`, 4),
      Q(`Il aborde ensuite un plan incliné BD (α = 30°, sans frottement). Calculer la distance BD parcourue jusqu'à l'arrêt (g = 10 N/kg).`, 2.5,
        `½ m v_B² = m g BD sin α, donc BD = 16/(2 × 10 × 0,5) = <b>1,6 m</b>.`, 4),
      Q(`Calculer la hauteur atteinte et l'énergie potentielle en D (référence : la piste horizontale).`, 2, `h = BD sin α = <b>0,80 m</b> ; Ep(D) = m g h = <b>16 J</b>.`, 3),
      Q(`Calculer Em en A, en B et en D. Interpréter.`, 2,
        `Em(A) = 36 J, Em(B) = 16 J, Em(D) = 16 J. Em diminue de 20 J sur AB (travail des frottements) et se <b>conserve</b> sur BD (pas de frottement).`, 4),
      Q(`Calculer le travail du poids entre B et D.`, 2, `W(P) = −m g h = <b>−16 J</b> (= −ΔEp).`, 2),
      Q(`Le solide redescend. Quelle est sa vitesse en B ? À quelle distance de B s'arrête-t-il sur la piste horizontale ?`, 2,
        `Sans frottement sur BD : v_B = <b>4,0 m/s</b>. Puis 0 − 16 = −f d, donc d = 16/4 = <b>4,0 m</b> (il s'arrête avant A).`, 4)
    ]),
    S(`Chimie — Précipitation du chlorure d'argent`, 7, [8, 9], [
      Q(`On mélange 20 mL de nitrate d'argent (Ag⁺ + NO₃⁻) à 0,10 mol/L et 30 mL de chlorure de sodium (Na⁺ + Cl⁻) à 0,050 mol/L : Ag⁺ + Cl⁻ → AgCl(s). Déterminer l'avancement maximal et le réactif limitant.`, 2,
        `n(Ag⁺) = 2,0 × 10⁻³ mol ; n(Cl⁻) = 1,5 × 10⁻³ mol. <b>x_max = 1,5 × 10⁻³ mol</b>, réactif limitant <b>Cl⁻</b>.`, 4),
      Q(`Calculer les concentrations des ions présents dans le mélange final (V = 50 mL).`, 2.5,
        `[Ag⁺] = 0,5 × 10⁻³/0,050 = <b>0,010 mol/L</b> ; [NO₃⁻] = <b>0,040 mol/L</b> ; [Na⁺] = <b>0,030 mol/L</b> ; [Cl⁻] = 0.`, 4),
      Q(`Calculer la conductivité du mélange final. λ(Ag⁺) = 6,19 ; λ(NO₃⁻) = 7,14 ; λ(Na⁺) = 5,01 (mS·m²·mol⁻¹).`, 2.5,
        `Concentrations en mol/m³ : 10, 40 et 30. σ = 6,19 × 10 + 7,14 × 40 + 5,01 × 30 = 497,8 mS/m ≈ <b>0,50 S/m</b>.`, 4)
    ])
  ]});

  /* ============================ SEMESTRE 2 ============================ */

  C({ id: 'ctrl-pc-energie-elec', semestre: 2, chapters: [10, 15], label: `Contrôle — Transfert d'énergie dans un circuit · Réactions acido-basiques`, sections: [
    S(`Physique — Générateur, moteur et conducteur ohmique`, 12, [10, 11], [
      Q(`Un générateur (E = 12 V, r = 1,5 Ω) alimente, en série, un moteur (E' = 6,0 V, r' = 2,0 Ω) et un conducteur ohmique R = 4,5 Ω. Calculer l'intensité I du courant.`, 2,
        `Loi de Pouillet : I = (E − E')/(r + r' + R) = 6,0/8,0 = <b>0,75 A</b>.`, 3),
      Q(`Calculer la puissance électrique totale produite par le générateur, la puissance perdue par effet Joule dans le générateur et la puissance qu'il fournit au circuit.`, 2,
        `P_tot = E I = <b>9,0 W</b> ; P_J = r I² ≈ <b>0,84 W</b> ; P_fournie = U_PN × I = (E − rI) I ≈ <b>8,16 W</b>.`, 4),
      Q(`Calculer la puissance reçue par le moteur, sa puissance mécanique utile et la puissance perdue par effet Joule dans le moteur.`, 2,
        `P_reçue = (E' + r'I) I = 7,5 × 0,75 ≈ <b>5,63 W</b> ; P_utile = E' I = <b>4,5 W</b> ; P_J = r' I² ≈ <b>1,13 W</b>.`, 4),
      Q(`Calculer la puissance dissipée dans le conducteur ohmique.`, 2, `P = R I² = 4,5 × 0,5625 ≈ <b>2,53 W</b>.`, 2),
      Q(`Calculer le rendement du moteur et le rendement global de l'installation.`, 2, `ρ_moteur = 4,5/5,625 = <b>80 %</b> ; ρ_global = E' I/(E I) = 4,5/9,0 = <b>50 %</b>.`, 3),
      Q(`Calculer l'énergie mécanique fournie par le moteur en 10 min. Vérifier le bilan de puissances.`, 2,
        `W = 4,5 × 600 = <b>2,7 × 10³ J</b>. Bilan : 9,0 = 0,84 + 2,53 + 1,13 + 4,5 ✓ (conservation de l'énergie).`, 4)
    ]),
    S(`Chimie — Acides et bases`, 8, [15], [
      Q(`Définir un acide et une base selon Brønsted. Écrire les couples de l'acide éthanoïque et de l'ion ammonium.`, 2,
        `Un acide est une espèce capable de <b>céder</b> un proton H⁺ ; une base est capable d'en <b>capter</b> un. Couples : <b>CH₃COOH/CH₃COO⁻</b> et <b>NH₄⁺/NH₃</b>.`, 4),
      Q(`Écrire l'équation de la réaction entre l'acide éthanoïque et l'ammoniac.`, 2, `<b>CH₃COOH + NH₃ → CH₃COO⁻ + NH₄⁺</b>.`, 3),
      Q(`On mélange 10 mL d'acide éthanoïque à 0,20 mol/L et 15 mL d'ammoniac à 0,10 mol/L. Déterminer l'avancement maximal et le réactif limitant.`, 2,
        `n(acide) = 2,0 × 10⁻³ mol ; n(NH₃) = 1,5 × 10⁻³ mol. <b>x_max = 1,5 × 10⁻³ mol</b>, réactif limitant <b>NH₃</b>.`, 4),
      Q(`Montrer que l'eau est une espèce ampholyte.`, 2,
        `L'eau est la base du couple <b>H₃O⁺/H₂O</b> et l'acide du couple <b>H₂O/HO⁻</b> : elle peut capter ou céder un proton, c'est un ampholyte.`, 3)
    ])
  ]});

  C({ id: 'ctrl-pc-circuit', semestre: 2, chapters: [11, 16], label: `Contrôle — Comportement global d'un circuit · Oxydoréduction`, sections: [
    S(`Physique — Associations de générateurs et de résistances`, 12, [11], [
      Q(`Deux générateurs (E₁ = 4,5 V, r₁ = 1,0 Ω) et (E₂ = 1,5 V, r₂ = 0,50 Ω) sont associés en série, dans le même sens. Donner les caractéristiques du générateur équivalent.`, 2, `E = E₁ + E₂ = <b>6,0 V</b> ; r = r₁ + r₂ = <b>1,5 Ω</b>.`, 3),
      Q(`Ils alimentent deux conducteurs ohmiques R₁ = 6,0 Ω et R₂ = 12 Ω montés en parallèle. Calculer la résistance équivalente.`, 2, `R = R₁R₂/(R₁ + R₂) = 72/18 = <b>4,0 Ω</b>.`, 3),
      Q(`Calculer l'intensité du courant débité par les générateurs.`, 2, `I = E/(r + R) = 6,0/5,5 ≈ <b>1,09 A</b>.`, 3),
      Q(`Calculer la tension aux bornes de l'association de R₁ et R₂, puis les intensités I₁ et I₂.`, 2, `U = R I ≈ <b>4,36 V</b> ; I₁ = U/R₁ ≈ <b>0,73 A</b> ; I₂ = U/R₂ ≈ <b>0,36 A</b> (I₁ + I₂ = I ✓).`, 4),
      Q(`Calculer la puissance totale fournie par les générateurs et la puissance dissipée dans les conducteurs ohmiques.`, 2, `E I ≈ <b>6,55 W</b> ; R I² ≈ <b>4,76 W</b> (le reste, ≈ 1,79 W, est perdu dans les générateurs).`, 3),
      Q(`On inverse le branchement du générateur 2. Quelle est la nouvelle intensité ?`, 2, `Les f.é.m. se retranchent : E = 3,0 V, donc I = 3,0/5,5 ≈ <b>0,55 A</b>.`, 3)
    ]),
    S(`Chimie — Réaction entre le cuivre et les ions argent`, 8, [16], [
      Q(`Écrire les demi-équations électroniques des couples Cu²⁺/Cu et Ag⁺/Ag dans le sens de la réaction observée (le cuivre se recouvre d'argent).`, 2, `<b>Cu → Cu²⁺ + 2e⁻</b> (oxydation) ; <b>Ag⁺ + e⁻ → Ag</b> (réduction).`, 3),
      Q(`En déduire l'équation bilan. Préciser l'oxydant et le réducteur.`, 2, `<b>Cu + 2Ag⁺ → Cu²⁺ + 2Ag</b>. Oxydant : Ag⁺ ; réducteur : Cu.`, 3),
      Q(`On plonge une plaque de cuivre (en excès) dans 100 mL de nitrate d'argent à 0,10 mol/L. Calculer la masse d'argent déposée et la masse de cuivre consommée (M(Ag) = 108 ; M(Cu) = 63,5 g/mol).`, 2,
        `n(Ag⁺) = 1,0 × 10⁻² mol, x_max = 5,0 × 10⁻³ mol. m(Ag) = 2x_max × 108 = <b>1,08 g</b> ; m(Cu) = x_max × 63,5 ≈ <b>0,32 g</b>.`, 4),
      Q(`Calculer la concentration finale des ions Cu²⁺.`, 2, `[Cu²⁺] = 5,0 × 10⁻³/0,100 = <b>5,0 × 10⁻² mol/L</b>.`, 2)
    ])
  ]});

  C({ id: 'ctrl-pc-magnetisme', semestre: 2, chapters: [12, 17], label: `Contrôle — Champ magnétique · Dosage d'oxydoréduction`, sections: [
    S(`Physique — Solénoïde et fil rectiligne`, 12, [12], [
      Q(`Un solénoïde de longueur L = 40 cm comporte N = 800 spires et est parcouru par I = 0,50 A. Calculer le champ magnétique en son centre (μ₀ = 4π × 10⁻⁷ SI).`, 2, `B = μ₀ N I/L = 4π × 10⁻⁷ × 800 × 0,5/0,4 = 4π × 10⁻⁴ T ≈ <b>1,26 × 10⁻³ T</b>.`, 3),
      Q(`Comment détermine-t-on la direction et le sens de ce champ ?`, 2,
        `Le champ est <b>parallèle à l'axe</b> du solénoïde. Son sens est donné par la règle de la main droite (les doigts suivent le courant dans les spires, le pouce indique le sens de B) : il sort par la face Nord.`, 4),
      Q(`On réduit l'intensité à I' = 10 mA. L'axe du solénoïde est perpendiculaire au méridien magnétique ; une boussole placée au centre dévie d'un angle α. Calculer B' puis α (composante horizontale du champ terrestre B_H = 2,0 × 10⁻⁵ T).`, 2,
        `B' = μ₀ N I'/L ≈ <b>2,51 × 10⁻⁵ T</b>. tan α = B'/B_H ≈ 1,257, donc <b>α ≈ 51,5°</b>.`, 4),
      Q(`Calculer l'intensité du champ magnétique total au centre.`, 2, `B' et B_H sont perpendiculaires : B_tot = √(B'² + B_H²) ≈ <b>3,2 × 10⁻⁵ T</b>.`, 3),
      Q(`Calculer le champ créé par un fil rectiligne très long parcouru par I = 5,0 A, à d = 2,0 cm du fil.`, 2, `B = μ₀ I/(2π d) = 2 × 10⁻⁷ × 5/0,02 = <b>5,0 × 10⁻⁵ T</b>.`, 3),
      Q(`Donner deux caractéristiques des lignes de champ à l'intérieur d'un solénoïde long.`, 2, `Ce sont des <b>droites parallèles à l'axe</b>, régulièrement espacées : le champ y est <b>uniforme</b>.`, 3)
    ]),
    S(`Chimie — Dosage des ions fer (II) par le permanganate`, 8, [17], [
      Q(`On dose V = 20,0 mL d'une solution d'ions Fe²⁺ par une solution acidifiée de permanganate de potassium (C = 2,0 × 10⁻² mol/L) : MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O. Qu'est-ce que l'équivalence et comment la repère-t-on ?`, 2,
        `L'équivalence est atteinte quand les réactifs ont été mélangés dans les <b>proportions stœchiométriques</b>. On la repère par la <b>persistance de la couleur violette</b> des ions MnO₄⁻ (ils ne sont plus consommés).`, 4),
      Q(`Établir la relation entre les quantités de matière à l'équivalence.`, 2, `<b>n(Fe²⁺) = 5 n(MnO₄⁻)_versé</b>, soit C(Fe²⁺) × V = 5 C × V_E.`, 3),
      Q(`Le volume versé à l'équivalence est V_E = 12,5 mL. Calculer la concentration en ions Fe²⁺.`, 2, `C(Fe²⁺) = 5 × 2,0 × 10⁻² × 12,5/20,0 = <b>6,25 × 10⁻² mol/L</b>.`, 3),
      Q(`Calculer la masse d'ions fer (II) dans le volume dosé (M(Fe) = 55,8 g/mol).`, 2, `n = 1,25 × 10⁻³ mol, m = 1,25 × 10⁻³ × 55,8 ≈ <b>69,8 mg</b>.`, 3)
    ])
  ]});

  C({ id: 'ctrl-pc-laplace', semestre: 2, chapters: [13, 18], label: `Contrôle — Forces de Laplace · Chimie organique`, sections: [
    S(`Physique — Rails de Laplace`, 12, [13], [
      Q(`Une tige conductrice repose sur deux rails horizontaux ; la longueur de tige entre les rails vaut ℓ = 10 cm. Elle est parcourue par I = 4,0 A et plonge dans un champ uniforme vertical B = 0,050 T. Calculer l'intensité de la force de Laplace.`, 2, `F = I ℓ B sin(π/2) = 4,0 × 0,10 × 0,050 = <b>2,0 × 10⁻² N</b>.`, 3),
      Q(`Préciser la direction et le sens de cette force.`, 2, `F est perpendiculaire au plan formé par la tige et B : elle est <b>horizontale, parallèle aux rails</b>. Son sens est donné par la règle des trois doigts de la main droite (trièdre I·ℓ, B, F direct).`, 4),
      Q(`Calculer le travail de cette force quand la tige se déplace de d = 20 cm.`, 2, `W = F d = 0,020 × 0,20 = <b>4,0 × 10⁻³ J</b> (travail moteur).`, 3),
      Q(`La tige se déplace à v = 0,50 m/s. Calculer la puissance de la force de Laplace.`, 2, `P = F v = 0,020 × 0,50 = <b>1,0 × 10⁻² W</b>.`, 2),
      Q(`On incline les rails d'un angle α ; la tige (m = 5,0 g) reste immobile, la force de Laplace étant parallèle aux rails et dirigée vers le haut de la pente (frottements négligés, g = 10 N/kg). Calculer α.`, 2,
        `Équilibre : F = m g sin α, donc sin α = 0,020/(0,005 × 10) = 0,40 et <b>α ≈ 23,6°</b>.`, 4),
      Q(`On double I et on inverse le sens de B. Que devient la force de Laplace ?`, 2, `F = 2I ℓ B = <b>4,0 × 10⁻² N</b>, de <b>sens opposé</b> (inverser B inverse F).`, 3)
    ]),
    S(`Chimie — Alcanes et groupes caractéristiques`, 8, [18], [
      Q(`Un alcane a pour masse molaire M = 72 g/mol. Déterminer sa formule brute (CₙH₂ₙ₊₂).`, 2, `14n + 2 = 72 ⟹ n = 5 : <b>C₅H₁₂</b>.`, 3),
      Q(`Écrire les formules semi-développées et nommer ses isomères.`, 2,
        `<b>pentane</b> CH₃−CH₂−CH₂−CH₂−CH₃ ; <b>2-méthylbutane</b> CH₃−CH(CH₃)−CH₂−CH₃ ; <b>2,2-diméthylpropane</b> C(CH₃)₄.`, 5),
      Q(`Nommer la famille et le groupe caractéristique de : CH₃−CH₂−OH ; CH₃−CHO ; CH₃−COOH ; CH₃−CO−CH₃.`, 2,
        `Alcool (groupe <b>hydroxyle −OH</b>) ; aldéhyde (<b>carbonyle</b> en bout de chaîne) ; acide carboxylique (<b>carboxyle −COOH</b>) ; cétone (<b>carbonyle</b> dans la chaîne).`, 4),
      Q(`Écrire l'équation de la combustion complète de C₅H₁₂. Calculer le volume de CO₂ produit par la combustion de 7,2 g d'alcane (V_m = 24 L/mol).`, 2,
        `<b>C₅H₁₂ + 8O₂ → 5CO₂ + 6H₂O</b>. n(C₅H₁₂) = 7,2/72 = 0,10 mol ⟹ n(CO₂) = 0,50 mol ⟹ <b>V = 12 L</b>.`, 4)
    ])
  ]});

  C({ id: 'ctrl-pc-optique', semestre: 2, chapters: [14, 17, 15], label: `Contrôle — Lentilles minces · Dosage acido-basique`, sections: [
    S(`Physique — Image donnée par une lentille convergente`, 12, [14], [
      Q(`Une lentille convergente a une distance focale f' = 20 cm. Calculer sa vergence.`, 2, `C = 1/f' = 1/0,20 = <b>5,0 δ</b>.`, 2),
      Q(`Un objet AB = 2,0 cm est placé perpendiculairement à l'axe, à OA = −30 cm. Déterminer la position de l'image A'B'.`, 2.5,
        `Relation de conjugaison : 1/OA' − 1/OA = 1/f', donc 1/OA' = 1/20 − 1/30 = 1/60 et <b>OA' = +60 cm</b> : image réelle, de l'autre côté de la lentille.`, 4),
      Q(`Calculer le grandissement et la taille de l'image. Préciser ses caractéristiques.`, 2,
        `γ = OA'/OA = 60/(−30) = <b>−2</b> ; A'B' = γ × AB = <b>−4,0 cm</b> : image réelle, <b>renversée</b>, deux fois plus grande.`, 3),
      Q(`L'objet est placé à OA = −10 cm. Déterminer la nature de l'image. Quel instrument réalise-t-on ainsi ?`, 2,
        `1/OA' = 1/20 − 1/10 = −1/20, donc <b>OA' = −20 cm</b> ; γ = 2 : image <b>virtuelle, droite, agrandie</b> — c'est le principe de la <b>loupe</b>.`, 4),
      Q(`Décrire la construction graphique de l'image de la question 2 (rayons utilisés).`, 1.5,
        `Depuis B : le rayon passant par le centre optique O n'est pas dévié ; le rayon parallèle à l'axe émerge en passant par F' ; leur intersection donne B', puis A' sur l'axe.`, 4),
      Q(`On accole à cette lentille une lentille divergente de distance focale −50 cm. Calculer la vergence et la distance focale de l'ensemble.`, 2,
        `Les vergences s'ajoutent : C = 5,0 − 2,0 = <b>3,0 δ</b>, soit f' = 1/3 m ≈ <b>33 cm</b>.`, 3)
    ]),
    S(`Chimie — Dosage d'une solution d'acide chlorhydrique`, 8, [17, 15], [
      Q(`On dose V_A = 20,0 mL d'acide chlorhydrique par une solution d'hydroxyde de sodium à C_B = 0,10 mol/L. Écrire l'équation de la réaction de dosage.`, 2, `<b>H₃O⁺ + HO⁻ → 2H₂O</b>.`, 2),
      Q(`L'équivalence est obtenue pour V_E = 16,0 mL. Calculer la concentration C_A de l'acide.`, 2, `À l'équivalence C_A V_A = C_B V_E, donc C_A = 0,10 × 16,0/20,0 = <b>8,0 × 10⁻² mol/L</b>.`, 3),
      Q(`On suit ce dosage par conductimétrie. Expliquer l'allure de la courbe G = f(V_B).`, 2,
        `Avant l'équivalence, les ions H₃O⁺ (très conducteurs) sont remplacés par des ions Na⁺ (moins conducteurs) : <b>G diminue</b>. Après l'équivalence, on ajoute des ions Na⁺ et HO⁻ en excès : <b>G augmente</b>. L'équivalence correspond au <b>minimum</b> de la courbe.`, 5),
      Q(`Calculer la masse de chlorure d'hydrogène dissous dans 1,0 L de cette solution (M(HCl) = 36,5 g/mol).`, 2, `m = C_A × 1,0 × 36,5 = 0,080 × 36,5 ≈ <b>2,92 g</b>.`, 3)
    ])
  ]});
  /* figures exactes des exercices (dessinées par figures.js) : fig = énoncé, figCorr = corrigé seulement */
  var FIG = {
    'ctrl-pc-rotation': { 0: { fig: { type: 'disque', theta: 30, N: true, R: true } } },
    'ctrl-pc-travail': { 0: { fig: { type: 'plan', alpha: 20, forces: ['P', 'R', 'f', 'F'], betaF: 30, up: true, solid: 'mid' } } },
    'ctrl-pc-ec': { 0: { fig: { type: 'plan', alpha: 30, horiz: true, forces: ['P', 'R'], labels: ['A', 'B', 'C'] } } },
    'ctrl-pc-em': { 0: { fig: { type: 'chute', hA: 1.5, hmax: 4.7 } } },
    'ctrl-pc-energie-elec': { 0: { fig: { type: 'circuit', parts: [{ t: 'gen', l: '(E, r)' }, { t: 'res', l: 'R' }, { t: 'mot', l: "(E', r')" }, { t: 'amp' }] } } },
    'ctrl-pc-magnetisme': { 0: { fig: { type: 'solenoide', L: '40 cm', compass: true } }, 1: { fig: { type: 'dosage', titrant: 'MnO₄⁻ (C)', titre: 'Fe²⁺ (V)' } } },
    'ctrl-pc-laplace': { 0: { fig: { type: 'rails', F: true, l: '10 cm' } } },
    'ctrl-pc-optique': { 0: { fig: { type: 'lentille', f: 20, OA: -30, AB: 2, obj: true }, figCorr: { type: 'lentille', f: 20, OA: -30, AB: 2 } }, 1: { fig: { type: 'dosage', titrant: 'soude C_B', titre: 'acide V_A', cellule: true } } }
  };
  E.forEach(function (x) { var F = FIG[x.id]; if (!F) return; Object.keys(F).forEach(function (i) { var s = x.sections[+i]; if (!s) return; if (F[i].fig) s.fig = F[i].fig; if (F[i].figCorr) s.figCorr = F[i].figCorr; }); });
})();
