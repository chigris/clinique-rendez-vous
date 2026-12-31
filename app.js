// Clinique du centre - Version statique HTML / CSS / JS (stockage localStorage)
const SPECIALITES = [
    { id: 1, nom: 'Cardiologie', icone: 'cardio.png', description: 'Cœur et système cardiovasculaire' },
    { id: 2, nom: 'Dentaire', icone: 'dentaire.png', description: 'Soins et chirurgie dentaires' },
    { id: 3, nom: 'Dermatologie', icone: 'dermato.png', description: 'Peau, cheveux et ongles' },
    { id: 4, nom: 'Médecine générale', icone: 'generale.png', description: 'Consultations et suivi du quotidien' },
    { id: 5, nom: 'Ophtalmologie', icone: 'ophtalmo.png', description: 'Vue et maladies des yeux' },
    { id: 6, nom: 'Pédiatrie', icone: 'pediatrie.png', description: 'Santé des nourrissons et des enfants' }
];

const MEDECINS = [
    { id: 1, nom: 'Alaoui', prenom: 'Karim', specialite_id: 1, experience: 12, langues: 'français, arabe, anglais', tarif: 350, cabinet: 'Étage 2, cabinet 5', note: 4.9, nombre_avis: 124, jours_travail: [0,1,2,3,4], heure_debut: '09:00', heure_fin: '17:00', pause_debut: '12:30', pause_fin: '14:00', duree: 30 },
    { id: 2, nom: 'Benani', prenom: 'Youssef', specialite_id: 5, experience: 15, langues: 'français, arabe, anglais', tarif: 300, cabinet: 'Étage 3, cabinet 7', note: 4.7, nombre_avis: 65, jours_travail: [0,2,3,4], heure_debut: '09:00', heure_fin: '17:00', pause_debut: '12:30', pause_fin: '14:00', duree: 30 },
    { id: 3, nom: 'Berrada', prenom: 'Leila', specialite_id: 4, experience: 14, langues: 'français, arabe, anglais', tarif: 150, cabinet: 'Étage 1, cabinet 1', note: 4.9, nombre_avis: 210, jours_travail: [0,1,2,3,4,5], heure_debut: '09:00', heure_fin: '17:00', pause_debut: '12:30', pause_fin: '14:00', duree: 30 },
    { id: 4, nom: 'Fassi', prenom: 'Omar', specialite_id: 2, experience: 9, langues: 'français, arabe', tarif: 200, cabinet: 'Étage 1, cabinet 6', note: 4.5, nombre_avis: 72, jours_travail: [0,1,2,3,4], heure_debut: '09:00', heure_fin: '17:00', pause_debut: '12:30', pause_fin: '14:00', duree: 30 },
    { id: 5, nom: 'Idrissi', prenom: 'Salma', specialite_id: 6, experience: 8, langues: 'français, arabe', tarif: 250, cabinet: 'Étage 1, cabinet 2', note: 4.8, nombre_avis: 90, jours_travail: [0,1,2,3,4,5], heure_debut: '09:00', heure_fin: '17:00', pause_debut: '12:30', pause_fin: '14:00', duree: 30 },
    { id: 6, nom: 'Tazi', prenom: 'Nadia', specialite_id: 3, experience: 10, langues: 'français, arabe', tarif: 300, cabinet: 'Étage 2, cabinet 4', note: 4.6, nombre_avis: 48, jours_travail: [1,2,3,4,5], heure_debut: '09:00', heure_fin: '17:00', pause_debut: '12:30', pause_fin: '14:00', duree: 30 }
];

const JOURS_NOMS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const MOIS_NOMS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const ALPHABET_CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const TEL_MAROC = /^(?:\+212|0)[5-7]\d{8}$/;
const STORAGE_KEY = 'clinique_rdv_v1';

