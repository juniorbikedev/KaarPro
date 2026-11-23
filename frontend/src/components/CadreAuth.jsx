import { Link } from 'react-router-dom'

/** Mise en page des écrans de connexion et d'inscription : un panneau de marque à côté du formulaire. */
export default function CadreAuth({ children }) {
  return (
    <section className="auth">
      <aside className="auth-visuel" aria-hidden="true">
        <Link to="/" className="logo" tabIndex={-1}>
          <span className="logo-icone">K</span>
          <span>Kaar<strong>Pro</strong></span>
        </Link>
        <div>
          <h2>Louez, achetez ou vendez un véhicule en toute confiance.</h2>
          <ul>
            <li>Partenaires vérifiés par TerangaAuto</li>
            <li>Contrat signé en ligne, sans papier</li>
            <li>Paiement par Wave ou Orange Money</li>
            <li>État des lieux photographié par un agent</li>
          </ul>
        </div>
        <p>Dakar · Thiès · Mbour</p>
      </aside>
      <div className="auth-formulaire">{children}</div>
    </section>
  )
}
