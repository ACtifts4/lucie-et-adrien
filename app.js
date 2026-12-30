{
const C = window.MARIAGE, $ = id => document.getElementById(id), racine = document.documentElement;
const el = (n, p = {}, ...k) => { const e = Object.assign(document.createElement(n), p); e.append(...k); return e };

/* ── Enveloppe ── */
let vue = false; try { vue = sessionStorage.getItem("ouverte") === "1" } catch (e) {}
const ouvrir = () => { racine.classList.remove("ferme"); document.getElementById("ouvrir").disabled = true; try { sessionStorage.setItem("ouverte", "1") } catch (e) {} };
// Le sceau cede, le rabat pivote, la vue recule, puis l'invitation monte (tout est regle dans style.css)
const deplier = () => { if (racine.classList.contains("ferme") && !racine.classList.contains("attend")) ouvrir() };
// L'enveloppe n'apparait qu'entiere : poche, rabat et sceau prets a etre peints, puis le voile sauge s'efface (delai de secours dans index.html)
Promise.all([...document.querySelectorAll(".env .poche, .env .ext > img, .env .sceau img")].map(i => i.decode().catch(() => {}))).then(() => setTimeout(() => racine.classList.remove("attend"), 60));
document.getElementById("pli").addEventListener("click", deplier);
if (vue || location.hash.length > 1) { racine.classList.add("vu"); racine.classList.remove("attend"); ouvrir(); if (location.hash.length > 1) document.querySelector(location.hash.replace(/[^#\w-]/g, ""))?.scrollIntoView() }

/* ── Prénom de l'invité : ajoutez ?pour=Camille+et+Paul à la fin du lien ── */
const invite = (new URLSearchParams(location.search).get("pour") || "").normalize("NFC").replace(/[^\p{L}\p{M}\s'’&,.-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 40);
if (invite) { $("pour").textContent = `Pour ${invite}`; $("pour").hidden = false; $("ouvrir").setAttribute("aria-label", `Ouvrir l'invitation pour ${invite}`) }

/* ── Date ── */
const [A, M, J] = C.date.split("-").map(Number), jour = new Date(A, M - 1, J);
const f = o => jour.toLocaleDateString("fr-FR", o), num = J === 1 ? "1er" : J;
const mois = f({ month: "long" }), sem = f({ weekday: "long" });
const D = { jour: sem, num: `${num} ${mois}`, complet: `${num} ${mois} ${A}`, an: String(A), court: `${String(J).padStart(2, "0")}.${String(M).padStart(2, "0")}.${A}`, long: `${sem} ${num} ${mois} ${A}` };
document.querySelectorAll("[data-date]").forEach(e => e.textContent = D[e.dataset.date]);

const p2 = n => String(n).padStart(2, "0");
let tic;
function compte() {
  const r = jour - Date.now();
  if (r <= 0) {
    clearInterval(tic); $("chiffres").hidden = true;
    const auj = Date.now() < new Date(A, M - 1, J + 1);
    $("tCompte").textContent = auj ? "C’est aujourd’hui !" : "Nous sommes mariés !";
    $("phrase").textContent = auj ? "À tout à l’heure." : "Merci d’avoir partagé ce jour avec nous.";
    document.querySelector(".agenda").hidden = true; return;
  }
  const s = Math.floor(r / 1000);
  $("cJ").textContent = Math.floor(s / 86400); $("cH").textContent = p2(Math.floor(s / 3600) % 24);
  $("cM").textContent = p2(Math.floor(s / 60) % 60); $("cS").textContent = p2(s % 60);
}
tic = setInterval(compte, 1000); compte();

const brut = d => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}`, deb = brut(jour), fin = brut(new Date(A, M - 1, J + 1));
const titre = "Mariage de Lucie & Adrien", ou = [C.lieu, C.adresse].filter(Boolean).join(", ");
$("gcal").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: titre, dates: `${deb}/${fin}`, location: ou });
$("ics").addEventListener("click", () => {
  const t = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mariage//FR", "BEGIN:VEVENT", `UID:mariage-${deb}@lucie-adrien`, `DTSTAMP:${deb}T000000Z`, `DTSTART;VALUE=DATE:${deb}`, `DTEND;VALUE=DATE:${fin}`, "SUMMARY:" + titre, "LOCATION:" + ou.replace(/([,;\\])/g, "\\$1"), "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
  const u = URL.createObjectURL(new Blob([t], { type: "text/calendar" }));
  el("a", { href: u, download: "mariage-lucie-adrien.ics" }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
});


/* ── Photos ── */
document.querySelectorAll("[data-photo]").forEach(e => {
  const p = (C.photos || [])[e.dataset.photo];
  e.append(p ? el("img", { className: "photo", src: p, alt: "Lucie & Adrien", loading: "lazy" })
             : el("div", { className: "photo mono", ariaHidden: "true" }, el("span", {}, "L ", el("i", { textContent: "&" }), " A")));
});

/* ── Petit « ouin » de bébé quand on répond non ── */
// Sons charges et decodes d'avance : ils partent a l'instant du clic
const sons = {}, prets = {}; let ondes = null, joue = null;
["ouin", "waf-maison"].forEach(n => sons[n] = fetch(`img/${n}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null));
const preparer = () => {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!ondes && Ctx) {
    ondes = new Ctx();
    for (const n in sons) sons[n].then(b => b && ondes.decodeAudioData(b, s => prets[n] = s, () => {}));
  }
  ondes?.resume?.()?.catch?.(() => {});
};
["pointerdown", "touchend", "keydown"].forEach(e => addEventListener(e, preparer, { passive: true }));
const son = (n, force) => {
  preparer(); try { joue?.stop() } catch { }
  if (!prets[n]) return;
  joue = ondes.createBufferSource(); const v = ondes.createGain(); v.gain.value = force;
  joue.buffer = prets[n]; joue.connect(v).connect(ondes.destination); joue.start();
};

/* ── Bande photomaton ── */
const bande = () => (C.photomaton || ["", "", "", ""]).map(p => p ? el("img", { src: p, alt: "Lucie & Adrien" }) : el("div", { className: "mono", ariaHidden: "true" }, el("span", {}, "L ", el("i", { textContent: "&" }), " A")));
$("cabine").append(...bande(), el("i", { className: "monog", ariaHidden: "true" }));



/* ── Lieu, horaires, prix ── */
document.querySelectorAll("[data-lieu]").forEach(e => { e.textContent = C.lieu ? "Au " + C.lieu : ""; e.hidden = !C.lieu });
// Une phrase par ligne : retour a la ligne apres chaque point
if (C.histoire) $("recit").replaceChildren(...C.histoire.split(/([.!?…]+)\s+/).reduce((L, x, i) => (i % 2 ? L[L.length - 1] += x : x && L.push(x), L), []).map(t => el("span", { textContent: t })));
if (ou) {
  if (C.lieu) $("nomLieu").textContent = C.lieu;
  $("txtLieu").replaceChildren(C.adresse || "");
  if (C.adresse) { $("carte").hidden = false; $("carte").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(ou) }
}
document.querySelectorAll("[data-h]").forEach(e => { e.textContent = C.heures[e.dataset.h] || ""; e.hidden = !e.textContent });
$("prix").textContent = C.prixNuit + " €";
document.querySelector(".cle svg").setAttribute("aria-label", `Une clé ancienne avec son étiquette : ${C.prixNuit} € la nuit par personne`);
document.querySelectorAll("[data-prix]").forEach(e => e.textContent = C.prixNuit);
if (C.repondreAvant) $("avant").textContent = `Merci de nous répondre avant le ${C.repondreAvant}.`;

/* ── Réponse ── */
const REG = ["Vegan", "Végétarien", "Sans porc"];
const gens = $("gens"); let n = 0;
const neuf = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
let id = neuf();
function question(texte, type, nom, choix, deux) {
  return el("fieldset", { className: "q" }, el("legend", { textContent: texte }),
    el("div", { className: "choix" + (deux ? " deux" : "") }, ...choix.map(([v, t], i) =>
      el("label", {}, el("input", { type, name: nom, value: v, id: `${nom}-${i}` }), el("span", { textContent: t })))));
}
const val = q => q.querySelector("input:checked")?.value || "";
/* 2. L'arrivée et la nuit : une seule fois pour toute la famille. Si une partie seulement dort sur place, on décoche des prénoms */
const arrive = question("Vous arrivez quel jour\u00a0?", "radio", "arrive", [["Samedi", "Le samedi, jour J"], ["Vendredi", "Dès le vendredi"]], true);
arrive.querySelector("input").checked = true;
const dort = question("Vous dormez sur place\u00a0?", "radio", "dort", [["Oui", `Oui (${C.prixNuit} € par personne)`], ["Non", "Non"]], true);
const lits = el("div", { className: "choix" }), qui = el("fieldset", { className: "q", id: "qui", hidden: true }, el("legend", { textContent: "Qui dort sur place\u00a0?" }), el("small", { className: "aide-q", textContent: "Touchez un prénom pour l’enlever ou le remettre." }), lits);
$("nuit").append(arrive, dort, qui);
/* 1. Une fiche courte par personne : le nom, puis oui ou non. Sa ligne « à table » et son prénom pour la nuit suivent tout seuls */
function ajouter(focus) {
  const k = "p" + (++n), nom = el("input", { id: k + "-nom", autocomplete: n === 1 ? "name" : "off", maxLength: 100 });
  const vient = question("", "radio", k + "-vient", [["Oui", "Oui, avec joie"], ["Non", "Non, j’ai mieux à faire"]], true);
  const ote = el("button", { type: "button", textContent: "Retirer" }), tete = el("span");
  const bloc = el("fieldset", { className: "pers" }, el("legend", {}, tete, ote), el("label", { className: "champ" }, "Prénom et nom", nom), vient);
  const coche = el("input", { type: "checkbox", id: k + "-lit", checked: true }), pre = el("span");
  const regime = question("", "checkbox", k + "-regime", REG.map(r => [r, r]));
  const all = el("input", { id: k + "-all", maxLength: 300, placeholder: "Arachides, fruits de mer…" });
  bloc.lit = el("label", {}, coche, pre);
  bloc.table = el("div", { className: "convive" }, regime, el("label", { className: "champ" }, "Allergies ou autres précisions", all));
  bloc.vient = () => val(vient) !== "Non";
  bloc.vide = () => !nom.value.trim() && !val(vient);
  bloc.nommer = (i, seul) => {
    const t = nom.value.trim(), p = t.split(/\s+/)[0] || (i ? `Personne ${i + 1}` : "Vous");
    tete.textContent = i ? `Personne ${i + 1}` : "Vous";
    vient.querySelector("legend").textContent = i ? `${t ? p : "Cette personne"} vient\u00a0?` : "Vous venez\u00a0?";
    regime.querySelector("legend").textContent = seul ? "Un régime alimentaire particulier\u00a0?" : t || p;
    pre.textContent = p;
  };
  bloc.lire = () => { const v = val(vient) === "Oui", d = val(dort); return { nom: nom.value.trim(), vient: val(vient), arrive: v ? val(arrive) : "", dort: v ? (d === "Oui" && !qui.hidden && !coche.checked ? "Non" : d) : "", regime: v ? [...regime.querySelectorAll(":checked")].map(i => i.value).join(", ") : "", allergies: v ? all.value.trim() : "" } };
  bloc.q = { nom: nom.parentNode, vient };
  ote.addEventListener("click", () => { retirer(bloc); ranger(); $("ajout").focus() });
  vient.addEventListener("change", e => { if (e.target.value === "Oui") { try { joue?.stop() } catch { } coeurs(e.target.parentNode) } else son("ouin", .6); });
  gens.append(bloc); lits.append(bloc.lit); $("regimes").append(bloc.table); ranger(); if (focus) nom.focus();
}
function retirer(b) { b.lit.remove(); b.table.remove(); b.remove() }
function ranger() {
  const L = [...gens.children], V = L.filter(b => b.vient());
  L.forEach((b, i) => { b.nommer(i, V.length < 2); b.querySelector("legend button").hidden = !i; b.lit.hidden = b.table.hidden = !b.vient() });
  $("sejour").hidden = $("table").hidden = !V.length;
  qui.hidden = V.length < 2 || val(dort) !== "Oui";
  const d = L.map(b => b.lire()).filter(p => p.dort === "Oui").length;
  $("total").hidden = !d;
  $("total").textContent = d ? `${d} personne${d > 1 ? "s" : ""} sur place : ${d * C.prixNuit} € pour la nuit de samedi à dimanche.` : "";
}
$("form").addEventListener("input", e => { faute(e.target.closest(".faux"), ""); ranger() });
function faute(q, texte) {
  if (!q) return; q.classList.toggle("faux", !!texte); q.querySelector(".msg")?.remove();
  q.querySelectorAll("input").forEach(i => texte ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid"));
  if (texte) q.append(el("span", { className: "msg", textContent: texte }));
}
const erreur = t => { $("erreur").textContent = t; $("erreur").hidden = !t };
$("ajout").addEventListener("click", () => ajouter(true));
ajouter();

$("form").addEventListener("submit", async e => {
  e.preventDefault(); erreur("");
  if ($("site").value) return;
  [...gens.children].forEach((b, i) => { if (i && b.vide()) retirer(b) }); ranger(); // fiche ajoutee puis laissee vide : on l'oublie
  const blocs = [...gens.children], personnes = blocs.map(b => b.lire()); let premier;
  blocs.forEach((b, i) => {
    const p = personnes[i], v = [["nom", !p.nom, "Écrivez le prénom et le nom."], ["vient", !p.vient, "Choisissez oui ou non."]];
    v.forEach(([c, ko, t]) => { faute(b.q[c], ko ? t : ""); if (ko) premier ||= b.q[c].querySelector("input") });
  });
  const lit = personnes.some(p => p.vient === "Oui") && !val(dort);
  faute(dort, lit ? "Choisissez oui ou non." : ""); if (lit) premier ||= dort.querySelector("input");
  if (premier) { premier.focus(); return }
  if (!C.reponses) { erreur("Aperçu du site : l’envoi n’est pas encore activé, votre réponse n’a pas été enregistrée."); return }
  const b = $("envoi"), t = b.textContent; b.disabled = true; b.textContent = "Envoi en cours…";
  const stop = new AbortController(), delai = setTimeout(() => stop.abort(), 25000);
  try {
    // text/plain : seul format que Google Apps Script accepte sans requête préalable
    const r = await fetch(C.reponses, { method: "POST", body: JSON.stringify({ id, personnes, message: $("mot").value.trim() }), signal: stop.signal });
    if (!(await r.json()).ok) throw 0;
    merci(personnes);
  } catch (x) { erreur("Votre réponse n’est pas partie. Vérifiez votre connexion, puis réessayez : rien n’est effacé.") }
  clearTimeout(delai); b.disabled = false; b.textContent = t;
});
function merci(P) {
  const oui = P.some(p => p.vient === "Oui");
  $("mT").textContent = oui ? "Merci, à très vite !" : "Merci de nous avoir répondu";
  $("mP").textContent = oui ? `Votre réponse est bien enregistrée. Rendez-vous le ${D.long}.` : "Votre réponse est bien enregistrée. Vous nous manquerez.";
  $("mL").replaceChildren(...P.map(p => el("li", {}, el("strong", { textContent: p.nom }), " : " + (p.vient === "Oui" ? ["présent·e", p.arrive === "Vendredi" ? "arrive dès le vendredi" : "", p.dort === "Oui" ? "dort sur place" : "ne dort pas sur place", p.regime, p.allergies].filter(Boolean).join(", ") : "absent·e"))));
  $("form").hidden = true; $("merci").hidden = false; $("merci").focus({ preventScroll: true }); $("rsvp").scrollIntoView();
}
$("modif").addEventListener("click", () => { $("merci").hidden = true; $("form").hidden = false; $("rsvp").scrollIntoView() });

/* ── « Oui, avec joie » : confettis en forme de cœur, blancs et rouges aquarelle ── */
function coeurs(bouton) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  document.querySelector(".coeurs")?.remove();
  const W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2), r = bouton.getBoundingClientRect();
  const toile = el("canvas", { className: "coeurs", width: W * d, height: H * d, ariaHidden: "true" }), c = toile.getContext("2d");
  document.body.append(toile);
  const forme = new Path2D("M0 9C-5 5-10 1-10-4A5.200 5.200 0 0 1 0-6A5.200 5.200 0 0 1 10-4C10 1 5 5 0 9Z");
  // rouge delave au centre, pigment plus dense au bord, comme une goutte d'aquarelle
  const goutte = (clair, plein, bord) => { const g = c.createRadialGradient(-2.500, -2, .5, 0, 0, 11.500); g.addColorStop(0, clair); g.addColorStop(.55, plein); g.addColorStop(1, bord); return g };
  const teintes = [["#ffffff", "#fffdf8", "#efe9da"], ["#ffffff", "#fffbf0", "#eae2cd"], ["#d2595a", "#b32f38", "#8f1f2a"], ["#c64a4b", "#a62a33", "#7f1a25"], ["#ffffff", "#fdf8ea", "#e6dcc2"], ["#cf5450", "#ad3036", "#861d27"]].map(t => goutte(...t)), h = (a, b) => a + Math.random() * (b - a);
  const L = Array.from({ length: W < 600 ? 70 : 120 }, () => {
    const a = h(-Math.PI * .92, -Math.PI * .08), v = h(260, 820);
    return { x: r.left + r.width * h(.2, .8), y: r.top + r.height / 2, vx: Math.cos(a) * v * .75, vy: Math.sin(a) * v, t: h(.6, 1.5), rot: h(-.6, .6), vr: h(-2, 2), ph: h(0, 6.28), bat: h(3, 6), vie: h(2.2, 3.600), c: teintes[Math.floor(Math.random() * teintes.length)] };
  });
  let avant = performance.now(), age = 0;
  requestAnimationFrame(function image(t) {
    const dt = Math.min(.04, Math.max(0, (t - avant) / 1000)); avant = t; age += dt;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    let reste = false;
    for (const p of L) {
      if (age > p.vie) continue; reste = true;
      p.vx *= 1 - 1.500 * dt; p.vy = Math.min(p.vy * (1 - .9 * dt) + 640 * dt, 210); p.rot += p.vr * dt;
      p.x += (p.vx + Math.sin(age * 2.500 + p.ph) * 34) * dt; p.y += p.vy * dt;
      c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(p.t * (.45 + .55 * Math.abs(Math.cos(age * p.bat + p.ph))), p.t);
      c.globalAlpha = Math.min(.94, (p.vie - age) / .7); c.fillStyle = p.c; c.fill(forme); c.lineWidth = .7; c.strokeStyle = "rgba(150,52,64,.5)"; c.stroke(forme); c.restore();
    }
    reste ? requestAnimationFrame(image) : toile.remove();
  });
}

/* ── Mouvement : chaque élément se pose quand il arrive à l'écran ── */
/* ── Le King Charles caché sous le saule ── */
let niche, voix; $("toutou").addEventListener("click", e => {
  // A chaque appui : il sort (ou refretille), aboie (vrai chien, domaine public) et « Waf ! » s'affiche au meme moment
  const t = e.currentTarget, dehors = t.classList.contains("sorti"); clearTimeout(niche);
  if (dehors) { t.classList.remove("sorti"); t.style.transition = "none"; t.offsetWidth; t.classList.add("sorti"); t.offsetWidth; t.style.transition = "" } else t.classList.add("sorti");
  clearTimeout(voix); voix = setTimeout(() => son("waf-maison", .8), dehors ? 60 : 480);
  niche = setTimeout(() => t.classList.remove("sorti"), 4500);
});

const poses = document.querySelectorAll(".recit,.jour li,.cadres .cadre,.lieu>div");
const pose = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { x.target.classList.add("la"); pose.unobserve(x.target) } }), { threshold: .15 });
poses.forEach(e => { e.classList.add("pose"); pose.observe(e) });
// La cle surgit quand on la voit vraiment, et recommence a chaque passage
const cle = document.querySelector(".cle"); cle.classList.add("pose");
new IntersectionObserver(([x]) => { if (x.intersectionRatio >= .55) cle.classList.add("la"); else if (!x.isIntersecting) cle.classList.remove("la") }, { threshold: [0, .55] }).observe(cle);


