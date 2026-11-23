/**
 * Emplacements gris animés pendant un chargement, à la forme du contenu attendu :
 * « liste » (lignes avec vignette), « grille » (cartes du catalogue) ou « bloc » (une carte).
 */
export default function Chargement({ forme = 'liste', nombre = 3 }) {
  const elements = Array.from({ length: forme === 'bloc' ? 1 : nombre })

  return (
    <div className={`squelette squelette-${forme}`} role="status" aria-live="polite">
      <span className="visuellement-cache">Chargement…</span>
      {elements.map((_, i) => (
        <div key={i} className="squelette-carte" aria-hidden="true">
          {forme !== 'bloc' && <span className="squelette-image" />}
          <span className="squelette-textes">
            <span className="squelette-ligne" style={{ width: '55%' }} />
            <span className="squelette-ligne" style={{ width: '85%' }} />
            <span className="squelette-ligne" style={{ width: '40%' }} />
          </span>
        </div>
      ))}
    </div>
  )
}
