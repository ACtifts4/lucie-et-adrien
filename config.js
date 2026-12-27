/* ─────────────────────────────────────────────────────────────
   TOUT CE QUE VOUS POUVEZ CHANGER EST ICI.
   Laissez "" quand vous ne savez pas encore : le site s'adapte.
   ───────────────────────────────────────────────────────────── */
window.MARIAGE = {
  // Date du mariage : année-mois-jour
  date: "2028-07-08",

  // Lieu. Tant que "adresse" est vide, le site annonce qu'elle arrive.
  lieu: "",       // ex. "Château de …"
  adresse: "",    // ex. "12 route du Lac, 00000 Ville"

  // Horaires, ex. "15 h". Vide = rien ne s'affiche.
  heures: { ceremonie: "", cocktail: "", diner: "", fete: "" },

  // Nuit sur place, en euros par personne
  prixNuit: 25,

  // Vos photos dans les cadres dorés. Mettez-les dans le dossier img/,
  // puis écrivez leur nom, ex. "img/nous-1.jpg". Vide = votre monogramme.
  // Ordre : 1 = cadre de la première page + médaillon, 2-3-4 = cadres du mur
  // (gauche, ovale du milieu, droite), 5-6 = les deux photos glissées dans
  // l'enveloppe (vide = le chien et le château).
  photos: ["", "", "", "", "", ""],

  // Date limite de réponse, ex. "1er mai 2028". Vide = rien ne s'affiche.
  repondreAvant: "",

  // Adresse de votre Google Sheet (voir LISEZ-MOI.md, étape 1)
  reponses: ""
};