/* ── Dentelle du formulaire : la hauteur tombe toujours sur un nombre entier de motifs, le dessin ne change donc jamais ── */
const lettre = document.querySelector(".lettre");
let plus = 0;
const caler = () => {
  const d = parseFloat(getComputedStyle(lettre).borderTopWidth), h = lettre.getBoundingClientRect().height - 2 * d - plus;
  const p = Math.round((Math.ceil((h - .5) / d) * d - h) * 100) / 100;
  if (Math.abs(p - plus) > .3) lettre.style.setProperty("--plus", (plus = p) + "px");
};
const surLettre = new ResizeObserver(caler);
[...lettre.children].forEach(e => surLettre.observe(e));

/* Typographie : un signe ou une unité ne part jamais seul à la ligne */
const NB = "\u00a0", propre = n => {
  if (n.nodeType === 3) {
    if (n.parentElement?.closest("script,style,textarea")) return;
    const t = n.data.replace(/ (?=[:;!?»€])/g, NB).replace(/([.!?…]\s)(\S{1,3}) /g, "$1$2" + NB).replace(/-(nous|vous|moi)\b/g, "-\u2060$1").replace(/« /g, "«" + NB).replace(/(\d) (?=h\b|ans\b|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)/g, "$1" + NB).replace(/(juillet|mai) (?=20\d\d)/g, "$1" + NB);
    if (t !== n.data) n.data = t;
  } else n.childNodes.forEach(propre);
};
propre(document.body);
new MutationObserver(L => L.forEach(m => m.addedNodes.forEach(propre))).observe(document.body, { childList: true, subtree: true });
}

