import { lazy, Suspense, useRef, useState } from 'react'
import { useStore } from 'zustand'
import { Checklist } from '../features/checklist/Checklist'
import { FilterPanel } from '../features/checklist/FilterPanel'
import { useFilters } from '../features/checklist/filters'
import { getChecklist } from '../features/checklist/model'
import { BackupPanel } from '../features/progress/BackupPanel'
import { getProgress } from '../features/progress/model'
import { ProgressSummary } from '../features/progress/ProgressSummary'
import { dataset, progressStore } from './data'

const CollectibleMap = lazy(async () => {
  const { CollectibleMap } = await import('../features/map/CollectibleMap')
  return { default: CollectibleMap }
})

export function App() {
  const collected = useStore(progressStore, (state) => state.progress.collected)
  const storageProblem = useStore(
    progressStore,
    (state) => state.storageProblem,
  )

  const canUndo = useStore(progressStore, (state) => state.lastChange !== null)
  const [view, setView] = useState<'map' | 'checklist'>('map')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [focusId, setFocusId] = useState<string | null>(null)
  const viewNav = useRef<HTMLElement>(null)
  const filters = useFilters()
  const groups = getChecklist(dataset, filters, collected)

  function locate(id: string) {
    setSelectedId(id)
    setFocusId(id)
    setView('map')
    viewNav.current?.scrollIntoView?.({ block: 'nearest' })
    viewNav.current?.querySelector('button')?.focus({ preventScroll: true })
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      <header className="mb-6 border-b border-zinc-800 pb-5">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Leonida Tracker
        </h1>
        <p className="mt-2 text-sm text-pink-300">
          {dataset.metadata.label}
          {!dataset.metadata.isDemo &&
            ' · As localizações podem ser corrigidas com o uso.'}
        </p>
        <nav
          ref={viewNav}
          aria-label="Visualização"
          className="mt-4 flex flex-wrap gap-2"
        >
          {(['map', 'checklist'] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => {
                setView(option)
                setFocusId(null)
              }}
              className="min-h-11 rounded-lg border border-zinc-700 px-4 text-sm font-medium aria-pressed:border-pink-300 aria-pressed:bg-pink-300 aria-pressed:text-zinc-950"
            >
              {option === 'map' ? 'Mapa' : 'Checklist'}
            </button>
          ))}
          <button
            type="button"
            disabled={!canUndo}
            onClick={() => progressStore.getState().undoLastAction()}
            className="min-h-11 rounded-lg px-2 text-sm font-medium text-pink-300 disabled:text-zinc-500"
          >
            Desfazer última marcação
          </button>
        </nav>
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
        <aside
          className={
            view === 'map' ? 'order-2 grid gap-4 lg:order-none' : 'grid gap-4'
          }
        >
          <FilterPanel showSort={view === 'checklist'} />
          <div>
            <ProgressSummary progress={getProgress(dataset, collected)} />
            <p className="mt-3 text-xs leading-relaxed text-zinc-400">
              O progresso fica neste navegador, sem sincronização entre
              dispositivos.
            </p>
          </div>
          <BackupPanel />
        </aside>
        {view === 'map' ? (
          <Suspense
            fallback={
              <p
                role="status"
                className="h-[clamp(19rem,48svh,34rem)] p-4 text-sm text-zinc-300"
              >
                Carregando mapa…
              </p>
            }
          >
            <CollectibleMap
              groups={groups}
              collected={collected}
              selectedId={selectedId}
              focusId={focusId}
              onSelect={setSelectedId}
            />
          </Suspense>
        ) : (
          <Checklist groups={groups} collected={collected} onLocate={locate} />
        )}
      </div>
    </main>
  )
}
