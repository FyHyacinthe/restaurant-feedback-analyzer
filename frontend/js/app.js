/* Analyseur d'avis – interface web (aucune dépendance, aucun outil de build).
   Les textes venant des utilisateurs ou de l'API sont toujours insérés avec textContent, jamais avec innerHTML. */

const API = (new URLSearchParams(location.search).get("api") || "").replace(/\/$/, "");
const CLASSES = ["positif", "neutre", "négatif"];                    // ordre d'affichage fixe
const LIBELLE = { positif: "Positif", négatif: "Négatif", neutre: "Neutre" };
const LIBELLE_SUJET = { nourriture: "Nourriture", service: "Service", prix: "Prix", ambiance: "Ambiance", "général": "Général" };
const VAR_COULEUR = { positif: "var(--pos)", négatif: "var(--neg)", neutre: "var(--neu)" };
const MAX_AVIS = 500;
const TAILLE_LOT = 100;
const SEUIL_INCERTAIN = 0.5;

const EXEMPLES = [
  { nom: "Avis enthousiaste", texte: "Excellent restaurant, les plats sont délicieux et le service est super !" },
  { nom: "Avis critique", texte: "C'est beaucoup trop cher et pas bon du tout. Je ne reviendrai jamais." },
  { nom: "Avis nuancé", texte: "La nourriture était très bonne mais le service était lent et l'attente trop longue." },
];
const EXEMPLE_FICHIER = [
  "Excellent restaurant, les plats sont délicieux et le service est super !",
  "C'est beaucoup trop cher et pas bon du tout.",
  "Une ambiance magnifique, on a adoré !",
  "Le serveur était désagréable et les plats étaient mauvais.",
  "Très bon rapport qualité prix, les portions sont généreuses.",
  "Nous avons pris le menu du jour.",
  "Le service était lent mais la nourriture était très bonne.",
  "Trop bruyant, trop cher, et le service est insupportable.",
  "Le personnel est très sympathique et la nourriture est excellente.",
  "Nourriture décevante, service nul, une vraie déception.",
  "Les desserts sont fantastiques et le cadre est charmant.",
  "Le restaurant est situé près de la gare.",
  "Les prix sont élevés mais ça en vaut la peine.",
  "Accueil exécrable et nourriture médiocre, à éviter absolument.",
  "Un repas parfait, je recommande vivement cet endroit.",
  "La carte des vins est correcte et l'ambiance est agréable.",
].join("\n");

/* ------------------------------------------------------------------ utilitaires */
const $ = (sel, racine = document) => racine.querySelector(sel);
const NS_SVG = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}, ...enfants) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k === "style") for (const [p, val] of Object.entries(v)) n.style.setProperty(p, val);
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? "" : v);
  }
  for (const e of enfants.flat(Infinity)) {
    if (e === null || e === undefined || e === false) continue;
    n.append(e instanceof Node ? e : document.createTextNode(String(e)));
  }
  return n;
}

const nf = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2, minimumFractionDigits: 2, signDisplay: "always" });
const pct = (v) => `${Math.round(v * 100)}\u00a0%`;
const entier = (v) => new Intl.NumberFormat("fr-FR").format(v);

