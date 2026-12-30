/* ─────────────────────────────────────────────────────────────
   TOUT CE QUE VOUS POUVEZ CHANGER EST ICI.
   Laissez "" quand vous ne savez pas encore : le site s'adapte.
   ───────────────────────────────────────────────────────────── */
window.MARIAGE = {
  // Date du mariage : année-mois-jour
  date: "2028-07-08",

  // Votre histoire, sous vos prénoms. Écrivez-la avec vos mots.
  histoire: "Cinq ans d’amour, une demande en mariage au bout du monde, et l’art de se chamailler tous les jours pour s’aimer encore plus fort. La suite, c’est avec vous que nous voulons l’écrire.",

  // Lieu. Adresse vide = rien ne s'affiche.
  lieu: "Château des Landes",
  adresse: "49560 Cléré-sur-Layon",

  // Horaires, ex. "15 h". Vide = rien ne s'affiche.
  heures: { arrivee: "14 h", ceremonie: "15 h", cocktail: "16 h", diner: "19 h", fete: "22 h" },

  // Nuit sur place, en euros par personne
  prixNuit: 25,

  // La photo de la demande, dans le grand ovale. Mettez-la dans le dossier img/,
  // puis écrivez son nom, ex. "img/nous-1.jpg". Vide = votre monogramme.
  photos: ["img/demande.webp"],

  // La bande photomaton qui sort de l'enveloppe : 4 petites photos, de haut en bas.
  // Presque carrées, ex. "img/cabine-1.jpg". Vide = votre monogramme.
  photomaton: ["img/cabine-palmiers.webp", "img/grimace.webp", "img/cabine-soleil.webp", "img/cabine-neige.webp"],

  // Date limite de réponse, ex. "1er mai 2028". Vide = rien ne s'affiche.
  repondreAvant: "30 mai 2028",

  // Adresse de votre Google Sheet (voir LISEZ-MOI.md, étape 1)
  reponses: "https://script.google.com/macros/s/AKfycbwXV1l8fijCR_wjIMb9X5xAGZKdBA6MVF6lDusstZarQ7lqAXsVcwum1sXqhE56MxfX/exec"
};
