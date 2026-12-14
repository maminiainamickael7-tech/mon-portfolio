const CLE_STOCKAGE = 'taskflow_donnees_v2';

let taches = [];
let filtreActuel = 'toutes';

const formTache = document.getElementById('form-tache');
const champTitre = document.getElementById('titre');
const champDescription = document.getElementById('description');
const champPriorite = document.getElementById('priorite');
const messageErreur = document.getElementById('message-erreur');
const listeTaches = document.getElementById('liste-taches');
const filtreStatut = document.getElementById('filtre-statut');

const totalTachesEl = document.getElementById('total-taches');
const tachesAttenteEl = document.getElementById('taches-attente');
const tachesTermineesEl = document.getElementById('taches-terminees');


function chargerTaches() {
    try {
        const sauvegarde = localStorage.getItem(CLE_STOCKAGE);
        if (!sauvegarde) {
            taches = [];
            return;
        }
        const donnees = JSON.parse(sauvegarde);
        taches = Array.isArray(donnees)
            ? donnees.map((t) => ({ ...t, enEdition: false }))
            : [];
    } catch (erreur) {
        console.error('Erreur lors du chargement des tâches :', erreur);
        taches = [];
    }
}

function enregistrerTaches() {
    try {
        localStorage.setItem(CLE_STOCKAGE, JSON.stringify(taches));
    } catch (erreur) {
        console.error('Erreur lors de la sauvegarde des tâches :', erreur);
    }
}


function formaterTexte(texte) {
    const div = document.createElement('div');
    div.textContent = texte ?? '';
    return div.innerHTML;
}

function obtenirLibellePriorite(priorite) {
    const libelles = {
        basse: 'Basse',
        moyenne: 'Moyenne',
        haute: 'Haute'
    };
    return libelles[priorite] || 'Moyenne';
}

function obtenirTachesFiltrees() {
    if (filtreActuel === 'en-attente') {
        return taches.filter((tache) => !tache.terminee);
    }
    if (filtreActuel === 'terminees') {
        return taches.filter((tache) => tache.terminee);
    }
    return taches;
}

function mettreAJourStatistiques() {
    const total = taches.length;
    const terminees = taches.filter((tache) => tache.terminee).length;
    const enAttente = total - terminees;

    totalTachesEl.textContent = total;
    tachesAttenteEl.textContent = enAttente;
    tachesTermineesEl.textContent = terminees;
}


function creerCarteEdition(tache) {
    return `
        <div class="formulaire-edition">
            <input
                type="text"
                class="champ-edition-titre"
                value="${formaterTexte(tache.titre)}"
                placeholder="Titre de la tâche"
                aria-label="Modifier le titre"
            >
            <textarea
                class="champ-edition-desc"
                rows="2"
                placeholder="Description de la tâche"
                aria-label="Modifier la description"
            >${formaterTexte(tache.description)}</textarea>
            <div class="carte-actions">
                <button type="button" class="btn-terminer" onclick="validerModification(${tache.id})">Enregistrer</button>
                <button type="button" class="btn-supprimer" onclick="annulerModification(${tache.id})">Annuler</button>
            </div>
        </div>
    `;
}

function creerCarteLecture(tache) {
    const descriptionAffichee = tache.description
        ? formaterTexte(tache.description)
        : 'Aucune description.';

    return `
        <div>
            <h4 class="titre-tache">
                ${formaterTexte(tache.titre)}
                <span class="badge-priorite badge-${tache.priorite}">${obtenirLibellePriorite(tache.priorite)}</span>
            </h4>
            <p class="description-tache">${descriptionAffichee}</p>
            <span class="statut-tache">${tache.terminee ? 'Statut : Terminée' : 'Statut : En attente'}</span>
        </div>
        <div class="carte-actions">
            <button type="button" class="btn-terminer" onclick="basculerStatut(${tache.id})">
                ${tache.terminee ? 'Réouvrir' : 'Terminer'}
            </button>
            <button type="button" class="btn-modifier" onclick="activerModification(${tache.id})">
                Modifier
            </button>
            <button type="button" class="btn-supprimer" onclick="supprimerTache(${tache.id})">
                Supprimer
            </button>
        </div>
    `;
}