const GLYPHES = {
  positif: "M26 17v18M17 26h18",
  négatif: "M17 26h18",
  neutre: "M18 21.5h16M18 30.5h16",
};
function iconeSentiment(classe, taille = 52) {
  const s = document.createElementNS(NS_SVG, "svg");
  s.setAttribute("viewBox", "0 0 52 52");
  s.setAttribute("width", taille); s.setAttribute("height", taille);
  s.setAttribute("aria-hidden", "true");
  s.style.setProperty("--c", VAR_COULEUR[classe]);
  s.innerHTML = `<circle cx="26" cy="26" r="23" style="fill:color-mix(in srgb,var(--c) 20%,transparent);stroke:var(--c)" stroke-width="2.5"/>
    <path d="${GLYPHES[classe]}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
  return s;
}
const ICONES_ETAT = {
  stable: { couleur: "var(--ok)", dessin: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' },
  a_surveiller: { couleur: "var(--alerte)", dessin: '<path d="M12 3.5l9.5 16.5h-19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4.5M12 17.2v.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' },
  derive: { couleur: "var(--crit)", dessin: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' },
  insuffisant: { couleur: "var(--neu)", dessin: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5.5l3.5 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' },
};
const LIBELLE_ETAT = { stable: "Normal", a_surveiller: "À surveiller", derive: "Dérive probable", insuffisant: "Pas assez de données" };
function iconeEtat(etat) {
  const s = document.createElementNS(NS_SVG, "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
  s.style.color = ICONES_ETAT[etat].couleur;
  s.innerHTML = ICONES_ETAT[etat].dessin;
  return s;
}
function petiteIcone(classe) {
  const s = iconeSentiment(classe, 16);
  return s;
}

/* infobulle partagée : jamais indispensable, les valeurs sont aussi lisibles dans la page */
const bulle = $("#infobulle");
function placerBulle(x, y) {
  const w = bulle.offsetWidth, h = bulle.offsetHeight;
  let gauche = x + 14, haut = y - h - 12;
  if (gauche + w > innerWidth - 8) gauche = x - w - 14;
  if (gauche < 8) gauche = 8;
  if (haut < 8) haut = y + 18;
  bulle.style.left = `${gauche}px`; bulle.style.top = `${haut}px`;
}
function infobulle(noeud, contenu) {                         // contenu() -> [valeur, libellé]
  const montrer = (x, y) => {
    const [valeur, libelle] = contenu();
    bulle.replaceChildren(el("strong", { text: valeur }), libelle);
    bulle.hidden = false; placerBulle(x, y);
  };
  const cacher = () => { bulle.hidden = true; };
  noeud.addEventListener("pointermove", (e) => montrer(e.clientX, e.clientY));
  noeud.addEventListener("pointerleave", cacher);
  noeud.addEventListener("focus", () => { const r = noeud.getBoundingClientRect(); montrer(r.left + r.width / 2, r.top); });
  noeud.addEventListener("blur", cacher);
  noeud.tabIndex = 0;
  const [v, l] = contenu();
  noeud.setAttribute("aria-label", `${l} : ${v}`);
  return noeud;
}

function segment(classe, valeur, libelle, formater) {
  const s = el("div", { class: `rep-seg c-${classe}`, role: "img" });
  s.style.flex = `${valeur} 1 0`;
  return infobulle(s, () => [formater(valeur), libelle]);
}
function legende(classes, valeurs, formater) {
  return el("div", { class: "legende" }, classes.map((c) =>
    el("span", { class: "legende-item" }, el("span", { class: `pastille c-${c}` }), LIBELLE[c], " ", el("b", { text: formater(valeurs[c] ?? 0) }))));
}

async function api(chemin, corps) {
  let rep;
  try {
    rep = await fetch(API + chemin, corps ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) } : undefined);
  } catch {
    throw new Error("Le serveur ne répond pas. Vérifiez qu'il est lancé, puis réessayez.");
  }
  if (!rep.ok) {
    if (rep.status === 422) throw new Error("L'avis est vide ou trop long. Écrivez au moins un mot, 2 000 caractères au plus.");
    if (rep.status === 503) throw new Error("Les modèles ne sont pas chargés sur le serveur. Exécutez les notebooks 06 et 07, puis relancez le serveur.");
    throw new Error(`Le serveur a renvoyé une erreur (${rep.status}). Réessayez dans un instant.`);
  }
  return rep.json();
}

/* ------------------------------------------------------------------ navigation */
const pages = [...document.querySelectorAll("[data-page]")];
const liens = [...document.querySelectorAll("[data-route]")];
const TITRES = { avis: "Un avis", fichier: "Un fichier", suivi: "Suivi du modèle" };
let premiereNavigation = true;
function naviguer() {
  const h = location.hash.replace(/^#\//, "");
  const nom = TITRES[h] ? h : "avis";
  pages.forEach((p) => { p.hidden = p.dataset.page !== nom; });
  liens.forEach((l) => l.dataset.route === nom ? l.setAttribute("aria-current", "page") : l.removeAttribute("aria-current"));
  document.title = `${TITRES[nom]} – Analyseur d'avis`;
  if (!premiereNavigation) $(`[data-page="${nom}"] h1`).focus({ preventScroll: true });
  premiereNavigation = false;
  bulle.hidden = true;
  if (nom === "suivi") chargerSuivi();
}
addEventListener("hashchange", naviguer);

/* ================================================================== PAGE « UN AVIS » */
const champTexte = $("#texte"), lecture = $("#lecture"), boutonAnalyser = $("#analyser");
let numeroRequete = 0;

$("#exemples").append(...EXEMPLES.map((ex) => el("button", {
  type: "button", class: "puce", text: ex.nom,
  onclick: () => { champTexte.value = ex.texte; majCompteur(); analyser(ex.texte); },
})));
function majCompteur() { $("#compteur").textContent = `${entier(champTexte.value.length)} / 2\u202f000`; }
champTexte.addEventListener("input", majCompteur);
$("#effacer").addEventListener("click", () => { champTexte.value = ""; majCompteur(); etatVide(); champTexte.focus(); });
$("#form-avis").addEventListener("submit", (e) => {
  e.preventDefault();
  const t = champTexte.value.trim();
  if (!t) { afficherErreur("Écrivez ou collez un avis avant de lancer l'analyse."); champTexte.focus(); return; }
  analyser(t);
});

