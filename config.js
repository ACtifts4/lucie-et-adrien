/* ─────────────────────────────────────────────────────────────
   TOUT CE QUE VOUS POUVEZ CHANGER EST ICI.
   Laissez "" quand vous ne savez pas encore : le site s'adapte.
   ───────────────────────────────────────────────────────────── */
window.MARIAGE = {
  // Date du mariage : année-mois-jour
  date: "2028-07-08",

  // Votre histoire, sous vos prénoms. Écrivez-la avec vos mots.
  histoire: "Au bout de cinq ans ensemble, nous avons décidé de nous marier. Et ce grand jour, c’est avec vous que nous voulons le vivre.",

  // Lieu. Tant que "adresse" est vide, le site annonce qu'elle arrive.
  lieu: "",       // ex. "Château de …"
  adresse: "",    // ex. "12 route du Lac, 00000 Ville"

  // Horaires, ex. "15 h". Vide = rien ne s'affiche.
  heures: { ceremonie: "", cocktail: "", diner: "", fete: "" },

  // Nuit sur place, en euros par personne
  prixNuit: 25,

  // Vos photos dans les cadres dorés. Mettez-les dans le dossier img/,
  // puis écrivez leur nom, ex. "img/nous-1.jpg". Vide = votre monogramme.
  // Ordre : 1 = cadre doré du « Save the date » ; 2, 3, 4 = mur de cadres
  // (gauche, ovale du milieu, droite).
  photos: ["", "", "", ""],

  // Date limite de réponse, ex. "1er mai 2028". Vide = rien ne s'affiche.
  repondreAvant: "",

  // Adresse de votre Google Sheet (voir LISEZ-MOI.md, étape 1)
  reponses: ""
};
