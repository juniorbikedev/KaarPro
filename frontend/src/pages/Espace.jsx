import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, erreurApi } from '../api'
import { LIBELLES_ACTIVITE, LIBELLES_ROLE, useAuth } from '../auth/AuthContext'
import Icone from '../components/Icone'

const STATUTS = {
  en_attente: { libelle: 'En attente de validation', classe: 'statut-attente', texte: "Un administrateur vérifie votre pièce d'identité. Vous pourrez publier vos véhicules dès la validation." },
  valide: { libelle: 'Compte validé', classe: 'statut-valide', texte: 'Votre compte est validé : vous pouvez publier vos véhicules.' },
  refuse: { libelle: 'Compte refusé', classe: 'statut-refuse', texte: "Votre inscription a été refusée. Contactez TerangaAuto pour en savoir plus." },
}

/** Raccourcis de chaque profil : [chemin, icône, titre, description]. */
const TUILES = {
  client: [
    ['/vehicules', 'voiture', 'Catalogue', 'Trouvez un véhicule à louer ou à acheter.'],
    ['/demandes', 'demandes', 'Mes demandes', 'Suivez vos demandes, contrats, paiements et états des lieux.'],
    ['/messages', 'message', 'Messages', 'Échangez avec les partenaires.'],
    ['/profil', 'utilisateur', 'Mon profil', 'Vos coordonnées et votre mot de passe.'],
  ],
  vendeur: [
    ['/partenaire/vehicules', 'voiture', 'Mes véhicules', 'Publiez, modifiez ou retirez vos annonces.'],
    ['/partenaire/demandes', 'demandes', 'Demandes reçues', 'Acceptez ou refusez les demandes des clients.'],
    ['/partenaire/paiements', 'paiement', 'Encaissements', 'Montants payés, commission et net qui vous revient.'],
    ['/messages', 'message', 'Messages', 'Répondez aux questions des clients.'],
  ],
  agent: [
    ['/agent/missions', 'mission', 'Mes missions', 'États des lieux, remises de véhicules vendus et inspections.'],
    ['/profil', 'utilisateur', 'Mon profil', 'Vos coordonnées et votre mot de passe.'],
  ],
  admin: [
    ['/admin/tableau-de-bord', 'tableau', 'Tableau de bord', 'Activité de la plateforme, commissions, éléments à traiter.'],
    ['/admin/parc/vehicules', 'parc', 'Parc TerangaAuto', 'Les véhicules de l’entreprise, publiés sans commission.'],
    ['/admin/partenaires', 'bouclier', 'Valider les partenaires', 'Inscriptions en attente et documents fournis.'],
    ['/admin/utilisateurs', 'utilisateur', 'Utilisateurs', 'Créer un compte agent, désactiver ou réactiver un compte.'],
    ['/admin/paiements', 'paiement', 'Paiements', 'Encaissements, commissions et restitution des cautions.'],
    ['/admin/missions', 'mission', 'Missions des agents', 'Attribuer les états des lieux, avec une consigne.'],
    ['/admin/signalements', 'alerte', 'Signalements', 'Annonces et utilisateurs signalés, avis à modérer.'],
    ['/messages', 'message', 'Messages', 'Questions des clients sur les véhicules du parc.'],
  ],
}

function Tuiles({ liste }) {
  return (
    <div className="tuiles">
      {liste.map(([chemin, icone, titre, texte]) => (
        <Link key={chemin} to={chemin} className="tuile">
          <span className="tuile-icone"><Icone nom={icone} /></span>
          <span className="tuile-texte"><strong>{titre}</strong><span>{texte}</span></span>
          <Icone nom="fleche" className="icone tuile-fleche" />
        </Link>
      ))}
    </div>
  )
}

function EspacePartenaire({ partenaire }) {
  const { setUtilisateur } = useAuth()
  const [activite, setActivite] = useState(partenaire.type_activite)
  const [message, setMessage] = useState('')
  const statut = STATUTS[partenaire.statut_validation]

  async function changerActivite(e) {
    e.preventDefault()
    try {
      const { data } = await api.put('/moi/type-activite', { type_activite: activite })
      setUtilisateur(data.data)
      setMessage("Type d'activité mis à jour.")
    } catch (err) {
      setMessage(erreurApi(err).message)
    }
  }

  return (
    <>
      {partenaire.statut_validation === 'valide' && <Tuiles liste={TUILES.vendeur} />}
      <div className="grille-2">
        <article className="carte">
          <h2>{partenaire.nom_commercial}</h2>
          <p><span className={`statut ${statut.classe}`}>{statut.libelle}</span></p>
          <p className="champ-aide">{statut.texte}</p>
          {partenaire.motif_refus && <p className="alerte alerte-erreur">Motif : {partenaire.motif_refus}</p>}
        </article>
        <form className="carte formulaire" onSubmit={changerActivite}>
          <h2>Mon activité</h2>
          <p className="champ-aide">
            Vous {partenaire.peut_vendre && partenaire.peut_louer ? 'vendez et louez' : partenaire.peut_vendre ? 'vendez' : 'louez'} vos véhicules.
          </p>
          <select value={activite} onChange={(e) => setActivite(e.target.value)} className="select">
            {Object.entries(LIBELLES_ACTIVITE).map(([valeur, libelle]) => <option key={valeur} value={valeur}>{libelle}</option>)}
          </select>
          <button className="bouton" disabled={activite === partenaire.type_activite}>Modifier</button>
          {message && <p className="champ-aide">{message}</p>}
        </form>
      </div>
    </>
  )
}

export default function Espace() {
  const { utilisateur } = useAuth()
  const heure = new Date().getHours()
  const salut = heure >= 18 || heure < 5 ? 'Bonsoir' : 'Bonjour'
  const aujourdhui = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  return (
    <section className="espace">
      <header className="bienvenue">
        <div>
          <p className="bienvenue-date">{aujourdhui}</p>
          <h1>{salut}, {utilisateur.nom}</h1>
          <p>
            {utilisateur.role === 'client' && 'Trouvez votre prochain véhicule et suivez vos demandes en un coup d’œil.'}
            {utilisateur.role === 'vendeur' && 'Gérez vos annonces, vos demandes et vos encaissements.'}
            {utilisateur.role === 'agent' && `Vos états des lieux et inspections${utilisateur.zone ? ` — zone ${utilisateur.zone}` : ''}.`}
            {utilisateur.role === 'admin' && 'Supervisez la plateforme et le parc TerangaAuto.'}
          </p>
        </div>
        <span className="bienvenue-role">{LIBELLES_ROLE[utilisateur.role]}</span>
      </header>

      {utilisateur.role === 'vendeur' && utilisateur.partenaire && <EspacePartenaire partenaire={utilisateur.partenaire} />}
      {['client', 'agent', 'admin'].includes(utilisateur.role) && <Tuiles liste={TUILES[utilisateur.role]} />}
    </section>
  )
}