function etatVide() {
  numeroRequete++;
  lecture.replaceChildren(el("div", { class: "lecture-vide" },
    el("h2", { text: "Le résultat s'affichera ici" }),
    el("p", { text: "Vous y verrez le sentiment de l'avis, les sujets abordés et le texte annoté : les mots qui ont fait pencher le résultat y sont soulignés." })));
}
function afficherErreur(message) {
  lecture.replaceChildren(el("div", { class: "message erreur", role: "alert" }, el("strong", { text: "Analyse impossible. " }), message));
}

async function analyser(texte) {
  const moi = ++numeroRequete;
  lecture.setAttribute("aria-busy", "true"); boutonAnalyser.disabled = true;
  try {
    const [p, e] = await Promise.all([api("/predict", { texte }), api("/explain", { texte, n: 15 })]);
    if (moi === numeroRequete) afficherResultat(texte, p, e);
  } catch (err) {
    if (moi === numeroRequete) afficherErreur(err.message);
  } finally {
    if (moi === numeroRequete) { lecture.setAttribute("aria-busy", "false"); boutonAnalyser.disabled = false; }
  }
}

function annoter(texte, e) {
  const poids = new Map();
  for (const t of [...e.pour, ...e.contre]) if (!t.terme.includes(" ")) poids.set(t.terme, t.contribution);
  const inconnus = new Set(e.mots_ignores);
  const classe = e.classe_expliquee;
  const racine = el("p", { class: "annote", style: { "--c": VAR_COULEUR[classe] } });
  let compte = 0;

  const marquer = (mot, terme) => {
    if (poids.has(terme)) {
      const w = poids.get(terme); compte++;
      return infobulle(el("span", { class: `m ${w > 0 ? "pour" : "contre"}`, text: mot }),
        () => [nf.format(w), w > 0 ? `pousse vers « ${LIBELLE[classe]} »` : `va à l'encontre de « ${LIBELLE[classe]} »`]);
    }
    if (inconnus.has(terme)) {
      return infobulle(el("span", { class: "m inconnu", text: mot }), () => ["Mot inconnu", "le modèle ne l'a pas vu à l'entraînement, il ne compte pas"]);
    }
    return document.createTextNode(mot);
  };

  const morceaux = texte.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*|[^\p{L}\p{N}]+/gu) || [];
  for (const m of morceaux) {
    if (!/[\p{L}\p{N}]/u.test(m)) { racine.append(m); continue; }
    const bas = m.toLowerCase().normalize("NFC");
    if (/^\d/.test(bas)) { racine.append(marquer(m, "nombre")); continue; }
    if (bas.replace(/['’]/g, "") === "aujourdhui") { racine.append(marquer(m, "aujourdhui")); continue; }
    const el_ = bas.match(/^(n|qu|jusqu|lorsqu|puisqu|[cdjlmst])['’](.+)$/u);
    if (el_) {
      const prefixe = m.slice(0, el_[1].length + 1), reste = m.slice(el_[1].length + 1);
      racine.append(el_[1] === "n" ? marquer(prefixe, "ne") : prefixe, marquer(reste, el_[2]));
    } else {
      racine.append(marquer(m, bas));
    }
  }
  return { noeud: racine, compte, inconnus: [...inconnus] };
}

function afficherResultat(texte, p, e) {
  const classe = p.sentiment;
  const incertain = p.confiance < SEUIL_INCERTAIN;
  const annote = annoter(texte, e);

  const verdict = el("div", null,
    el("div", { class: "verdict" },
      iconeSentiment(classe),
      el("div", null,
        el("h2", { class: "verdict-mot", text: LIBELLE[classe] }),
        el("p", { class: "verdict-sous" }, "Confiance du modèle : ", el("strong", { text: pct(p.confiance) })))),
    incertain && el("p", { class: "incertain" }, el("strong", { text: "Résultat incertain. " }), "Le modèle hésite entre plusieurs sentiments : relisez cet avis vous-même."));

  const barre = el("div", { class: "rep", role: "group", "aria-label": "Probabilité de chaque sentiment" },
    CLASSES.filter((c) => (p.probabilites[c] || 0) > 0.0005).map((c) => segment(c, p.probabilites[c], LIBELLE[c], pct)));
  const blocProba = el("div", { class: "bloc" }, el("h3", { text: "Probabilité de chaque sentiment" }), barre, legende(CLASSES, p.probabilites, pct));

  const cle = el("div", { class: "cle", style: { "--c": VAR_COULEUR[classe] } },
    el("span", null, el("span", { class: "ex pour", text: "mot" }), `pousse vers « ${LIBELLE[classe]} »`),
    el("span", null, el("span", { class: "ex contre", text: "mot" }), "va à l'encontre"),
    annote.inconnus.length > 0 && el("span", null, el("span", { class: "ex inconnu", text: "mot" }), "inconnu du modèle"));
  const blocTexte = el("div", { class: "bloc" },
    el("h3", { text: "Les mots qui ont pesé" }), annote.noeud, cle,
    annote.inconnus.length > 0 && el("p", { class: "note" },
      "Le modèle ne connaît pas ", annote.inconnus.slice(0, 8).map((m, i, t) => [el("strong", { text: m }), i < t.length - 1 ? ", " : ""]),
      ". Ces mots n'ont pas compté dans l'analyse : le résultat peut donc être moins fiable."),
    annote.compte === 0 && el("p", { class: "note", text: "Aucun mot n'a pesé nettement dans ce résultat." }));

  const blocSujets = el("div", { class: "bloc" }, el("h3", { text: "Sujets repérés" }),
    p.aspects.length
      ? el("div", { class: "sujets" }, p.aspects.map((a) => el("span", { class: "sujet", text: LIBELLE_SUJET[a] || a })))
      : el("p", { class: "discret", text: "Aucun sujet précis repéré dans cet avis." }));

  const termes = [...e.pour, ...e.contre].sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));
  const maxi = Math.max(...termes.map((t) => Math.abs(t.contribution)), 0.01);
  const detail = termes.length ? el("details", null,
    el("summary", { text: "Voir le détail chiffré" }),
    el("div", { class: "tableau-defile" }, el("table", null,
      el("thead", null, el("tr", null, el("th", { text: "Mot ou expression" }), el("th", { text: `Poids vers « ${LIBELLE[classe]} »` }))),
      el("tbody", null, termes.map((t) => {
        const barreP = el("span", { class: "contrib-barre", style: {
          width: `${Math.abs(t.contribution) / maxi * 50}%`,
          [t.contribution > 0 ? "left" : "right"]: "50%",
          background: t.contribution > 0 ? VAR_COULEUR[classe] : "var(--encre-2)",
          opacity: t.contribution > 0 ? "1" : ".55" } });
        return el("tr", null, el("td", { text: t.terme }),
          el("td", null, el("div", { class: "contrib" }, el("span", { class: "contrib-piste" }, barreP), el("span", { class: "num", text: nf.format(t.contribution) }))));
      }))))) : null;

  lecture.replaceChildren(verdict, blocProba, blocTexte, blocSujets, detail);
}

/* ================================================================== PAGE « UN FICHIER » */
const entreeFichier = $("#fichier"), zoneDepot = $("#zone-depot"), champLignes = $("#lignes");
let fichierCharge = null;                                   // { nom, texte }
let lignes = [];                                            // résultats de l'analyse
let tri = null;                                             // null | "asc" | "desc" sur la confiance
let nbAffiches = 20;

async function chargerFichier(f) {
  if (!f) return;
  if (f.size > 2_000_000) { montrerErreurFichier("Ce fichier dépasse 2 Mo. Découpez-le ou gardez les 500 premiers avis."); return; }
  fichierCharge = { nom: f.name, texte: await f.text() };
  $("#nom-fichier").textContent = f.name;
  champLignes.value = "";
  montrerErreurFichier("");
}
entreeFichier.addEventListener("change", () => chargerFichier(entreeFichier.files[0]));
champLignes.addEventListener("input", () => { fichierCharge = null; entreeFichier.value = ""; $("#nom-fichier").textContent = "Choisir un fichier"; });
["dragenter", "dragover"].forEach((t) => zoneDepot.addEventListener(t, (e) => { e.preventDefault(); zoneDepot.classList.add("survol"); }));
["dragleave", "drop"].forEach((t) => zoneDepot.addEventListener(t, (e) => { e.preventDefault(); zoneDepot.classList.remove("survol"); }));
zoneDepot.addEventListener("drop", (e) => chargerFichier(e.dataTransfer.files[0]));
$("#exemple-fichier").addEventListener("click", () => {
  fichierCharge = null; entreeFichier.value = ""; $("#nom-fichier").textContent = "Choisir un fichier";
  champLignes.value = EXEMPLE_FICHIER;
});

function montrerErreurFichier(message) {
  const b = $("#erreur-fichier");
  b.hidden = !message;
  b.replaceChildren(...(message ? [el("strong", { text: "Analyse impossible. " }), message] : []));
}

function analyserCSV(texte) {
  texte = texte.replace(/^\uFEFF/, "");
  const premiere = texte.split(/\r?\n/, 1)[0] || "";
  const compte = (d) => premiere.split(d).length - 1;
  const delim = [";", "\t", ","].sort((a, b) => compte(b) - compte(a))[0];
  const rows = []; let champ = "", ligne = [], guillemets = false;
  const finLigne = () => { ligne.push(champ); champ = ""; if (ligne.some((x) => x.trim() !== "")) rows.push(ligne); ligne = []; };
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (guillemets) { if (c === '"') { if (texte[i + 1] === '"') { champ += '"'; i++; } else guillemets = false; } else champ += c; }
    else if (c === '"') guillemets = true;
    else if (c === delim) { ligne.push(champ); champ = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && texte[i + 1] === "\n") i++; finLigne(); }
    else champ += c;
  }
  if (champ !== "" || ligne.length) finLigne();
  return rows;
}
const NOMS_COLONNE = ["texte", "avis", "review", "reviews", "commentaire", "commentaires", "text", "comment"];

