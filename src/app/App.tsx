import { useStore } from 'zustand'
import { Checklist } from '../features/checklist/Checklist'
import { getProgress } from '../features/progress/model'
import { ProgressSummary } from '../features/progress/ProgressSummary'
import { dataset, progressStore } from './data'

export function App() {
  const collected = useStore(progressStore, (state) => state.progress.collected)
  const storageProblem = useStore(
    progressStore,
    (state) => state.storageProblem,
  )

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      <header className="mb-6 border-b border-zinc-800 pb-5">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Leonida Tracker
        </h1>
        {dataset.metadata.isDemo && (
          <p className="mt-2 text-sm text-pink-300">{dataset.metadata.label}</p>
        )}
      </header>
      {storageProblem && (
        <p
          role="alert"
          className="mb-5 rounded-lg border border-amber-800 bg-amber-950 p-3 text-sm text-amber-100"
        >
          {storageProblem === 'invalid'
            ? 'O progresso salvo não pôde ser lido. Os dados existentes foram preservados.'
            : 'O armazenamento do navegador está indisponível.'}{' '}
          As novas marcações ficam disponíveis apenas até você fechar ou
          recarregar a página.
        </p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div>
          <ProgressSummary progress={getProgress(dataset, collected)} />
          <p className="mt-3 text-xs leading-relaxed text-zinc-400">
            O progresso fica neste navegador, sem sincronização entre
            dispositivos.
          </p>
        </div>
        <Checklist collected={collected} />
      </div>
    </main>
  )
}
