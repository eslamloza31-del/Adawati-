import type { GuideArticle } from './types';

export const guides: GuideArticle[] = [
  {
    topicId: 'disposable-email-privacy',
    slug: 'disposable-email-privacy',
    toolId: 'temp-mail',
    relatedTools: ['password-generator', 'qr-generator'],
    relatedTopics: ['password-entropy-security', 'qr-code-design-printing'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-16',
    readingTimeMinutes: 5,
    title: 'Comment une adresse e-mail temporaire protège votre boîte principale contre le spam',
    seoTitle: 'Guide e-mail temporaire et vie privée | Adawati',
    seoDescription:
      'Découvrez comment isoler vos inscriptions ponctuelles avec une boîte temporaire, limiter le pistage publicitaire et préserver votre adresse personnelle.',
    summary:
      'Quand privilégier une adresse jetable pour recevoir un code de validation, comment s’effectue le routage technique et quels comptes doivent rester liés à votre messagerie principale.',
    keyTakeaways: [
      'Utilisez une boîte temporaire pour les téléchargements uniques, les Wi-Fi publics et les essais logiciels sans engagement.',
      'Ne liez jamais vos services bancaires, administratifs ou comptes de récupération principaux à une adresse éphémère.',
      'Renouvelez l’adresse entre deux inscriptions pour limiter le recoupement de vos données entre services.',
    ],
    sections: [
      {
        id: 'why-email-is-an-identifier',
        heading: 'Pourquoi votre adresse principale sert d’identifiant de suivi permanent',
        paragraphs: [
          'Chaque formulaire rempli avec votre adresse personnelle ou professionnelle crée un identifiant stable exploité par les bases marketing et les courtiers en données pour relier vos activités d’un site à l’autre.',
          'Même après un désabonnement, l’adresse circule fréquemment dans d’anciennes sauvegardes ou listes partenaires. Isoler les tests rapides dans une boîte jetable stoppe les messages promotionnels avant même qu’ils n’atteignent votre boîte principale.',
        ],
        bullets: [
          'Réduit le profilage publicitaire lors d’essais gratuits de nouveaux services.',
          'Préserve la lisibilité de votre messagerie professionnelle et personnelle.',
          'Limite l’impact si un petit forum ou service d’essai subit une fuite de données.',
        ],
      },
      {
        id: 'how-temp-mail-routing-works',
        heading: 'Fonctionnement technique d’une boîte éphémère',
        paragraphs: [
          'Une messagerie jetable repose sur des domaines dotés d’enregistrements MX actifs qui acceptent les messages SMTP comme un fournisseur classique. Dès l’ouverture de l’outil, une boîte aléatoire est créée avec un jeton de session temporaire.',
          'Adawati achemine les requêtes via son proxy serveur (/api/mailtm) vers Mail.tm et actualise les messages toutes les 10 secondes dans le respect des limites de débit, afin d’afficher instantanément liens d’activation et codes à six chiffres sans recharger la page.',
        ],
        tip: 'Laissez l’onglet ouvert jusqu’à réception du lien de confirmation : changer d’adresse ou fermer l’onglet met fin à l’accès à la boîte précédente.',
      },
      {
        id: 'safe-vs-unsafe-uses',
        heading: 'Bonnes pratiques et limites d’usage',
        paragraphs: [
          'Réservez l’adresse temporaire aux vérifications ponctuelles : tests QA, accès à un livre blanc, Wi-Fi d’hôtel ou aperçu d’une infolettre avant de partager vos vraies coordonnées.',
          'En revanche, tout compte associé à votre identité, à vos finances ou à la récupération d’accès critiques exige une messagerie permanente que vous contrôlez durablement.',
        ],
        bullets: [
          'Idéal pour les tests de développement, coupons ponctuels et portails invités.',
          'À éviter absolument pour la banque, les impôts, le stockage cloud ou les registraires de domaines.',
          'Associez vos comptes durables à des clés uniques issues de notre générateur de mots de passe.',
        ],
      },
      {
        id: 'blocking-remote-trackers',
        heading: 'Lire les messages reçus sans fuite de métadonnées',
        paragraphs: [
          'Les courriels HTML intègrent souvent des pixels invisibles signalant l’heure d’ouverture et votre adresse IP. L’aperçu isolé dans un cadre sandbox bloque les scripts indésirables tout en vous permettant de copier le code de confirmation en sécurité.',
          'Vérifiez toujours le domaine de l’expéditeur avant d’ouvrir un lien dans une boîte éphémère, surtout si vous n’avez pas sollicité le message.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Puis-je récupérer une ancienne adresse jetable après fermeture ?',
        a: 'Non. Par mesure de confidentialité, l’accès repose uniquement sur le jeton actif conservé en mémoire vive durant votre session.',
      },
      {
        q: 'Pourquoi certains sites refusent-ils les domaines temporaires ?',
        a: 'Les banques et plateformes durables bloquent les domaines jetables pour prévenir les abus et garantir la récupération de compte à long terme.',
      },
    ],
  },
  {
    topicId: 'qr-code-design-printing',
    slug: 'qr-code-design-printing',
    toolId: 'qr-generator',
    relatedTools: ['image-compressor', 'unit-converter'],
    relatedTopics: ['browser-image-compression', 'unit-conversion-precision'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-16',
    readingTimeMinutes: 5,
    title: 'Contraste, correction d’erreur et format PNG ou SVG pour des QR codes fiables',
    seoTitle: 'Guide conception et impression QR code | Adawati',
    seoDescription:
      'Optimisez la lisibilité de vos QR codes imprimés ou affichés à l’écran grâce au bon niveau de correction d’erreur, aux marges et au format SVG.',
    summary:
      'Les réglages concrets pour éviter les échecs de lecture sous faible éclairage ou sur papier plastifié et garantir un scan instantané sur iOS et Android.',
    keyTakeaways: [
      'Conservez des modules sombres sur fond clair ; les codes inversés blanc sur noir échouent sur de nombreux lecteurs anciens.',
      'Ne rognez jamais la zone calme blanche autour des quatre côtés de la matrice QR.',
      'Téléchargez en SVG pour l’impression et la signalétique, et en PNG haute résolution (512 px–1024 px) pour les diaporamas et le web.',
    ],
    sections: [
      {
        id: 'error-correction-levels',
        heading: 'Choisir le niveau de correction d’erreur (L, M, Q, H)',
        paragraphs: [
          'Un QR code intègre des blocs redondants Reed-Solomon permettant de décoder le message même si le support est rayé, plié ou légèrement taché. Plus le taux de correction augmente, plus la grille contient de petits modules.',
          'Le niveau M (15 % de récupération) offre le meilleur équilibre pour les écrans, factures et cartes de visite. Choisissez Q (25 %) ou H (30 %) pour les autocollants extérieurs, emballages ou badges exposés à l’usure.',
        ],
        bullets: [
          'Niveau L (7 %) : motif le plus aéré pour des URL longues sur support propre.',
          'Niveau M (15 %) : choix par défaut recommandé pour menus, présentations et sites web.',
          'Niveaux Q (25 %) et H (30 %) : adaptés aux affiches extérieures et colis.',
        ],
      },
      {
        id: 'contrast-and-quiet-zone',
        heading: 'Contraste visuel et marge de sécurité (zone calme)',
        paragraphs: [
          'L’autofocus des smartphones cherche une séparation nette de luminance entre les modules foncés et l’arrière-plan clair. Associer un bleu nuit (#0F172A) ou du noir sur fond blanc (#FFFFFF) maximise la vitesse de détection.',
          'Respectez toujours une marge blanche ininterrompue d’au moins 2 à 4 modules autour du code afin que l’appareil photo repère immédiatement les trois carrés de centrage.',
        ],
        tip: 'Évitez les couleurs pastel et testez le QR code imprimé sur au moins deux téléphones avant de lancer un tirage de masse.',
      },
      {
        id: 'png-vs-svg-export',
        heading: 'Exporter en PNG ou en SVG selon votre support',
        paragraphs: [
          'Le format vectoriel SVG s’agrandit à l’infini sans aucun flou pour les panneaux, brochures PDF et vitrines. Le format PNG convient parfaitement aux courriels, présentations et systèmes de gestion de contenu.',
          'Pour un dépliant imprimé au format PNG, choisissez une définition de 768×768 px ou 1024×1024 px plutôt que d’agrandir une petite image de 256 px qui crènerait les bords.',
        ],
      },
      {
        id: 'payload-hygiene',
        heading: 'Alléger les liens et vérifier les données Wi-Fi ou e-mail',
        paragraphs: [
          'Plus la chaîne encodée est courte, plus chaque carré du QR code est large et facile à lire à distance. Supprimez les paramètres UTM superflus d’une URL et vérifiez l’exactitude du nom réseau (SSID) et du chiffrement avant d’imprimer un code Wi-Fi (`WIFI:T:WPA;S:Réseau;P:MotDePasse;;`).',
        ],
      },
    ],
    faqs: [
      {
        q: 'Quelle taille minimale prévoir à l’impression ?',
        a: 'Sur une carte de visite ou un dépliant tenu en main, prévoyez au minimum 2 × 2 cm et agrandissez proportionnellement à la distance de lecture.',
      },
      {
        q: 'Les QR codes créés sur Adawati ont-ils une durée d’expiration ?',
        a: 'Non. Le texte ou l’URL est encodé directement dans la matrice statique sans aucun lien de redirection intermédiaire.',
      },
    ],
  },
  {
    topicId: 'browser-image-compression',
    slug: 'browser-image-compression',
    toolId: 'image-compressor',
    relatedTools: ['qr-generator', 'unit-converter'],
    relatedTopics: ['qr-code-design-printing', 'unit-conversion-precision'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-16',
    readingTimeMinutes: 5,
    title: 'WebP, JPEG ou PNG : compresser vos images localement sans perte visible',
    seoTitle: 'Guide compression d’images locale : WebP vs JPEG | Adawati',
    seoDescription:
      'Allégez vos photos directement dans le navigateur en choisissant la bonne largeur maximale et le format adapté, sans envoyer vos fichiers en ligne.',
    summary:
      'Comment associer redimensionnement en pixels, réglage de qualité entre 75 % et 85 % et choix du format WebP, JPEG ou PNG pour accélérer vos pages web en toute confidentialité.',
    keyTakeaways: [
      'Plafonner une photo de 4000 px à 1600 px de large réduit souvent davantage le poids qu’une compression agressive.',
      'Choisissez WebP pour le web moderne, JPEG pour la compatibilité universelle et PNG pour la transparence nette.',
      'L’encodage local par HTML5 Canvas garde vos justificatifs et photos privées sur votre appareil tout en retirant les métadonnées EXIF.',
    ],
    sections: [
      {
        id: 'why-dimensions-come-first',
        heading: 'Commencer par la résolution en pixels avant la qualité',
        paragraphs: [
          'Les appareils photo de smartphones produisent couramment des clichés de 4000 × 3000 px alors qu’un article de blog ou une fiche produit s’affiche entre 800 px et 1600 px de large. Doubler largeur et hauteur multiplie par quatre le nombre total de pixels.',
          'En ramenant d’abord la largeur maximale à la taille réelle d’affichage puis en réglant la qualité autour de 80 %, vous réduisez couramment le poids de 70 % à 90 % sans dégrader la netteté.',
        ],
      },
      {
        id: 'webp-jpeg-png-guide',
        heading: 'Choisir efficacement entre WebP, JPEG et PNG',
        paragraphs: [
          'Employer PNG pour une photographie riche en détails produit des fichiers lourds car la compression sans perte tente de conserver chaque grain du capteur.',
        ],
        bullets: [
          'WebP : meilleur compromis pour le web, généralement 25 % à 35 % plus léger que JPEG avec prise en charge de la transparence.',
          'JPEG : compatibilité universelle avec anciens logiciels, portails administratifs et pièces jointes PDF.',
          'PNG : réservé aux captures d’écran, schémas nets, logos et visuels nécessitant un fond transparent propre.',
        ],
      },
      {
        id: 'visual-quality-sweet-spots',
        heading: 'Trouver la plage de qualité idéale (75 % à 85 %)',
        paragraphs: [
          'Entre 75 % et 85 %, les encodeurs suppriment le bruit haute fréquence imperceptible à l’œil nu tout en préservant contours, texte et teints naturels. Sous 60 %, des artefacts apparaissent vite autour des bordures contrastées.',
          'Comparez toujours le poids compressé à l’original : si un PNG déjà optimisé grossit, passez en WebP ou abaissez la largeur maximale.',
        ],
        tip: 'Pour vos galeries et fiches produits, exportez en WebP à 80 % de qualité avec une largeur maximale de 1600 px.',
      },
      {
        id: 'client-side-privacy',
        heading: 'Confidentialité locale et suppression des métadonnées EXIF',
        paragraphs: [
          'Contrairement aux services qui téléversent vos pièces d’identité ou maquettes confidentielles sur des serveurs distants, Adawati redessine et ré-encode chaque image dans la mémoire de votre navigateur et supprime automatiquement les coordonnées GPS EXIF.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Pourquoi un fichier PNG déjà optimisé gagne-t-il peu en taille ?',
        a: 'Le format PNG étant sans perte, passez en sortie WebP ou JPEG pour obtenir une réduction significative sur les photographies.',
      },
      {
        q: 'La compression locale supprime-t-elle les données EXIF de l’appareil photo ?',
        a: 'Oui. Le ré-encodage via HTML5 Canvas produit une nouvelle image sans coordonnées GPS ni numéro de série intégré.',
      },
    ],
  },
  {
    topicId: 'password-entropy-security',
    slug: 'password-entropy-security',
    toolId: 'password-generator',
    relatedTools: ['temp-mail', 'word-counter'],
    relatedTopics: ['disposable-email-privacy', 'writing-readability-word-count'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-16',
    readingTimeMinutes: 5,
    title: 'Entropie des mots de passe : pourquoi la longueur surpasse les substitutions prévisibles',
    seoTitle: 'Guide sécurité et entropie des mots de passe | Adawati',
    seoDescription:
      'Comprenez le calcul de l’entropie en bits, le rôle de l’API Web Crypto et les règles pratiques pour protéger chaque compte avec un secret unique.',
    summary:
      'Comment la taille du jeu de caractères et la longueur produisent une entropie élevée, pourquoi les variantes manuelles échouent et comment gérer vos accès au quotidien.',
    keyTakeaways: [
      'Ajouter quatre caractères aléatoires augmente l’espace de recherche bien plus vite que de remplacer « a » par « @ ».',
      'Privilégiez toujours l’aléa cryptographique (`crypto.getRandomValues`) au hasard ordinaire.',
      'Ne réutilisez jamais un même mot de passe entre deux sites, même avec une légère variation.',
    ],
    sections: [
      {
        id: 'what-is-entropy',
        heading: 'Ce que mesurent réellement les bits d’entropie',
        paragraphs: [
          'L’entropie exprime l’imprévisibilité d’un secret en bits selon la formule `longueur × log2(tailleDuJeu)`. Chaque bit supplémentaire double le nombre moyen de tentatives nécessaires lors d’une attaque hors ligne.',
          'Un mot de passe aléatoire de 16 caractères mêlant majuscules, minuscules, chiffres et symboles dépasse 100 bits d’entropie, le plaçant hors d’atteinte pratique des attaques par force brute.',
        ],
        bullets: [
          'Moins de 45 bits : vulnérable aux attaques rapides hors ligne.',
          '45 à 64 bits : acceptable uniquement pour des comptes locaux à faible enjeu.',
          '65 bits et plus : protection solide pour messageries, banques et consoles cloud.',
        ],
      },
      {
        id: 'length-vs-predictable-substitutions',
        heading: 'Pourquoi « P@ssw0rd2026! » échoue face aux règles modernes',
        paragraphs: [
          'Les habitudes humaines sont prévisibles : majuscule initiale, remplacement du « E » par « 3 » et ajout d’une année en fin de chaîne. Les dictionnaires d’audit testent ces transformations automatiquement en quelques secondes.',
          'La véritable défense associe un tirage uniforme imprévisible à une longueur généreuse d’au moins 14 à 16 caractères.',
        ],
      },
      {
        id: 'web-crypto-randomness',
        heading: 'Le rôle de Web Crypto (`crypto.getRandomValues`) dans le navigateur',
        paragraphs: [
          'La fonction `Math.random()` n’est pas conçue pour la sécurité. Adawati utilise `window.crypto.getRandomValues` avec échantillonnage sans biais afin que chaque symbole ait exactement la même probabilité, sans aucun envoi sur Internet.',
        ],
        tip: 'Activez « Exclure caractères ambigus » (`0/O`, `1/l/I`) lorsque vous devez recopier le mot de passe manuellement sur un téléviseur ou un smartphone.',
      },
      {
        id: 'password-hygiene-workflow',
        heading: 'Habitudes pratiques pour sécuriser durablement vos comptes',
        paragraphs: [
          'Même un mot de passe de 24 caractères devient risqué s’il est réutilisé sur deux plateformes. Enregistrez un secret unique par service dans un gestionnaire de mots de passe fiable, activez la double authentification (2FA) et gardez vos codes de secours hors ligne.',
        ],
      },
    ],
    faqs: [
      {
        q: 'L’historique récent de session est-il sauvegardé en ligne ?',
        a: 'Non. Il reste uniquement en mémoire vive le temps de votre visite et disparaît dès que vous l’effacez ou rechargez l’onglet.',
      },
      {
        q: 'Faut-il toujours activer les symboles spéciaux ?',
        a: 'Oui lorsque le site les accepte. Si un ancien formulaire refuse la ponctuation, portez simplement la longueur à 18 ou 20 caractères alphanumériques.',
      },
    ],
  },
  {
    topicId: 'writing-readability-word-count',
    slug: 'writing-readability-word-count',
    toolId: 'word-counter',
    relatedTools: ['unit-converter', 'password-generator'],
    relatedTopics: ['unit-conversion-precision', 'password-entropy-security'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-16',
    readingTimeMinutes: 4,
    title: 'Maîtriser le nombre de mots, les caractères et la lisibilité sur le web',
    seoTitle: 'Guide comptage de mots et lisibilité éditoriale | Adawati',
    seoDescription:
      'Distinguez caractères avec et sans espaces, gérez les textes accentués ou multilingues et ajustez le rythme de lecture pour le web.',
    summary:
      'Repères concrets pour respecter les limites SEO et sociales, équilibrer la longueur des phrases sur mobile et estimer fidèlement les temps de lecture et de parole.',
    keyTakeaways: [
      'Gardez les balises titre sous 60 caractères et les méta-descriptions entre 120 et 160 caractères.',
      'Distinguez caractères avec espaces (formulaires, SEO) et sans espaces (devis de traduction, résumés techniques).',
      'Repérez les mots les plus fréquents pour éliminer les répétitions involontaires.',
    ],
    sections: [
      {
        id: 'chars-with-vs-without-spaces',
        heading: 'Caractères avec espaces ou sans espaces : quand utiliser chaque mesure',
        paragraphs: [
          'Les champs SEO, SMS et réseaux sociaux comptabilisent chaque espace et signe de ponctuation. À l’inverse, de nombreux tarifs de traduction ou résumés académiques se basent sur le volume de mots ou les caractères hors espaces.',
          'Afficher les deux mesures côte à côte évite de devoir tronquer une phrase à la dernière minute lors de la publication.',
        ],
        bullets: [
          'Titres SEO : 50 à 60 caractères espaces compris.',
          'Méta-descriptions : 120 à 160 caractères espaces compris.',
          'Rythme oral courant : environ 130 mots par minute pour une présentation claire.',
        ],
      },
      {
        id: 'multilingual-tokenization',
        heading: 'Comptage précis des accents français et scripts multilingues',
        paragraphs: [
          'Les expressions régulières limitées à l’ASCII scindent souvent à tort les mots comportant `é`, `à`, `ç`, `œ` ou des signes diacritiques arabes et turcs.',
          'Adawati emploie une segmentation Unicode fidèle afin que les brouillons multilingues conservent des totaux cohérents sans gonflement artificiel.',
        ],
      },
      {
        id: 'reading-time-and-pacing',
        heading: 'Temps de lecture et repérage des répétitions sur mobile',
        paragraphs: [
          'Un lecteur adulte parcourt un texte informatif à environ 200 mots par minute à l’écran. Suivre le ratio phrases/paragraphes évite les blocs compacts fatigants sur smartphone.',
          'Consulter la liste des mots les plus fréquents aide à remplacer les termes vagues répétés par des formulations plus précises.',
        ],
        tip: 'Visez une moyenne de 15 à 22 mots par phrase dans vos guides pratiques et aérez les paragraphes longs.',
      },
    ],
    faqs: [
      {
        q: 'Pourquoi deux éditeurs peuvent-ils différer d’un ou deux mots ?',
        a: 'Certains outils séparent les mots composés à trait d’union ou les nombres isolés différemment. Le découpage Unicode par espaces reste la référence la plus stable sur le web.',
      },
      {
        q: 'Mon texte collé quitte-t-il mon navigateur ?',
        a: 'Jamais. Toute l’analyse s’effectue instantanément en JavaScript côté client sans aucune requête serveur.',
      },
    ],
  },
  {
    topicId: 'unit-conversion-precision',
    slug: 'unit-conversion-precision',
    toolId: 'unit-converter',
    relatedTools: ['image-compressor', 'word-counter'],
    relatedTopics: ['browser-image-compression', 'writing-readability-word-count'],
    publishedAt: '2026-12-11',
    updatedAt: '2026-12-16',
    readingTimeMinutes: 4,
    title: 'Éviter les erreurs entre unités métriques, impériales et données binaires',
    seoTitle: 'Guide précision des conversions d’unités | Adawati',
    seoDescription:
      'Comprenez la différence entre Go et Gio, les définitions exactes du système métrique et les décalages des échelles de température.',
    summary:
      'Les principes exacts derrière les conversions de longueur, masse, stockage informatique et température pour éliminer les erreurs d’arrondi.',
    keyTakeaways: [
      'Passez toujours par une unité pivot de haute précision (mètre, kilogramme, kelvin) plutôt que d’enchaîner des arrondis.',
      'Un disque vendu comme 500 Go (base 10) affiche environ 465 Gio (base 2) dans un système d’exploitation.',
      'Les échelles de température n’ont pas le même zéro : une multiplication seule sans décalage est fausse.',
    ],
    sections: [
      {
        id: 'metric-imperial-exact-factors',
        heading: 'Facteurs officiels plutôt qu’approximations rapides',
        paragraphs: [
          'Les unités impériales modernes sont légalement définies à partir du système international SI : 1 pouce vaut exactement 25,4 millimètres et 1 livre avoirdupois vaut exactement 0,45359237 kilogramme. Multiplier les miles par 1,6 introduit vite une dérive sensible.',
          'Adawati convertit d’abord chaque mesure vers une unité SI canonique avant de calculer l’unité cible, garantissant une parfaite réversibilité.',
        ],
      },
      {
        id: 'binary-vs-decimal-storage',
        heading: 'Pourquoi un disque de 500 Go affiche environ 465 Gio',
        paragraphs: [
          'Les fabricants de disques expriment la capacité en puissances de 1000 (1 Go = 1 000 000 000 octets), tandis que les systèmes d’exploitation mesurent historiquement en puissances de 1024 (1 Gio = 1 073 741 824 octets).',
          'Comparer ces valeurs dans la catégorie Données clarifie immédiatement les quotas cloud et limites d’envoi.',
        ],
        bullets: [
          '1 kilooctet (KB) = 1 000 octets contre 1 kibioctet (KiB) = 1 024 octets.',
          '1 gigaoctet (GB) = 1 000³ octets contre 1 gibioctet (GiB) = 1 024³ octets (~7,4 % de plus).',
          'Distinguez les Mbps (mégabits/s) des Mo/s (mégaoctets/s : divisez les Mbps par 8).',
        ],
      },
      {
        id: 'temperature-offsets',
        heading: 'Pourquoi les températures exigent un décalage additif',
        paragraphs: [
          'Zéro mètre équivaut à zéro pied, mais 0 °C correspond à 32 °F et à 273,15 K (le zéro absolu). Convertir 20 °C en Fahrenheit impose donc de multiplier par 9/5 puis d’ajouter 32 (68 °F).',
          'Les deux échelles se rejoignent d’ailleurs exactement à −40 °C = −40 °F.',
        ],
        tip: 'Cliquez sur le bouton d’inversion dans le convertisseur pour vérifier instantanément vos mesures culinaires ou techniques dans les deux sens.',
      },
    ],
    faqs: [
      {
        q: 'Quelle définition du gallon est appliquée ?',
        a: 'L’outil utilise le gallon liquide américain standard (3,785411784 litres) aux côtés des litres, millilitres et tasses.',
      },
      {
        q: 'Combien de décimales sont conservées ?',
        a: 'Les calculs internes s’effectuent en double précision et affichent proprement jusqu’à 7 décimales utiles sans zéros superflus.',
      },
    ],
  },
];
