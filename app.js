{
const C = window.MARIAGE, $ = id => document.getElementById(id), racine = document.documentElement;
const el = (n, p = {}, ...k) => { const e = Object.assign(document.createElement(n), p); e.append(...k); return e };

/* ── Enveloppe ── */
let vue = false; try { vue = sessionStorage.getItem("ouverte") === "1" } catch (e) {}
const ouvrir = () => { racine.classList.remove("ferme"); document.getElementById("ouvrir").disabled = true; try { sessionStorage.setItem("ouverte", "1") } catch (e) {} };
// Le sceau cede, le rabat pivote, la vue recule, puis l'invitation monte (tout est regle dans style.css)
const deplier = () => { if (racine.classList.contains("ferme")) ouvrir() };
document.getElementById("pli").addEventListener("click", deplier);
if (vue || location.hash.length > 1) { racine.classList.add("vu"); ouvrir(); if (location.hash.length > 1) document.querySelector(location.hash.replace(/[^#\w-]/g, ""))?.scrollIntoView() }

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


/* ── Cadres dorés ── */
document.querySelectorAll("[data-photo]").forEach(e => {
  const p = (C.photos || [])[e.dataset.photo], o = e.classList.contains("ovale");
  e.append(p ? el("img", { className: "photo", src: p, alt: "Lucie & Adrien", loading: "lazy" })
             : el("div", { className: "photo mono", ariaHidden: "true" }, el("span", {}, "L ", el("i", { textContent: "&" }), " A")),
    el("img", { className: "bord", src: `img/cadre-${o ? "ovale" : "rect"}.webp`, alt: "", width: o ? 600 : 660, height: o ? 780 : 600 }));
});

/* ── Petit « ouin » de bébé quand on répond non ── */
// Sons charges et decodes d'avance : ils partent a l'instant du clic
const sons = {}, prets = {}; let ondes = null, joue = null;
["yeah", "ouin"].forEach(n => sons[n] = fetch(`img/${n}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null));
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
$("cabine").append(...bande());


/* ── Le fil de notre histoire ── */
$("etapes").append(...(C.etapes || []).map(([t, x]) => el("li", {}, el("h3", { textContent: t }), el("p", { textContent: x.replace("{date}", D.complet) }))));
$("fil").hidden = (C.etapes || []).length !== 3;

/* ── Lieu, horaires, prix ── */
document.querySelectorAll("[data-lieu]").forEach(e => { e.textContent = C.lieu ? "Au " + C.lieu : ""; e.hidden = !C.lieu });
if (C.histoire) $("recit").textContent = C.histoire;
if (ou) {
  if (C.lieu) $("nomLieu").textContent = C.lieu;
  $("txtLieu").replaceChildren(C.adresse || "L’adresse exacte arrive bientôt, sur cette page.");
  if (C.adresse) { $("carte").hidden = false; $("carte").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(ou) }
}
document.querySelectorAll("[data-h]").forEach(e => { e.textContent = C.heures[e.dataset.h] || ""; e.hidden = !e.textContent });
if (Object.values(C.heures).some(Boolean)) { $("noteH").textContent = "Horaires provisoires : ils peuvent encore changer un peu."; $("noteH").hidden = !C.horairesProvisoires }
$("prix").textContent = C.prixNuit + " €";
document.querySelectorAll("[data-prix]").forEach(e => e.textContent = C.prixNuit);
if (C.repondreAvant) $("avant").textContent = ` Merci de nous répondre avant le ${C.repondreAvant}.`;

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
  const arrive = question("Vous arrivez quel jour\u00a0?", "radio", k + "-arrive", [["Samedi", "Le samedi, jour J"], ["Vendredi", "Dès le vendredi"]], true);
  arrive.querySelector("input").checked = true;
  arrive.append(el("small", { className: "aide-q", textContent: "Arriver la veille, c’est possible : il suffit de nous le préciser ici." }));
  const regime = question("Un régime alimentaire particulier\u00a0?", "checkbox", k + "-regime", REG.map(r => [r, r]));
  const all = el("input", { id: k + "-all", maxLength: 300, placeholder: "Arachides, fruits de mer…" });
  const suite = el("div", {}, arrive, dort, regime, el("label", { className: "champ" }, "Allergies ou autres précisions", all));
  const ote = el("button", { type: "button", textContent: "Retirer" });
  const tete = el("span");
  const bloc = el("fieldset", { className: "pers" }, el("legend", {}, tete, ote), el("label", { className: "champ" }, "Prénom et nom", nom), vient, suite);
  const val = q => q.querySelector("input:checked")?.value || "";
  bloc.lire = () => { const v = val(vient) === "Oui"; return { nom: nom.value.trim(), vient: val(vient), arrive: v ? val(arrive) : "", dort: v ? val(dort) : "", regime: v ? [...regime.querySelectorAll(":checked")].map(i => i.value).join(", ") : "", allergies: v ? all.value.trim() : "" } };
  bloc.q = { nom: nom.parentNode, vient, dort };
  ote.addEventListener("click", () => { bloc.remove(); ranger(); $("ajout").focus() });
  bloc.addEventListener("input", e => { faute(e.target.closest(".faux"), ""); suite.hidden = val(vient) === "Non"; total() });
  vient.addEventListener("change", e => { if (e.target.value === "Oui") { son("yeah", .8); coeurs(e.target.parentNode) } else son("ouin", .6); });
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
  $("total").textContent = d ? `${d} personne${d > 1 ? "s" : ""} sur place : ${d * C.prixNuit} € pour la nuit de samedi à dimanche.` : "";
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
let niche; $("toutou").addEventListener("click", e => {
  const t = e.currentTarget; clearTimeout(niche);
  if (t.classList.toggle("sorti")) niche = setTimeout(() => t.classList.remove("sorti"), 4500);
});

const poses = document.querySelectorAll(".fil,.recit,.jour li,.cadres .cadre,.lieu>div,.adieu");
const pose = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { x.target.classList.add("la"); pose.unobserve(x.target) } }), { threshold: .15 });
poses.forEach(e => { e.classList.add("pose"); pose.observe(e) });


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

/* ── Bouton flottant : masqué sur l'enveloppe et sur le formulaire ── */
const etat = {};
const guet = new IntersectionObserver(L => { L.forEach(x => etat[x.target.id || "pied"] = x.isIntersecting); $("flot").classList.toggle("vu", !Object.values(etat).some(Boolean)) });
[$("accueil"), $("dormir"), $("rsvp"), document.querySelector("footer")].forEach(x => guet.observe(x));
}

/* Boule disco : une vraie sphere de petits miroirs qui tourne doucement, peinte par-dessus l'aquarelle */
(() => {
  const img = document.querySelector(".brille .objet");
  if (!img || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const N = 300, R = N / 2, c = document.createElement("canvas"), x = c.getContext("2d");
  if (!x) return;
  c.width = c.height = N; c.className = "sphere"; c.setAttribute("aria-hidden", "true");
  let g = 11; const h = () => (g = (g * 16807) % 2147483647) / 2147483647;
  const L = 15, nb = [], mir = [], TAU = 2 * Math.PI, ci = Math.cos(.3), si = Math.sin(.3);
  const tons = [[255, 253, 246], [198, 196, 186], [170, 168, 157], [122, 119, 108], [236, 184, 88], [186, 203, 166], [150, 115, 62]], part = [.24, .52, .72, .82, .91, .97, 1];
  for (let r = 0; r < L; r++) {
    const la = ((r + .5) / L - .5) * Math.PI, n = Math.max(5, Math.round(2 * L * Math.cos(la)));
    nb.push(n);
    mir.push(Array.from({ length: n }, () => { const t = h(); return { t: tons[part.findIndex(p => t <= p)], a: h() * .16 - .08, b: h() * TAU, sl: Math.sin(la), cl: Math.cos(la), l: 0 } }));
  }
  // pour chaque point du disque : sa rangee, sa longitude, son ombre
  const P = [], im = x.createImageData(N, N), D = im.data;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = (i + .5 - R) / R, v = (j + .5 - R) / R, q = u * u + v * v;
    if (q >= 1) continue;
    const z = Math.sqrt(1 - q), y2 = v * ci - z * si, z2 = v * si + z * ci, f = (Math.asin(Math.max(-1, Math.min(1, y2))) / Math.PI + .5) * L, r = Math.min(L - 1, f | 0);
    P.push(4 * (j * N + i), r, Math.atan2(u, z2) / TAU + 1, Math.abs(f - r - .5), (.66 + .34 * Math.min(1, z * 1.9)) * (1.03 - .16 * (u * .6 + v * .7)) * (.985 + .03 * h()), Math.min(1, (1 - Math.sqrt(q)) * R / 1.5) * 255);
  }
  const peins = t => {
    const a = t / 46000;                                  // un tour en 46 secondes
    for (let r = 0; r < L; r++) for (let k = 0; k < nb[r]; k++) {
      const m = mir[r][k], o = ((k + .5) / nb[r] - a) * TAU, nx = Math.sin(o) * m.cl, nz0 = Math.cos(o) * m.cl, ny = m.sl * ci + nz0 * si, nz = nz0 * ci - m.sl * si;
      const e = Math.max(0, -.45 * nx - .55 * ny + .7 * nz + m.a);
      m.l = .74 + .24 * e + .55 * Math.max(0, Math.sin(o * 3 + m.b)) ** 14 * e;   // le miroir accroche un projecteur
    }
    for (let p = 0; p < P.length; p += 6) {
      const r = P[p + 1], n = nb[r], w = (P[p + 2] + a) % 1 * n, k = Math.min(n - 1, w | 0), m = mir[r][k];
      const d = Math.max(P[p + 3], Math.abs(w - k - .5)), s = Math.min(1, Math.max(0, (d - .43) / .05)), l = m.l * P[p + 4] * (1.05 - .1 * (w - k)), i = P[p];
      for (let q = 0; q < 3; q++) D[i + q] = m.t[q] * l * (1 - s) + (146 - 9 * q) * P[p + 4] * s;
      D[i + 3] = P[p + 5];
    }
    x.putImageData(im, 0, 0);
  };
  let vue = false, der = 0;
  const tour = t => { if (!vue) return; if (t - der > 38) { der = t; peins(t) } requestAnimationFrame(tour) };
  peins(performance.now()); img.after(c);
  new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !vue) { vue = true; requestAnimationFrame(tour) } vue = v }).observe(img);
})();