function extraireAvis(texte, nom) {
  let avis, colonne = null;
  if (nom && /\.csv$/i.test(nom)) {
    const rows = analyserCSV(texte);
    if (!rows.length) return { avis: [], colonne };
    const entete = rows[0].map((c) => c.trim().toLowerCase());
    let idx = entete.findIndex((c) => NOMS_COLONNE.includes(c));
    let donnees = rows;
    if (idx >= 0) { donnees = rows.slice(1); colonne = rows[0][idx].trim(); }
    else if (rows[0].length === 1) idx = 0;
    else {                                                   // pas d'en-tête reconnu : colonne au texte le plus long
      const moyenne = (j) => rows.reduce((s, r) => s + (r[j] || "").length, 0) / rows.length;
      idx = rows[0].map((_, j) => j).sort((a, b) => moyenne(b) - moyenne(a))[0];
      colonne = `colonne ${idx + 1}`;
    }
    avis = donnees.map((r) => (r[idx] || "").trim());
  } else {
    avis = texte.split(/\r?\n/).map((l) => l.trim());
  }
  return { avis: avis.filter(Boolean), colonne };
}

$("#form-fichier").addEventListener("submit", async (e) => {
  e.preventDefault();
  montrerErreurFichier("");
  const source = fichierCharge ? fichierCharge : { nom: "", texte: champLignes.value };
  let { avis, colonne } = extraireAvis(source.texte, source.nom);
  if (!avis.length) { montrerErreurFichier("Aucun avis trouvé. Choisissez un fichier ou collez au moins un avis, un par ligne."); return; }

  const notes = [];
  if (avis.length > MAX_AVIS) { notes.push(`Seuls les ${MAX_AVIS} premiers avis sur ${entier(avis.length)} sont analysés.`); avis = avis.slice(0, MAX_AVIS); }
  if (avis.some((a) => a.length > 2000)) { notes.push("Les avis de plus de 2 000 caractères ont été raccourcis."); avis = avis.map((a) => a.slice(0, 2000)); }
  if (colonne) notes.push(`Colonne utilisée : « ${colonne} ».`);

  const bouton = $("#lancer"), zone = $("#progression"), barre = $("#progression-barre"), texteP = $("#progression-texte");
  bouton.disabled = true; zone.hidden = false; barre.style.width = "0%"; $("#resultats").hidden = true;
  const sortie = [];
  try {
    for (let i = 0; i < avis.length; i += TAILLE_LOT) {
      texteP.textContent = `Analyse en cours : ${Math.min(i + TAILLE_LOT, avis.length)} avis sur ${avis.length}`;
      const lot = await api("/predict/batch", { textes: avis.slice(i, i + TAILLE_LOT) });
      lot.forEach((l) => sortie.push({ texte: l.texte, ...(l.resultat || {}), erreur: l.erreur || null }));
      barre.style.width = `${Math.round(Math.min(i + TAILLE_LOT, avis.length) / avis.length * 100)}%`;
    }
  } catch (err) {
    zone.hidden = true; bouton.disabled = false; montrerErreurFichier(err.message); return;
  }
  bouton.disabled = false;
  const ignores = sortie.filter((s) => s.erreur).length;
  if (ignores) notes.push(`${ignores} avis ignorés (vides après nettoyage).`);
  texteP.textContent = notes.join(" ") || `${sortie.length} avis analysés.`;
  lignes = sortie.filter((s) => !s.erreur);
  tri = null; nbAffiches = 20;
  $("#f-sentiment").value = ""; $("#f-aspect").value = ""; $("#f-incertains").checked = false;
  $("#resultats").hidden = false;
  rendreSynthese();
});

