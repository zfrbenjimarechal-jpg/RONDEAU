"use strict";
// Contenu éditorial statique. Ne lire aucune fiche, commande ou donnée de compte.
// Les noms de page proviennent du routeur de l'administration.
const DocumentsRondeau = (() => {
  const groups = [],
    guides = [];
  function group(title, symbol) {
    groups.push({ title, symbol, list: [] });
  }
  function guide(id, title, description, target, steps, check, warning, keywords, shot, ...keys) {
    const group = groups.at(-1),
      record = {
        id,
        title,
        description,
        target,
        steps,
        check,
        warning,
        keywords,
        shot,
        keys,
        group,
        index: guides.length,
      };
    group.list.push(record);
    guides.push(record);
  }

  group("Premiers pas", "book");
  guide(
    "parcours",
    "Du projet à la boutique",
    "Un seul vêtement peut avoir trois éléments liés. Voici lequel ouvrir selon ce que vous voulez changer.",
    "atelier",
    [
      "Le projet Atelier garde la création|C’est le fichier de travail avec ses calques, sa coupe et son tissu. Cliquez sur **Enregistrer**. Pour le reprendre, sélectionnez-le dans **Vos projets partagés** puis cliquez sur **Ouvrir**. La sauvegarde seule ne met rien en vente.",
      "La fiche produit sert à vendre|Elle porte le prix, les photos, les tailles, les coloris, les quantités et la visibilité. Pour un nouvel article, utilisez **Préparer la fiche produit** une seule fois. Gardez la fiche en brouillon pendant les contrôles.",
      "La vitrine 3D montre le vêtement en volume|**Transférer en vitrine 3D** envoie la création vers une fiche que vous choisissez. Appliquez-la et enregistrez les réglages. La 3D ne remplace ni les photos fixes ni les stocks.",
      "Exemple pratique|Pour corriger un logo sur un article existant, ouvrez **Modifier dans l’Atelier**, puis **Actualiser le produit 3D**. Pour changer le prix du même article, allez dans **Produits** puis **Modifier**. Pour le mettre en avant sur l’accueil, utilisez **Pièce en vedette**.",
      "Dernier contrôle|Vérifiez les visuels fixes et la 3D séparément. Si une sortie est programmée, contrôlez son calendrier avant de sélectionner **Publier** dans Produits.",
    ],
    "Vous savez où modifier le dessin, où gérer la vente et où régler la vue interactive.",
    "Un projet et un article peuvent porter le même nom. Vérifiez le produit lié avant toute mise à jour.",
    "différence débutant projet fiche produit 3d étapes publier formation",
    "projets",
    "Projet modifiable",
    "Sauvegarde du projet",
    "Articles du catalogue",
  );
  guide(
    "navigation",
    "Se repérer dans la gestion",
    "Rejoignez le panneau depuis la boutique et retrouvez une rubrique selon votre mission.",
    "accueil",
    [
      "Entrer avec son compte|Ouvrez **Mon compte** dans la boutique et connectez-vous. Choisissez **Accéder à la gestion** si le bouton apparaît. En cas d’absence, vérifiez le compte utilisé avec un responsable.",
      "Lire le tableau de bord|Repérez les articles publiés, les brouillons, les niveaux de stock et les indicateurs disponibles. Les encaissements marqués **test** servent aux essais.",
      "Choisir sa tâche|Ouvrez **Atelier** pour dessiner, **Produits** pour gérer une fiche ou **Stocks** pour rectifier des quantités. Sur petit écran, dépliez d’abord le bouton **Menu** en haut.",
      "Consulter une consigne|Dans **Documents**, tapez un mot ou utilisez le sommaire. Les liens directs sont proposés seulement pour les rubriques de votre menu.",
      "Quitter la gestion|**Retour à la boutique** conserve votre session. Sur un poste partagé, utilisez **Se déconnecter** à côté de votre identité avant de partir.",
    ],
    "Votre identité et les rubriques accessibles correspondent bien à votre mission.",
    "Si l’accès est refusé, ne demandez jamais à un collègue de prêter sa session.",
    "connexion compte login menu accueil profil déconnexion",
    "tableau",
    "Résumé des produits",
    "Encaissements sur 30 jours",
  );
  guide(
    "projets",
    "Retrouver et partager un projet",
    "Retrouvez les calques d’origine, conservez une copie ou reprenez un travail interrompu.",
    "atelier",
    [
      "Vérifier le contexte|Dans le panneau connecté, repérez **Vos projets partagés**. La démo affiche **Mes projets locaux** et garde ses essais dans le navigateur utilisé.",
      "Ouvrir la bonne version|Sélectionnez le projet et cliquez sur **Ouvrir**. Vérifiez le nom, les faces, le nombre de calques et la version. Si nécessaire, demandez à votre collègue de finir sa sauvegarde avant de reprendre.",
      "Garder une variante indépendante|Choisissez **Dupliquer** puis renommez la copie et cliquez sur **Enregistrer**. Cette copie démarre sans lien avec le produit d’origine.",
      "Traiter un brouillon local|Si **Reprendre** est proposé, vérifiez le nom et la date avant de continuer. Enregistrez la création récupérée. Le même navigateur peut être nécessaire pour la retrouver.",
      "Ranger un ancien projet|Vérifiez le projet sélectionné dans la liste avant **Archiver**. L’archivage le retire de la liste active. Pour masquer un article en vente, utilisez plutôt **Dépublier** dans Produits.",
    ],
    "Le projet figure dans la liste avec sa version. Un collègue autorisé peut le rouvrir après actualisation.",
    "Un clic sur **Nouveau** peut effacer le brouillon de secours. Préservez tout travail non enregistré avant de changer de projet.",
    "dupliquer ouvrir archiver partagé version enregistrer sauvegarde perdu brouillon récupérer",
    "projets",
    "Choisir un projet",
    "Enregistrer les calques",
    "Reprendre un article existant",
  );

  group("Atelier textile", "shirt");
  guide(
    "creer",
    "Créer un vêtement",
    "Préparez une première pièce modifiable avant de créer sa fiche commerciale.",
    "atelier",
    [
      "Partir d’une page vide|Vérifiez d’abord que l’article n’existe pas dans **Vêtements de la boutique**. Si votre travail précédent est sauvegardé, cliquez sur **Nouveau**.",
      "Identifier la pièce|Dans **La pièce**, renseignez **Nom du projet** avec un nom distinctif. Sous **Coupe**, choisissez le vêtement. Faites ce choix avant de placer les motifs.",
      "Définir l’aspect|Choisissez le tissu, son code HEX et les zones à différencier. Dans **Matière**, sélectionnez la texture. Contrôlez le contraste sur fond clair et sombre.",
      "Composer le marquage|Sélectionnez **Devant** ou **Dos**, puis **+ Texte**, **+ Logo RONDEAU** ou **+ Image**. Passez sur chaque manche si la coupe le permet. Déplacez le visuel en le faisant glisser sur le vêtement.",
      "Vérifier et conserver|Passez en **3D**, tournez la pièce et revenez en **2D** pour les retouches. Cliquez sur **Enregistrer**. Attendez l’affichage d’un numéro de version avant de préparer la fiche produit.",
    ],
    "La coupe, les deux faces et les manches sont vérifiées. La création est enregistrée et reste modifiable.",
    "Pour modifier un modèle déjà vendu, ouvrez **Modifier dans l’Atelier** afin de conserver sa fiche.",
    "nouveau tee shirt t-shirt sweat hoodie jogging short oversize logo vêtement",
    "creation",
    "Sélection de la coupe",
    "Modes 2D et 3D",
    "Ajout d’un texte",
  );
  guide(
    "vues",
    "Passer de la 2D à la 3D",
    "Réglez un motif à plat et contrôlez sa position sur le vêtement en volume.",
    "atelier",
    [
      "Choisir une face|En **2D**, sélectionnez **Devant**, **Dos** ou une manche disponible. Les côtés sont ceux de la personne qui porte la pièce. Utilisez **Grille 5 cm** comme repère.",
      "Placer un motif|Faites glisser le visuel lui-même pour le déplacer. Utilisez les poignées pour la taille et la rotation, ou renseignez **Largeur**, **Position X** et **Position Y** pour plus de précision.",
      "Examiner la coupe|Cliquez sur **3D** et faites glisser une zone libre du fond pour tourner la caméra. Faites défiler la molette ou pincez pour zoomer. Utilisez **Déplacer** pour décaler la vue.",
      "Inspecter les finitions|Cliquez sur **Rotation** pour observer la pièce sous plusieurs angles. Utilisez **Recentrer** pour revenir au cadrage initial. Vérifiez les raccords aux épaules et sous les manches.",
      "Contrôler le rendu|Ajustez **Lumière**, **Orientation**, **Contraste** et **Intensité**. Pour distinguer un relief du dessin, comparez deux éclairages sans déplacer le calque.",
    ],
    "Le même motif reste sur la même face lors du passage entre les deux vues.",
    "Si seule la maquette simplifiée est disponible, contrôlez le volume sur un poste compatible avant validation.",
    "tourner zoom rotation caméra 360 souris molette déplacement mesure position",
    "volume",
    "Vue en volume",
    "Sélection de la face",
  );
  guide(
    "matiere",
    "Régler les couleurs et les matières",
    "Définissez la teinte principale et les finitions de chaque zone.",
    "atelier",
    [
      "Définir la teinte|Cliquez sur **Tissu** ou collez une valeur à six chiffres dans **Code HEX**. Par exemple, #CBC3B4 donne un beige. Vérifiez la pastille obtenue.",
      "Distinguer les zones|Selon la coupe, modifiez les manches, le col, la capuche, la ceinture, les bords-côtes ou le cordon. Pour revenir à une couleur unie, choisissez **Tout assortir au tissu**.",
      "Choisir la matière|Dépliez **Matière** et choisissez le tissu. Comparez par exemple Jersey et Molleton. Réglez **Chiné** puis **Délavage** progressivement.",
      "Comparer et sauvegarder|Examinez la pièce de face et de dos en lumière douce. Vérifiez le nom du coloris et cliquez sur **Enregistrer**. Contrôlez aussi la couleur de la pastille dans la fiche commerciale.",
    ],
    "Le contraste et les zones de couleur sont cohérents sur toutes les faces.",
    "La couleur à l’écran dépend de la lumière. Faites valider un échantillon avant fabrication.",
    "changer modifier teinte hex tissu couleur col manche chiné molleton coton code jersey pigment personnaliser",
    "matiere",
    "Code couleur",
    "Réunifier les zones",
    "Texture du tissu",
  );
  guide(
    "calques",
    "Composer les motifs et les calques",
    "Modifiez un texte, une image ou un logo sans déplacer les autres éléments.",
    "atelier",
    [
      "Choisir le bon calque|Sélectionnez la face puis la ligne du visuel. Pour le retrouver plus facilement, renseignez **Nom du calque**. **Afficher** et **Libérer** rendent un calque masqué ou verrouillé à nouveau utilisable.",
      "Adapter le contenu|Pour un texte, réglez **Police** et **Encre**. Pour une image, testez **Retirer le fond uni** et ajustez la tolérance. **Une seule encre** permet de la teinter.",
      "Positionner et superposer|Choisissez un **Placement**, ajustez la largeur et les axes en centimètres, puis la rotation. **Avancer** et **Reculer** changent l’ordre des visuels. **Copier sur l’autre face** crée une seconde occurrence.",
      "Choisir la finition|Réglez **Technique** sur le calque. Impression, broderie, flocage, encre gonflante et vinyle brillant ont des rendus différents. **Par défaut** suit la technique générale.",
      "Sécuriser le placement|Vérifiez l’opacité et la répétition. Verrouillez les éléments validés puis enregistrez. Pour corriger le dernier geste, utilisez **Annuler** ou **Rétablir**.",
    ],
    "Tous les éléments à produire sont visibles, correctement ordonnés et placés sur la bonne face.",
    "La limite est de 24 calques par face. Réduisez les images lourdes en conservant les originaux séparément.",
    "broderie logo impression flocage créer image importer verrouiller supprimer texte police",
    "calques",
    "Calque sélectionné",
    "Technique par élément",
    "Largeur du motif",
  );
  guide(
    "exports",
    "Exporter un visuel ou une fiche technique",
    "Choisissez le fichier selon son destinataire, du catalogue à l’atelier de fabrication.",
    "atelier",
    [
      "Préparer chaque face|Enregistrez votre projet. Vérifiez les calques visibles, les dimensions et les notes sous **Fabrication**. Masquez les essais inutiles.",
      "Obtenir une présentation|Dans **Les exports**, sélectionnez une vue ou **Planche 4 vues**, puis la définition. Cochez **Fond transparent** si nécessaire et choisissez **Exporter l’image**.",
      "Isoler un marquage|Sélectionnez la face voulue. **Motif transparent** produit un visuel sans vêtement. **Fichier d’impression 300 dpi** recadre le marquage à l’échelle. Recommencez sur chaque face utile.",
      "Préparer la fiche technique|Choisissez **Fiche PDF / Imprimer**, vérifiez l’aperçu et utilisez la destination PDF de votre navigateur. Comparez les mesures et la liste des calques au projet.",
    ],
    "Ouvrez les fichiers téléchargés. Vérifiez le cadrage, le fond, les dimensions et le nombre de faces.",
    "Les exports textiles simulent les finitions. Ils ne pilotent pas une brodeuse. Un très grand motif peut réduire la résolution effective, signalée à l’export.",
    "png pdf imprimer impression dpi télécharger image planche technique",
    "exports",
    "Vue à exporter",
    "Fichier à taille réelle",
  );

  group("Catalogue et stocks", "box");
  guide(
    "fiche",
    "Préparer une fiche produit",
    "Créez un article commercial à partir de l’Atelier ou directement dans Produits.",
    "produits",
    [
      "Écarter un doublon|Recherchez le nom dans **Produits**, y compris dans **Brouillons**. S’il existe, choisissez **Modifier**. Sinon, vérifiez que la catégorie existe dans **Collections**.",
      "Créer la fiche|Depuis le projet enregistré, cliquez sur **Préparer la fiche produit**. Les images générées sont jointes au formulaire. Pour saisir une pièce sans projet, choisissez **Ajouter un produit** dans Produits.",
      "Compléter les informations|Renseignez le nom, la catégorie, le **Prix TTC (€)** et la description. Le prix promotionnel éventuel doit être inférieur au prix normal. Ajoutez matière et entretien.",
      "Configurer les variantes|Pour chaque couleur, contrôlez son nom, son code HEX, ses quantités par taille et ses photos. Utilisez **Ajouter une couleur** si nécessaire. Choisissez la couleur principale.",
      "Contrôler avant la mise en vente|Cliquez sur **Aperçu**. Laissez **Publier dans la boutique** décoché, puis cliquez sur **Enregistrer**. Recherchez la fiche dans **Brouillons** et contrôlez aussi le projet partagé.",
    ],
    "Une seule fiche existe. À partir de l’Atelier, l’application tente aussi d’enregistrer le projet lié après la création de la fiche.",
    "Si la fiche est enregistrée mais pas le projet, retournez dans l’Atelier et cliquez sur **Enregistrer**. Ne recréez pas la fiche.",
    "changer modifier fiche commerciale produit prix ttc description créer brouillon ajout",
    "fiche",
    "Nom de l’article",
    "Prix de vente",
    "Ajout d’une couleur",
  );
  guide(
    "photos",
    "Mettre à jour les photos et variantes",
    "Ajustez une galerie ou un coloris sur la fiche commerciale existante.",
    "produits",
    [
      "Ouvrir la fiche|Choisissez **Produits** puis **Modifier**. Sélectionnez l’onglet du bon coloris. Pour une nouvelle couleur, utilisez **Ajouter une couleur**, puis attribuez-lui un nom distinct et son code HEX.",
      "Vérifier les tailles|Renseignez les quantités de ce coloris. Si une taille manque, entrez-la dans **Autre taille** puis utilisez **Ajouter la taille**. Vérifiez la couleur marquée principale.",
      "Préparer les photos|Pour chaque couleur, déposez les fichiers JPG, PNG ou WEBP, jusqu’à 5 Mo par image. Pour remplacer un cliché, utilisez **Remplacer** sur sa vignette. **Recadrer** ouvre un cadre 3:4. Réglez le zoom, déplacez la photo et choisissez **Appliquer**.",
      "Organiser la galerie|Utilisez **Choisir comme principale** sur la vignette à afficher en premier. Les flèches changent l’ordre. **Définir comme principale** dans les couleurs change le coloris par défaut du produit.",
      "Contrôler le résultat|Utilisez **Aperçu**, puis **Enregistrer**. Comparez les photos à la 3D de chaque coloris. Si le dessin a changé, exportez les nouvelles vues depuis l’Atelier et remplacez les anciennes.",
    ],
    "La première photo représente le bon coloris. Chaque variante affiche ses propres photos et tailles.",
    "Un recadrage produit une copie JPEG de 900 × 1 200 pixels. Gardez aussi le fichier source.",
    "remplacer modifier ajouter changer galerie recadrer jpg png photo principale variantes taille ajouter image miniature",
    "photos",
    "Première image",
    "Recadrer",
    "Choisir comme principale",
  );
  guide(
    "modifier",
    "Modifier sans créer de doublon",
    "Corrigez la 3D d’un article déjà proposé tout en gardant ses références commerciales.",
    "produits",
    [
      "Ouvrir l’article existant|Sur sa carte dans **Produits**, choisissez **Modifier dans l’Atelier**. Vous pouvez aussi sélectionner l’article dans **Vêtements de la boutique**. Lisez le bandeau **Produit existant** avant de continuer.",
      "Identifier la source|Le projet lié permet de reprendre ses calques. Un ancien rendu peut être aplati par face et par technique. Si seules des photos existent, reprenez le motif original avant d’actualiser.",
      "Corriger les éléments|Vérifiez le coloris, modifiez les calques souhaités et contrôlez les deux faces. Cliquez sur **Enregistrer** pour conserver le travail sans changer le rendu public à cette étape.",
      "Actualiser le même produit|Cliquez sur **Actualiser le produit 3D**. Relisez le nom et les effets sur les variantes. Si vous êtes autorisé à mettre à jour ce produit, confirmez avec **Actualiser**.",
      "Vérifier la fiche commerciale|Comparez les images fixes au volume. Si elles sont devenues obsolètes, retournez dans **Produits** puis **Modifier** et remplacez les photos concernées.",
    ],
    "Le même article présente la nouvelle 3D. Ses photos, son prix et ses quantités restent inchangés tant que vous ne les éditez pas.",
    "**Créer une autre fiche produit** prépare un article distinct. **Actualiser** peut modifier immédiatement la vue des clients sur un article en ligne.",
    "modifier dans l atelier doublon actualiser produit 3d existant motifs origine mise à jour",
    "modifier",
    "Mise à jour de la fiche liée",
  );
  guide(
    "publier",
    "Publier ou retirer un article",
    "Rendez une fiche visible au bon moment, ou masquez-la temporairement.",
    "produits",
    [
      "Relire la fiche|Filtrez **Brouillons** et ouvrez **Modifier**. Comparez photos, nom, prix, tailles, couleurs et stocks à la pièce validée. Utilisez **Aperçu** puis fermez ou enregistrez le formulaire.",
      "Contrôler le calendrier|Dans **Drops**, vérifiez si une collection datée contient la pièce. Une collection programmée fermée, inactive ou pas encore ouverte peut bloquer son affichage.",
      "Publier avec accord|Dans **Produits**, utilisez l’icône **Publier** de la fiche et confirmez le nom. Le formulaire propose également **Publier dans la boutique** à l’enregistrement.",
      "Vérifier le résultat|Retrouvez le statut **En ligne** puis ouvrez **Retour à la boutique**. Contrôlez l’article comme un client et testez chaque coloris proposé.",
      "Masquer temporairement|Dans **Produits**, choisissez **Dépublier** et confirmez. La fiche revient dans les brouillons. En cas de mise à la corbeille accidentelle, vérifiez **Corbeille** puis **Restaurer**.",
    ],
    "Après actualisation, le statut dans Produits et la visibilité permise par le calendrier concordent.",
    "L’icône de corbeille retire la fiche du catalogue actif. Pour une pause, utilisez **Dépublier**.",
    "dépublication publication publier dépublier retirer masquer visibilité en ligne brouillon suppression corbeille restaurer",
    "catalogue",
    "Retoucher le vêtement",
    "Publier ou dépublier",
  );
  guide(
    "stocks",
    "Ajuster les stocks par taille et couleur",
    "Reportez un inventaire réel sur la bonne variante.",
    "stocks",
    [
      "Trouver l’article|Ouvrez **Stocks**, recherchez le nom ou la couleur. Au besoin, filtrez **Stock faible** ou **Rupture** et vérifiez la catégorie.",
      "Lire la matrice|Chaque ligne correspond à une couleur, chaque colonne à une taille. Comparez les cellules au comptage physique disponible. Un total positif peut masquer une taille épuisée.",
      "Corriger les quantités|Cliquez sur **Ajuster**. Saisissez les nouvelles quantités disponibles, et non le nombre à ajouter. Par exemple, pour passer de deux à cinq, entrez 5.",
      "Distinguer absence et rupture|Une taille proposée mais épuisée reçoit **0**. Pour créer ou retirer une taille, faites modifier la fiche dans **Produits**. Un champ vide dans cette fiche signifie que la taille n’est pas proposée.",
      "Vérifier le nouveau total|Contrôlez chaque ligne avant **Enregistrer** puis relisez la matrice. Si un autre membre vient de modifier l’article, recomptez avant de soumettre une correction.",
    ],
    "Chaque quantité correspond à la bonne combinaison couleur et taille. Le total de l’article est cohérent.",
    "Un mouvement de commande peut changer la disponibilité entre deux lectures. Ne recopiez pas un ancien total sans vérifier.",
    "changer modifier corriger quantité inventaire réassort zéro taille rupture couleur stock faible ajuster",
    "stocks",
    "Disponibilité par variante",
    "Ouvrir la saisie des quantités",
  );

  group("Vitrine et lancements", "layers");
  guide(
    "transfert",
    "Transférer une création en 3D",
    "Associez le rendu de l’Atelier à une fiche existante, même en brouillon.",
    "atelier",
    [
      "Préparer les deux éléments|Vérifiez que la fiche existe dans **Produits**. Ouvrez la création correspondante dans **Atelier**. Vérifiez le nom du projet, les manches, le devant et le dos.",
      "Envoyer le projet|Sous **La boutique**, cliquez sur **Transférer en vitrine 3D**. Le projet est sauvegardé avant le passage en vitrine. Si le vêtement est uni, vérifiez que l’absence de visuel est volontaire.",
      "Associer la bonne fiche|Dans **Article à régler**, sélectionnez le nom exact du produit. Le bloc **Depuis l’Atelier** identifie la création reçue. Cliquez sur **Appliquer à cette fiche**.",
      "Contrôler le rendu|Vérifiez **Activer la 3D sur cette fiche** puis **Variante à prévisualiser**. Choisissez un tissu fixe ou un tissu selon la variante. Contrôlez les motifs de chaque face.",
      "Finaliser|Cliquez sur **Enregistrer les réglages** et attendez la confirmation. Si la fiche est en brouillon, elle reste masquée. Si elle est en ligne, ouvrez la fiche publique et vérifiez la vue 3D.",
    ],
    "Vous avez enregistré le rendu sur la bonne fiche. Le choix du vêtement en vedette sur l’accueil est indépendant.",
    "**Appliquer à cette fiche** prépare l’association. Quitter avant **Enregistrer les réglages** peut perdre les réglages de la vitrine.",
    "mettre envoyer passer transférer transfert vitrine 3d associer appliquer publier vêtement projet relier",
    "transfert",
    "Article destinataire",
    "Appliquer le volume",
    "Contrôle de l’activation",
  );
  guide(
    "vedette",
    "Choisir la pièce en vedette",
    "Réglez séparément le vêtement d’accueil et la 3D de chaque fiche.",
    "scene",
    [
      "Sélectionner la fiche|Dans **Vitrine 3D**, choisissez **Article à régler**. Vérifiez **Activer la 3D sur cette fiche**, le coloris et l’imprimé. Une variante à prévisualiser sert à examiner le rendu.",
      "Définir l’accueil|Sous **Accueil et animations**, sélectionnez le vêtement dans **Pièce en vedette**. **Automatique** laisse le site choisir. Changer l’article à régler seul ne modifie pas cette sélection.",
      "Configurer les animations|Vérifiez **Rotation automatique et entrées animées** et **Transition au pinceau**. Ces réglages concernent la vitrine. Les préférences de réduction des animations peuvent limiter le mouvement.",
      "Valider et contrôler|Cliquez sur **Enregistrer les réglages**. Ouvrez la boutique, vérifiez l’accueil puis la fiche. Si une autre pièce s’affiche, contrôlez la publication, la période du drop et l’activation de la 3D.",
    ],
    "Un article visible avec la 3D activée est choisi en vedette, ou le sélecteur est volontairement sur Automatique.",
    "Une création de l’Atelier utilise un rendu par produit. Vérifiez tous les coloris avant de remplacer un imprimé d’origine.",
    "page accueil hero vedette tourne rotation automatique pinceau animations",
    "vedette",
    "Vêtement d’accueil",
    "Animation globale",
    "Sauvegarder la vitrine",
  );
  guide(
    "collections",
    "Classer les produits par collection",
    "Une catégorie sert à classer un produit. Une collection rassemble une sélection d’articles.",
    "collections",
    [
      "Créer une catégorie si nécessaire|Dans **Collections**, repérez **Catégories** puis cliquez sur **Créer**. Renseignez le nom et l’ordre. Enregistrez et sélectionnez cette catégorie dans la fiche de chaque article concerné.",
      "Composer la sélection|Cliquez sur **Créer une collection**, indiquez nom, ordre et description. Dans **Articles associés**, cochez les produits souhaités. Laissez les dates vides pour une collection permanente.",
      "Choisir sa présentation|Ajoutez une **Image de présentation** si nécessaire. Vérifiez **Accès direct dans la navigation**. Un emplacement principal occupé est indiqué dans la liste.",
      "Contrôler sa visibilité|Pour la rendre disponible, cochez **Activer la collection** avec accord. **Mettre à la une** est un choix distinct. Enregistrez puis vérifiez les articles associés et leur propre statut.",
    ],
    "La catégorie est disponible sur les fiches et la sélection de la collection est correcte.",
    "Des dates transforment la collection en lancement programmé et peuvent masquer ses produits partout dans la boutique.",
    "catégorie créer collection principale couverture image navigation menu",
    "collections",
    "Créer une collection",
    "Créer une catégorie",
  );
  guide(
    "drops",
    "Programmer un drop",
    "Planifiez la sortie d’une collection sans exposer ses articles avant l’heure.",
    "drops",
    [
      "Choisir la collection|Dans **Drops**, utilisez **Créer** ou **Configurer** pour une sélection existante. Préparez d’abord les fiches en brouillon.",
      "Régler la période|Vérifiez le fuseau horaire de l’appareil. Renseignez **Ouverture · heure locale** et, si nécessaire, une **Fermeture** ultérieure. Utilisez **Édition limitée** si cette mention est prévue.",
      "Relire la sélection|Contrôlez **Articles associés** et chaque fiche. Vérifiez les éventuelles autres collections datées des mêmes produits. Enregistrez le calendrier avant de publier les articles.",
      "Activer la sortie|Après validation, cochez **Activer la collection**, enregistrez et vérifiez la date affichée dans Drops. Publiez ensuite les fiches concernées en respectant le calendrier.",
      "Suivre l’ouverture|Avant la date, vérifiez l’annonce. À l’ouverture, contrôlez la disponibilité réelle des pièces et des variantes dans la boutique.",
    ],
    "La date et les articles correspondent au lancement. Les produits n’apparaissent pas en avance.",
    "Une collection datée inactive ou hors période peut masquer un article pourtant marqué En ligne, même s’il est dans une autre collection.",
    "lancement date heure programmer calendrier compte à rebours sortie édition limitée",
    "drops",
    "Horaires locaux",
    "Activation de la collection",
    "Articles associés",
  );
  guide(
    "promotion",
    "Configurer une promotion",
    "Réglez la réduction, son périmètre et ses limites avant activation.",
    "promotions",
    [
      "Choisir l’avantage|Dans **Promotions**, cliquez sur **Créer une promotion**. Donnez un nom interne. Choisissez **Pourcentage**, **Montant fixe** ou **Livraison offerte** et complétez le montant adapté.",
      "Délimiter l’offre|Spécifiez si nécessaire **Minimum panier (€)** et **Utilisations maximum**. Ciblez un produit ou une collection, jamais les deux à la fois.",
      "Saisir le code|Entrez de 3 à 32 lettres sans accent, chiffres, tirets ou tirets bas. Seul un pourcentage global simple sans seuil ni plafond peut être automatique sans code.",
      "Contrôler la période|Renseignez **Début** et **Fin** selon l’heure locale. Relisez la portée de l’offre puis activez **Activer la promotion** uniquement après validation et cliquez sur **Enregistrer**.",
      "Vérifier sans payer|Dans le panier, comparez le montant pour un article éligible et un autre hors offre. S’il existe un minimum, testez le seuil. Pour suspendre l’offre, modifiez-la et décochez son activation.",
    ],
    "Le montant final est celui attendu et le statut de la promotion correspond aux dates choisies.",
    "Une remise globale automatique peut toucher tout le catalogue. Contrôlez aussi les prix promotionnels déjà saisis sur les fiches.",
    "code promo remise pourcentage réduction livraison gratuite plafond panier",
    "promo",
    "Type de réduction",
    "Seuil du panier",
    "Code de l’offre",
  );

  group("Commandes et suivi", "truck");
  guide(
    "commandes",
    "Traiter une commande",
    "Suivez les étapes prévues, de la vérification du paiement à la livraison.",
    "commandes",
    [
      "Trouver le bon dossier|Dans **Commandes**, cherchez la référence. Utilisez les filtres par état puis dépliez la ligne. Comparez les articles, le total et l’historique à la demande.",
      "Vérifier le paiement|Une commande **En attente** ou en échec ne doit pas être expédiée. Pour une commande réelle, exigez une confirmation réelle du paiement selon les consignes du responsable. Un paiement d’essai ne justifie aucun envoi.",
      "Préparer les articles|Pour une commande confirmée **Payée**, passez à **En préparation**. Contrôlez nom, taille, couleur et quantité de chaque ligne, puis l’adresse avant fermeture du colis.",
      "Renseigner le suivi|Après remise au transporteur, saisissez **Transporteur** et **Suivi**. Vérifiez le numéro avant de passer à **Expédiée**. Marquez la commande **Livrée** uniquement après confirmation.",
      "Traiter une anomalie|Si le montant ou l’état est incohérent, suspendez le traitement et signalez la référence au responsable. **Préparer un remboursement test** affiche des informations et ne déclenche aucun versement.",
    ],
    "L’état et l’historique correspondent à la dernière étape réellement effectuée.",
    "Ne forcez jamais le passage à l’état suivant pour corriger une erreur ou simuler un paiement.",
    "statut paiement expédition suivi commande colis remboursement transporteur",
    "commande",
    "État de la commande",
    "Transporteur",
    "Numéro de suivi",
  );
  guide(
    "clients",
    "Consulter une demande client",
    "Retrouvez les commandes utiles et identifiez les demandes à transmettre.",
    "clients",
    [
      "Limiter la recherche au nécessaire|Dans **Clients**, utilisez le nom ou l’adresse e-mail communiquée sur le canal de contact autorisé. Écartez les homonymes sans divulguer d’autres dossiers.",
      "Vérifier la commande|Dépliez la ligne. Repérez la référence, la date et l’état. Pour consulter son suivi, cherchez cette référence dans **Commandes**.",
      "Respecter les préférences|Vérifiez la mention **Contact commercial**. Une demande sur une commande ne constitue pas un accord pour recevoir une promotion.",
      "Traiter une demande de suppression|Si une demande est signalée, transmettez-la au responsable. Utilisez **Marquer la demande comme prise en charge** seulement après sa prise en charge effective.",
    ],
    "La référence correspond au dossier demandé. Seules les informations utiles ont été consultées.",
    "Marquer une demande comme prise en charge n’efface pas le compte. Ne copiez jamais une fiche client dans un guide ou une messagerie publique.",
    "données suppression compte relation client confidentialité consentement coordonnées",
    "clients",
    "Recherche",
    "Préférence commerciale",
    "Commandes du compte",
  );
  guide(
    "livraison",
    "Configurer une zone de livraison",
    "Vérifiez les destinations et frais applicables avant de rendre un mode disponible.",
    "livraison",
    [
      "Vérifier les conditions validées|Dans **Livraison**, contrôlez les zones déjà actives. Préparez le nom du mode, les pays, les frais et les conditions approuvées par le responsable.",
      "Ajouter ou corriger la zone|Choisissez **Créer une zone** ou **Modifier**. Nommez le mode. Dans **Pays**, entrez les codes séparés par des virgules, par exemple FR, BE uniquement si ces destinations sont prévues.",
      "Saisir les conditions|Indiquez les **Frais (€)**. Renseignez **Gratuite dès (€)** uniquement pour un seuil validé. Laissez vide le délai estimé si aucune durée n’a été confirmée.",
      "Valider|Cochez **Activer** lorsque les conditions sont approuvées et cliquez sur **Enregistrer**. Vérifiez l’état affiché puis contrôlez les frais au panier pour une destination concernée, sans paiement.",
    ],
    "Les pays, les frais et l’éventuel seuil de gratuité correspondent à la grille approuvée.",
    "Sans zone active compatible avec le pays de livraison, le client ne peut pas finaliser la commande.",
    "frais livraison pays transport mode zone gratuité expédier tarif délai",
    "zone",
    "Codes pays",
    "Frais du mode",
    "Activation",
  );
  guide(
    "statistiques",
    "Lire les statistiques et exporter",
    "Comparez encaissements, commandes et visites sur une même période.",
    "ventes",
    [
      "Choisir l’intervalle|Dans **Statistiques**, choisissez **7 jours**, **30 jours** ou **90 jours**. Notez la période avant de comparer deux relevés.",
      "Distinguer les dates|Les commandes créées sont comptées à leur date de création. Le chiffre d’affaires net affiché se fonde sur la date de paiement, livraison comprise et remboursements déduits. Le graphique utilise l’heure de Paris.",
      "Examiner la tendance|Survolez ou sélectionnez un point pour afficher son détail. Comparez les pièces les plus vendues et les commandes par état. Les pages vues avec accord ne couvrent que les visites comptabilisées.",
      "Exporter si nécessaire|Utilisez **Exporter les commandes CSV**. Le fichier porte sur les commandes créées dans la période et inclut leur statut. Contrôlez les dates, les remboursements et l’unité avant toute analyse.",
    ],
    "Le relevé indique la période et distingue les commandes créées des paiements reçus.",
    "Les indicateurs marqués test ne représentent pas des recettes commerciales réelles. Conservez les exports dans un espace autorisé.",
    "ventes chiffre affaires ca panier moyen indicateurs graphique csv fréquentation statistiques",
    "stats",
    "Période étudiée",
    "Export des commandes",
    "Détail du jour",
  );

  group("Gestion et assistance", "shield");
  guide(
    "boutique",
    "Personnaliser la boutique",
    "Adaptez les textes, le logo et les bannières avec les visuels approuvés.",
    "boutique",
    [
      "Définir l’accueil|Dans **Personnalisation**, cliquez sur **Modifier** sous **Accueil**. Relisez le titre, le sous-titre, le bouton et sa destination. Vérifiez les options d’affichage puis enregistrez.",
      "Préparer les visuels|Dans **Logo et bannières**, sélectionnez les fichiers validés. Contrôlez que chaque aperçu correspond au bon emplacement. Pour garder le logo actuel, laissez son champ et sa case de réinitialisation intacts.",
      "Mettre à jour les textes|Dans **Annonce et pied de page**, relisez les dates, l’orthographe et les conditions éventuelles. Enregistrez chaque formulaire séparément.",
      "Vérifier les pages|Utilisez **Retour à la boutique**. Vérifiez le cadrage sur écran large et sur téléphone, puis la destination du bouton. Pour le vêtement animé de l’accueil, utilisez **Vitrine 3D**.",
    ],
    "La page d’accueil affiche les contenus attendus et les liens ouvrent les bonnes destinations.",
    "Ces changements peuvent être visibles immédiatement. Préparez les textes et les fichiers validés avant d’enregistrer.",
    "personnalisation apparence site logo bannière annonce pied de page accueil",
    "accueil",
    "Textes et destination",
    "Logo et bannières",
    "Annonce et pied de page",
  );
  guide(
    "securite",
    "Protéger les accès et les données",
    "Gardez la maîtrise de votre session et limitez l’exposition des informations.",
    "activite",
    [
      "Utiliser son propre accès|Vérifiez votre identité en bas du menu sur ordinateur. Utilisez exclusivement votre compte autorisé. Une rubrique absente peut dépendre de vos droits. Demandez au responsable avant de poursuivre.",
      "Limiter les copies|Consultez seulement les informations nécessaires à la tâche. Ne partagez jamais mots de passe, liens de connexion ou captures contenant des données clients. Utilisez des exemples fictifs pour la formation.",
      "Vérifier une action|Dans **Historique**, rapprochez l’heure et le nom de l’action de l’objet concerné. Si une opération est inattendue, notez les éléments utiles et contactez le responsable. L’historique ne permet pas de restaurer un état antérieur.",
      "Terminer le travail|Sauvegardez vos projets puis utilisez **Se déconnecter** à côté de votre identité. Vérifiez que le panneau est fermé et qu’aucun export client ne reste sur un poste partagé.",
    ],
    "La session est fermée et les fichiers sensibles restent dans les espaces autorisés.",
    "Les ressources statiques d’un site peuvent être téléchargées indépendamment de son menu. N’ajoutez aucun secret au manuel.",
    "confidentialité mot de passe déconnexion droits équipe personnel rôle gestionnaire accès historique",
    "navigation",
    "Revenir au tableau de bord",
    "Retrouver les procédures",
  );
  guide(
    "aide",
    "Résoudre les erreurs courantes",
    "Retrouvez votre travail avant de recommencer ou de créer un second article.",
    "produits",
    [
      "« Actualisez avant de modifier cette version »|La révision affichée ne correspond plus à celle enregistrée. Gardez la fenêtre ouverte. Conservez vos textes et visuels localement, puis vérifiez l’article dans un autre onglet. Une fois le travail préservé, actualisez et repartez de la dernière fiche.",
      "Projet introuvable|Vérifiez le compte et le navigateur. Comparez **Vos projets partagés** et **Vêtements de la boutique**. Si **Reprendre** est proposé, examinez le brouillon avant de créer une autre pièce. Les photos seules ne restituent pas les calques.",
      "Produit invisible|Dans **Produits**, rétablissez le filtre **Tous**, retirez la recherche et vérifiez **Brouillons** puis **Corbeille**. Contrôlez aussi les dates et l’activation des collections liées.",
      "Mauvais article en 3D|Vérifiez séparément **Article à régler** et **Pièce en vedette**. Contrôlez l’activation 3D et l’enregistrement des réglages. Si l’aperçu reste local uniquement, signalez-le au responsable.",
      "Erreur persistante|Notez l’heure, l’action, le message exact et la page. Masquez les données sensibles. Après avoir préservé votre travail, vérifiez l’affichage en navigation privée sans recréer de produit.",
    ],
    "Vous avez identifié la dernière version réellement sauvegardée ou transmis un signalement précis au responsable.",
    "Ne videz pas les données du navigateur avant récupération du brouillon. Une seconde fiche ne corrige pas un conflit de version.",
    "dépannage conflit erreur P0001 actualiser actualisez version absent manquant perdu doublon introuvable ne marche pas",
    "filtres",
    "Contrôler les brouillons",
    "Recherche par produit",
    "Vue tableau",
  );

  group("Lookbook", "layers");
  guide("lookbook","Publier un look interactif","Reliez les vêtements d’une photographie aux fiches existantes.","lookbook",[
    "Préparer la photo|Ouvrez **Lookbook** puis **Nouvelle photo**. Importez un JPG, PNG ou WebP de 20 Mo maximum. Donnez un titre descriptif et ajoutez votre légende.",
    "Composer la série|Dans **Ordre**, saisissez par exemple 10, 20 puis 30. Les deux premiers looks visibles apparaissent sur l’accueil. Pour intercaler une photo, utilisez 15.",
    "Identifier une pièce|Choisissez un **Article à placer** et touchez le vêtement sur la photo. Autre possibilité, cliquez sur **Ajouter au centre** et déplacez le point avec les flèches. Répétez pour chaque article, jusqu’à 12 points.",
    "Ajuster les repères|Faites glisser chaque point. Pour changer de produit, cliquez sur **Retirer** puis placez le bon article. Vérifiez tous les points après un changement de photo.",
    "Tester puis publier|Cliquez sur **Prévisualiser** et touchez chaque point pour lire son nom. Cliquez sur **Fermer**. Laissez **Publier dans la boutique** décoché pour un brouillon ou cochez pour publier. Cliquez sur **Enregistrer**.",
    "Mettre à jour|Sélectionnez le titre dans la liste et modifiez le contenu. Pour masquer la photo, décochez la publication puis enregistrez. **Supprimer** retire définitivement cette photo sans effacer les fiches. Si la version a changé, actualisez et reprenez les modifications."
  ],"Dans la boutique, vérifiez les prix, les couleurs et les liens. Un article masqué rend la photo associée invisible. La vue 3D dépend de la configuration de la fiche.",
  "Utilisez uniquement des images autorisées. Éloignez les points des bords et les uns des autres. Enregistrez avant de quitter la rubrique.",
  "lookbook photographie point repère interactif publier position légende",null);

  const paths = {
    book: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
    shirt: "M9 3 3 6 1 11l5 2v8h12v-8l5-2-2-5-6-3a3 3 0 0 1-6 0Z M6 13V9m12 4V9",
    box: "m12 2 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4",
    cube: "M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5M12 12v10",
    layers: "m12 2 10 5-10 5L2 7z M2 12l10 5 10-5M2 17l10 5 10-5",
    truck:
      "M7 18h7V5H2v13h1m11-10h4l4 5v5h-2m-6 0h2M14 13h8M7 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm13 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
    shield: "M12 2 4 5v6c0 5 3 8 8 11 5-3 8-6 8-11V5z M8.5 11.5l2.5 2.5 4.5-5",
    arrow: "M4 12h16m-6-6 6 6-6 6",
    back: "M20 12H4m6-6-6 6 6 6",
    next: "M9 6l6 6-6 6",
    search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5",
    print: "M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6zM18 11.5h1",
    link: "M5 19 19 5M6 5h13v13",
    list: "M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2",
    alert: "M12 3 1.8 21h20.4z M12 9v5m0 3v.2",
    ok: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM7.5 12l3 3 6-6",
    close: "M6 6l12 12M18 6 6 18",
    zoom: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
    file: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3",
  };
  const pict = (id) =>
    `<svg class="rd-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`;
  const format = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const href = (id) => "#documents?guide=" + id;
  const number = (n) => String(n + 1).padStart(2, "0");
  const current = () =>
    guides.find((g) => g.id === new URLSearchParams(location.hash.split("?")[1]).get("guide"));
  const word = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/œ/g, "oe")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const skip = new Set(
    "dans des du les aux de mon mes ma le la en pour un une et ou sur comment je a est se son sa vos votre notre faire avec d l j qu au puis peux".split(
      " ",
    ),
  );
  const index = guides.map((g) => {
    const title = word(g.title),
      tags = word(g.keywords + " " + g.group.title + " " + g.description),
      body = word([...g.steps, g.warning, g.check, ...g.keys].join(" "));
    return { g, title, tags, body, terms: [...new Set((title + " " + tags + " " + body).split(" "))] };
  });
  // Un caractère manquant, en trop, remplacé ou interverti dans un mot long.
  function proche(a, b) {
    if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
    if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
    return (
      a.slice(i + 1) === b.slice(i + 1) ||
      (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
    );
  }
  function search(s) {
    const query = word(s);
    if (!query) return [];
    const words = query.split(" ").filter((k) => !skip.has(k));
    if (!words.length) words.push(query);
    const hits = [];
    for (const { g, title, tags, body, terms } of index) {
      let score = title.includes(query) ? 40 : 0;
      for (let k of words) {
        if (k.length > 4 && k.endsWith("s")) k = k.slice(0, -1);
        const value = title.includes(k)
          ? 12
          : tags.includes(k)
            ? 7
            : body.includes(k)
              ? 4
              : terms.some((x) => proche(k, x))
                ? 1
                : 0;
        if (!value) {
          score = 0;
          break;
        }
        score += value;
      }
      if (score) hits.push({ g, score });
    }
    return hits.sort((a, b) => b.score - a.score).map((x) => x.g);
  }
  const action = (act, title, ico, cls = "") =>
    `<button type="button" class="rd-btn ${cls}" data-rd="${act}">${pict(ico)}${title}</button>`;
  const searchBox = () =>
    `<div class="rd-find" role="search">${pict("search")}<input type="search" id="rd-search" maxlength="96" placeholder="Rechercher une procédure…" aria-label="Rechercher dans les guides" autocomplete="off" aria-controls="rd-results" aria-keyshortcuts="/"><kbd aria-hidden="true">/</kbd><button hidden type="button" data-rd="clear" aria-label="Effacer la recherche">${pict("close")}</button></div>`;
  const results = () =>
    `<div id="rd-results" hidden></div><span class="rd-sr" id="rd-count" role="status"></span>`;
  const direct = (g, allowed) =>
    allowed.includes(g.target)
      ? `<a class="rd-btn rd-solid" href="#${g.target}">Ouvrir · ${esc(labels[g.target])}${pict("link")}</a>`
      : "";
  const path = [
    ["creer", "Projet Atelier", "Dessiner et garder les calques", "shirt"],
    ["fiche", "Fiche produit", "Gérer les photos, le prix et le stock", "file"],
    ["transfert", "Vitrine 3D", "Associer le rendu interactif", "cube"],
  ];
  const listLinks = (group, g) =>
    group.list
      .map(
        (x) =>
          `<a href="${href(x.id)}" ${x === g ? 'aria-current="page"' : ""}><span>${esc(x.title)}</span>${pict("next")}</a>`,
      )
      .join("");
  function home() {
    return `<div class="rd-cover">
      <div class="rd-eyebrow">${pict("book")} Manuel de l’équipe</div>
      <h1 tabindex="-1">Centre de formation</h1>
      ${searchBox()}
    </div>${results()}
    <div id="rd-library">
      <div class="rd-line"><h2>Du projet à la boutique</h2><a href="${href("parcours")}" class="rd-text">Voir le parcours ${pict("arrow")}</a></div>
      <div class="rd-flow">${path
        .map(
          ([id, title, desc, symbol], i) => `<a href="${href(id)}">
        <span class="rd-stepIcon">${pict(symbol)}</span><span class="rd-flowText"><strong>${title}</strong><span>${desc}</span></span>${pict(i === 2 ? "link" : "arrow")}</a>`,
        )
        .join("")}</div>
      <div class="rd-line rd-lineAll"><h2>Tous les guides <span>${guides.length}</span></h2>${action("all", "Imprimer le manuel", "print")}</div>
      <div class="rd-grid">${groups
        .map(
          (c, i) => `<section class="rd-card" aria-labelledby="rd-cat-${i}">
        <div class="rd-cardTitle">${pict(c.symbol)}<h3 id="rd-cat-${i}">${c.title}</h3><span>${c.list.length}</span></div>${listLinks(c)}
      </section>`,
        )
        .join("")}</div>
      <p class="rd-foot">Les captures utilisent des données fictives. Ouvrez une procédure pour l’imprimer ou l’enregistrer en PDF.</p>
    </div>`;
  }
  const portrait = new Set([
    "calques",
    "matiere",
    "volume",
    "navigation",
    "catalogue",
    "drops",
    "promo",
    "exports",
  ]);
  function figure(g, paper) {
    if (!g.shot) return "";
    const pic = `<img src="images/manuel/${g.shot}.webp" alt="${esc(g.title)}. ${esc(g.keys.map((k, i) => "Repère " + (i + 1) + " · " + k).join(". "))}">`;
    return `<figure class="rd-fig ${portrait.has(g.shot) ? "rd-tall" : ""}">
       ${paper ? pic : `<button class="rd-shot" data-rd="zoom" type="button" aria-label="Agrandir la capture annotée">${pic}<span>${pict("zoom")}</span></button>`}
       <figcaption>${g.keys.map((k, i) => `<span><b>${i + 1}</b> ${esc(k)}</span>`).join("")}</figcaption></figure>`;
  }
  function article(g, allowed, paper = false) {
    const steps = g.steps
      .map((s) => {
        const [title, text] = s.split("|");
        return `<li><h3>${esc(title)}</h3><p>${format(text)}</p></li>`;
      })
      .join("");
    return `<article class="rd-article">
      <div class="rd-kicker">${pict(g.group.symbol)}${esc(g.group.title)}<span>/</span> Guide ${number(g.index)}</div>
      <${paper ? "h2" : 'h1 tabindex="-1"'}>${esc(g.title)}</${paper ? "h2" : "h1"}>
      <p class="rd-lede">${esc(g.description)}</p>
      ${paper ? "" : `<div class="rd-actions">${direct(g, allowed)}${action("one", "Imprimer / PDF", "print")}</div>`}
      ${figure(g, paper)}
      <ol class="rd-steps">${steps}</ol>
      <div class="rd-advice">${pict("alert")}<div><h3>Point de vigilance</h3><p>${format(g.warning)}</p></div></div>
      <div class="rd-check">${pict("ok")}<div><h3>À vérifier</h3><p>${format(g.check)}</p></div></div>
    </article>`;
  }
  function reader(g, allowed) {
    const prev = guides[g.index - 1],
      next = guides[g.index + 1];
    return `<div class="rd-tools"><a href="#documents" class="rd-text">${pict("back")} Tous les guides</a>${searchBox()}</div>
      ${results()}<div id="rd-library" class="rd-columns">
        <div class="rd-index" role="navigation" aria-label="Sommaire des guides">
          <button type="button" class="rd-switch" data-rd="menu" aria-controls="rd-toc" aria-expanded="false">${pict("list")} Sommaire ${pict("next")}</button>
          <div id="rd-toc"><div class="rd-caption">Sommaire</div>
          ${groups.map((c) => `<details ${c === g.group ? "open" : ""}><summary>${pict(c.symbol)}${c.title}${pict("next")}</summary>${listLinks(c, g)}</details>`).join("")}
          </div>
        </div>
        <div class="rd-main">${article(g, allowed)}
          <div class="rd-bottom">${prev ? `<a href="${href(prev.id)}">${pict("back")}<span><small>Guide précédent</small>${prev.title}</span></a>` : "<span></span>"}
          ${next ? `<a href="${href(next.id)}"><span><small>Guide suivant</small>${next.title}</span>${pict("arrow")}</a>` : '<a href="#documents">Retour au sommaire</a>'}</div>
        </div>
      </div>
      <dialog id="rd-lightbox" aria-label="Capture annotée en grand"><div><strong>${esc(g.title)}</strong>${action("close", "Fermer", "close")}</div><div class="rd-large"></div></dialog>`;
  }
  const page = (allowed) => {
    const g = current();
    return `<div id="rd-docs"><div class="rd-screen">${g ? reader(g, allowed) : home()}</div><div id="rd-paper"></div></div>`;
  };
  function sheet(g) {
    return `<section class="rd-sheet"><div class="rd-paperHead"><img src="images/wordmark.webp" alt="RONDEAU"><span>Manuel de l’équipe · ${number(g.index)} / ${guides.length}</span></div>
      ${article(g, [], true)}
      <div class="rd-paperFoot">Administration / Documents / ${esc(labels[g.target])} <span>Exemples fictifs</span></div></section>`;
  }
  function preparePrint() {
    const paper = document.querySelector("#rd-paper");
    if (!paper || paper.childElementCount) return;
    const g = current();
    paper.innerHTML = (g ? [g] : guides).map(sheet).join("");
  }
  window.addEventListener("beforeprint", preparePrint);

  async function print(root, button) {
    preparePrint();
    const paper = root.querySelector("#rd-paper");
    button.disabled = true;
    try {
      await Promise.all([
        document.fonts.ready,
        ...Array.from(paper.querySelectorAll("img"), (im) => (im.decode ? im.decode() : Promise.resolve())),
      ]);
      if (root.isConnected) window.print();
    } catch {
      if (root.isConnected)
        toast("Une illustration est indisponible. Rechargez la page avant d’imprimer.", true);
      paper.replaceChildren();
    } finally {
      button.disabled = false;
    }
  }
  document.addEventListener("keydown", (e) => {
    if (
      e.key !== "/" ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.target.closest?.("input,textarea,select,[contenteditable=true],dialog") ||
      document.querySelector("dialog[open]")
    )
      return;
    const input = document.querySelector("#rd-search");
    if (!input || document.body.classList.contains("menu")) return;
    e.preventDefault();
    input.focus();
    input.select();
  });
  function mount(view) {
    const root = view.querySelector("#rd-docs");
    if (!root) return;
    const q = (s) => root.querySelector(s),
      field = q("#rd-search"),
      results = q("#rd-results"),
      library = q("#rd-library"),
      dialog = q("#rd-lightbox");
    const g = current();
    // Les images doivent être déjà chargées quand Ctrl+P ouvre l’aperçu.
    preparePrint();
    window.scrollTo(0, 0);
    if (g) document.title = g.title + " — Documents RONDEAU";
    function filter() {
      const text = field.value.trim(),
        active = Boolean(text);
      q("kbd").hidden = active;
      q("[data-rd=clear]").hidden = !active;
      results.hidden = !active;
      library.hidden = active;
      if (!active) {
        results.replaceChildren();
        q("#rd-count").textContent = "";
        return;
      }
      const hits = search(text),
        count = hits.length + " guide" + (hits.length === 1 ? "" : "s");
      q("#rd-count").textContent = count;
      results.innerHTML = hits.length
        ? `<div class="rd-line"><h2>Résultats <span>${hits.length}</span></h2></div><div class="rd-hits">${hits.map((x) => `<a href="${href(x.id)}">${pict(x.group.symbol)}<span><small>${x.group.title}</small><strong>${x.title}</strong><span>${x.description}</span></span>${pict("next")}</a>`).join("")}</div>`
        : `<div class="rd-empty">${pict("search")}<h2>Aucun guide trouvé</h2><p>Essayez « calque », « rupture » ou « transfert 3D ».</p>${action("clear", "Effacer la recherche", "close")}</div>`;
    }
    function clear() {
      field.value = "";
      filter();
      field.focus();
    }
    field.addEventListener("input", filter);
    field.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        clear();
      }
      if (e.key === "Enter" && !results.hidden) {
        e.preventDefault();
        results.querySelector("a")?.click();
      }
    });
    root.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (a?.hash === location.hash && a.hash.startsWith("#documents?")) {
        e.preventDefault();
        field.value = "";
        filter();
        window.scrollTo(0, 0);
        q("h1")?.focus({ preventScroll: true });
        return;
      }
      const b = e.target.closest("[data-rd]");
      if (!b) return;
      switch (b.dataset.rd) {
        case "clear":
          clear();
          break;
        case "menu":
          b.setAttribute("aria-expanded", String(b.getAttribute("aria-expanded") !== "true"));
          break;
        case "all":
        case "one":
          print(root, b);
          break;
        case "zoom":
          q(".rd-large").innerHTML = figure(g, true);
          dialog.showModal();
          q(".rd-large").scrollTo(0, 0);
          break;
        case "close":
          dialog.close();
          break;
      }
    });
    if (dialog)
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) dialog.close();
      });
    requestAnimationFrame(() => {
      if (!root.isConnected) return;
      // Sur les écrans peu hauts, le lien actif peut être sous le bloc d’identité.
      const nav = document.getElementById("navigation");
      const link = nav.querySelector('a[href="#documents"]');
      if (link) {
        const bottom = link.getBoundingClientRect().bottom - nav.getBoundingClientRect().bottom;
        if (bottom > 0) nav.scrollTop += bottom + 12;
      }
      q("h1")?.focus({ preventScroll: true });
    });
  }
  return { page, mount };
})();
