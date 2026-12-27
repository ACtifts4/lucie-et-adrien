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

  // Date limite de réponse, ex. "1er mai 2028". Vide = rien ne s'affiche.
  repondreAvant: "",

  // Adresse de votre Google Sheet (voir LISEZ-MOI.md, étape 1)
  reponses: ""
};