function getSpec(id) { return SPECIALITES.find(s => s.id === id); }
function getMedecin(id) { return MEDECINS.find(m => m.id === Number(id)); }
function nomComplet(m) { return `Dr. ${m.prenom} ${m.nom}`; }
function initiales(m) { return (m.prenom[0] + m.nom[0]).toUpperCase(); }
function normaliser(t) { return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
function pad(n) { return String(n).padStart(2, '0'); }
function toISO(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function weekdayMon0(d) { return (d.getDay() + 6) % 7; }
function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function formatDateFr(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return `${JOURS_NOMS[weekdayMon0(dt)]} ${d} ${MOIS_NOMS[m - 1]} ${y}`;
}
function loadRdvs() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}
function saveRdvs(rdvs) { localStorage.setItem(STORAGE_KEY, JSON.stringify(rdvs)); }
function genererCode(existing) {
    const rdvs = existing || loadRdvs();
    const yr = new Date().getFullYear();
    let code;
    do {
        code = `RDV-${yr}-` + Array.from({ length: 6 }, () => ALPHABET_CODE[Math.floor(Math.random() * ALPHABET_CODE.length)]).join('');
    } while (rdvs.some(r => r.code === code));
    return code;
}
function toMin(hhmm) { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; }
function fromMin(min) { return `${pad(Math.floor(min / 60))}:${pad(min % 60)}`; }

function horairesTheoriques(m) {
    const res = [];
    const fin = toMin(m.heure_fin), pd = toMin(m.pause_debut), pf = toMin(m.pause_fin);
    for (let cur = toMin(m.heure_debut); cur + m.duree <= fin; cur += m.duree) {
        if (!(cur >= pd && cur < pf)) res.push(fromMin(cur));
    }
    return res;
}

function initDemoData() {
    if (localStorage.getItem(STORAGE_KEY) !== null) return;
    const alaoui = MEDECINS[0];
    const d = new Date();
    d.setDate(d.getDate() + 1);
    for (let i = 0; i < 14; i++) {
        if (alaoui.jours_travail.includes(weekdayMon0(d))) break;
        d.setDate(d.getDate() + 1);
    }
    const iso = toISO(d);
    const horaires = horairesTheoriques(alaoui);
    const demo = [];
    if (horaires[1]) {
        demo.push({
            code: genererCode(demo), medecin_id: alaoui.id, date: iso, heure: horaires[1],
            nom: 'DEMO', prenom: 'Patient', age: 40, telephone: '0612345678',
            email: 'demo@exemple.com', motif: 'Rendez-vous de démonstration',
            statut: 'confirme', cree_le: new Date().toISOString()
        });
    }
    if (horaires[3]) {
        demo.push({
            code: genererCode(demo), medecin_id: alaoui.id, date: iso, heure: horaires[3],
            nom: 'EXEMPLE', prenom: 'Ali', age: 40, telephone: '0612345678',
            email: 'demo@exemple.com', motif: 'Rendez-vous de démonstration',
            statut: 'confirme', cree_le: new Date().toISOString()
        });
    }
    saveRdvs(demo);
}

function creneauxPour(m, isoDate) {
    const [y, mo, da] = isoDate.split('-').map(Number);
    const dt = new Date(y, mo - 1, da);
    if (!m.jours_travail.includes(weekdayMon0(dt))) return [];
    const rdvs = loadRdvs().filter(r => r.medecin_id === m.id && r.date === isoDate && r.statut !== 'annule');
    const pris = new Set(rdvs.map(r => r.heure));
    const now = new Date();
    return horairesTheoriques(m).map(h => {
        const [hh, mm] = h.split(':').map(Number);
        const slotDt = new Date(y, mo - 1, da, hh, mm);
        return { heure: h, libre: !pris.has(h) && slotDt > now };
    });
}

function premierJourDispo(m) {
    const d = new Date();
    for (let i = 0; i < 120; i++) {
        const iso = toISO(d);
        if (creneauxPour(m, iso).some(c => c.libre)) return iso;
        d.setDate(d.getDate() + 1);
    }
    return null;
}

function peutEtreAnnule(rdv) {
    if (rdv.statut === 'annule') return false;
    const [y, m, d] = rdv.date.split('-').map(Number);
    const [hh, mm] = rdv.heure.split(':').map(Number);
    const dt = new Date(y, m - 1, d, hh, mm);
    return (dt.getTime() - Date.now()) >= 24 * 3600 * 1000;
}

function showMessage(text, type = 'info') {
    const box = document.getElementById('messages');
    box.style.display = 'grid';
    box.innerHTML = `<div class="message ${type}">${escapeHtml(text)}</div>`;
    setTimeout(() => { box.style.display = 'none'; box.innerHTML = ''; }, 6000);
}

function carteMedecinHTML(m) {
    const s = getSpec(m.specialite_id);
    return `
    <article class="carte-medecin">
        <header>
            <div class="avatar" style="--h: ${m.specialite_id}">${initiales(m)}</div>
            <div>
                <h3>${nomComplet(m)}</h3>
                <span class="badge">${s.nom}</span>
            </div>
        </header>
        <ul class="meta">
            <li><span class="note-etoiles"><span class="stars" style="--note: ${m.note}" aria-hidden="true">★★★★★</span><strong>${m.note.toFixed(1)}</strong> (${m.nombre_avis} avis)</span></li>
            <li><svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>${m.cabinet}</li>
            <li><svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>Consultation : ${m.tarif} dh</li>
        </ul>
        <a href="#/medecin/${m.id}" class="btn btn-primary">Voir les disponibilités</a>
    </article>`;
}

function renderAccueil() {
    document.title = 'Prenez rendez-vous en ligne · Clinique du centre';
    const top3 = [...MEDECINS].sort((a, b) => b.note - a.note || b.nombre_avis - a.nombre_avis).slice(0, 3);
    const specsHtml = SPECIALITES.map(s => {
        const nb = MEDECINS.filter(m => m.specialite_id === s.id).length;
        return `<a href="#/medecins?specialite=${s.id}" class="carte-specialite">
            <span class="icone"><img src="img/${s.icone}" alt=""></span>
            <span><h3>${s.nom}</h3><p>${s.description}</p><span class="nb">${nb} médecin${nb > 1 ? 's' : ''}</span></span>
        </a>`;
    }).join('');
    document.getElementById('view').innerHTML = `
    <section class="hero">
        <div class="container">
            <div>
                <span class="etiquette"><i></i> Réservation en ligne 7j/7</span>
                <h1>Prenez rendez-vous <span>en ligne</span>, sans attente</h1>
                <p class="lead">Trouvez un praticien, choisissez un créneau libre et recevez votre ticket de confirmation en moins de deux minutes.</p>
                <form class="recherche" id="hero-search" role="search">
                    <label for="q-hero" class="sr-only">Rechercher un médecin ou une spécialité</label>
                    <input id="q-hero" type="search" placeholder="Médecin ou spécialité (ex : pédiatrie)">
                    <button type="submit" class="btn btn-primary">Rechercher</button>
                </form>
            </div>
            <div class="hero-visuel" aria-hidden="true">
                <div class="hero-disque"><img src="img/medecin.png" alt=""></div>
                <div class="pastille-flottante pf-1">
                    <span class="pf-icone"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg></span>
                    <div><strong>Aucun conflit</strong>Créneau garanti</div>
                </div>
                <div class="pastille-flottante pf-2">
                    <span class="pf-icone"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></span>
                    <div><strong>Ticket unique</strong>Imprimable</div>
                </div>
            </div>
        </div>
    </section>
    <section class="chiffres"><div class="container"><ul>
        <li><strong>${MEDECINS.length}</strong><span>médecins</span></li>
        <li><strong>${SPECIALITES.length}</strong><span>spécialités</span></li>
        <li><strong>24 h</strong><span>annulation avant le RDV</span></li>
        <li><strong>2 min</strong><span>pour réserver</span></li>
    </ul></div></section>
    <section class="section"><div class="container">
        <div class="section-titre"><h2>Consultez nos spécialités</h2><p>Choisissez le domaine qui correspond à votre besoin.</p></div>
        <div class="grille-specialites">${specsHtml}</div>
    </div></section>
    <section class="section"><div class="container">
        <div class="section-titre"><h2>Comment ça marche ?</h2><p>Trois étapes, aucun appel téléphonique.</p></div>
        <div class="etapes">
            <div class="etape"><h3>Choisissez votre médecin</h3><p>Parcourez les spécialités ou lancez une recherche par nom.</p></div>
            <div class="etape"><h3>Sélectionnez un créneau</h3><p>Le calendrier n'affiche que les jours et les horaires réellement libres.</p></div>
            <div class="etape"><h3>Recevez votre ticket</h3><p>Un numéro de réservation unique, à présenter à l'accueil le jour J.</p></div>
        </div>
    </div></section>
    <section class="section"><div class="container">
        <div class="section-titre"><h2>Les mieux notés</h2><p>Des praticiens appréciés de nos patients.</p></div>
        <div class="grille-medecins" style="padding-bottom:0">${top3.map(carteMedecinHTML).join('')}</div>
    </div></section>`;
    document.getElementById('hero-search').addEventListener('submit', e => {
        e.preventDefault();
        const q = document.getElementById('q-hero').value.trim();
        location.hash = q ? `#/medecins?q=${encodeURIComponent(q)}` : '#/medecins';
    });
}

function renderMedecins(params) {
    document.title = 'Nos médecins · Clinique du centre';
    const q = (params.get('q') || '').trim();
    const specId = params.get('specialite') ? Number(params.get('specialite')) : null;
    let liste = MEDECINS.filter(m => !specId || m.specialite_id === specId);
    if (q) {
        const mots = normaliser(q).split(/\s+/);
        liste = liste.filter(m => {
            const hay = normaliser(`${m.prenom} ${m.nom} ${getSpec(m.specialite_id).nom}`);
            return mots.every(mot => hay.includes(mot));
        });
    }
    const chips = `<a href="#/medecins${q ? `?q=${encodeURIComponent(q)}` : ''}" class="chip ${!specId ? 'actif' : ''}">Toutes</a>` +
        SPECIALITES.map(s => `<a href="#/medecins?specialite=${s.id}${q ? `&q=${encodeURIComponent(q)}` : ''}" class="chip ${s.id === specId ? 'actif' : ''}">${s.nom}</a>`).join('');
    document.getElementById('view').innerHTML = `
    <div class="container">
        <div class="entete-page"><h1>Nos médecins</h1><p>Sélectionnez un praticien pour consulter ses disponibilités.</p></div>
        <div class="filtres">
            <form id="search-form" role="search">
                <label for="q-list" class="sr-only">Rechercher</label>
                <input id="q-list" type="search" value="${escapeHtml(q)}" placeholder="Rechercher un médecin ou une spécialité">
                <button type="submit" class="btn btn-primary btn-sm">Rechercher</button>
            </form>
            <div class="chips">${chips}</div>
        </div>
        ${q ? `<p style="margin-bottom:18px;color:var(--muted)">Résultats pour « <strong>${escapeHtml(q)}</strong> » : ${liste.length} médecin${liste.length > 1 ? 's' : ''}</p>` : ''}
        <div class="grille-medecins">
            ${liste.length ? liste.map(carteMedecinHTML).join('') : `<div class="vide"><strong>Aucun médecin trouvé</strong>Essayez un autre nom ou une autre spécialité.<br><br><a href="#/medecins" class="btn btn-outline btn-sm">Voir tous les médecins</a></div>`}
        </div>
    </div>`;
    document.getElementById('search-form').addEventListener('submit', e => {
        e.preventDefault();
        const val = document.getElementById('q-list').value.trim();
        const sp = specId ? `specialite=${specId}` : '';
        const qp = val ? `q=${encodeURIComponent(val)}` : '';
        const qs = [sp, qp].filter(Boolean).join('&');
        location.hash = `#/medecins${qs ? '?' + qs : ''}`;
    });
}

function renderMedecin(id, params) {
    const m = getMedecin(id);
    if (!m) return render404();
    const s = getSpec(m.specialite_id);
    document.title = `${nomComplet(m)} · Clinique du centre`;
    const now = new Date();
    const todayIso = toISO(now);
    let jour = params.get('date');
    if (!jour || jour < todayIso) jour = premierJourDispo(m);
    let refY = now.getFullYear(), refM = now.getMonth();
    if (params.get('mois')) {
        const [yy, mm] = params.get('mois').split('-').map(Number);
        if (yy && mm >= 1 && mm <= 12) { refY = yy; refM = mm - 1; }
    } else if (jour) {
        const [yy, mm] = jour.split('-').map(Number);
        refY = yy; refM = mm - 1;
    }
    const minIdx = now.getFullYear() * 12 + now.getMonth();
    const maxIdx = minIdx + 3;
    const curIdx = refY * 12 + refM;
    const prec = curIdx > minIdx ? `${Math.floor((curIdx - 1) / 12)}-${pad((curIdx - 1) % 12 + 1)}` : null;
    const suiv = curIdx < maxIdx ? `${Math.floor((curIdx + 1) / 12)}-${pad((curIdx + 1) % 12 + 1)}` : null;

    const first = new Date(refY, refM, 1);
    const startOffset = weekdayMon0(first);
    const daysInMonth = new Date(refY, refM + 1, 0).getDate();
    let rows = '', cells = [];
    for (let i = 0; i < startOffset; i++) cells.push('<td></td>');
    for (let d = 1; d <= daysInMonth; d++) {
        const dt = new Date(refY, refM, d);
        const iso = toISO(dt);
        let etat = 'dispo';
        if (iso < todayIso) etat = 'passe';
        else if (!m.jours_travail.includes(weekdayMon0(dt))) etat = 'indispo';
        else if (!creneauxPour(m, iso).some(c => c.libre)) etat = 'complet';
        if (etat === 'dispo') {
            cells.push(`<td><a class="jour dispo ${iso === jour ? 'choisi' : ''}" href="#/medecin/${m.id}?mois=${refY}-${pad(refM + 1)}&date=${iso}">${d}</a></td>`);
        } else {
            const title = etat === 'complet' ? 'Complet' : (etat === 'indispo' ? 'Le médecin ne consulte pas ce jour-là' : '');
            cells.push(`<td><span class="jour ${etat}" title="${title}">${d}</span></td>`);
        }
        if (cells.length === 7) { rows += `<tr>${cells.join('')}</tr>`; cells = []; }
    }
    if (cells.length) {
        while (cells.length < 7) cells.push('<td></td>');
        rows += `<tr>${cells.join('')}</tr>`;
    }
    const creneaux = jour ? creneauxPour(m, jour) : [];
    const creneauxHtml = creneaux.length ? creneaux.map(c => c.libre
        ? `<a class="creneau" href="#/reservation/${m.id}?date=${jour}&heure=${c.heure}">${c.heure}</a>`
        : `<span class="creneau pris" title="Créneau déjà réservé">${c.heure}</span>`).join('')
        : `<p class="aucun">Le médecin ne consulte pas ce jour-là. Choisissez un jour en bleu dans le calendrier.</p>`;

    document.getElementById('view').innerHTML = `
    <div class="container">
        <p class="fil"><a href="#/">Accueil</a><span>›</span><a href="#/medecins">Nos médecins</a><span>›</span>${nomComplet(m)}</p>
        <ol class="parcours"><li class="actif"><span>1</span> Choisir un créneau</li><li><span>2</span> Vos informations</li><li><span>3</span> Confirmation</li></ol>
        <div class="deux-colonnes">
            <aside class="carte fiche">
                <div class="avatar grand" style="--h: ${m.specialite_id}">${initiales(m)}</div>
                <h1>${nomComplet(m)}</h1>
                <span class="badge">${s.nom}</span>
                <div class="note-etoiles"><span class="stars" style="--note: ${m.note}">★★★★★</span><strong>${m.note.toFixed(1)}</strong> (${m.nombre_avis} avis)</div>
                <p class="bio">Spécialiste en ${s.nom.toLowerCase()}, ${m.experience} ans d'expérience au service des patients.</p>
                <hr>
                <ul class="infos">
                    <li><svg viewBox="0 0 24 24"><path d="M12 3 2 8l10 5 10-5-10-5z"/><path d="M6 10.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-5.5"/></svg><span><strong>${m.experience} ans</strong><small>d'expérience</small></span></li>
                    <li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg><span><strong>${m.langues}</strong><small>langues parlées</small></span></li>
                    <li><svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg><span><strong>${m.tarif} dh</strong><small>tarif de la consultation</small></span></li>
                    <li><svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg><span><strong>${m.cabinet}</strong><small>cabinet</small></span></li>
                    <li><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span><strong>${m.heure_debut} - ${m.heure_fin}</strong><small>${m.jours_travail.map(j => JOURS_NOMS[j]).join(', ')}</small></span></li>
                </ul>
            </aside>
            <section class="carte">
                <h2 class="titre-carte">Choisissez un créneau</h2>
                <p class="sous">Sélectionnez un jour disponible, puis une heure.</p>
                <div class="mois-entete">
                    <a class="nav-mois ${!prec ? 'off' : ''}" ${prec ? `href="#/medecin/${m.id}?mois=${prec}${jour ? `&date=${jour}` : ''}"` : ''} aria-label="Mois précédent"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></a>
                    <h3>${MOIS_NOMS[refM]} ${refY}</h3>
                    <a class="nav-mois ${!suiv ? 'off' : ''}" ${suiv ? `href="#/medecin/${m.id}?mois=${suiv}${jour ? `&date=${jour}` : ''}"` : ''} aria-label="Mois suivant"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></a>
                </div>
                <table class="calendrier">
                    <thead><tr><th>Lun</th><th>Mar</th><th>Mer</th><th>Jeu</th><th>Ven</th><th>Sam</th><th>Dim</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
                <p class="legende"><span>Disponible</span><span class="l-choisi">Sélectionné</span><span class="l-indispo">Indisponible ou complet</span></p>
                <hr class="separateur">
                ${jour ? `<h3 class="creneaux-titre">Créneaux du ${formatDateFr(jour)}</h3><div class="creneaux">${creneauxHtml}</div>` : `<p class="aucun">Aucune disponibilité dans les prochains mois pour ce médecin.</p>`}
            </section>
        </div>
    </div>`;
}

function renderReservation(id, params) {
    const m = getMedecin(id);
    const jour = params.get('date');
    const heure = params.get('heure');
    if (!m || !jour || !heure) { location.hash = m ? `#/medecin/${m.id}` : '#/medecins'; return; }
    if (!creneauxPour(m, jour).some(c => c.heure === heure && c.libre)) {
        showMessage("Ce créneau n'est plus disponible. Veuillez en choisir un autre.", 'error');
        location.hash = `#/medecin/${m.id}`;
        return;
    }
    const s = getSpec(m.specialite_id);
    document.title = `Réservation avec ${nomComplet(m)} · Clinique du centre`;
    document.getElementById('view').innerHTML = `
    <div class="container">
        <p class="fil"><a href="#/">Accueil</a><span>›</span><a href="#/medecins">Nos médecins</a><span>›</span><a href="#/medecin/${m.id}">${nomComplet(m)}</a><span>›</span>Réservation</p>
        <ol class="parcours"><li class="fait"><span>✓</span> Créneau choisi</li><li class="actif"><span>2</span> Vos informations</li><li><span>3</span> Confirmation</li></ol>
        <div class="deux-colonnes">
            <aside class="carte fiche">
                <div class="avatar grand" style="--h: ${m.specialite_id}">${initiales(m)}</div>
                <h2>${nomComplet(m)}</h2>
                <span class="badge">${s.nom}</span>
                <hr>
                <ul class="recap">
                    <li><span>Date</span><strong>${formatDateFr(jour)}</strong></li>
                    <li><span>Heure</span><strong>${heure}</strong></li>
                    <li><span>Cabinet</span><strong class="normal">${m.cabinet}</strong></li>
                    <li><span>Tarif</span><strong class="normal">${m.tarif} dh</strong></li>
                </ul>
                <a class="lien-discret" href="#/medecin/${m.id}?date=${jour}">← Changer de créneau</a>
            </aside>
            <section class="carte">
                <h2 class="titre-carte">Vos informations</h2>
                <p class="sous">Les champs marqués d'un <em style="color:var(--danger);font-style:normal">*</em> sont obligatoires.</p>
                <form id="res-form" novalidate>
                    <div class="grille-form">
                        <div class="champ" id="c-nom"><label for="nom">Nom <em>*</em></label><input id="nom" name="nom" autocomplete="family-name"><span class="erreur"></span></div>
                        <div class="champ" id="c-prenom"><label for="prenom">Prénom <em>*</em></label><input id="prenom" name="prenom" autocomplete="given-name"><span class="erreur"></span></div>
                        <div class="champ" id="c-age"><label for="age">Âge <em>*</em></label><input id="age" name="age" type="number" min="0" max="120" inputmode="numeric"><span class="erreur"></span></div>
                        <div class="champ" id="c-telephone"><label for="telephone">Téléphone <em>*</em></label><input id="telephone" name="telephone" type="tel" placeholder="06 12 34 56 78"><span class="erreur"></span></div>
                        <div class="champ large" id="c-email"><label for="email">E-mail <em>*</em></label><input id="email" name="email" type="email" placeholder="nom@exemple.com"><span class="erreur"></span></div>
                        <div class="champ large"><label for="motif">Motif de consultation (facultatif)</label><textarea id="motif" name="motif" rows="3"></textarea></div>
                        <p class="aide-form"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg>Vous pourrez annuler gratuitement votre rendez-vous jusqu'à 24 heures avant l'heure prévue.</p>
                    </div>
                    <div class="actions-form"><button type="submit" class="btn btn-primary btn-block">Confirmer le rendez-vous</button></div>
                </form>
            </section>
        </div>
    </div>`;
    document.getElementById('res-form').addEventListener('submit', e => {
        e.preventDefault();
        const setErr = (f, msg) => {
            const el = document.getElementById('c-' + f);
            el.classList.toggle('invalide', !!msg);
            el.querySelector('.erreur').textContent = msg || '';
        };
        const nom = document.getElementById('nom').value.trim().toUpperCase();
        const prenom = document.getElementById('prenom').value.trim();
        const ageRaw = document.getElementById('age').value.trim();
        const age = Number(ageRaw);
        const tel = document.getElementById('telephone').value.replace(/[\s.\-]/g, '');
        const email = document.getElementById('email').value.trim();
        const motif = document.getElementById('motif').value.trim();
        let ok = true;
        if (!nom) { setErr('nom', 'Ce champ est obligatoire.'); ok = false; } else setErr('nom', '');
        if (!prenom) { setErr('prenom', 'Ce champ est obligatoire.'); ok = false; } else setErr('prenom', '');
        if (!ageRaw || isNaN(age) || age < 0 || age > 120) { setErr('age', 'Veuillez saisir un âge valide.'); ok = false; } else setErr('age', '');
        if (!tel) { setErr('telephone', 'Ce champ est obligatoire.'); ok = false; }
        else if (!TEL_MAROC.test(tel)) { setErr('telephone', 'Numéro invalide (exemple : 06 12 34 56 78 ou +212 6 12 34 56 78).'); ok = false; }
        else setErr('telephone', '');
        if (!email) { setErr('email', 'Ce champ est obligatoire.'); ok = false; }
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr('email', 'Veuillez saisir une adresse e-mail valide.'); ok = false; }
        else setErr('email', '');
        if (!ok) return;

        const rdvs = loadRdvs();
        if (rdvs.some(r => r.medecin_id === m.id && r.date === jour && r.heure === heure && r.statut !== 'annule')) {
            showMessage("Ce créneau vient d'être réservé. Veuillez en choisir un autre.", 'error');
            location.hash = `#/medecin/${m.id}`;
            return;
        }
        const code = genererCode(rdvs);
        rdvs.push({
            code, medecin_id: m.id, date: jour, heure,
            nom, prenom: prenom.charAt(0).toUpperCase() + prenom.slice(1).toLowerCase(),
            age, telephone: tel, email, motif, statut: 'confirme', cree_le: new Date().toISOString()
        });
        saveRdvs(rdvs);
        location.hash = `#/ticket/${code}`;
    });
}

