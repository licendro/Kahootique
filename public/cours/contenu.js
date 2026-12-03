/* Fiches de révision du P3 : réécrites à partir des notes de cours (jamais les supports officiels).
   Chaque fiche : code, titre, matière, accroche, sections [titre, [points]], pièges, astuce mémo.
   « ⚠️ à vérifier » = point mal lisible dans les notes : à confirmer avec ton cours. */
(function () {
  const F = [];
  const fiche = (code, titre, matiere, accroche, sections, pieges, memo, mots) => F.push({ code, titre, matiere, accroche, sections, pieges: pieges || [], memo: memo || '', mots: mots || [] });

  /* ======================= ACF — Activités de contrôle des flux / route ======================= */
  fiche('ACF1', 'Contrôle des flux', 'ACF',
    'Un contrôle ne sert que si on occupe le terrain intelligemment : au bon endroit et au bon moment.',
    [['Occuper le terrain', ['Dans l’espace : axes où il y a beaucoup d’accidents, gros flux, points de passage obligés.', 'Dans le temps : départs en vacances, grands événements, déplacements de supporters.']],
     ['Principes d’action', ['Efficacité', 'Esprit opérationnel', 'Initiative', 'Curiosité']],
     ['Les 6 missions : PERARS', ['Prévenir', 'Éduquer', 'Renseigner', 'Aider', 'Réprimer', 'Secourir']]],
    ['La répression n’est qu’UNE mission sur six : le contrôle sert aussi à prévenir, éduquer et aider.'],
    'PERARS : Prévenir, Éduquer, Renseigner, Aider, Réprimer, Secourir.', ['perars', 'flux', 'controle routier']);

  fiche('ACF2', 'Documents à contrôler', 'ACF',
    'Permis, certificat d’immatriculation et assurance : ce qu’on regarde et ce qu’on fait si ça manque.',
    [['Le permis', ['Photo et identité du titulaire.', 'Catégories et date d’obtention, validité, restrictions éventuelles.', 'La bande MRZ aide à repérer les faux.']],
     ['Le certificat d’immatriculation', ['Numéro, nom et adresse du titulaire.', 'Validité.', 'Marque, modèle, couleur : doivent correspondre au véhicule.']],
     ['L’assurance', ['Obligatoire pour tout véhicule immatriculé.', 'Vérification au FVA (fichier des véhicules assurés).', 'Trottinettes électriques : vignette et attestation aussi.']],
     ['Non-présentation ou défaut ?', ['Non-présentation : la personne a le document mais ne l’a pas sur elle.', 'Défaut : elle ne possède pas du tout le document.']],
     ['Rétention et suspension du permis', ['Rétention : les forces de l’ordre retirent tout de suite le droit de conduire en gardant le permis, pour 72 h (jusqu’à 120 h dans certains cas).', 'Suspension : décision du préfet, de 6 mois à 1 an.', 'Enchaînement : infraction → rétention → restitution OU suspension → éventuelle suspension judiciaire.']]],
    ['Ne confonds pas rétention (forces de l’ordre, quelques jours) et suspension (préfet, des mois).', 'Non-présentation ≠ défaut : ce ne sont pas les mêmes infractions.'],
    'Rétention = 72 h, Suspension = Préfet.', ['permis', 'carte grise', 'assurance', 'fva', 'retention', 'suspension', 'mrz']);

  fiche('ACF3', 'Gestes réglementaires et contrôle des véhicules', 'ACF',
    'Être vu, bien voir, et suivre toujours les mêmes étapes de contrôle.',
    [['Principes', ['Être vu et bien voir : gyrophare, bandes réfléchissantes, cônes, lampe, triflash, gilet.', 'Se placer hors de la chaussée, jamais juste après une haie ou dans un virage.']],
     ['Les gestes', ['Feu orange (j’attire l’attention) : face aux véhicules, puis je pointe celui que je veux contrôler.', 'Feu rouge (je fais arrêter) : perpendiculaire à l’axe, mouvement circulaire du bras droit de haut en bas.']],
     ['Types de dispositifs', ['Statiques : régulation, surveillance, contrôle.', 'Mobiles : véhicule, VTT, à pied, moto, hélicoptère.', 'Poste de régulation : organise le passage pour que la circulation reste fluide et sûre.', 'Poste de surveillance : présence temporaire à un endroit difficile ou dangereux pour faire respecter les règles.']],
     ['Moyens de contrôle', ['Vitesse : cinémomètres (laser, jumelles, ultralight).', 'Addictions : éthylotest, dépistage stupéfiants.', 'Transport routier : documents et pièces.', 'Nuisances : sonomètre, fumimètre.', 'Équipements et signalisation : éclairage.']],
     ['Les 3 phases du contrôle', ['1. Arrêt du véhicule par les gestes réglementaires.', '2. Contact : saluer et se présenter, faire couper le moteur et serrer le frein à main, donner le motif, vérifier les documents, identifier l’infraction, verbaliser si besoin.', '3. Remise en circulation avec les gestes réglementaires.']],
     ['Le rôle de l’appui', ['Placé près du véhicule de service, protégé par le bloc moteur, près de la radio.', 'Signale à l’élément de contrôle tout comportement suspect et vérifie les documents aux fichiers.', 'Dispositif : véhicule + triflash, cônes de Lübeck, élément de contrôle, élément d’appui, élément de couverture.']],
     ['Annulation du permis', ['Administrative : plus de points, interdiction de le repasser pendant 6 mois à 1 an.', 'Judiciaire : décidée par un juge, jusqu’à 10 ans.']]],
    ['Le moteur coupé ET le frein à main serré avant de commencer les vérifications.'],
    'Contrôle en 3 temps : J’arrête – Je contrôle – Je relance.', ['gestes', 'feu orange', 'feu rouge', 'appui', 'lubeck', 'triflash', 'annulation permis']);

  fiche('ACF4', 'Amendes forfaitaires', 'ACF',
    'Payer une somme fixe éteint l’action publique : pas de passage devant le juge.',
    [['Principe', ['Procédure simplifiée pour les contraventions des 4 premières classes et certains délits.', 'Le paiement éteint l’action publique.', 'Exclusions : mineurs de moins de 13 ans, ou plusieurs infractions dont une ne permet pas l’amende forfaitaire (art. 529 CPP).']],
     ['Le tableau à connaître', ['Classe 1 : forfaitaire 11 €, majorée 33 €, max 38 € (pas de minorée).', 'Classe 2 : minorée 22 €, forfaitaire 35 €, majorée 75 €, max 150 €.', 'Classe 3 : minorée 45 €, forfaitaire 68 €, majorée 180 €, max 450 €.', 'Classe 4 : minorée 90 €, forfaitaire 135 €, majorée 375 €, max 750 €.']],
     ['Paiement immédiat', ['L’usager reconnaît l’infraction, veut payer et a le montant exact.', 'Obligatoire pour une personne qui réside hors UE.', 'Pas pour le stationnement ni la non-présentation de pièces.', 'Moyens : chèque, carte (mPOS / mCommerce), espèces.', 'Quittance dématérialisée par SMS ou mail ; remise obligatoire si paiement en espèces ; une seule quittance possible pour plusieurs infractions.']],
     ['Paiement différé', ['Toutes les amendes forfaitaires des classes 1 à 4.', 'Infractions de stationnement et de non-présentation de pièces.']]],
    ['La classe 1 n’a pas d’amende minorée.', 'Délais : minorée 15 j, forfaitaire 45 j, puis majorée.'],
    'Classe 4 = 90 / 135 / 375 / 750 : « 90 au départ, 750 au pire ».', ['amende', 'forfaitaire', 'minoree', 'majoree', '529', 'classe']);

  fiche('ACF5', 'Mémento numérique : la phrase de verbalisation', 'ACF',
    'La formule à dérouler face au contrevenant, mot pour mot.',
    [['Trouver l’infraction', ['Voir la fiche APJA 3 : mémento numérique sur l’intranet (DocPro, Natinf).', 'Peu de mots-clés, fait principal d’abord.']],
     ['La phrase type', ['« Monsieur / Madame, je vous verbalise pour (libellé complet). »', '« C’est une contravention / un délit de classe X. »', '« Elle entraîne un retrait de X points. »', '« Amende minorée de X €, forfaitaire de X €, majorée à X € passé 45 jours. »', '« L’infraction prévoit (mesure : immobilisation, rétention…). »', '« Sur ordre de l’OPJ / APJ, je vais vous soumettre aux dépistages alcool et stupéfiants. »']]],
    ['Toujours annoncer les montants dans l’ordre : minorée, forfaitaire, majorée.'],
    'Libellé → Classe → Points → Montants → Mesures → Dépistages.', ['mots cles', 'phrase', 'verbaliser', 'natinf']);

  fiche('ACF6', 'Le PVé (procès-verbal électronique)', 'ACF',
    'La verbalisation sur tablette ou PC, de la constatation jusqu’à l’avis envoyé chez le contrevenant.',
    [['À quoi ça sert', ['Remplacer le traitement papier des contraventions par un circuit automatique et dématérialisé.', 'Fiabiliser les informations, décharger les agents, tout automatiser.', 'Utilisable pour les classes 1 à 4 et certains délits, en paiement immédiat ou différé.', 'Outils : NéoGend (tablette) ou poste PC.']],
     ['Le circuit', ['Constatation puis saisie dans l’outil.', 'Paiement différé : aucun reçu remis sur place. Paiement immédiat : quittance dématérialisée.', 'Le message d’infraction (MIF) reste modifiable 96 h.', 'Les données partent au CNT (Centre national de traitement) à Rennes.', 'Le CNT envoie l’avis de contravention (ACO) : avis, notice de paiement, requête en exonération.']],
     ['Les délais', ['Minorée : 15 jours. Forfaitaire : 45 jours. Ensuite majorée, prononcée par l’officier du ministère public.']],
     ['Corriger un PVé (rectification)', ['Pourquoi : erreur de saisie, erreur de base légale, ou renvoi au tribunal de police.', 'Quand : sur le terrain (NEO) ou de retour à l’unité.', 'Qui : l’agent verbalisateur, validé par le commandant de brigade sous 96 h.']],
     ['Document non présenté', ['Le conducteur verbalisé pour non-présentation va dans une unité, présente le document : un justificatif est édité et le service verbalisateur prévenu via PVé.', 'Sans justification sous 5 jours, l’agent peut éditer un nouveau PV (classe 4 minorée) envoyé au contrevenant.']]],
    ['96 h, c’est le délai pour corriger avant que le message parte définitivement.', 'Le CNT est à Rennes.'],
    'PVé = MIF (96 h) → CNT Rennes → ACO chez le contrevenant.', ['pve', 'cnt', 'rennes', 'aco', 'mif', 'neogend', 'rectification']);

  fiche('ACF7', 'L’immobilisation', 'ACF',
    'Obliger le conducteur à laisser son véhicule sur place tant que l’infraction dangereuse n’a pas cessé.',
    [['Définition', ['Art. R325-2 du Code de la route : le conducteur doit maintenir son véhicule sur place, ou tout près, en respectant les règles de stationnement.', 'But : faire cesser une infraction qui met en danger les autres usagers.', 'Uniquement quand un texte le prévoit.']],
     ['Qui ?', ['Prescrite par OPJ, APJ ou APJA (R325-3).', 'Levée par OPJ, APJ ou APJA (R325-11) quand l’infraction a cessé et que c’est lui qui l’avait prescrite.']],
     ['Deux familles d’infractions', ['Liées au conducteur : stupéfiants, permis…', 'Liées au véhicule : surcharge, pneus…']],
     ['La procédure', ['1. Retirer la carte grise.', '2. Remplir la fiche d’immobilisation (3 feuillets : souche, procureur, contrevenant).', '3. Remettre le 3e feuillet au conducteur et transmettre les autres.', '4. Inscription au SIV.']]],
    ['L’APJA peut prescrire et lever l’immobilisation : c’est souvent une question piège.'],
    'R325-2 (définition), -3 (qui la prend), -11 (qui la lève).', ['immobilisation', 'r325', 'carte grise', 'siv', 'fiche']);

  fiche('ACF8', 'La vitesse', 'ACF',
    'Contrôler pour sanctionner ceux qui dépassent les limitations, au bon endroit et avec la bonne marge.',
    [['Où se placer', ['Axes dangereux, lieux d’accidents, endroits où beaucoup d’infractions sont relevées.', 'Rester discret, mais jamais en bas d’une descente ni juste à l’entrée d’une agglomération.']],
     ['Les appareils', ['Radar fixe à l’arrêt, radar embarqué, radar mobile (véhicule en mouvement).', 'Marge technique : 10 % sur le radar mobile (selon le type d’appareil).']],
     ['Les 3 vitesses de la procédure', ['Vitesse LIMITÉE : celle du panneau (50, 80, 130…).', 'Vitesse ENREGISTRÉE : celle affichée par l’appareil.', 'Vitesse RETENUE : après déduction de la marge. C’est elle qui compte.']],
     ['Se repérer', ['PK = point kilométrique.', 'PR = point de repère routier.']]],
    ['On verbalise sur la vitesse RETENUE, pas sur l’enregistrée.'],
    'L-E-R : Limitée, Enregistrée, Retenue.', ['vitesse', 'radar', 'cinemometre', 'pk', 'pr', 'marge']);

  fiche('ACF9', 'Conduites addictives', 'ACF',
    'Quand dépister l’alcool et les stupéfiants, et à partir de quels seuils.',
    [['Alcool : dépistage obligatoire (L234-3)', ['Accident mortel ou corporel.', 'Infraction punie d’une suspension du permis.']],
     ['Alcool : dépistage possible', ['Conducteur impliqué dans un accident matériel.', 'Auteur d’une infraction au Code de la route.', 'Même sans infraction (L234-9) : par OPJ/APJ sur ordre du procureur ou d’initiative, par APJA sur ordre d’un OPJ.']],
     ['Les seuils', ['Air expiré : 0,10 mg/L (permis probatoire, transport en commun) ; 0,25 mg/L (autres).', 'Sang : 0,20 g/L (probatoire, transport en commun) ; 0,5 g/L (autres).', 'Délit dès 0,40 mg/L d’air expiré (NATINF 1247).']],
     ['Stupéfiants (L235-2)', ['Obligatoire : accident mortel ou corporel.', 'Possible : accident matériel, infraction présumée, raisons plausibles de soupçonner, réquisition du procureur, initiative OPJ/APJ.', 'Outil : test salivaire (Drugcheck 3000).', '5 familles : cannabis (THC), amphétamines, méthamphétamines, cocaïne, opiacés.']],
     ['Ce qui doit alerter', ['Conduite hésitante.', 'Produit visible dans le véhicule.', 'Signes physiques : élocution difficile, transpiration, yeux rouges, pupilles anormales.', 'État émotionnel anormal.']],
     ['Le rôle de l’APJA', ['Assister matériellement l’OPJ ou l’APJ.']]],
    ['0,25 mg/L d’air = 0,5 g/L de sang : même seuil, deux unités différentes.', 'L’APJA ne dépiste sans infraction que sur ordre d’un OPJ.'],
    'Air 0,25 – Sang 0,5 – Délit 0,40. Probatoire : on divise par 2,5.', ['alcool', 'stupefiants', 'depistage', 'seuil', 'drugcheck', 'l234', 'l235', 'thc']);

  fiche('ACF10', 'Accident de la circulation', 'ACF',
    'De l’alerte aux photos : sécuriser, secourir, constater.',
    [['Accident corporel', ['Au moins une victime.', 'Sur une voie ouverte à la circulation publique.', 'Au moins un véhicule impliqué.', 'Pas un acte volontaire ni une catastrophe naturelle.']],
     ['À la réception de l’alerte', ['Lieu exact, heure, origine et numéro de l’appelant.', 'Nombre d’impliqués et identités, type de véhicules.', 'Victimes et leur état, secours déjà prévenus ?', 'Gêne au trafic, état de la chaussée.']],
     ['Avant et pendant le trajet', ['Avant : vérifier que le lot accident est complet dans le véhicule.', 'Pendant : avertisseurs sonores et lumineux (moyens spéciaux).']],
     ['Le lot accident', ['Triflash, cônes de Lübeck, bombe de peinture, extincteur.', 'Couverture de survie, bâtons lumineux, trousse de secours.', 'Kit de gel des lieux, décamètre et odomètre.']],
     ['À l’arrivée sur les lieux (ASL)', ['Mettre la chasuble, protéger et sécuriser la zone.', 'Appeler le 18, porter les premiers secours.', 'Compte rendu au CORG.', 'Réguler le trafic, geler les lieux, appeler la dépanneuse.', 'Relever identités et témoins, dépister alcool / stupéfiants, assister l’OPJ / APJ.']],
     ['Réflexe', ['OBSERVER – SÉCURISER – CONSTATER.', 'Préserver traces, indices et biens des victimes.']],
     ['La planche photo', ['Pour tout accident : elle fige l’état des lieux et sert de preuve.', 'Dès l’arrivée, en éloignant les curieux, avec des clichés nets et précis.']]],
    ['La sécurité passe avant les constatations : on ne crée pas un sur-accident.'],
    'O-S-C : Observer, Sécuriser, Constater.', ['accident', 'corporel', 'lot accident', 'asl', 'planche photo', 'corg']);

  /* ======================= APJA ======================= */
  fiche('APJA1', 'Infraction, classification tripartite, circonstances aggravantes', 'APJA',
    'Ce qu’est une infraction, comment on la classe, et ce qui alourdit la peine.',
    [['Trois sortes de fautes', ['Civile : un préjudice causé à quelqu’un (dette, accident matériel) → dommages et intérêts.', 'Pénale : un trouble causé à la société (vol, violence) → peine prévue par la loi.', 'Disciplinaire : manquement aux règles du métier (retard).']],
     ['L’infraction', ['Violation d’une loi de l’État par un acte (ou une abstention) d’une personne, sans justification (devoir, droit), punie d’une peine.', '3 éléments : légal (texte existant), matériel (les faits), moral (l’intention ou la faute).']],
     ['La classification tripartite (art. 111-1 CP)', ['Contravention → tribunal de police, peine contraventionnelle.', 'Délit → tribunal correctionnel, peine correctionnelle.', 'Crime → cour criminelle départementale (15 à 20 ans) ou cour d’assises (plus de 20 ans).']],
     ['Les circonstances aggravantes', ['Faits précis prévus par la loi qui, quand ils accompagnent l’infraction, font monter la peine au-delà du maximum normal.', 'Légales (prévues par un texte), obligatoires (si le fait est retenu, la peine s’adapte).', 'Effet : sur la durée ou même sur la nature de la peine.']],
     ['Attitude face au public : TALC', ['Tenue soignée.', 'Attitude calme, ferme et tolérante.', 'Langage simple, ferme, courtois.', 'Comportement adapté à la situation.']]],
    ['Crime jugé par la cour criminelle départementale : peines de 15 à 20 ans ; au-delà, cour d’assises.'],
    'L-M-M : Légal, Matériel, Moral. C-D-C : Contravention, Délit, Crime.', ['infraction', 'tripartite', '111-1', 'circonstance aggravante', 'talc', 'faute']);

  fiche('APJA2', 'La police judiciaire : acteurs et organisation', 'APJA',
    'Qui fait quoi dans une enquête, et la différence entre préliminaire et flagrance.',
    [['Définition', ['Ensemble des missions répressives confiées à la gendarmerie et la police, sous la direction du procureur de la République.', 'Missions : constater les infractions, rassembler les preuves, rechercher les auteurs.']],
     ['Les acteurs', ['APJA, APJ, OPJ, procureur de la République.']],
     ['Enquête préliminaire (art. 75 à 78 CPP)', ['Moins de pouvoirs, pas de coercition.', 'Autorisation nécessaire pour les perquisitions.', 'Menée par OPJ ou APJ.']],
     ['Enquête de flagrance', ['Infraction en train de se commettre ou qui vient de se commettre.', 'Menée par un OPJ, sans autorisation préalable, pouvoirs coercitifs.']],
     ['Rôle de l’APJA en préliminaire', ['Seconder l’APJ, se rendre sur les lieux, geler les lieux.', 'Relever les identités, rédiger les rapports d’infraction.', 'Assister l’OPJ lors des visites de véhicules, apporter une aide matérielle.']],
     ['Rôle de l’APJA en flagrance', ['Le même rôle, plus le droit d’interpeller l’auteur et la coercition.']],
     ['Les juridictions', ['1er degré : tribunal de police, tribunal correctionnel, cour criminelle départementale, cour d’assises.', '2nd degré : cour d’appel, cour d’assises d’appel.']]],
    ['En flagrance, tout citoyen (et donc l’APJA) peut appréhender l’auteur d’un crime ou délit flagrant puni d’emprisonnement.'],
    'Préliminaire = « Permission » ; Flagrance = « Fonce ».', ['police judiciaire', 'flagrance', 'preliminaire', 'opj', 'apj', 'apja', 'procureur', 'juridiction']);

  fiche('APJA3', 'Mémento numérique et main courante', 'APJA',
    'Trouver la bonne qualification et savoir quand une main courante suffit… ou pas.',
    [['Le mémento numérique', ['Sur l’intranet : DocPro et Natinf.', 'Il permet de trouver l’infraction et ses éléments : légal (texte violé), matériel (faits), moral (volontaire ou non).', 'Recherche : peu de mots-clés, s’aider des fiches pédagogiques, chercher le fait principal puis les circonstances aggravantes.']],
     ['La main courante', ['Enregistrer un fait ou une information signalé par un citoyen, quand rien ne justifie de le transmettre à une autorité.', 'Objectifs : répondre aux attentes, simplifier le travail, valoriser l’information, alléger les procédures.', 'Étapes : analyse, choix du bon support, copie remise à l’usager, exploitation.']],
     ['⚠️ Jamais de main courante pour', ['Les violences intrafamiliales (VIF).', 'Une procédure judiciaire.', 'Une demande d’enquête.']]],
    ['VIF = toujours une procédure, jamais une simple main courante.'],
    'Main courante interdite : « VIF, Judiciaire, Enquête ».', ['main courante', 'memento', 'natinf', 'docpro', 'vif']);

  fiche('APJA4', 'L’enquête de voisinage', 'APJA',
    'Le porte-à-porte méthodique pour récolter des renseignements, tout de suite.',
    [['Définition', ['Acte d’investigation à part entière.', 'Recherche systématique du renseignement, à but opérationnel (manifestation) ou judiciaire (cambriolage).', 'Dans une zone choisie par le directeur d’enquête.']],
     ['Principes', ['Un renseignement non recueilli tout de suite est souvent perdu.', 'C’est un outil essentiel du gendarme.']],
     ['Quand et combien de temps', ['Le plus tôt possible, aussi longtemps que nécessaire.', 'Personne absente : laisser un avis de passage.']],
     ['Recueillir l’information', ['Agir en sécurité : en binôme, bien placé.', 'Méthode QQOQCP : Qui, Quoi, Où, Quand, Comment, Pourquoi.', 'Être systématique et organisé.']]],
    ['L’enquête de voisinage n’est pas une simple formalité : c’est un acte d’enquête.'],
    'QQOQCP pour chaque porte.', ['voisinage', 'porte a porte', 'qqocp', 'avis de passage']);

  fiche('APJA5', 'L’alerte, le transport et le gel des lieux', 'APJA',
    'Bien recevoir l’alerte, arriver en sécurité, et figer la scène pour les enquêteurs.',
    [['L’alerte : les renseignements à obtenir', ['Qui : appelant, témoin, auteur, victime.', 'Quoi : les faits. Où : les lieux.', 'Comment : mode opératoire, direction de fuite.', 'Quand : heure des faits et de l’alerte.', 'Rendre compte à l’OPJ et au commandant de brigade.']],
     ['Le transport en 3 phases', ['Avant : vérifier le matériel individuel et collectif, passer les personnes aux fichiers, étudier les lieux (points de fuite).', 'Pendant : rappeler la mission (Situation – Mission – Exécution), rester attentif, rouler en sécurité.', 'Après : arrivée sur les lieux et recueil des éléments.']],
     ['Le matériel', ['Collectif : triflash, appareil photo, mallettes empreintes et traces biologiques, lot gel des lieux, matériel à scellés (enveloppes, gants), décamètre, odomètre, planchette à croquis.', 'Individuel : arme de dotation, gilet pare-balles, lampe, NéoGend, moyens de contrainte.']],
     ['À l’arrivée (ASL)', ['Noter l’heure, porter secours, assurer le service d’ordre.', 'Mettre en place le gel des lieux, relever les identités, prendre des photos.']],
     ['Le gel des lieux', ['Bouclage étanche et assez large du lieu de l’infraction.', 'Conserver traces et indices, permettre des constatations rapides, protéger le secret de l’enquête.', 'Peut demander des spécialistes (TIC).', 'Procédure : secourir, identifier, vérifier les faits, baliser un chemin d’accès unique, délimiter la zone interdite, contrôler entrées et sorties, photographier, rendre compte.']]],
    ['Un chemin d’accès unique : sinon on détruit les traces en marchant dessus.'],
    'Alerte = QQOQ + Quand. Transport = Avant / Pendant / Après.', ['alerte', 'transport', 'gel des lieux', 'asl', 'tic', 'sme']);

  fiche('APJA6', 'Le rôle de l’APJA en enquête judiciaire', 'APJA',
    'Garde à vue, fouilles, perquisition : ce que fait l’APJA.',
    [['La garde à vue', ['Mesure de contrainte : un OPJ garde à sa disposition une personne soupçonnée d’un crime ou délit puni d’emprisonnement.', 'Durées : 24 h, 48 h, jusqu’à 96 h selon les cas.']],
     ['Surveiller la personne', ['Éviter l’évasion.', 'Éviter qu’elle se blesse.', 'Empêcher deux gardés à vue de la même affaire de communiquer.']],
     ['Fouille de sécurité (art. 63-6 CPP)', ['Par une personne du même sexe, sur la personne et ses affaires.', 'Niveau 1 : remise volontaire, détecteur, palpation par-dessus les vêtements.', 'Niveau 2 : retrait et fouille de certains vêtements.', 'Niveau 3 : retrait de tous les vêtements sauf la dernière couche.']],
     ['Fouille judiciaire (art. 63-7 CPP)', ['Comme la fouille de sécurité, mais le niveau 3 va jusqu’au retrait de tous les vêtements, et peut aller jusqu’à l’examen in corpore (par un médecin).']],
     ['La perquisition', ['Opération préparée, menée selon des règles légales strictes, pour chercher des indices d’une infraction ou de son auteur.', 'Rôle de l’APJA : surveiller les lieux, les abords et la personne.']]],
    ['Fouille de sécurité = 63-6 ; fouille judiciaire = 63-7.'],
    '63-6 = Sécurité, 63-7 = Judiciaire (« 7 comme juge »).', ['garde a vue', 'fouille', '63-6', '63-7', 'perquisition']);

  fiche('APJA7', 'Formalités anthropométriques, empreintes génétiques et scellés', 'APJA',
    'Signalisation, fichiers d’identification et conditionnement des preuves.',
    [['La chaîne criminalistique', ['Unités élémentaires (COB, BTA, BR) : TICP, techniciens en identification criminelle de proximité.', 'Groupement : TIC, techniciens en identification criminelle.']],
     ['Les fichiers', ['FNAEG : fichier national automatisé des empreintes génétiques. Créé pour les infractions sexuelles, étendu à presque tous les crimes et délits.', 'FAED : fichier automatisé des empreintes digitales.']],
     ['La signalisation', ['Relever tout ce qui distingue une personne : taille, poids, pointure, visage, yeux…', 'Relevé décadactylaire : données alphanumériques, zone des doigts roulés, zone des doigts posés.', 'Photos : fond neutre, 2,50 m, cadrage vertical ; face, profil droit, trois-quarts gauche.']],
     ['Les scellés', ['Conditionner un objet, une trace ou un indice saisi légalement, pour le mettre à disposition de la justice.', 'Principe : l’inviolabilité.', 'Scellé ouvert : objet encombrant (véhicule, logement…).', 'Scellé fermé : petit objet, mis dans un sac pour ne pas être abîmé ni contaminé.']]],
    ['FNAEG = ADN ; FAED = doigts. Ne les inverse pas.'],
    'FNAEG Génétique, FAED Digitales.', ['fnaeg', 'faed', 'adn', 'empreintes', 'scelles', 'tic', 'ticp', 'signalisation']);

  /* ======================= FGIP / FTI / MSAA / MAAA ======================= */
  fiche('FGIP2', 'Fondamentaux légaux en intervention', 'FGIP',
    'Quand peut-on contraindre, et jusqu’où : la loi encadre chaque geste.',
    [['La coercition', ['Le droit de contraindre quelqu’un à faire son devoir ou à respecter la loi.', 'Elle repose sur : un titre légal, ou une action d’initiative ; une contrainte nécessaire et proportionnée ; l’urgence de faire cesser l’acte.', 'Trois principes : discernement (bien analyser), nécessité, proportionnalité.']],
     ['Le contrôle d’identité (art. 78-1 et suivants CPP)', ['Inviter une personne à justifier de son identité : pièce officielle avec photo, autre document probant, témoignage.', 'Cadres : judiciaire (78-2), lieux de travail, véhicules, flux et mobilités (78-6), sur réquisition administrative.']],
     ['L’intervention graduée', ['Utiliser le strict niveau de force nécessaire.', 'Du plus faible au plus fort : abordage, sans contact, force intermédiaire (bâton, gazeuse, lacrymogène), contact physique, arme à feu (PSA, HK).', 'Procédés : temporiser, dissuader, mettre à distance, désorienter, disperser, arrêter.']],
     ['L’arme (art. 132-75 CP)', ['Tout objet conçu pour tuer ou blesser.', 'Tout objet dangereux utilisé pour tuer, blesser ou menacer.', 'Tout objet qui ressemble à une arme, utilisé pour menacer.', 'Un animal utilisé pour tuer, blesser ou menacer.']],
     ['Les textes à connaître', ['Art. 2 CEDH : le droit à la vie est fondamental.', 'Art. 122-5 CP : légitime défense. Agression actuelle, injuste, contre soi ou autrui ; riposte nécessaire, proportionnée, simultanée.', 'Art. 122-7 CP : état de nécessité. Danger actuel ou imminent ; acte nécessaire pour sauver une personne ou un bien, sans disproportion.']],
     ['Art. L435-1 CSI : les 5 cas d’usage des armes', ['1. Atteinte à la vie ou à l’intégrité, ou menace d’une personne armée.', '2. Après deux sommations (« Halte gendarmerie ! », « Halte ou je fais feu ! »), pour défendre des lieux ou des personnes qu’on ne peut défendre autrement.', '3. Après deux sommations, pour arrêter des personnes qui fuient et risquent de tuer ou blesser dans leur fuite.', '4. Pour arrêter un véhicule dont le conducteur refuse d’obtempérer et dont les occupants risquent de tuer ou blesser dans leur fuite.', '5. Pour empêcher qu’un meurtre qui vient d’être commis se répète, sur des raisons réelles et objectives.']],
     ['La grille AMER', ['Atteinte', 'Menace (avec arme)', 'Environnement', 'Recours ultime']]],
    ['Toujours avec absolue nécessité et stricte proportionnalité, même dans les 5 cas.', 'Légitime défense : la riposte doit être SIMULTANÉE, pas une vengeance après coup.'],
    'Agression : actuelle, injuste, contre quelqu’un. Riposte : nécessaire, proportionnée, simultanée.', ['l435-1', 'legitime defense', '122-5', '122-7', 'amer', 'sommations', 'intervention graduee', 'coercition', '78-1']);

  fiche('FGIP3', 'Phases du tir opérationnel', 'FGIP',
    'Avant, pendant, après le tir : préparer, analyser, puis gérer les suites.',
    [['Avant', ['Préparation mentale.', 'Préparation opérationnelle.']],
     ['Pendant le tir', ['Analyse réflexe : AMER.', 'Analyse décisionnelle.']],
     ['Après : SOS', ['Opérationnel : Secours, Signaler, Scène — Sécuriser, Silence, Santé.', 'Judiciaire : Objectivité, Obstacle, Opportunité.', 'Après coup : Soutien, suivi psychologique.']],
     ['VEP', ['Vérification (de la menace et de son arme).', 'Environnement.', 'Protection.']]],
    [],
    'Après le tir, pense SOS.', ['tir', 'sos', 'vep', 'amer']);

  fiche('FGIP4', 'Acronymes de révision FGIP', 'FGIP',
    'Les sigles à savoir réciter par cœur.',
    [['AMER', ['Atteinte, Menace, Environnement, Recours.']],
     ['AAPC', ['Attitude, Appui, Protection, Communication.']],
     ['PAARA (le tir)', ['Prise en main de l’arme, Acquisition de l’objectif, Respiration, Action sur la queue de détente.']],
     ['VEP', ['Vérification de la menace et de son arme, Environnement, Protection.']]],
    [],
    'AMER pour décider, AAPC pour se placer, PAARA pour tirer, VEP après.', ['acronymes', 'amer', 'aapc', 'paara', 'vep']);

  fiche('FGIP5', 'Attaques terroristes et réponse opérationnelle', 'FGIP',
    'Comprendre la menace et la « guerre du temps » : agir vite pour sauver un maximum de vies.',
    [['La menace', ['Cellules organisées (hors acteur isolé), entraînées, armées.', 'Très mobiles et rapides, sans prise d’otage ni volonté de négocier, prêtes à mourir.', 'Risque de sur-attentat. Recrutement et propagande sur les réseaux sociaux.']],
     ['L’attentat « low cost »', ['Tutoriels en ligne, endoctrinement local.', 'Moyens simples (couteau, feu…), pas besoin d’arme à feu ni de formation sur un théâtre de guerre.', 'Effets recherchés : un maximum de dégâts, la peur, la manipulation des foules, un coût économique.']],
     ['La réponse opérationnelle', ['Faire cesser l’attaque et sauver un maximum de vies : c’est la guerre du temps (instruction du 6 juin 2017).', 'Unités : élémentaires (GM, GD, GR), intermédiaires (PI2G, PSPG), spécialisée (GIGN).', 'Bascule en mode crise, alerte, compte rendu ; on s’engage quelle que soit la zone de compétence ; on se coordonne avec les autres services ; montée en puissance permanente ; pas de négociation ; décision et action dans l’urgence, avec prise de risque.']],
     ['Les zones', ['Zone exclusive : là où l’attaque a lieu.', 'Zone contrôlée : point de regroupement des blessés et victimes.', 'Zone de soutien : PMA (poste médical avancé), PRV, hôpitaux, morgue.']]],
    ['Face à une tuerie de masse, on n’attend pas : chaque minute compte.'],
    'Guerre du temps : Stopper la tuerie, puis Secourir.', ['terrorisme', 'attentat', 'guerre du temps', 'gign', 'pi2g', 'pma', 'zone exclusive']);

  fiche('FTI1', 'Fondamentaux de l’intervention (AAPC)', 'FTI',
    'Attitude, Appui, Protection, Communication : la base de toute progression.',
    [['A — Attitude', ['Positions : attente, abordage, contact, contact rapproché, contact feu.']],
     ['A — Appui', ['Appuyer, surveiller, interdire, se protéger, observer.', 'Permanent et fixe.']],
     ['P — Protection', ['Individuelle : gilet pare-balles, casque, visière.', 'Collective : bouclier, véhicule.', 'Naturelle : talus, arbres, souches, rochers, trous.', 'Penser aux protections verticales ET horizontales.']],
     ['C — Communication (VAK)', ['Visuelle : gestes codifiés.', 'Auditive : voix, radio, téléphone.', 'Kinesthésique : contact avec le coéquipier.']],
     ['Les principes', ['Respecter l’AAPC.', 'Éviter toute exposition inutile.', 'Si l’AAPC est impossible : dynamiser.', 'Traiter zone par zone.']],
     ['Progresser', ['Découvrir le terrain lentement, secteur par secteur, en restant protégé et prêt à réagir.']]],
    ['Un appui est fixe : s’il bouge, il n’appuie plus.'],
    'VAK : Voir, Audition, Kinesthésie.', ['aapc', 'appui', 'protection', 'vak', 'progression', 'intervention']);

  fiche('FTI2', 'Techniques de progression', 'FTI',
    'Avancer en sécurité face à un danger, avec un appui décalé.',
    [['L’appui décalé', ['Observer, orienter correctement l’arme, utiliser les protections.']],
     ['Phase 1', ['Chercher un point du terrain qui donne un secteur d’observation, permet d’utiliser son arme et de communiquer, tout en sécurisant le couloir de protection.']],
     ['Phase 2', ['Prendre position, se décaler en ouvrant l’angle, désigner les points sensibles.']],
     ['Les modes', ['Progression en perroquet, en tiroir, en bande de billard (⚠️ à vérifier).', 'Bascule, analyse des protections, traitement zone par zone.']],
     ['Le danger potentiel', ['Pas de danger : pas besoin de technique.', 'Danger contournable : je contourne.', 'Danger incontournable avec vue : angles, renseignement, adaptation.', 'Danger incontournable sans vue : dynamisme et sécurité.', 'Attention au cône d’agression d’une ouverture (fenêtre, porte).']]],
    [],
    'Danger ? Je contourne. Sinon : je vois → j’adapte ; je ne vois pas → je fonce en sécurité.', ['progression', 'appui decale', 'perroquet', 'tiroir', 'cone d agression']);

  fiche('MSAA1', 'Fondamentaux MSAA', 'MSAA',
    'PIZZA, les distances et le code couleur de la menace.',
    [['PIZZA', ['Placement sécurisé.', 'Intervention graduée.', 'Zone et distance de sécurité.', 'Zone de percussion.', 'Attitude de sécurité.']],
     ['Les distances', ['Zone d’observation : on voit l’adversaire et l’environnement, on peut rompre le contact sans risque.', 'Zone de contact physique : on peut porter un coup d’arrêt sans exposer ses appuis.', 'Zone intime : saisie à bras-le-corps, coups de coude ou de genou.']],
     ['Les zones de frappe', ['Vert : zones privilégiées.', 'Bleu : zones de coup d’arrêt.', 'Rouge : zones interdites.']],
     ['Le code couleur de la menace', ['Jaune : pas de menace apparente. Position d’abordage, attentif mais détendu.', 'Orange : menace présumée. Arme à l’étui, vigilant, tendu.', 'Rouge : menace actuelle. Position de contact, focalisé sur la menace.', 'Rouge feu : agression en cours, tir.']],
     ['La triangulation', ['Se placer à plusieurs pour couvrir et appuyer.', 'Simple, double, avec élément d’appui et de couverture.']]],
    ['Ne pas confondre le code couleur de la MENACE et celui des ZONES DE FRAPPE.'],
    'PIZZA : Placement, Intervention, Zone, Zone, Attitude.', ['pizza', 'code couleur', 'zone de percussion', 'distance', 'triangulation']);

  fiche('MAAA1', 'Le pistolet SIG Pro SP 2022', 'MAAA',
    'Sécurités, sûreté et les 5 règles d’or.',
    [['Sécurité ou sûreté ?', ['Sécurité : mécanisme automatique, sans action du tireur, qui empêche un départ accidentel.', 'Sûreté : mécanisme actionné par le tireur pour empêcher un départ accidentel.', 'Sécurités du SP 2022 : à la percussion, au marteau, au verrouillage (culasse).']],
     ['Les 5 règles d’or', ['1. Une arme est toujours considérée comme chargée.', '2. Quand on manipule une arme, on ne fait rien d’autre.', '3. On ne pointe une arme que vers une menace claire, identifiée et isolée de son environnement.', '4. L’index reste hors de la détente tant que la décision de tirer n’est pas prise.', '5. Opérations de sécurité sans délai au départ, au retour de service et après un tir.']]],
    ['Sécurité = automatique ; sûreté = c’est TOI qui l’actionnes.'],
    'Règle n°1 à ne jamais oublier : chargée, toujours.', ['sig', 'sp 2022', 'psa', 'regles d or', 'securite', 'surete']);

  /* ======================= IMG — Institution / militarité ======================= */
  fiche('IMG1', 'Histoire et organisation de la gendarmerie', 'IMG',
    'Les dates clés et la pyramide des niveaux, de la compagnie au national.',
    [['Les dates', ['1373 : création de la maréchaussée.', '1720 : maillage du territoire avec les brigades.', '1791 : naissance de la Gendarmerie nationale.', '1921 : pelotons de gendarmerie mobile.', '1983, 1989, 2016 : premières femmes sous-officiers, puis en gendarmerie mobile (⚠️ à vérifier).']],
     ['Les batailles', ['1793 Hondschoote, 1812 Villodrigo, 1843 Taguin, 1855 Sébastopol.', 'Indochine 1945-1954, Afrique du Nord 1952-1962.']],
     ['Les composantes', ['Départementale, mobile, Garde républicaine.', 'Spécialisées : air, transports aériens, maritime, armement, sécurité de l’armement nucléaire.']],
     ['Les niveaux', ['1er, la compagnie : police judiciaire, PSIG, cynophile, contrôle des flux.', '2e, le département : CORG, techniciens et experts, réservistes.', '3e, la région : escadrons mobiles, négociation, section de recherches, antenne GIGN.', '4e, le national : renseignement, GIGN, pôle judiciaire, offices centraux.']],
     ['La subsidiarité', ['Un échelon supérieur peut reprendre l’action s’il le faut, en laissant de l’initiative aux échelons subordonnés (circulaire du 16/06/2009).']]],
    ['1791 : « Gendarmerie nationale » ; avant, c’était la maréchaussée.'],
    '1373 – 1720 – 1791 : « Maréchaussée, Brigades, Nationale ».', ['histoire', '1791', 'marechaussee', 'subsidiarite', 'organisation', 'villodrigo', 'hondschoote', 'taguin']);

  fiche('IMG3', 'La militarité', 'IMG',
    'Le gendarme est un militaire : la charte et ses valeurs.',
    [['La charte du gendarme', ['Synthèse des principes, règles et valeurs communes qui guident le gendarme dans son engagement.', 'Articles 1 à 3 : renforcent le statut militaire.']],
     ['Les valeurs', ['Honneur : ne jamais agir d’une façon qui ferait perdre l’estime de soi ou des autres.', 'Discipline : règle commune pour que le groupe agisse avec ordre et efficacité.', 'Disponibilité : servir en tout temps et en tout lieu, en acceptant les contraintes.', 'Courage : affronter le danger, la souffrance, les échecs.', 'Abnégation : s’effacer, jusqu’au sacrifice ultime, pour la mission.', 'Et aussi : loyauté, sens du service public, esprit de corps, moralité.']]],
    [],
    'Article 3 : Honneur, Discipline, Disponibilité, Courage, Abnégation (HDDCA).', ['militarite', 'charte', 'valeurs', 'honneur', 'abnegation', 'discipline']);

  fiche('IMG6', 'Droits et obligations du militaire', 'IMG',
    'Ce que le gendarme peut faire, et ce qu’il doit.',
    [['Les droits', ['Expression, recours, vote, éligibilité, association.', 'Permissions, repos, quartiers libres, absences.', 'Protection fonctionnelle.']],
     ['Les devoirs', ['Secret professionnel, obéissance aux ordres, obligation de dénoncer les crimes et délits.', 'Devoir de réserve, disponibilité, vie en collectivité.']]],
    ['La protection fonctionnelle est un DROIT : l’État défend le militaire attaqué à cause de ses fonctions.'],
    '', ['droits', 'obligations', 'reserve', 'protection fonctionnelle']);

  fiche('IMG7', 'Missions et modes d’action', 'IMG',
    'Les 10 verbes des missions de la gendarmerie.',
    [['Les 10 missions', ['Protéger, rassurer → prévention.', 'Renseigner, anticiper → renseignement.', 'Enquêter, interpeller (⚠️ à vérifier) → police judiciaire.', 'Sécuriser, maintenir l’ordre → sécurité publique générale.', 'Intervenir, défendre → défense.', 'En paix, en crise comme en guerre ; missions civiles, militaires et judiciaires.']],
     ['Les modes d’action', ['Prévention : lutte contre la délinquance, sécurité routière, aide aux personnes.', 'Renseignement : de veille, de situation, a posteriori.']]],
    [],
    'Les verbes vont par deux : protéger-rassurer, renseigner-anticiper…', ['missions', 'modes d action', 'prevention', 'renseignement']);

  fiche('IMG10', 'La concertation', 'IMG',
    'Comment les militaires font remonter leurs problèmes.',
    [['La démarche', ['Détecter, comprendre, analyser, traiter.']],
     ['CSFM', ['Conseil supérieur de la fonction militaire : inter-armées, présidé par le ministre des Armées.', 'Obligatoirement consulté sur le statut, les soldes, les indemnités.']],
     ['CFMG', ['Conseil de la fonction militaire de la gendarmerie : avis sur les textes et l’actualité.', 'Le DGGN en est vice-président ; coprésidé par les ministres de l’Intérieur et des Armées.']],
     ['Les conseillers concertation', ['Officiers et sous-officiers qui suivent le moral et les problèmes de leur corps.', 'Ils proposent, conseillent, représentent et diffusent l’information.']]],
    ['CSFM = toutes les armées ; CFMG = la gendarmerie seule.'],
    'CSFM « Supérieur » (inter-armées), CFMG « Gendarmerie ».', ['concertation', 'csfm', 'cfmg', 'dggn']);

  fiche('IMG11', 'Garnison et cérémonial militaire', 'IMG',
    'Les cérémonies et le respect du drapeau.',
    [['Définitions', ['Garnison : zone qui regroupe les formations des armées.', 'Cérémonial : donner toute sa solennité à un événement de la Nation (hommage, commémoration) ou de la vie militaire (prise d’armes, remise de grades).']],
     ['Le drapeau', ['Il ne touche jamais le sol.', 'Le bleu se place côté hampe (face à nous, le bleu est à gauche — ⚠️ à vérifier).']]],
    [],
    '', ['ceremonial', 'garnison', 'drapeau']);

  fiche('IMG12', 'Protection des emprises', 'IMG',
    'Protéger les casernes : biens, personnes et informations.',
    [['Ce qu’on protège', ['Les biens, les personnes, les informations.', 'Les familles, les personnes confiées, les intervenants extérieurs, militaires et civils.']],
     ['Les menaces', ['Attentat, tuerie de masse, séquestration, enlèvement, agression.', 'Destruction, sabotage, obstruction, vol, collecte d’informations, dégradation.']],
     ['Les protections', ['Passive : vidéoprotection, alarmes… pour dissuader, empêcher, retarder.', 'Active : présence humaine, poste de sécurité, sensibilisation.']]],
    [],
    'Passive = matériel ; active = humain.', ['emprise', 'caserne', 'protection', 'menaces']);

  fiche('IMG13', 'Entretien de l’armement', 'IMG',
    'Une arme entretenue est une arme qui fonctionne.',
    [['Au retour de service', ['Contrôle de sécurité, nettoyage extérieur, léger huilage.']],
     ['Avant chaque tir', ['Canon déshuilé et sec, culasse ouverte.']],
     ['Entretien complet', ['Après un tir, par temps humide, une fois par semaine, avant une inspection.']],
     ['Les étapes', ['Contrôle de sécurité, démontage, nettoyage, séchage, lubrification, remontage, essai de bon fonctionnement.']]],
    [],
    '', ['entretien', 'armement', 'nettoyage']);

  /* ======================= SIC ======================= */
  fiche('SIC1', 'Procédures radio', 'SIC',
    'L’épellation des chiffres, les mots codés et la qualité de réception.',
    [['Les chiffres', ['0 zéro, 1 « un tout seul », 2 « un et un », 3 « deux et un », 4 « deux fois deux ».', '5 « trois et deux », 6 « deux fois trois », 7 « quatre et trois », 8 « deux fois quatre », 9 « cinq et quatre ».']],
     ['Les échanges', ['Appel : « Bravo, ici Charlie, parlez. » Réponse : « Charlie, ici Bravo, parlez. »', '« Terminé », « Répétez », « Collationnez ».']],
     ['Force et lisibilité', ['Fort / clair.', 'Assez fort / lisible.', 'Faible / déformé.', 'Très faible / avec interférences.']]],
    [],
    '', ['radio', 'chiffres', 'parlez', 'collationnez']);

  fiche('SIC2', 'Le réseau Rubis', 'SIC',
    'Le réseau radio sécurisé, en 80 MHz.',
    [['Généralités', ['Réseau sécurisé et cellulaire : des relais couvrent une zone géographique.']],
     ['Atouts et limites', ['+ excellente portée, + peu coûteux pour couvrir le territoire.', '− pénètre mal dans les bâtiments, − grande antenne.']],
     ['Le mode relayé (symbole Y)', ['Conférence, individuel, urgence, messages statuts.', 'Conférence = flotte / sous-flotte au niveau du département (CORG).', 'Messages statuts : SMS déjà prêts.', 'Appel d’urgence : situation grave (intrusion, agression, accident).']]],
    [],
    'Rubis = 80 MHz : loin, mais mal dedans.', ['rubis', '80 mhz', 'radio', 'conference']);

  fiche('SIC3', 'La fréquence 400 MHz', 'SIC',
    'Plus courte portée, mais excellente dans les bâtiments.',
    [['Atouts et limites', ['− portée plus courte, il faut 3 à 5 fois plus de relais.', '+ antenne compacte, + excellente pénétration dans les bâtiments.']],
     ['Le mode direct', ['Comme un talkie-walkie : environ 2 km, sans passer par les relais.']],
     ['Hors couverture', ['Appel « SOS DIR » : fait sonner tous les postes à portée.', 'Possible depuis un portatif relié en mode passerelle.']],
     ['Le chiffrement', ['À activer pour les échanges importants.']]],
    [],
    '400 MHz = petite antenne, passe les murs.', ['400 mhz', 'mode direct', 'sos dir']);

  fiche('SIC4', 'L’interopérabilité', 'SIC',
    'Faire parler la radio 400 MHz avec le réseau 80 MHz grâce à la passerelle.',
    [['Principe', ['Les portatifs 400 MHz continuent d’entendre les conférences 80 MHz hors du véhicule ou du bâtiment, grâce au mode passerelle.']],
     ['UHF tactique', ['Conversation privée, mais toujours joignable pour une urgence ou une conférence.']],
     ['Test radio', ['« Bravo, ici Charlie, contrôle radio, parlez. » — « Charlie, ici Bravo, reçu fort et clair, parlez. » — « Bravo, ici Charlie, terminé. »']]],
    [],
    '', ['interoperabilite', 'passerelle', 'uhf', 'test radio']);

  fiche('SIC9', 'La caméra piéton', 'SIC',
    'Filmer les interventions : quand, comment, qui regarde.',
    [['Le cadre', ['Art. L241-1 et R241-1 à R241-7 du Code de la sécurité intérieure.', 'Caméra visible, pour limiter les incidents et constater les infractions, en tout lieu.', 'Déclenchement laissé au gendarme engagé ; la personne filmée est informée.', 'Images utilisables en procédure judiciaire, administrative ou disciplinaire.']],
     ['Le port', ['Décidé par le chef de patrouille.', 'Fournie uniquement par la gendarmerie, identification par la carte pro (RFID).']],
     ['L’enregistrement', ['D’initiative ou sur ordre, pas besoin de consentement.', 'Pré-enregistrement des 30 secondes précédentes.', 'Autonomie d’environ 12 h.']],
     ['Visionnage et conservation', ['Visionnage pour la procédure, ou en direct via le CORG (attentat).', 'Fichiers transférés sur PC puis effacés de la caméra ; conservés 1 mois.']]],
    ['Pas de consentement requis, mais la personne doit être informée.'],
    'Caméra : 30 s avant, 12 h d’autonomie, 1 mois de conservation.', ['camera pieton', 'l241-1', 'rfid', 'enregistrement']);

  /* ======================= CONT / FPG / RENS ======================= */
  fiche('CONT1', 'Fondamentaux de l’accueil', 'CONT',
    'Bien accueillir, c’est déjà réussir l’intervention.',
    [['La charte de l’accueil', ['Qualité de l’accueil, priorité aux victimes d’infractions.', 'Obligation de prendre les plaintes, de signaler les disparitions.', 'Informer le plaignant des suites, enregistrer certaines informations dans les fichiers.']],
     ['Recevoir un usager en 5 temps', ['1. Se présenter.', '2. Écouter et analyser : qui, quoi, où, quand, comment, combien.', '3. Reformuler.', '4. Proposer une solution, rendre compte.', '5. Prendre congé.']],
     ['La règle des 3V', ['Visuel : locaux et tenue impeccables, attitude, gestes.', 'Vocal : ton, débit, silences adaptés.', 'Verbal : neutre et courtois.']],
     ['Les urgences', ['Atteintes aux personnes : VIF, rixes, fugues.', 'Atteintes aux biens : cambriolages, délits de fuite, incendies.', 'Écoute, organisation, analyse : pour rassurer, renseigner, secourir, protéger.']]],
    ['La prise de plainte est une OBLIGATION, on ne renvoie pas la victime.'],
    '3V : Visuel, Vocal, Verbal.', ['accueil', '3v', 'charte', 'plainte']);

  fiche('CONT2', 'Typologie des publics', 'CONT',
    'Adapter son attitude selon la personne en face.',
    [['Personnes âgées', ['Fragilité : âge, maladie, isolement, peur, détresse sociale.']],
     ['Mineurs', ['Moins de 18 ans. Plus ils sont jeunes, moins ils mesurent leurs actes.', 'Pédagogie, bienveillance, fermeté ; prévenir les parents.']],
     ['Handicaps', ['Psychique (schizophrénie, bipolarité), mental (trisomie), invalidant (épilepsie, diabète), moteur (amputation, paralysie), sensoriel (surdité, cécité).']],
     ['Mis en cause ou auteur ?', ['Mis en cause : soupçonné. Auteur : reconnu responsable par la justice.', 'Toujours la présomption d’innocence.']],
     ['Les violences intrafamiliales (VIF)', ['Un membre de la famille domine les autres par des comportements agressifs et destructeurs ; ça s’aggrave avec le temps.', 'Formes : physiques, psychologiques, verbales, sexuelles, économiques, cyberviolences, violences liées à l’« honneur ».', 'Toujours un compte rendu opérationnel.']]],
    ['On ne dit pas « auteur » avant le jugement : on dit « mis en cause ».'],
    '', ['public', 'mineur', 'handicap', 'vif', 'mis en cause']);

  fiche('FPG2', 'Les applications de la gendarmerie', 'FPG',
    'Les logiciels et fichiers du quotidien.',
    [['Conditions d’accès', ['Une habilitation, une formation, et un cadre administratif ou judiciaire.']],
     ['Les applications', ['LRPGN : rédaction des procédures.', 'ICF : consultation des fichiers.', 'FPR : fichier des personnes recherchées.', 'FOVeS : objets et véhicules signalés.', 'SIV : immatriculation des véhicules.', 'FNPC : permis de conduire.', 'FVA : véhicules assurés.']],
     ['À retenir', ['Véhicules : FOVeS, FVA, SIV. Personnes : FPR, FNPC.']]],
    [],
    'Véhicule volé ? FOVeS. Personne recherchée ? FPR.', ['lrpgn', 'fpr', 'foves', 'siv', 'fnpc', 'fva', 'icf']);

  fiche('FPG4', 'BDSP et module SIP', 'FPG',
    'La base de données de sécurité publique et ses modules.',
    [['La BDSP', ['Base de données de sécurité publique : sécuriser les interventions et faire remonter le renseignement.']],
     ['Les modules', ['RENS = GIPASP : gestion de l’information et prévention des atteintes à la sécurité publique.', 'SIP = SIDPP : sécurisation des interventions et demandes particulières de protection.', 'OPS = GSI : gestion des sollicitations et des interventions.']],
     ['La FRS', ['Fiche de renseignement simplifiée : rapide, peu formelle, ensuite analysée et contrôlée.']],
     ['Le SIDPP', ['Fiches « personnes dangereuses » (violences conjugales, outrage…) : 10 ans.', 'Fiches « personnes ou sites vulnérables » (professions menacées, victimes de VIF, téléphone grave danger, bracelet anti-rapprochement) : 2 ans.']],
     ['Les données interdites', ['Santé, orientation sexuelle, origine raciale ou ethnique.']],
     ['Les types d’armes', ['Blanche, automatique (rafales), semi-automatique (un coup par pression), à un coup, électrique (PIE, taser).', 'Chiens dangereux : 1re catégorie (type pitbull), 2e catégorie (rottweiler), détention réglementée.']]],
    ['Personne dangereuse : 10 ans ; personne vulnérable : 2 ans.'],
    'RENS-GIPASP, SIP-SIDPP, OPS-GSI.', ['bdsp', 'gipasp', 'sidpp', 'gsi', 'frs', 'module sip']);

  fiche('FPG5', 'BDSP : module OPS et CRO', 'FPG',
    'Les fiches de prise en compte, les statuts et le compte rendu d’opération.',
    [['Définitions', ['FPC : fiche de prise en compte.', 'CRO : compte rendu opérationnel.', 'Lien entre l’accueil de la brigade, le CORG et la patrouille.']],
     ['Les statuts', ['1 : départ en patrouille.', '2 : fin de patrouille.', '3 : départ en intervention.', '4 : fin d’intervention.', '5 : arrivée sur les lieux.']],
     ['Le CRO en 3 temps', ['La situation à l’arrivée.', 'Les mesures prises.', 'La situation au départ.']],
     ['Divers', ['La FPC utilise une typologie de description physique (Bauer).', 'CNIL : Commission nationale de l’informatique et des libertés.']]],
    ['Le statut 5 (arrivée) vient après le 3 (départ en intervention).'],
    'CRO : Arrivée – Mesures – Départ.', ['fpc', 'cro', 'statuts', 'corg', 'cnil']);

  fiche('RENS3', 'La radicalisation', 'RENS',
    'Repérer et faire remonter : tout signal compte.',
    [['Définition', ['Devenir plus extrême dans ses propos et ses actes.', 'Selon F. Khosrokhavar : adopter une action violente liée à une idéologie extrémiste qui conteste l’ordre établi.', '3 critères cumulés : processus progressif + adhésion à une idéologie extrême + adoption de la violence.']],
     ['Les actions violentes', ['Dégradations, menaces, violences physiques, mise en danger d’autrui, attentats.']],
     ['Les formes', ['Ultra-droite : mouvances les plus extrêmes à droite (fascisme, racisme, suprémacisme, ultranationalisme).', 'Ultra-gauche : rejet de l’État et de toute autorité (anarchisme).', 'Écologie radicale : défense extrême de l’environnement et des animaux.', 'Radicalisation religieuse : imposer par la violence ses convictions religieuses comme modèle de société.']],
     ['Le renseignement opérationnel', ['Informer : rédiger une fiche de renseignement simplifiée (FRS).', 'Se renseigner : la tenir à jour.', 'Tous les signaux sont utiles : compte rendu par la voie hiérarchique.', 'Attention aussi à la radicalisation interne.']]],
    ['Les 3 critères sont CUMULATIFS : une opinion seule n’est pas de la radicalisation.'],
    'Processus + Idéologie + Violence.', ['radicalisation', 'frs', 'ultra droite', 'ultra gauche', 'khosrokhavar']);

  /* ======================= DÉONTOLOGIE ======================= */
  fiche('DEONTO1', 'Les fondamentaux de la déontologie', 'DÉONTO',
    'Les règles qui guident le gendarme au quotidien.',
    [['Définition', ['Ensemble des règles et devoirs qui encadrent la conduite des membres d’une profession.', 'Elle se vit au quotidien, avec les pairs, la hiérarchie, la concertation, l’IGGN et le Défenseur des droits.']],
     ['Les textes', ['CSI R434-31 : l’état militaire exige esprit de sacrifice (jusqu’au sacrifice suprême), discipline, disponibilité, loyalisme, neutralité.', 'Charte du gendarme, art. 3 : honneur, discipline, disponibilité, courage, abnégation.']],
     ['Concrètement', ['Honneur : respecter les anciens.', 'Disponibilité : en tout temps et en tout lieu.', 'Courage : savoir dire non aux pratiques illégales.', 'Sacrifice : accepter l’idée de mourir en mission.']],
     ['L’esprit de corps', ['Mémoire des anciens : partage, histoire, valeurs, traditions.']],
     ['La voie hiérarchique', ['Groupement → compagnie → COB → chef de groupe → gendarme.']]],
    ['Le courage, en déontologie, c’est aussi refuser un ordre manifestement illégal.'],
    'R434-31 : Sacrifice, Discipline, Disponibilité, Loyalisme, Neutralité.', ['deontologie', 'r434-31', 'iggn', 'defenseur des droits', 'esprit de corps']);

  fiche('DEONTO2', 'Au service de l’intérêt général', 'DÉONTO',
    'Probité, conflit d’intérêts et corruption.',
    [['L’intérêt général', ['Policiers et gendarmes servent avec loyauté, honneur et dévouement.', 'Objectif : la confiance de la population et des élus.']],
     ['Le conflit d’intérêts', ['Quand des intérêts personnels influencent, même sans le vouloir, une enquête ou une décision.']],
     ['La probité', ['Honnêteté, droiture, justice, intégrité, exigence envers soi, bonne foi, loyauté.']],
     ['La corruption', ['Abuser d’un pouvoir public contre un avantage : argent, cadeaux, services, pots-de-vin.']],
     ['Les réflexes', ['Analyser la situation soi-même, l’identifier, savoir à qui s’adresser, rendre compte.']]],
    ['Même un petit cadeau peut créer une situation de corruption ou de conflit d’intérêts : on rend compte.'],
    '', ['probite', 'corruption', 'conflit d interets', 'interet general']);

  fiche('DEONTO3', 'Le gendarme et la population', 'DÉONTO',
    'Servir tout le monde avec la même considération.',
    [['La vocation', ['Service public : même considération pour tous.', 'Prévenir, empêcher les infractions, rétablir l’ordre au profit de la population.']],
     ['Le comportement', ['Le tutoiement est un manquement ; le vouvoiement est la règle.', 'Le contact avec la population aide au renseignement.', 'Priorités : bien-être et sécurité du quotidien, avec disponibilité, dévouement, compétence.']]],
    ['Tutoyer un usager = manquement déontologique.'],
    '', ['population', 'tutoiement', 'vouvoiement', 'service public']);

  fiche('DEONTO4', 'Les articles à connaître', 'DÉONTO',
    'Charte du gendarme et Code de la sécurité intérieure.',
    [['Charte du gendarme', ['Art. 1 : la gendarmerie est une force armée, membre à part entière de la communauté militaire.', 'Art. 3 : honneur, discipline, disponibilité, courage, abnégation (les valeurs).', 'Art. 26 : solidarité entre générations (retraités, veuves, orphelins) et devoir de mémoire (cérémonies).']],
     ['Code de la sécurité intérieure', ['R434-31 : esprit de sacrifice, discipline, disponibilité, loyalisme, neutralité.', 'R434-4 : ordres et responsabilité de la hiérarchie.', 'R434-5 : exécution des ordres.', 'R434-7 : protection du gendarme victime dans ses fonctions (⚠️ à vérifier).', 'R434-32 : aucune expression politique en service.']]],
    ['Art. 26 de la charte = devoir de mémoire.'],
    'Charte 1-3-26 : Militaire, Valeurs, Mémoire.', ['articles', 'charte', 'r434', 'devoir de memoire', 'art 26']);

  window.FICHES_CONTENU = F;
})();