function afficherTaches() {
    listeTaches.innerHTML = '';
    const tachesAffichees = obtenirTachesFiltrees();

    if (tachesAffichees.length === 0) {
        const vide = document.createElement('li');
        vide.className = 'message-vide';
        vide.textContent = 'Aucune tâche à afficher pour ce filtre.';
        listeTaches.appendChild(vide);
        mettreAJourStatistiques();
        return;
    }

    tachesAffichees.forEach((tache) => {
        const li = document.createElement('li');
        li.dataset.id = tache.id;
        li.className = `carte-tache priorite-${tache.priorite} ${tache.terminee ? 'terminee' : ''}`;
        li.innerHTML = tache.enEdition ? creerCarteEdition(tache) : creerCarteLecture(tache);

        if (tache.enEdition) {
            const inputTitre = li.querySelector('.champ-edition-titre');
            const textareaDesc = li.querySelector('.champ-edition-desc');

            inputTitre?.focus();

            [inputTitre, textareaDesc].forEach((champ) => {
                champ?.addEventListener('keydown', (event) => {
                    if (event.key === 'Enter' && champ.tagName === 'INPUT') {
                        event.preventDefault();
                        validerModification(tache.id);
                    } else if (event.key === 'Escape') {
                        annulerModification(tache.id);
                    }
                });
            });
        }

        listeTaches.appendChild(li);
    });

    mettreAJourStatistiques();
}


function ajouterTache(titre, description, priorite) {
    const nouvelleTache = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        titre,
        description,
        priorite,
        terminee: false,
        enEdition: false
    };

    taches.unshift(nouvelleTache);
    enregistrerTaches();
    afficherTaches();
}

function basculerStatut(id) {
    taches = taches.map((tache) =>
        tache.id === id ? { ...tache, terminee: !tache.terminee } : tache
    );
    enregistrerTaches();
    afficherTaches();
}

function supprimerTache(id) {
    taches = taches.filter((tache) => tache.id !== id);
    enregistrerTaches();
    afficherTaches();
}

function activerModification(id) {
    taches = taches.map((tache) => ({
        ...tache,
        enEdition: tache.id === id
    }));
    afficherTaches();
}

function annulerModification(id) {
    taches = taches.map((tache) =>
        tache.id === id ? { ...tache, enEdition: false } : tache
    );
    afficherTaches();
}

function validerModification(id) {
    const carte = listeTaches.querySelector(`li[data-id="${id}"]`);
    if (!carte) return;

    const inputTitre = carte.querySelector('.champ-edition-titre');
    const inputDesc = carte.querySelector('.champ-edition-desc');

    const nouveauTitre = inputTitre ? inputTitre.value.trim() : '';
    const nouvelleDesc = inputDesc ? inputDesc.value.trim() : '';

    if (!nouveauTitre) {
        alert('Le titre de la tâche ne peut pas être vide.');
        inputTitre?.focus();
        return;
    }

    taches = taches.map((tache) =>
        tache.id === id
            ? {
                  ...tache,
                  titre: nouveauTitre,
                  description: nouvelleDesc,
                  enEdition: false
              }
            : tache
    );

    enregistrerTaches();
    afficherTaches();
}


formTache.addEventListener('submit', (event) => {
    event.preventDefault();

    const titre = champTitre.value.trim();
    const description = champDescription.value.trim();
    const priorite = champPriorite.value;

    if (!titre) {
        messageErreur.textContent = 'Le titre de la tâche est obligatoire.';
        champTitre.focus();
        return;
    }

    messageErreur.textContent = '';
    ajouterTache(titre, description, priorite);

    formTache.reset();
    champPriorite.value = 'moyenne';
    champTitre.focus();
});

champTitre.addEventListener('input', () => {
    if (champTitre.value.trim() && messageErreur.textContent) {
        messageErreur.textContent = '';
    }
});

filtreStatut.addEventListener('change', (event) => {
    filtreActuel = event.target.value;
    afficherTaches();
});

document.addEventListener('DOMContentLoaded', () => {
    chargerTaches();
    afficherTaches();
});a