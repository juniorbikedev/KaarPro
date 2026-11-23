import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, erreurApi } from '../api'
import CarteVehicule from '../components/CarteVehicule'
import { CATEGORIES } from '../libelles'
import Chargement from '../components/Chargement'
import Icone from '../components/Icone'

const CHAMPS = ['q', 'offre', 'categorie', 'ville', 'prix_max', 'date_debut', 'date_fin', 'tri', 'page']

/** Cas « Rechercher un véhicule » et « Filtrer par critères ». Les filtres sont gardés dans l'adresse. */
export default function Catalogue() {
  const [params, setParams] = useSearchParams()
  const [form, setForm] = useState(() => Object.fromEntries(CHAMPS.map((c) => [c, params.get(c) ?? ''])))
  const [resultat, setResultat] = useState({ data: [], meta: null })
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    const filtres = Object.fromEntries([...params.entries()].filter(([, v]) => v))
    // Une réponse arrivée après un nouveau changement de filtres est ignorée
    let actuelle = true
    setChargement(true)
    api.get('/vehicules', { params: filtres })
      .then(({ data }) => { if (actuelle) { setResultat(data); setErreur('') } })
      .catch((err) => { if (actuelle) setErreur(erreurApi(err).message) })
      .finally(() => { if (actuelle) setChargement(false) })
    return () => { actuelle = false }
  }, [params])

  const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  function rechercher(e) {
    e.preventDefault()
    setParams(Object.fromEntries(Object.entries({ ...form, page: '' }).filter(([, v]) => v)))
  }

  function allerPage(page) {
    const suivant = new URLSearchParams(params)
    suivant.set('page', page)
    setParams(suivant)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const meta = resultat.meta

  return (
    <section>
      <h1>Catalogue des véhicules</h1>
      <form className="carte filtres" onSubmit={rechercher}>
        <label className="filtre filtre-large">
          <span>Véhicule</span>
          <input className="select" name="q" value={form.q} onChange={changer} placeholder="Marque ou modèle (ex. : Tucson)" />
        </label>
        <label className="filtre">
          <span>Offre</span>
          <select className="select" name="offre" value={form.offre} onChange={changer}>
            <option value="">Tout</option>
            <option value="location">À louer</option>
            <option value="vente">À vendre</option>
          </select>
        </label>
        <label className="filtre">
          <span>Catégorie</span>
          <select className="select" name="categorie" value={form.categorie} onChange={changer}>
            <option value="">Toutes</option>
            {Object.entries(CATEGORIES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="filtre">
          <span>Ville</span>
          <input className="select" name="ville" value={form.ville} onChange={changer} placeholder="Ex. : Dakar" />
        </label>
        <label className="filtre">
          <span>{form.offre === 'vente' ? 'Prix maximum' : 'Prix max par jour'}</span>
          <input className="select" name="prix_max" type="number" min="0" step="1000" value={form.prix_max} onChange={changer} placeholder="FCFA" />
        </label>
        {form.offre !== 'vente' && (
          <>
            <label className="filtre">
              <span>Disponible du</span>
              <input className="select" type="date" name="date_debut" value={form.date_debut} onChange={changer} />
            </label>
            <label className="filtre">
              <span>au</span>
              <input className="select" type="date" name="date_fin" value={form.date_fin} min={form.date_debut || undefined} onChange={changer} />
            </label>
          </>
        )}
        <label className="filtre">
          <span>Trier par</span>
          <select className="select" name="tri" value={form.tri} onChange={changer}>
            <option value="">Plus récents</option>
            <option value="prix_croissant">Prix croissant</option>
            <option value="prix_decroissant">Prix décroissant</option>
          </select>
        </label>
        <button className="bouton filtres-bouton"><Icone nom="loupe" />Rechercher</button>
      </form>

      {erreur && <p className="alerte alerte-erreur">{erreur}</p>}
      {chargement ? (
        <Chargement forme="grille" nombre={4} />
      ) : (
        <>
          <p className="champ-aide">{meta?.total ?? 0} véhicule(s) trouvé(s)</p>
          {resultat.data.length === 0 && <article className="carte vide">Aucun véhicule ne correspond à ces critères.</article>}
          <div className="grille-vehicules">
            {resultat.data.map((v) => <CarteVehicule key={v.id} vehicule={v} />)}
          </div>
          {meta && meta.last_page > 1 && (
            <div className="pagination">
              <button type="button" className="onglet" disabled={meta.current_page <= 1} onClick={() => allerPage(meta.current_page - 1)}>Précédent</button>
              <span>Page {meta.current_page} sur {meta.last_page}</span>
              <button type="button" className="onglet" disabled={meta.current_page >= meta.last_page} onClick={() => allerPage(meta.current_page + 1)}>Suivant</button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