function renderTicket(code) {
    const rdvs = loadRdvs();
    const rdv = rdvs.find(r => r.code === code);
    if (!rdv) return render404();
    const m = getMedecin(rdv.medecin_id);
    const s = getSpec(m.specialite_id);
    const annule = rdv.statut === 'annule';
    const okAnnuler = peutEtreAnnule(rdv);
    document.title = `Ticket ${rdv.code} · Clinique du centre`;
    document.getElementById('view').innerHTML = `
    <div class="container ticket-page">
        <ol class="parcours"><li class="fait"><span>✓</span> Créneau choisi</li><li class="fait"><span>✓</span> Vos informations</li><li class="actif"><span>3</span> Confirmation</li></ol>
        <article class="ticket">
            ${annule ? '<div class="tampon">ANNULÉ</div>' : ''}
            <div class="ticket-haut ${annule ? 'annule' : ''}">
                <div class="coche"><svg viewBox="0 0 24 24">${annule ? '<path d="M6 6l12 12M18 6 6 18"/>' : '<path d="M5 12l5 5 9-10"/>'}</svg></div>
                <h1>${annule ? 'Rendez-vous annulé' : 'Rendez-vous confirmé !'}</h1>
                <p>Clinique du centre</p>
            </div>
            <div class="ticket-code"><span>Numéro de réservation</span><strong>${escapeHtml(rdv.code)}</strong></div>
            <ul class="ticket-details recap">
                <li><span>Médecin</span><strong class="normal">${nomComplet(m)} · ${s.nom}</strong></li>
                <li><span>Date</span><strong>${formatDateFr(rdv.date)}</strong></li>
                <li><span>Heure</span><strong>${rdv.heure}</strong></li>
                <li><span>Cabinet</span><strong class="normal">${m.cabinet}</strong></li>
                <li><span>Patient</span><strong class="normal">${escapeHtml(rdv.prenom)} ${escapeHtml(rdv.nom)}</strong></li>
                <li><span>Tarif</span><strong class="normal">${m.tarif} dh</strong></li>
            </ul>
            <div class="coupure"></div>
            <div class="ticket-bas">
                ${!annule ? `
                    <p class="consigne"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg>Présentez ce ticket à l'accueil le jour de la consultation.</p>
                    <div class="boutons">
                        <button type="button" class="btn btn-primary" onclick="window.print()">Imprimer le ticket</button>
                        <button type="button" class="btn btn-danger" id="btn-annuler" ${okAnnuler ? '' : 'disabled'}>Annuler le RDV</button>
                    </div>
                    <p class="note-annulation">${okAnnuler ? "Annulation possible jusqu'à 24 h avant le rendez-vous." : "L'annulation en ligne n'est plus possible (moins de 24 h avant le rendez-vous). Contactez la clinique."}</p>
                ` : `<a href="#/medecin/${m.id}" class="btn btn-primary btn-block">Reprendre un rendez-vous</a>`}
            </div>
        </article>
        <p class="retour"><a href="#/">← Retour à l'accueil</a></p>
    </div>`;
    const btn = document.getElementById('btn-annuler');
    if (btn && okAnnuler) {
        btn.addEventListener('click', () => {
            if (!confirm('Voulez-vous vraiment annuler ce rendez-vous ?')) return;
            rdv.statut = 'annule';
            saveRdvs(rdvs);
            showMessage('Votre rendez-vous a bien été annulé.', 'success');
            renderTicket(code);
        });
    }
}