/* ── Page de fin : un lancer de petales blancs, ivoire et dore pale, a chaque arrivee ── */
if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
  const fin = document.querySelector("footer"), planche = new Image(), h = (a, b) => a + Math.random() * (b - a);
  let enCours = false;
  const pluie = () => {
    if (enCours || !planche.naturalWidth) return; enCours = true;
    const W = fin.clientWidth, H = fin.clientHeight, d = Math.min(devicePixelRatio || 1, 2), petit = W < 600;
    const toile = Object.assign(document.createElement("canvas"), { className: "petales", width: W * d, height: H * d }), c = toile.getContext("2d");
    fin.append(toile);
    // Lances des deux cotes, comme des confettis, puis ils retombent en tourbillonnant
    const n = petit ? 48 : 90, y0 = Math.max(H * .4, Math.min(H, innerHeight - fin.getBoundingClientRect().top) * .72);
    const L = Array.from({ length: n }, (_, i) => { const z = h(.55, 1), sens = i % 2 ? -1 : 1; return {
      x: sens > 0 ? -20 : W + 20, y: y0 + h(-30, 30), vx: sens * W * h(.15, 1.5), vy: -y0 * h(1.1, 2.7), chute: z * h(215, 300), z, t: z * (petit ? 36 : 48),
      debut: h(0, .45), k: Math.random() < .15 ? 5 : Math.floor(h(0, 5)), rot: h(0, 6.28), vr: h(-2.6, 2.6), ph: h(0, 6.28), bat: h(2.4, 4.6) } });
    let avant = performance.now(), age = 0;
    requestAnimationFrame(function image(t) {
      const dt = Math.min(.05, Math.max(0, (t - avant) / 1000)); avant = t; age += dt;
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
      let reste = false;
      for (const p of L) {
        const a = age - p.debut; if (a < 0) { reste = true; continue }
        if (p.y > H) continue; reste = true;
        const air = Math.exp(-1.7 * dt); p.vx *= air; p.vy = p.chute + (p.vy - p.chute) * air;
        p.x += (p.vx + Math.sin(a * 2.6 + p.ph) * 42) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(.25 + .75 * Math.abs(Math.cos(a * p.bat + p.ph)), 1);
        c.globalAlpha = Math.max(0, Math.min(1, (H - p.y) / 70, (p.y - 24) / 60)) * (.55 + .45 * p.z);
        c.drawImage(planche, p.k * 200, 0, 200, 200, -p.t / 2, -p.t / 2, p.t, p.t); c.restore();
      }
      if (reste) requestAnimationFrame(image); else { toile.remove(); enCours = false }
    });
  };
  // L'image n'est chargee qu'en approchant du bas
  new IntersectionObserver(([x], o) => { if (x.isIntersecting) { planche.src = "img/petales.webp"; o.disconnect() } }, { rootMargin: "1200px" }).observe(fin);
  let la = false; const carton = document.querySelector(".adieu");
  new IntersectionObserver(([x]) => { la = x.isIntersecting; if (la) pluie() }, { threshold: .3 }).observe(carton);
  planche.onload = () => { if (la) pluie() };
}

