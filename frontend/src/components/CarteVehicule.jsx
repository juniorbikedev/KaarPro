import { Link } from 'react-router-dom'
import { CATEGORIES, fcfa } from '../libelles'
import Icone from './Icone'

/** Illustration affichée quand un véhicule n'a pas encore de photo. */
export function SansPhoto() {
  return (
    <div className="sans-photo" aria-hidden="true">
      <svg viewBox="0 0 64 40" width="72">
        <path d="M6 28h52l-6-14a6 6 0 0 0-5.5-4h-29A6 6 0 0 0 12 14z" fill="currentColor" opacity=".35" />
        <circle cx="18" cy="30" r="5" fill="currentColor" />
        <circle cx="46" cy="30" r="5" fill="currentColor" />
      </svg>
    </div>
  )
}

export default function CarteVehicule({ vehicule, lien }) {
  const photo = vehicule.photos?.[0]?.url

  return (
    <Link to={lien ?? `/vehicules/${vehicule.id}`} className="carte carte-vehicule">
      <div className="vignette">
        {photo ? <img src={photo} alt={`${vehicule.marque} ${vehicule.modele}`} loading="lazy" /> : <SansPhoto />}
        <div className="pastilles pastilles-photo">
          {vehicule.a_louer && <span className="pastille pastille-location">À louer</span>}
          {vehicule.a_vendre && <span className="pastille pastille-vente">À vendre</span>}
        </div>
        {vehicule.partenaire?.est_interne && <span className="pastille pastille-terangaauto pastille-coin" title="Véhicule du parc de TerangaAuto">TerangaAuto</span>}
      </div>
      <div className="carte-vehicule-corps">
        <h2>{vehicule.marque} {vehicule.modele}</h2>
        <p className="carte-vehicule-meta">
          <span>{vehicule.annee}</span><span>{CATEGORIES[vehicule.categorie]}</span>
          <span className="avec-icone"><Icone nom="lieu" />{vehicule.ville}</span>
        </p>
        {vehicule.verifie_le && <span className="pastille pastille-verifie" title="Le véhicule correspond à ses documents">✓ Vérifié par un agent</span>}
        <div className="prix">
          {vehicule.a_louer && <span><strong>{fcfa(vehicule.prix_jour)}</strong> / jour</span>}
          {vehicule.a_vendre && <span>{vehicule.a_louer ? 'ou ' : ''}<strong>{fcfa(vehicule.prix_vente)}</strong></span>}
          <Icone nom="fleche" className="icone carte-vehicule-fleche" />
        </div>
      </div>
    </Link>
  )
}