function renderContact() {
    document.title = 'Contact · Clinique du centre';
    document.getElementById('view').innerHTML = `
    <div class="container">
        <div class="entete-page" style="text-align:center"><h1>Contactez-nous</h1><p>Une question sur votre rendez-vous ? Notre équipe d'accueil vous répond.</p></div>
        <div class="cartes-contact">
            <div class="contact-item"><span class="icone"><svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg></span><h3>Adresse</h3><p>Avenue Mohammed V, Oujda</p></div>
            <div class="contact-item"><span class="icone"><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg></span><h3>Téléphone</h3><p><a href="tel:0536000000">05 36 00 00 00</a></p></div>
            <div class="contact-item"><span class="icone"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></span><h3>E-mail</h3><p><a href="mailto:contact@cliniqueducentre.ma">contact@cliniqueducentre.ma</a></p></div>
        </div>
        <div class="carte bloc-horaires">
            <h2 class="titre-carte">Horaires d'accueil</h2>
            <table class="horaires">
                <tr><td>Lundi - Vendredi</td><td>8h00 - 18h00</td></tr>
                <tr><td>Samedi</td><td>8h00 - 13h00</td></tr>
                <tr class="ferme"><td>Dimanche</td><td>Fermé</td></tr>
            </table>
        </div>
    </div>`;
}

