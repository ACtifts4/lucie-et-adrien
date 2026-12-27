{
const C = window.MARIAGE, $ = id => document.getElementById(id), racine = document.documentElement;
const el = (n, p = {}, ...k) => { const e = Object.assign(document.createElement(n), p); e.append(...k); return e };

/* ── Enveloppe ── */
let vue = false; try { vue = sessionStorage.getItem("ouverte") === "1" } catch (e) {}
const ouvrir = () => { racine.classList.remove("ferme"); try { sessionStorage.setItem("ouverte", "1") } catch (e) {} };
document.querySelector(".env").addEventListener("click", ouvrir); // toute l’enveloppe, sceau compris
if (vue || location.hash.length > 1) { ouvrir(); if (location.hash.length > 1) document.querySelector(location.hash.replace(/[^#\w-]/g, ""))?.scrollIntoView() }

/* ── Date ── */
const [A, M, J] = C.date.split("-").map(Number), jour = new Date(A, M - 1, J);
const f = o => jour.toLocaleDateString("fr-FR", o), num = J === 1 ? "1er" : J;
const mois = f({ month: "long" }), sem = f({ weekday: "long" });
const D = { jour: sem, num: `${num} ${mois}`, an: String(A), court: `${String(J).padStart(2, "0")}.${String(M).padStart(2, "0")}.${A}`, long: `${sem} ${num} ${mois} ${A}` };
document.querySelectorAll("[data-date]").forEach(e => e.textContent = D[e.dataset.date]);

const p2 = n => String(n).padStart(2, "0");
let tic;
function compte() {
  const r = jour - Date.now();
  if (r <= 0) {
    clearInterval(tic); $("chiffres").hidden = document.querySelector(".compte .caps").hidden = true;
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
const titre = "Mariage de Lucie et Adrien", ou = [C.lieu, C.adresse].filter(Boolean).join(", ");
$("gcal").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: titre, dates: `${deb}/${fin}`, location: ou });
$("ics").addEventListener("click", () => {
  const t = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mariage//FR", "BEGIN:VEVENT", `UID:mariage-${deb}@lucie-adrien`, `DTSTAMP:${deb}T000000Z`, `DTSTART;VALUE=DATE:${deb}`, `DTEND;VALUE=DATE:${fin}`, "SUMMARY:" + titre, "LOCATION:" + ou.replace(/([,;\\])/g, "\\$1"), "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
  const u = URL.createObjectURL(new Blob([t], { type: "text/calendar" }));
  el("a", { href: u, download: "mariage-lucie-adrien.ics" }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
});


/* ── Cadres dorés ── */
document.querySelectorAll("[data-photo]").forEach(e => {
  const p = (C.photos || [])[e.dataset.photo], o = e.classList.contains("ovale");
  e.append(p ? el("img", { className: "photo", src: p, alt: "Lucie et Adrien", loading: "lazy" })
             : el("div", { className: "photo mono", ariaHidden: "true" }, el("span", {}, "L ", el("i", { textContent: "et" }), " A")),
    el("img", { className: "bord", src: `img/cadre-${o ? "ovale" : "rect"}.webp`, alt: "", width: o ? 600 : 660, height: o ? 780 : 600 }));
});

/* ── Lieu, horaires, prix ── */
if (C.histoire) $("recit").textContent = C.histoire;
if (ou) {
  $("txtLieu").replaceChildren(...(C.lieu ? [el("strong", { textContent: C.lieu })] : []), C.adresse || "L’adresse exacte arrive bientôt, sur cette page.");
  if (C.adresse) { $("carte").hidden = false; $("carte").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(ou) }
}
document.querySelectorAll("[data-h]").forEach(e => { e.textContent = C.heures[e.dataset.h] || ""; e.hidden = !e.textContent });
if (Object.values(C.heures).some(Boolean)) { $("noteH").textContent = "Horaires provisoires : ils peuvent encore changer un peu."; $("noteH").hidden = !C.horairesProvisoires }
$("prix").textContent = C.prixNuit + " €";
document.querySelectorAll("[data-prix]").forEach(e => e.textContent = C.prixNuit);
if (C.repondreAvant) $("avant").textContent = ` Merci de répondre avant le ${C.repondreAvant}.`;

/* ── Réponse ── */
const REG = ["Végétarien", "Végan", "Sans gluten", "Sans lactose", "Sans porc", "Halal"];
const gens = $("gens"); let n = 0;
const neuf = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
let id = neuf();
function question(texte, type, nom, choix, deux) {
  return el("fieldset", { className: "q" }, el("legend", { textContent: texte }),
    el("div", { className: "choix" + (deux ? " deux" : "") }, ...choix.map(([v, t], i) =>
      el("label", {}, el("input", { type, name: nom, value: v, id: `${nom}-${i}` }), el("span", { textContent: t })))));
}
function ajouter(focus) {
  const k = "p" + (++n), nom = el("input", { id: k + "-nom", autocomplete: n === 1 ? "name" : "off", maxLength: 100 });
  const vient = question("Vous venez\u00a0?", "radio", k + "-vient", [["Oui", "Oui, avec joie"], ["Non", "Non, j’ai mieux à faire"]], true);
  const dort = question("Vous dormez sur place\u00a0?", "radio", k + "-dort", [["Oui", `Oui (${C.prixNuit} € la nuit)`], ["Non", "Non"]], true);
  const regime = question("Un régime alimentaire particulier\u00a0?", "checkbox", k + "-regime", REG.map(r => [r, r]));
  const all = el("input", { id: k + "-all", maxLength: 300, placeholder: "Arachides, fruits de mer…" });
  const suite = el("div", {}, dort, regime, el("label", { className: "champ" }, "Allergies ou autres précisions", all));
  const ote = el("button", { type: "button", textContent: "Retirer" });
  const tete = el("span");
  const bloc = el("fieldset", { className: "pers" }, el("legend", {}, tete, ote), el("label", { className: "champ" }, "Prénom et nom", nom), vient, suite);
  const val = q => q.querySelector("input:checked")?.value || "";
  bloc.lire = () => { const v = val(vient) === "Oui"; return { nom: nom.value.trim(), vient: val(vient), dort: v ? val(dort) : "", regime: v ? [...regime.querySelectorAll(":checked")].map(i => i.value).join(", ") : "", allergies: v ? all.value.trim() : "" } };
  bloc.q = { nom: nom.parentNode, vient, dort };
  ote.addEventListener("click", () => { bloc.remove(); ranger(); $("ajout").focus() });
  bloc.addEventListener("input", e => { faute(e.target.closest(".faux"), ""); suite.hidden = val(vient) === "Non"; total() });
  vient.addEventListener("change", e => { if (e.target.value === "Oui") coeurs(e.target.parentNode) });
  gens.append(bloc); ranger(); if (focus) nom.focus();
}
function ranger() {
  const L = [...gens.children];
  L.forEach((b, i) => { b.querySelector("legend span").textContent = i ? `Personne ${i + 1}` : "Vous"; b.querySelector("legend button").hidden = L.length < 2 });
  total();
}
function total() {
  const d = [...gens.children].map(b => b.lire()).filter(p => p.dort === "Oui").length;
  $("total").hidden = !d;
  $("total").textContent = d ? `${d} personne${d > 1 ? "s" : ""} sur place : ${d * C.prixNuit} € pour la nuit.` : "";
}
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
  const blocs = [...gens.children], personnes = blocs.map(b => b.lire()); let premier;
  blocs.forEach((b, i) => {
    const p = personnes[i], v = [["nom", !p.nom, "Écrivez le prénom et le nom."], ["vient", !p.vient, "Choisissez oui ou non."], ["dort", p.vient === "Oui" && !p.dort, "Choisissez oui ou non."]];
    v.forEach(([c, ko, t]) => { faute(b.q[c], ko ? t : ""); if (ko) premier ||= b.q[c].querySelector("input") });
  });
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
  $("mL").replaceChildren(...P.map(p => el("li", {}, el("strong", { textContent: p.nom }), " : " + (p.vient === "Oui" ? ["présent·e", p.dort === "Oui" ? "dort sur place" : "ne dort pas sur place", p.regime, p.allergies].filter(Boolean).join(", ") : "absent·e"))));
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
  const teintes = [["#ffffff", "#fffdfa", "#f8ece6"], ["#ffffff", "#fffaf6", "#f3dfd8"], ["#e59a98", "#cb5a62", "#a83a48"], ["#efb9b3", "#da7d7e", "#bd5560"], ["#d97a7c", "#b84452", "#962f3f"], ["#f6d5cf", "#eaaca8", "#d08484"]].map(t => goutte(...t)), h = (a, b) => a + Math.random() * (b - a);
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
const poses = document.querySelectorAll(".save,.e-ph,.e-va,.e-ch,.e-ab,.e-bu,.recit,.jour li,.cadres .cadre,.lieu>div,.cle,.nappe");
const pose = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { x.target.classList.add("la"); pose.unobserve(x.target) } }), { threshold: .15 });
poses.forEach(e => { e.classList.add("pose"); pose.observe(e) });

/* ── Première page : les deux plans de branches glissent selon la souris ou l'inclinaison du téléphone ── */
if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
  const hero = document.getElementById("accueil"), borne = v => Math.max(-1, Math.min(1, v)).toFixed(3);
  const glisse = (x, y) => { hero.style.setProperty("--px", borne(x)); hero.style.setProperty("--py", borne(y)) };
  hero.addEventListener("pointermove", e => { if (e.pointerType === "mouse") glisse(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1) });
  let base = null;
  addEventListener("deviceorientation", e => {
    if (e.gamma === null || scrollY > innerHeight) return;
    base ??= e.beta; glisse(e.gamma / 25, (e.beta - base) / 25);
  });
}

/* ── Première page : gypsophile, pétales et feuille d'or qui tombent doucement ── */
if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
  const toile = $("chute"), c = toile.getContext("2d"), h = (a, b) => a + Math.random() * (b - a);
  let W, H, L = [], boucle = 0, avant = 0;
  const neuve = haut => { const t = Math.random(), z = h(.55, 1.250); return { g: t < .5 ? 0 : t < .78 ? 1 : 2, z, x: h(0, W), y: haut ? -20 : h(-20, H), v: h(16, 30) * z, a: h(0, 6.28), va: h(-.5, .5), ph: h(0, 6.28), f: h(.5, 1) } };
  const taille = () => { const d = Math.min(devicePixelRatio || 1, 2); W = toile.clientWidth; H = toile.clientHeight; toile.width = W * d; toile.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); const n = W < 600 ? 20 : 40; if (L.length !== n) L = Array.from({ length: n }, () => neuve(false)) };
  const dessine = (p, t) => {
    c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(p.z, p.z * (p.g ? .35 + .65 * Math.abs(Math.cos(t * p.f + p.ph)) : 1)); c.lineWidth = .7;
    if (p.g === 0) { // fleur de gypsophile
      c.fillStyle = "#fff"; c.strokeStyle = "rgba(122,134,92,.6)";
      for (let i = 0; i < 5; i++) { c.rotate(1.2566); c.beginPath(); c.ellipse(0, -4.600, 2.900, 4.100, 0, 0, 6.29); c.fill(); c.stroke() }
      c.fillStyle = "#d8b25a"; c.beginPath(); c.arc(0, 0, 1.900, 0, 6.29); c.fill();
    } else if (p.g === 1) { // pétale ivoire
      c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-9, 3, -6, -8, 0, -7); c.bezierCurveTo(6, -8, 9, 3, 0, 9);
      c.fillStyle = "#fbf1dc"; c.fill(); c.strokeStyle = "rgba(190,152,84,.7)"; c.stroke();
    } else { // éclat de feuille d'or
      const o = Math.abs(Math.cos(t * p.f * 1.600 + p.ph)); c.fillStyle = `hsl(42 ${58 + o * 22}% ${46 + o * 34}%)`;
      c.beginPath(); c.moveTo(-4, -1.500); c.lineTo(-.5, -4); c.lineTo(3.600, -2.200); c.lineTo(3, 2.400); c.lineTo(-1.600, 3.500); c.fill();
    }
    c.restore();
  };
  const image = m => {
    const dt = Math.min(.05, (m - avant) / 1000), t = m / 1000; avant = m; c.clearRect(0, 0, W, H);
    L.forEach((p, i) => { p.y += p.v * dt; p.x += Math.sin(t * p.f + p.ph) * 13 * dt; p.a += p.va * dt; if (p.y > H + 20) L[i] = neuve(true); dessine(L[i], t) });
    boucle = requestAnimationFrame(image);
  };
  addEventListener("resize", taille); taille();
  new IntersectionObserver(([x]) => { cancelAnimationFrame(boucle); if (x.isIntersecting) { avant = performance.now(); boucle = requestAnimationFrame(image) } }).observe(toile);
}

/* ── Bouton flottant : masqué sur l'enveloppe et sur le formulaire ── */
const etat = {};
const guet = new IntersectionObserver(L => { L.forEach(x => etat[x.target.id || "pied"] = x.isIntersecting); $("flot").classList.toggle("vu", !Object.values(etat).some(Boolean)) });
[$("accueil"), $("dormir"), $("rsvp"), document.querySelector("footer")].forEach(x => guet.observe(x));
}
