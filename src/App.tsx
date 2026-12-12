import { useState } from 'react'
import { generateConflict } from './api'
import type { ConflictResult, DestabilisationLevel } from './types'
import ResultCard from './ResultCard'
import HelpModal from './HelpModal'
import { getRandomExample } from './examples'
import './App.css'

const LEVELS: DestabilisationLevel[] = [
  'Questionnement doux',
  'Dissonance forte',
  'Rupture radicale',
]

export default function App() {
  const [concept, setConcept] = useState('')
  const [contexte, setContexte] = useState('')
  const [niveau, setNiveau] = useState<DestabilisationLevel>('Dissonance forte')
  const [result, setResult] = useState<ConflictResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showHelp, setShowHelp] = useState(false)

  const canGenerate = concept.trim() !== '' && contexte.trim() !== ''

  async function handleGenerate() {
    if (!canGenerate) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const data = await generateConflict(concept.trim(), contexte.trim(), niveau)
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setConcept('')
    setContexte('')
    setNiveau('Dissonance forte')
    setResult(null)
    setError(null)
  }

  function handleLoadExample() {
    const ex = getRandomExample()
    setConcept(ex.concept)
    setContexte(ex.contexte)
    setNiveau(ex.niveau)
    setResult(null)
    setError(null)
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Générateur de <em>conflits cognitifs</em></h1>
        <p className="subtitle">
          Crée des situations déclenchantes pour provoquer une dissonance cognitive chez tes apprenant·es.
        </p>
      </header>

      <main className="main">
        <section className="form-section no-print">
          <button
            className="btn-help"
            onClick={() => setShowHelp(true)}
            aria-label="Aide"
          >
            ?
          </button>
          <div className="field">
            <label htmlFor="concept">Concept ou compétence à déconstruire</label>
            <textarea
              id="concept"
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              placeholder="Ex : Le leadership est inné"
              rows={2}
            />
          </div>

          <div className="field">
            <label htmlFor="contexte">Contexte métier</label>
            <textarea
              id="contexte"
              value={contexte}
              onChange={(e) => setContexte(e.target.value)}
              placeholder="Ex : management, soins, formation"
              rows={2}
            />
          </div>

          <div className="field">
            <label htmlFor="niveau">Niveau de déstabilisation</label>
            <select
              id="niveau"
              value={niveau}
              onChange={(e) => setNiveau(e.target.value as DestabilisationLevel)}
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>

          <div className="actions">
            <button
              className="btn btn-primary"
              onClick={handleGenerate}
              disabled={!canGenerate || loading}
            >
              {loading ? 'Génération en cours…' : 'Générer'}
            </button>
            <button className="btn btn-example" onClick={handleLoadExample}>
              Charger un exemple
            </button>
            {result && (
              <button className="btn btn-secondary" onClick={handleReset}>
                Nouvelle génération
              </button>
            )}
          </div>
        </section>

        {loading && (
          <div className="loader">
            <div className="spinner" />
            <p>Analyse cognitive en cours…</p>
          </div>
        )}

        {error && (
          <div className="error-box no-print">
            <strong>Erreur :</strong> {error}
          </div>
        )}

        {result && <ResultCard result={result} />}

        {showHelp && (
          <HelpModal
            onClose={() => setShowHelp(false)}
            onLoadExample={(c, ctx, n) => {
              setConcept(c)
              setContexte(ctx)
              setNiveau(n)
              setResult(null)
              setError(null)
            }}
          />
        )}
      </main>

      <footer className="footer no-print">
        <p>
          <a href="https://rochane.fr" target="_blank" rel="noopener noreferrer">
            Rochane Kherbouche
          </a>{' '}
          &middot; d&eacute;couvre mes autres outils sur{' '}
          <a href="https://rochane.fr" target="_blank" rel="noopener noreferrer">
            rochane.fr
          </a>{' '}
          &middot;{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">
            CC BY-SA 4.0
          </a>
        </p>
      </footer>
    </div>
  )
}