function render404() {
    document.title = 'Page introuvable · Clinique du centre';
    document.getElementById('view').innerHTML = `
    <div class="container page-erreur">
        <div class="gros">404</div><h1>Page introuvable</h1>
        <p>La page que vous cherchez n'existe pas ou a été déplacée.</p>
        <a href="#/" class="btn btn-primary">Retour à l'accueil</a>
    </div>`;
}

function router() {
    const hash = location.hash || '#/';
    const [pathPart, queryPart] = hash.slice(1).split('?');
    const params = new URLSearchParams(queryPart || '');
    const path = pathPart || '/';

    document.querySelectorAll('.menu a[data-nav]').forEach(a => a.classList.remove('actif'));
    if (path === '/') { document.querySelector('[data-nav="accueil"]').classList.add('actif'); renderAccueil(); }
    else if (path === '/medecins') { document.querySelector('[data-nav="medecins"]').classList.add('actif'); renderMedecins(params); }
    else if (path === '/contact') { document.querySelector('[data-nav="contact"]').classList.add('actif'); renderContact(); }
    else if (path.startsWith('/medecin/')) { document.querySelector('[data-nav="medecins"]').classList.add('actif'); renderMedecin(path.split('/')[2], params); }
    else if (path.startsWith('/reservation/')) { document.querySelector('[data-nav="medecins"]').classList.add('actif'); renderReservation(path.split('/')[2], params); }
    else if (path.startsWith('/ticket/')) { renderTicket(path.split('/')[2]); }
    else render404();

    document.getElementById('menu').classList.remove('ouvert');
    window.scrollTo(0, 0);
}

initDemoData();
document.getElementById('year').textContent = new Date().getFullYear();
const burger = document.querySelector('.burger'), menu = document.getElementById('menu');
burger.addEventListener('click', () => {
    const ouvert = menu.classList.toggle('ouvert');
    burger.setAttribute('aria-expanded', ouvert);
});
window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', router);
