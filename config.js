/* ─────────────────────────────────────────────────────────────
   TOUT CE QUE VOUS POUVEZ CHANGER EST ICI.
   Laissez "" quand vous ne savez pas encore : le site s'adapte.
   ───────────────────────────────────────────────────────────── */
window.MARIAGE = {
  // Date du mariage : année-mois-jour
  date: "2028-07-08",

  // Votre histoire, sous vos prénoms. Écrivez-la avec vos mots.
  histoire: "Au bout de cinq ans ensemble, nous avons décidé de nous marier. Et ce grand jour, c’est avec vous que nous voulons le vivre.",

  // Les trois étapes du fil doré, sous votre histoire : ["titre", "petite phrase"].
  // {date} est remplacé tout seul par la date du mariage.
  etapes: [
    ["Nous deux", "cinq ans déjà, main dans la main"],
    ["Le grand saut", "on décide de se marier"],
    ["Le grand oui", "le {date}, avec vous"]
  ],

  // Lieu. Tant que "adresse" est vide, le site annonce qu'elle arrive.
  lieu: "Château des Landes",
  adresse: "49560 Cléré-sur-Layon",

  // Horaires, ex. "15 h". Vide = rien ne s'affiche.
  heures: { arrivee: "14 h", ceremonie: "15 h", cocktail: "16 h", diner: "19 h", fete: "22 h" },
  // true = le site précise que les horaires peuvent encore changer. Mettez false quand ils sont sûrs.
  horairesProvisoires: true,

  // Nuit sur place, en euros par personne
  prixNuit: 25,

  // Vos photos dans les cadres dorés. Mettez-les dans le dossier img/,
  // puis écrivez leur nom, ex. "img/nous-1.jpg". Vide = votre monogramme.
  // Ordre : 1 = cadre doré du « Save the date » ; 2, 3, 4 = mur de cadres
  // (gauche, ovale du milieu, droite).
  photos: ["", "", "", ""],

  // La bande photomaton qui sort de l'enveloppe : 4 petites photos, de haut en bas.
  // Presque carrées, ex. "img/cabine-1.jpg". Vide = votre monogramme.
  photomaton: ["", "", "", ""],

  // Date limite de réponse, ex. "1er mai 2028". Vide = rien ne s'affiche.
  repondreAvant: "30 mai 2028",

  // Adresse de votre Google Sheet (voir LISEZ-MOI.md, étape 1)
  reponses: ""
};