["#f-sentiment", "#f-aspect", "#f-incertains"].forEach((s) => $(s).addEventListener("change", () => { nbAffiches = 20; rendreSynthese(); }));
$("#exporter").addEventListener("click", exporterCSV);

function lignesFiltrees() {
  const fs = $("#f-sentiment").value, fa = $("#f-aspect").value, fi = $("#f-incertains").checked;
  return lignes.filter((l) => (!fs || l.sentiment === fs) && (!fa || l.aspects.includes(fa)) && (!fi || l.confiance < SEUIL_INCERTAIN));
}

function rendreSynthese() {
  const cible = $("#synthese");
  const sel = lignesFiltrees();
  if (!sel.length) { cible.replaceChildren(el("p", { class: "vide-suivi", text: "Aucun avis ne correspond à ces filtres. Modifiez-les pour voir des résultats." })); return; }

  const compte = Object.fromEntries(CLASSES.map((c) => [c, sel.filter((l) => l.sentiment === c).length]));
  const n = sel.length;
  const filtre = lignes.length !== n;
  const titre = el("p", { class: "synthese-titre" },
    el("b", { text: entier(n) }), filtre ? ` avis sélectionnés sur ${entier(lignes.length)} : ` : ` avis analysés : `,
    el("b", { text: pct(compte.positif / n) }), " positifs, ",
    el("b", { text: pct(compte.négatif / n) }), " négatifs et ",
    el("b", { text: pct(compte.neutre / n) }), " neutres.");

  const barre = el("div", { class: "rep grande", role: "group", "aria-label": "Répartition des sentiments" },
    CLASSES.filter((c) => compte[c] > 0).map((c) => segment(c, compte[c], `avis ${LIBELLE[c].toLowerCase()}s`, (v) => `${entier(v)} (${pct(v / n)})`)));
  const leg = legende(CLASSES, compte, (v) => `${entier(v)}`);

  // sujets : nombre d'avis qui mentionnent chaque sujet, selon le sentiment de l'avis entier
  const sujets = Object.keys(LIBELLE_SUJET).map((a) => {
    const avecA = sel.filter((l) => l.aspects.includes(a));
    return { a, total: avecA.length, par: Object.fromEntries(CLASSES.map((c) => [c, avecA.filter((l) => l.sentiment === c).length])) };
  }).filter((s) => s.total > 0).sort((x, y) => y.total - x.total);
  const maxTotal = Math.max(...sujets.map((s) => s.total), 1);
  const graphSujets = sujets.length ? el("div", { class: "aspects-chart" }, sujets.map((s) =>
    el("div", { class: "aspect-ligne" },
      el("span", { class: "aspect-nom", text: LIBELLE_SUJET[s.a] }),
      el("div", { class: "aspect-barre", role: "group", "aria-label": `${LIBELLE_SUJET[s.a]} : ${s.total} avis`, style: { width: `${s.total / maxTotal * 100}%` } },
        CLASSES.filter((c) => s.par[c] > 0).map((c) => segment(c, s.par[c], `${LIBELLE_SUJET[s.a]} dans des avis ${LIBELLE[c].toLowerCase()}s`, (v) => `${entier(v)} avis`))),
      el("span", { class: "aspect-total", text: entier(s.total) }))))
    : el("p", { class: "discret", text: "Aucun sujet précis repéré dans ces avis." });

  const aRelire = sel.filter((l) => l.confiance < SEUIL_INCERTAIN).length;

  // tableau
  const ordonnees = tri ? [...sel].sort((x, y) => tri === "asc" ? x.confiance - y.confiance : y.confiance - x.confiance) : sel;
  const visibles = ordonnees.slice(0, nbAffiches);
  const boutonTri = el("button", { type: "button", class: "tri", onclick: () => { tri = tri === "asc" ? "desc" : "asc"; rendreSynthese(); },
    "aria-label": "Trier par confiance" }, "Confiance", tri === "asc" ? " (croissante)" : tri === "desc" ? " (décroissante)" : "");
  const tableau = el("div", { class: "tableau-defile" }, el("table", null,
    el("thead", null, el("tr", null, el("th", { text: "Avis" }), el("th", { text: "Sentiment" }), el("th", { class: "num" }, boutonTri), el("th", { text: "Sujets" }))),
    el("tbody", null, visibles.map((l) => el("tr", null,
      el("td", { class: "td-avis", text: l.texte }),
      el("td", null, el("span", { class: "badge" }, petiteIcone(l.sentiment), LIBELLE[l.sentiment])),
      el("td", { class: "num" }, pct(l.confiance), l.confiance < SEUIL_INCERTAIN && el("span", { class: "relire", text: "à relire" })),
      el("td", null, l.aspects.length ? el("span", { class: "sujets" }, l.aspects.map((a) => el("span", { class: "sujet petit", text: LIBELLE_SUJET[a] }))) : el("span", { class: "discret", text: "–" })))))));
  const plus = ordonnees.length > nbAffiches
    ? el("button", { type: "button", class: "btn secondaire petit plus", onclick: () => { nbAffiches += 20; rendreSynthese(); } }, `Afficher 20 avis de plus (${entier(ordonnees.length - nbAffiches)} restants)`) : null;

  cible.replaceChildren(
    titre, barre, leg,
    el("div", { class: "bloc" }, el("h3", { text: "Ce dont parlent les clients" }),
      el("p", { class: "discret", style: { "margin-bottom": "16px" }, text: "Nombre d'avis qui mentionnent chaque sujet, selon le sentiment de l'avis entier. Le modèle ne donne pas encore de sentiment par sujet." }),
      graphSujets, legende(CLASSES, {}, () => "").childNodes.length ? legendeSimple() : null),
    el("div", { class: "bloc" }, el("h3", { text: `Les avis, un par un${aRelire ? ` (${entier(aRelire)} à relire)` : ""}` }),
      aRelire ? el("p", { class: "discret", style: { "margin-bottom": "10px" }, text: "« À relire » signifie que le modèle a hésité : sa confiance est inférieure à 50 %." }) : null,
      tableau, plus));
}
function legendeSimple() {
  return el("div", { class: "legende" }, CLASSES.map((c) => el("span", { class: "legende-item" }, el("span", { class: `pastille c-${c}` }), LIBELLE[c])));
}

