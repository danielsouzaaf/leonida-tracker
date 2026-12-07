import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './app/styles.css'

const element = document.getElementById('root')
if (!element) throw new Error('Elemento raiz ausente')

const root = createRoot(element)
root.render(
  <p role="status" className="p-6">
    Carregando catálogo…
  </p>,
)
void import('./app/App')
  .then(({ App }) => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
  .catch((error: unknown) => {
    console.error('Não foi possível carregar o catálogo.', error)
    root.render(
      <main className="p-6">
        <p role="alert">Não foi possível carregar o catálogo.</p>
        <button
          type="button"
          className="mt-3 min-h-11 rounded-lg border border-zinc-700 px-4"
          onClick={() => window.location.reload()}
        >
          Tentar novamente
        </button>
      </main>,
    )
  })

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const worker = new URL(
    `${import.meta.env.BASE_URL}sw.js`,
    window.location.href,
  )
  void navigator.serviceWorker.register(worker).catch((error: unknown) => {
    console.warn('Não foi possível preparar o acesso offline.', error)
  })
}