/* ── Papillons : une envolee au clic sur l'enveloppe. Ils traversent l'ecran et disparaissent ── */
if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
  const h = (a, b) => a + Math.random() * (b - a);
  // P = quatre points du trajet, en fraction de l'ecran
  const vole = (P, { sorte = 0, duree = 5, attente = 0 } = {}) => setTimeout(() => {
    const e = document.createElement("div"); e.className = "papillon" + (sorte ? " sauge" : ""); e.setAttribute("aria-hidden", "true"); e.innerHTML = "<i></i><i></i><b></b>";
    document.body.append(e);
    const [g, d] = e.children, ph = h(0, 6), W = innerWidth, H = innerHeight;
    const lieu = t => { const u = 1 - t, q = k => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k];
      return [q(0) * W + Math.sin(t * 17 + ph) * 13, q(1) * H + Math.sin(t * 27 + ph) * 11] };
    let t0;
    requestAnimationFrame(function image(n) {
      t0 ??= n; const s = (n - t0) / 1000, t = s / duree; if (t >= 1) return e.remove();
      const [x, y] = lieu(t), [x2, y2] = lieu(t + .012), bat = .2 + .8 * Math.abs(Math.cos(s * 15 + Math.sin(s * 2.3) * 2));
      e.style.transform = `translate(${x}px,${y}px) rotate(${Math.atan2(y2 - y, x2 - x) + 1.571}rad)`;
      g.style.transform = `scaleX(${-bat})`; d.style.transform = `scaleX(${bat})`;
      e.style.opacity = Math.min(.88, t * 9, (1 - t) * 9);
      requestAnimationFrame(image);
    });
  }, attente * 1000);
  // Au clic sur le sceau : une petite envolee depuis le sceau, terminee en moins de 2 secondes
  const envol = () => {
    const r = document.querySelector(".sceau")?.getBoundingClientRect(), x = r?.width ? (r.left + r.width / 2) / innerWidth : .5, y = r?.width ? (r.top + r.height / 2) / innerHeight : .5;
    [[-.12, .12], [.2, -.1], [.62, -.12], [1.12, .2], [1.1, .66], [-.1, .6]].forEach(([a, b], i) =>
      vole([[x, y], [x + (a - x) * .2 + h(-.12, .12), y - .12], [x + (a - x) * .6 + h(-.1, .1), y + (b - y) * .55 + .1], [a, b]], { sorte: i % 2, duree: h(1.5, 1.75), attente: i * .03 }));
  };
  if (document.documentElement.classList.contains("ferme")) new MutationObserver((_, o) => { if (!document.documentElement.classList.contains("ferme")) { o.disconnect(); envol() } }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
}
