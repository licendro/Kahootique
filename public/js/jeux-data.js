/* Contenu des mini-jeux d'épreuves pratiques.
   ⚠️ Méthodes générales : à faire valider avec les cours de l'école (les fiches peuvent varier). */
window.JEUX = {
  ordre: [
    {
      id: 'menottage', titre: 'Le menottage', emoji: '🔗',
      consigne: 'Remets les étapes du menottage dans l\'ordre.',
      etapes: [
        'Annoncer l\'interpellation et donner des ordres clairs',
        'Maîtriser les bras de la personne',
        'Poser les menottes, mains dans le dos',
        'Contrôler le serrage',
        'Bloquer les menottes (double verrouillage)',
        'Faire la palpation de sécurité',
        'Redresser la personne et la surveiller en permanence',
      ],
      apres: 'On contrôle le serrage AVANT de bloquer. Et une personne menottée ne reste jamais à plat ventre : risque d\'asphyxie positionnelle.',
    },
    {
      id: 'graduation', titre: 'La réponse graduée (MSAA)', emoji: '📶',
      consigne: 'Du plus doux au plus fort : remets les niveaux de réponse dans l\'ordre.',
      etapes: [
        'Présence et attitude (se montrer, être identifiable)',
        'Dialogue et persuasion',
        'Injonctions fermes',
        'Contrainte physique à mains nues',
        'Moyens de force intermédiaire (GAI, BPT, PIE)',
        'Arme à feu (absolue nécessité, stricte proportionnalité)',
      ],
      apres: 'On n\'est pas obligé de passer par toutes les marches : on s\'adapte à la menace, avec nécessité et proportionnalité.',
    },
    {
      id: 'controle', titre: 'Le contrôle routier', emoji: '🚗',
      consigne: 'Remets dans l\'ordre le déroulé d\'un contrôle routier.',
      etapes: [
        'Choisir un lieu sûr et visible pour arrêter le véhicule',
        'Faire signe au conducteur de s\'arrêter',
        'Garer le véhicule de service en protection, en retrait',
        'Approcher par l\'arrière en observant l\'habitacle',
        'Se présenter et annoncer le motif du contrôle',
        'Demander les documents (permis, carte grise, assurance)',
        'Vérifier les documents et consulter les fichiers',
      ],
      apres: 'Pendant tout le contrôle, le binôme reste en couverture : il surveille l\'habitacle et la circulation.',
    },
    {
      id: 'para', titre: 'PARA (technique de tir)', emoji: '🎯',
      consigne: 'Remets les 4 temps de PARA dans l\'ordre.',
      etapes: ['Position (AUR et prise en main ferme)', 'Acquisition de l\'objectif', 'Respiration contrôlée', 'Action du doigt sur la détente (le lâcher)'],
      apres: 'AUR = Attitude Universelle de Riposte. L\'action du doigt est progressive et rectiligne.',
    },
    {
      id: 'amer', titre: 'AMER', emoji: '⚖️',
      consigne: 'Remets les lettres d\'AMER dans l\'ordre.',
      etapes: ['Atteinte', 'Menace', 'Environnement', 'Recours (dernier recours)'],
      apres: 'L\'arme reste le DERNIER recours.',
    },
    {
      id: 'vep', titre: 'VEP', emoji: '👀',
      consigne: 'Remets les lettres de VEP dans l\'ordre.',
      etapes: ['Vérification (cible et arme)', 'Environnement (derrière, collègues)', 'Protection'],
      apres: 'On regarde toujours ce qu\'il y a derrière la cible et où sont ses collègues.',
    },
    {
      id: 'rest', titre: 'REST', emoji: '🛡️',
      consigne: 'Remets les lettres de REST dans l\'ordre.',
      etapes: ['Respecter les fondamentaux', 'Éviter d\'exposer inutilement du personnel', 'Si les fondamentaux ne sont pas respectés : dynamiser l\'action', 'Traiter de zone de danger en zone de danger'],
    },
  ],

  scenario: [
    {
      id: 'sc-controle', titre: 'Contrôle routier de nuit', emoji: '🌙',
      etapes: [
        { t: 'Vous devez arrêter une voiture pour un contrôle. Où le faire ?', c: [
          { t: 'Sur une zone dégagée et éclairée, hors de la circulation', ok: true, fb: 'Bien : un lieu sûr et visible protège tout le monde.' },
          { t: 'Juste après un virage, pour la surprendre', fb: 'Dangereux : les autres usagers ne vous voient pas à temps.' },
          { t: 'Au milieu de la voie, c\'est plus rapide', fb: 'Non : tu exposes l\'équipage et les usagers.' },
        ] },
        { t: 'La voiture est arrêtée. Comment approches-tu ?', c: [
          { t: 'Par l\'arrière, en restant légèrement en retrait de la portière', ok: true, fb: 'Oui : tu vois l\'habitacle et le conducteur doit se tourner pour te voir.' },
          { t: 'Par l\'avant, pour voir ses mains', fb: 'Non : tu te mets devant le véhicule, qui peut redémarrer.' },
          { t: 'Directement collé à la portière conducteur', fb: 'Non : il peut ouvrir la portière sur toi.' },
        ] },
        { t: 'Et ton binôme ?', c: [
          { t: 'Il assure la couverture côté passager et surveille', ok: true, fb: 'C\'est son rôle : sécurité et observation.' },
          { t: 'Il commence à fouiller le coffre', fb: 'Non : sans couverture, vous êtes vulnérables.' },
          { t: 'Il reste dans le véhicule de service pour rédiger', fb: 'Non : le binôme reste actif en sécurité.' },
        ] },
        { t: 'Le conducteur sent l\'alcool. Tu…', c: [
          { t: 'Procèdes à un dépistage de l\'imprégnation alcoolique', ok: true, fb: 'Oui : on dépiste, puis on vérifie si c\'est positif.' },
          { t: 'Le laisses repartir avec un avertissement', fb: 'Non : un conducteur alcoolisé est un danger.' },
          { t: 'Lui retires les clés et tu pars', fb: 'Non : il faut constater et suivre la procédure.' },
        ] },
        { t: 'L\'éthylotest est positif. Ensuite ?', c: [
          { t: 'Vérification avec un éthylomètre (ou prise de sang)', ok: true, fb: 'Exact : l\'éthylotest dépiste, l\'éthylomètre mesure le taux.' },
          { t: 'Le taux de l\'éthylotest suffit pour le PV', fb: 'Non : l\'éthylotest ne fait que dépister.' },
          { t: 'Rien, c\'est seulement une contravention', fb: 'On ne sait pas encore : tout dépend du taux mesuré.' },
        ] },
      ],
    },
    {
      id: 'sc-alcool', titre: 'Alcool au volant : les taux', emoji: '🍺',
      etapes: [
        { t: 'L\'éthylomètre indique 0,30 mg/L d\'air expiré (conducteur confirmé). C\'est…', c: [
          { t: 'Une contravention (entre 0,25 et 0,40 mg/L)', ok: true, fb: 'Oui : de 0,25 à moins de 0,40 mg/L d\'air, c\'est une contravention.' },
          { t: 'Un délit', fb: 'Non : le délit commence à 0,40 mg/L d\'air.' },
          { t: 'Rien, c\'est toléré', fb: 'Non : au-dessus de 0,25 mg/L d\'air, c\'est sanctionné.' },
        ] },
        { t: 'L\'éthylomètre indique 0,45 mg/L d\'air expiré. C\'est…', c: [
          { t: 'Un délit (0,40 mg/L ou plus)', ok: true, fb: 'Oui : à partir de 0,40 mg/L d\'air, c\'est un délit.' },
          { t: 'Une contravention de 4e classe', fb: 'Non : au-dessus de 0,40 mg/L, on passe au délit.' },
          { t: 'Une simple amende de stationnement', fb: '😅 Non.' },
        ] },
        { t: 'Le conducteur est en permis probatoire. Le seuil est…', c: [
          { t: '0,10 mg/L d\'air expiré', ok: true, fb: 'Oui : en probatoire, c\'est quasiment « zéro alcool ».' },
          { t: '0,25 mg/L d\'air expiré, comme tout le monde', fb: 'Non : les jeunes conducteurs ont un seuil plus bas.' },
          { t: '0,40 mg/L d\'air expiré', fb: 'Non : ça, c\'est le seuil du délit.' },
        ] },
        { t: 'Le conducteur refuse de souffler dans l\'éthylomètre.', c: [
          { t: 'C\'est un délit (refus de se soumettre aux vérifications)', ok: true, fb: 'Oui : le refus est puni comme la conduite en état alcoolique.' },
          { t: 'C\'est son droit, on le laisse partir', fb: 'Non : le refus est lui-même un délit.' },
          { t: 'On le force à souffler', fb: 'Non : on constate le refus, qui est un délit.' },
        ] },
      ],
    },
    {
      id: 'sc-msaa', titre: 'Un individu refuse de vous suivre', emoji: '✋',
      etapes: [
        { t: 'Un homme interpellé pour un vol refuse de vous suivre, sans violence. Tu…', c: [
          { t: 'Lui parles calmement et lui expliques la situation', ok: true, fb: 'Oui : le dialogue d\'abord, c\'est la base de la MSAA.' },
          { t: 'L\'amènes au sol tout de suite', fb: 'Disproportionné : il n\'y a pas de menace.' },
          { t: 'Sors le pistolet à impulsion électrique', fb: 'Disproportionné à ce stade.' },
        ] },
        { t: 'Il ne veut toujours rien savoir.', c: [
          { t: 'Tu donnes des injonctions claires et fermes', ok: true, fb: 'Oui : on monte d\'un cran, toujours proportionné.' },
          { t: 'Tu abandonnes et le laisses partir', fb: 'Non : l\'interpellation doit être menée à bien.' },
          { t: 'Tu le frappes pour qu\'il obéisse', fb: 'Non : une frappe n\'est pas une réponse à un simple refus.' },
        ] },
        { t: 'Il se met à se débattre quand vous le saisissez.', c: [
          { t: 'Contrainte physique mesurée, en binôme, vers le menottage', ok: true, fb: 'Oui : strictement nécessaire et proportionné.' },
          { t: 'Coups au visage pour le calmer', fb: 'Non : on évite la tête, le cou et la colonne.' },
          { t: 'Tu le lâches, trop risqué', fb: 'Non : on le maîtrise à deux, en sécurité.' },
        ] },
        { t: 'Il est menotté, au sol sur le ventre, et il s\'est calmé.', c: [
          { t: 'Tu le redresses et le surveilles', ok: true, fb: 'Oui : à plat ventre, risque d\'asphyxie positionnelle.' },
          { t: 'Tu le laisses au sol le temps de remplir le PV', fb: 'Non : danger d\'asphyxie, et surveillance obligatoire.' },
          { t: 'Tu restes à genoux sur son dos par sécurité', fb: 'Surtout pas : compression du thorax.' },
        ] },
      ],
    },
    {
      id: 'sc-transport', titre: 'Le transport d\'une personne menottée', emoji: '🚓',
      etapes: [
        { t: 'Avant de la faire monter dans le véhicule, tu…', c: [
          { t: 'Vérifies la palpation et l\'arrière du véhicule', ok: true, fb: 'Oui : rien de dangereux sur elle ni dans le véhicule.' },
          { t: 'La fais monter tout de suite, on gagne du temps', fb: 'Non : un objet oublié peut devenir une arme.' },
          { t: 'Retires les menottes pour qu\'elle soit à l\'aise', fb: 'Non : les menottes restent si elles sont nécessaires.' },
        ] },
        { t: 'En la faisant entrer dans le véhicule…', c: [
          { t: 'Tu protèges sa tête avec ta main', ok: true, fb: 'Oui : mains menottées, elle ne peut pas se protéger.' },
          { t: 'Tu la pousses rapidement à l\'intérieur', fb: 'Non : risque de blessure, et c\'est contraire à la dignité.' },
          { t: 'Tu la laisses se débrouiller seule', fb: 'Non : tu restes responsable de sa sécurité.' },
        ] },
        { t: 'Pendant le trajet, elle se plaint de douleurs au poignet.', c: [
          { t: 'Vous vous arrêtez en sécurité pour vérifier le serrage', ok: true, fb: 'Oui : on vérifie et on ajuste si besoin.' },
          { t: 'Tu ignores, elle exagère', fb: 'Non : un serrage trop fort peut blesser.' },
          { t: 'Tu retires les menottes en roulant', fb: 'Non : jamais en roulant, et pas sans contrôler la situation.' },
        ] },
      ],
    },
  ],

  zone: [
    {
      id: 'z-controle', titre: 'Placement au contrôle routier', emoji: '🚗', scene: 'route',
      questions: [
        { t: 'Touche la place du gendarme qui contrôle et parle au conducteur.', ok: ['montant'], fb: 'Côté conducteur, au milieu du véhicule, au niveau du montant central : en retrait de la portière, il voit l\'habitacle et ne prend pas la portière.' },
        { t: 'Touche la place du binôme en couverture.', ok: ['arriere'], fb: 'Derrière le véhicule contrôlé, côté passager : il surveille l\'habitacle et la circulation en restant hors de l\'axe de son collègue.' },
        { t: 'Touche un endroit où il ne faut JAMAIS se tenir.', ok: ['avant', 'milieu', 'route'], fb: 'Devant le véhicule (il peut redémarrer), entre les deux véhicules (risque d\'être écrasé) ou sur la voie de circulation.' },
      ],
    },
    {
      id: 'z-corps', titre: 'Zones de coercition', emoji: '🧍', scene: 'corps',
      questions: [
        { t: 'Touche une zone à ÉVITER (risque de lésions graves).', ok: ['tete', 'cou'], fb: 'Tête, cou et colonne vertébrale : à éviter.' },
        { t: 'Touche une zone PRIVILÉGIÉE pour contrôler quelqu\'un.', ok: ['bras', 'jambes'], fb: 'Les membres (bras, jambes) : le contrôle y est le moins risqué.' },
        { t: 'Touche la zone sur laquelle il ne faut JAMAIS rester appuyé longtemps.', ok: ['thorax'], fb: 'Le thorax : appuyer dessus empêche de respirer (asphyxie positionnelle).' },
      ],
    },
    {
      id: 'z-voiture', titre: 'Le menotté dans le véhicule', emoji: '🚓', scene: 'voiture',
      questions: [
        { t: 'Où installer la personne menottée ?', ok: ['ard'], fb: 'À l\'arrière, en diagonale du conducteur : il ne peut pas l\'atteindre facilement.' },
        { t: 'Où se place le gendarme d\'escorte ?', ok: ['arg'], fb: 'À côté d\'elle à l\'arrière, pour la surveiller pendant tout le trajet.' },
      ],
    },
  ],

  reflexe: {
    choix: ['Dialogue', 'Contrainte physique', 'Moyen intermédiaire', 'Arme à feu'],
    cas: [
      { t: 'Un conducteur s\'énerve et crie, mais reste assis dans sa voiture.', ok: 0, fb: 'Aucune menace physique : on désamorce par le dialogue.' },
      { t: 'Une personne refuse de donner son identité mais reste calme.', ok: 0, fb: 'Pas de menace : on explique et on persuade.' },
      { t: 'Un homme ivre refuse de quitter un bar, sans aucune violence.', ok: 0, fb: 'D\'abord le dialogue ; la contrainte seulement si c\'est nécessaire.' },
      { t: 'Pendant le menottage, la personne tire ses bras pour se dégager, sans arme.', ok: 1, fb: 'Résistance physique sans arme : contrainte mesurée à mains nues.' },
      { t: 'Un voleur te bouscule violemment pour s\'enfuir.', ok: 1, fb: 'On le saisit et on le maîtrise : contrainte physique proportionnée.' },
      { t: 'Une personne menottée donne des coups de pied dans la portière du véhicule.', ok: 1, fb: 'On la contrôle physiquement pour qu\'elle ne se blesse pas et ne casse rien.' },
      { t: 'Un individu en crise, très costaud, se met en garde et refuse tout contact malgré les injonctions.', ok: 2, fb: 'Le rapport de force rend la contrainte à mains nues risquée : un moyen intermédiaire (GAI, PIE) peut être proportionné.' },
      { t: 'Un individu vous tire dessus avec un pistolet.', ok: 3, fb: 'Atteinte à la vie : usage de l\'arme en légitime défense (L435-1 1°), si absolument nécessaire.' },
      { t: 'Un homme se jette sur ton collègue avec un couteau, à 2 mètres, impossible de l\'arrêter autrement.', ok: 3, fb: 'Menace immédiate pour la vie : l\'arme peut être utilisée, en absolue nécessité et stricte proportionnalité.' },
    ],
  },
};
