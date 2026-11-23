import { useEffect, useState } from 'react'
import Icone from '../components/Icone'
import { Link, useParams } from 'react-router-dom'
import { api, erreurApi } from '../api'
import { useAuth } from '../auth/AuthContext'
import AvisVehicule from '../components/AvisVehicule'
import { SansPhoto } from '../components/CarteVehicule'
import DemanderInspection from '../components/DemanderInspection'
import DemandeVehicule from '../components/DemandeVehicule'
import Signaler from '../components/Signaler'
import { BOITES, CARBURANTS, CATEGORIES, ETATS, fcfa, nombre } from '../libelles'
import Chargement from '../components/Chargement'

/** Cas « Consulter la fiche d'un véhicule ». */
export default function FicheVehicule() {
  const { id } = useParams()
  const { utilisateur } = useAuth()
  const [vehicule, setVehicule] = useState(null)
  const [photo, setPhoto] = useState(0)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    api.get(`/vehicules/${id}`).then(({ data }) => setVehicule(data.data)).catch((err) => setErreur(erreurApi(err).message))
  }, [id])

  if (erreur) return <p className="alerte alerte-erreur">{erreur} <Link to="/vehicules">Retour au catalogue</Link></p>
  if (!vehicule) return <Chargement forme="bloc" />

  const photos = vehicule.photos ?? []
  // Tout utilisateur connecté peut signaler une annonce, sauf la sienne
  const peutSignaler = utilisateur && utilisateur.role !== 'admin' && utilisateur.partenaire?.id !== vehicule.partenaire.id

  return (
    <section>
      <p><Link to="/vehicules" className="retour"><Icone nom="retour" />Retour au catalogue</Link></p>
      <div className="fiche">
        <div>
          <div className="galerie-principale">
            {photos.length ? <img src={photos[photo].url} alt={`${vehicule.marque} ${vehicule.modele}`} /> : <SansPhoto />}
            {photos.length > 1 && <span className="compteur-photos">{photo + 1} / {photos.length}</span>}
          </div>
          {photos.length > 1 && (
            <div className="galerie-miniatures">
              {photos.map((p, i) => (
                <button key={p.id} type="button" className={i === photo ? 'miniature active' : 'miniature'} onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1}`}>
                  <img src={p.url} alt="" />
                </button>
              ))}
            </div>
          )}
          <AvisVehicule vehicule={vehicule} />
        </div>

        <div className="fiche-colonne">
          <div className="carte">
            <div className="pastilles">
              {vehicule.a_louer && <span className="pastille pastille-location">À louer</span>}
              {vehicule.a_vendre && <span className="pastille pastille-vente">À vendre</span>}
            {vehicule.partenaire?.est_interne && <span className="pastille pastille-terangaauto" title="Véhicule du parc de TerangaAuto">TerangaAuto</span>}
            {vehicule.verifie_le && <span className="pastille pastille-verifie" title="Le véhicule correspond à ses documents">✓ Vérifié par un agent</span>}
            </div>
            <h1>{vehicule.marque} {vehicule.modele}</h1>
            <p className="champ-aide avec-icone"><Icone nom="lieu" />Proposé par {vehicule.partenaire.nom_commercial} · {vehicule.ville}</p>
            <div className="bloc-prix">
              {vehicule.a_louer && (
                <div>
                  <span className="bloc-prix-libelle">Location</span>
                  <strong>{fcfa(vehicule.prix_jour)}</strong><span> / jour</span>
                  <small>Caution {fcfa(vehicule.montant_caution)}, restituée au retour</small>
                </div>
              )}
              {vehicule.a_vendre && (
                <div>
                  <span className="bloc-prix-libelle">Vente</span>
                  <strong>{fcfa(vehicule.prix_vente)}</strong>
                </div>
              )}
            </div>
            <ul className="specs">
              {[
                ['calendrier', 'Année', vehicule.annee],
                ['categorie', 'Catégorie', CATEGORIES[vehicule.categorie]],
                ['carburant', 'Carburant', CARBURANTS[vehicule.carburant]],
                ['boite', 'Boîte', BOITES[vehicule.boite]],
                ['places', 'Places', vehicule.places],
                ['compteur', 'Kilométrage', `${nombre(vehicule.kilometrage)} km`],
              ].map(([icone, libelle, valeur]) => (
                <li key={libelle}><Icone nom={icone} /><span>{libelle}</span><strong>{valeur}</strong></li>
              ))}
            </ul>
            <p className="etat-vehicule">
              État : <span className={`statut ${vehicule.etat === 'disponible' ? 'statut-valide' : 'statut-attente'}`}>{ETATS[vehicule.etat]}</span>
            </p>
            {vehicule.description && <p>{vehicule.description}</p>}
            {peutSignaler && <Signaler cible={{ vehicule_id: vehicule.id }} libelle="Signaler cette annonce" />}
            {utilisateur?.role === 'admin' && <DemanderInspection vehicule={vehicule} />}
          </div>
          <DemandeVehicule vehicule={vehicule} />
        </div>
      </div>
    </section>
  )
}