function exporterCSV() {
  const sel = lignesFiltrees();
  const proteger = (v) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;                  // évite l'exécution de formules dans un tableur
    return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const corps = [["texte", "sentiment", "confiance", "sujets"],
    ...sel.map((l) => [l.texte, l.sentiment, String(l.confiance).replace(".", ","), l.aspects.join(", ")])]
    .map((r) => r.map(proteger).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + corps], { type: "text/csv;charset=utf-8" }));
  const a = el("a", { href: url, download: "avis_analyses.csv" });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ================================================================== PAGE « SUIVI DU MODÈLE » */
const MESSAGES_BANDEAU = {
  stable: ["Le modèle fonctionne normalement", "Les avis récents ressemblent à ceux utilisés pour les essais."],
  a_surveiller: ["À surveiller", "Certains indicateurs s'écartent de la normale. Le détail est ci-dessous."],
  derive: ["Dérive probable", "Les avis récents diffèrent nettement de ceux de l'entraînement : les résultats sont moins fiables. Pensez à réentraîner le modèle avec des avis récents."],
};
$("#actualiser").addEventListener("click", chargerSuivi);

async function chargerSuivi() {
  const cible = $("#suivi");
  cible.setAttribute("aria-busy", "true");
  cible.style.opacity = cible.childElementCount ? ".55" : "1";
  try { rendreSuivi(cible, await api("/monitoring")); }
  catch (err) { cible.replaceChildren(el("div", { class: "message erreur", role: "alert" }, el("strong", { text: "Suivi indisponible. " }), err.message)); }
  finally { cible.style.opacity = "1"; cible.setAttribute("aria-busy", "false"); }
}

