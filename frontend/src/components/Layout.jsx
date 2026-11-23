import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LIBELLES_ROLE, useAuth } from '../auth/AuthContext'
import Notifications from './Notifications'

export default function Layout() {
  const { utilisateur, deconnexion } = useAuth()
  const naviguer = useNavigate()

  async function quitter() {
    await deconnexion()
    naviguer('/')
  }

  return (
    <div className="page">
      {/* L'administrateur a beaucoup de liens : ils passent sur une deuxième rangée, sous le logo et les outils du compte */}
      <header className={`entete ${utilisateur?.role === 'admin' ? 'entete-large' : ''}`}>
        <Link to="/" className="logo">
          <span className="logo-icone" aria-hidden="true">K</span>
          <span>Kaar<strong>Pro</strong></span>
        </Link>
        <nav className="menu" aria-label="Navigation principale">
          <NavLink to="/vehicules" end>Catalogue</NavLink>
          {/* Sur un téléphone, « Se connecter » quitte les outils pour la rangée des liens */}
          {!utilisateur && <NavLink to="/connexion" className="seulement-mobile">Se connecter</NavLink>}
          {utilisateur && (
            <>
              <NavLink to="/espace">Mon espace</NavLink>
              {utilisateur.role === 'client' && (
                <>
                  <NavLink to="/demandes">Mes demandes</NavLink>
                  <NavLink to="/messages">Messages</NavLink>
                </>
              )}
              {utilisateur.role === 'vendeur' && utilisateur.partenaire?.statut_validation === 'valide' && (
                <>
                  <NavLink to="/partenaire/vehicules">Mes véhicules</NavLink>
                  <NavLink to="/partenaire/demandes">Demandes</NavLink>
                  <NavLink to="/partenaire/paiements">Encaissements</NavLink>
                  <NavLink to="/messages">Messages</NavLink>
                </>
              )}
              {utilisateur.role === 'agent' && <NavLink to="/agent/missions">Missions</NavLink>}
              {utilisateur.role === 'admin' && (
                <>
                  <NavLink to="/admin/tableau-de-bord">Tableau de bord</NavLink>
                  <NavLink to="/admin/partenaires">Partenaires</NavLink>
                  <NavLink to="/admin/parc/vehicules">Parc TerangaAuto</NavLink>
                  <NavLink to="/admin/utilisateurs">Utilisateurs</NavLink>
                  <NavLink to="/admin/paiements">Paiements</NavLink>
                  <NavLink to="/admin/missions">Missions</NavLink>
                  <NavLink to="/admin/signalements">Signalements</NavLink>
                  <NavLink to="/messages">Messages</NavLink>
                </>
              )}
              <NavLink to="/profil">Profil</NavLink>
            </>
          )}
        </nav>
        <div className="outils">
          {utilisateur ? (
            <>
              <Notifications />
              <span className="badge-role">{LIBELLES_ROLE[utilisateur.role]}</span>
              <button type="button" className="bouton bouton-discret bouton-petit" onClick={quitter}>
                Se déconnecter
              </button>
            </>
          ) : (
            <>
              <NavLink to="/connexion" className="lien-entete">Se connecter</NavLink>
              <Link to="/inscription" className="bouton bouton-petit">
                Créer un compte
              </Link>
            </>
          )}
        </div>
      </header>
      <main className="contenu">
        <Outlet />
      </main>
      <footer className="pied">
        <div className="pied-haut">
          <div>
            <Link to="/" className="logo">
              <span className="logo-icone" aria-hidden="true">K</span>
              <span>Kaar<strong>Pro</strong></span>
            </Link>
            <p>Plateforme de location et de vente de véhicules, exploitée par TerangaAuto à Dakar.</p>
          </div>
          <div>
            <h3>Découvrir</h3>
            <ul>
              <li><Link to="/vehicules">Catalogue des véhicules</Link></li>
              <li><Link to="/inscription/partenaire">Devenir partenaire</Link></li>
              <li><Link to={utilisateur ? '/espace' : '/connexion'}>{utilisateur ? 'Mon espace' : 'Se connecter'}</Link></li>
            </ul>
          </div>
          <div>
            <h3>Paiement sécurisé</h3>
            <div className="pied-paiements"><span>Wave</span><span>Orange Money</span></div>
            <p>Contrat signé en ligne et caution restituée après l’état des lieux.</p>
          </div>
        </div>
        <div className="pied-bas">© {new Date().getFullYear()} KaarPro · TerangaAuto, Dakar</div>
      </footer>
    </div>
  )
}