function bandeau(d) {
  let titre, texte;
  if (d.statut === "insuffisant") {
    titre = d.total === 0 ? "Aucune analyse enregistrée pour l'instant" : "Pas encore assez d'analyses pour juger";
    texte = `Il faut au moins ${d.minimum_requis} avis analysés pour détecter une dérive ; il y en a ${entier(d.total)}. Analysez des avis dans « Un avis » ou « Un fichier » pour alimenter ce suivi.`;
  } else [titre, texte] = MESSAGES_BANDEAU[d.statut];
  return el("div", { class: "statut-bandeau" }, iconeEtat(d.statut), el("div", null, el("h2", { text: titre }), el("p", { text: texte })));
}

function rendreSuivi(cible, d) {
  const parts = [bandeau(d)];
  if (!d.reference) parts.push(el("p", { class: "note", text: "Le fichier de référence est absent (models/reference_monitoring.json) : la comparaison est désactivée. Générez-le avec « python -m src.reference »." }));

  const grille = el("div", { class: "suivi-grille" });

  // indicateurs
  if (d.indicateurs.length) {
    grille.append(el("div", { class: "bloc" }, el("h3", { text: "Les quatre indicateurs" }),
      d.indicateurs.map((i) => el("div", { class: "indic" },
        el("span", { class: "indic-nom", text: i.nom }),
        el("span", { class: "etat" }, iconeEtat(i.statut), LIBELLE_ETAT[i.statut]),
        el("p", { text: i.message })))));
  }

  // répartition : essais et maintenant
  if (d.total > 0 && d.reference) {
    const maxi = Math.max(...CLASSES.map((c) => Math.max(d.repartition[c] || 0, d.reference.repartition[c] || 0)), 0.01);
    const ligne = (c) => {
      const r = d.reference.repartition[c] || 0, a = d.repartition[c] || 0;
      const b1 = el("div", { class: `comp-barre c-${c} reference`, style: { width: `${r / maxi * 100}%` }, role: "img" });
      const b2 = el("div", { class: `comp-barre c-${c}`, style: { width: `${a / maxi * 100}%` }, role: "img" });
      infobulle(b1, () => [pct(r), `${LIBELLE[c]} pendant les essais`]);
      infobulle(b2, () => [pct(a), `${LIBELLE[c]} dans les avis récents`]);
      return el("div", { class: "comp-ligne" },
        el("span", { class: "legende-item" }, el("span", { class: `pastille c-${c}` }), LIBELLE[c]),
        el("div", { class: "comp-pistes" }, el("div", { class: "comp-piste" }, b1), el("div", { class: "comp-piste" }, b2)),
        el("div", { class: "comp-valeurs" }, el("div", { text: `Essais ${pct(r)}` }), el("div", { text: `Récent ${pct(a)}` })));
    };
    grille.append(el("div", { class: "bloc" }, el("h3", { text: "Sentiments : essais et avis récents" }),
      el("div", { class: "comp" }, CLASSES.map(ligne)),
      el("div", { class: "legende" },
        el("span", { class: "legende-item" }, el("span", { class: "pastille reference" }), "Pendant les essais"),
        el("span", { class: "legende-item" }, el("span", { class: "pastille", style: { background: "var(--encre-2)" } }), "Avis récents"))));
  }
  if (grille.childElementCount) parts.push(grille);

  // activité par jour
  if (d.par_jour.length) {
    const maxJ = Math.max(...d.par_jour.map((j) => j.total), 1);
    const colonnes = d.par_jour.map((j) => {
      const pile = el("div", { class: "jour-pile", style: { height: `${j.total / maxJ * 100}%` } },
        [...CLASSES].reverse().filter((c) => j[c] > 0).map((c) => segment(c, j[c], `${j.jour} : avis ${LIBELLE[c].toLowerCase()}s`, (v) => `${entier(v)}`)));
      return el("div", { class: "jour" }, pile);
    });
    parts.push(el("div", { class: "bloc" }, el("h3", { text: "Avis analysés par jour" }),
      el("div", { class: "jours", role: "group", "aria-label": "Avis analysés par jour" }, colonnes),
      el("div", { class: "jours-etiquettes" }, d.par_jour.map((j) => el("span", { text: `${j.jour.slice(8, 10)}/${j.jour.slice(5, 7)}` }))),
      legendeSimple()));
  }

  // fiabilité du modèle
  const m = d.modele || {};
  if (m.exactitude_test != null) {
    parts.push(el("div", { class: "bloc" }, el("h3", { text: "Fiabilité du modèle" }),
      el("div", { class: "fiab" },
        el("div", null, el("div", { class: "fiab-valeur", text: pct(m.exactitude_test) }), el("div", { class: "fiab-texte", text: "d'avis bien classés sur des avis que le modèle n'avait jamais vus" })),
        m.hasard != null && el("div", null, el("div", { class: "fiab-valeur", text: pct(m.hasard) }), el("div", { class: "fiab-texte", text: "obtenus en répondant toujours la classe la plus fréquente" })),
        m.f1_aspects_test != null && el("div", null, el("div", { class: "fiab-valeur", text: String(m.f1_aspects_test).replace(".", ",") }), el("div", { class: "fiab-texte", text: "score moyen (F1) pour repérer les sujets, sur 1" }))),
      el("p", { class: "discret", style: { "margin-top": "16px", "max-width": "64ch" }, text: "Le modèle se trompe donc environ une fois sur trois. Utilisez-le pour repérer des tendances sur beaucoup d'avis, et relisez les avis marqués « à relire »." })));
  }

  // table des chiffres
  if (d.total > 0) {
    const lignesT = [["Analyses enregistrées", entier(d.total)], ["Confiance moyenne", pct(d.confiance_moyenne || 0)],
      ["Longueur moyenne d'un avis", `${String(d.longueur_moyenne).replace(".", ",")} mots`], ["Part de mots inconnus", pct(d.taux_inconnus || 0)],
      ["Prédictions incertaines", pct(d.part_incertains || 0)],
      ...Object.entries(d.aspects).sort((a, b) => b[1] - a[1]).map(([a, v]) => [`Sujet « ${LIBELLE_SUJET[a] || a} » mentionné`, `${entier(v)} fois`])];
    parts.push(el("details", null, el("summary", { text: "Voir les chiffres" }),
      el("div", { class: "tableau-defile" }, el("table", null, el("tbody", null, lignesT.map(([k, v]) => el("tr", null, el("td", { text: k }), el("td", { class: "num", text: v }))))))));
  }
  cible.replaceChildren(...parts);
}

/* ------------------------------------------------------------------ démarrage */
etatVide();
majCompteur();
naviguer();
