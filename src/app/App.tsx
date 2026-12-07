import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import { useStore } from 'zustand'
import { Checklist } from '../features/checklist/Checklist'
import { FilterPanel } from '../features/checklist/FilterPanel'
import { useFilters } from '../features/checklist/filters'
import { getChecklist } from '../features/checklist/model'
import { BackupPanel } from '../features/progress/BackupPanel'
import { getProgress } from '../features/progress/model'
import { ProgressSummary } from '../features/progress/ProgressSummary'
import { BottomSheet } from './BottomSheet'
import { dataset, progressStore } from './data'
import { useMobileLayout } from './useMobileLayout'

const CollectibleMap = lazy(async () => {
  const { CollectibleMap } = await import('../features/map/CollectibleMap')
  return { default: CollectibleMap }
})

const views = [
  ['map', 'Mapa'],
  ['checklist', 'Checklist'],
  ['progress', 'Progresso'],
] as const
type View = (typeof views)[number][0]

export function App() {
  const collected = useStore(progressStore, (state) => state.progress.collected)
  const storageProblem = useStore(
    progressStore,
    (state) => state.storageProblem,
  )
  const canUndo = useStore(progressStore, (state) => state.lastChange !== null)
  const [view, setView] = useState<View>('map')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [focusId, setFocusId] = useState<string | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const viewNav = useRef<HTMLElement>(null)
  const filterButton = useRef<HTMLButtonElement>(null)
  const mobile = useMobileLayout()
  const filters = useFilters()
  const groups = useMemo(
    () => getChecklist(dataset, filters, collected),
    [filters, collected],
  )
  const progress = useMemo(() => getProgress(dataset, collected), [collected])

  function switchView(option: View) {
    setView(option)
    setFocusId(null)
    setSelectedId(null)
    setFiltersOpen(false)
    header.current?.scrollIntoView?.({ block: 'start' })
  }

  function locate(id: string) {
    setSelectedId(id)
    setFocusId(id)
    setView('map')
    header.current?.scrollIntoView?.({ block: 'start' })
    viewNav.current?.querySelector('button')?.focus({ preventScroll: true })
  }

  const progressPanel = (
    <>
      <ProgressSummary progress={progress} />
      <p className="text-xs leading-relaxed text-zinc-400">
        O progresso fica neste navegador, sem sincronização entre dispositivos.
      </p>
      <BackupPanel />
    </>
  )

  return (
    <main className="mx-auto max-w-6xl px-4 pt-5 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-8 md:py-10">
      <header
        ref={header}
        className="mb-4 border-b border-zinc-800 pb-3 md:mb-6 md:pb-5"
      >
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
          className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 gap-2 border-t border-zinc-800 bg-zinc-950 px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:static md:mt-4 md:flex md:flex-wrap md:border-0 md:p-0"
        >
          {views.map(([option, label]) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => switchView(option)}
              className="min-h-11 rounded-lg border border-zinc-700 px-2 text-sm font-medium aria-pressed:border-pink-300 aria-pressed:bg-pink-300 aria-pressed:text-zinc-950 md:px-4"
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3">
          {mobile && view !== 'progress' && (
            <button
              type="button"
              ref={filterButton}
              aria-haspopup="dialog"
              onClick={() => setFiltersOpen(true)}
              className="min-h-11 rounded-lg border border-zinc-700 px-3 text-sm text-zinc-100"
            >
              Filtros
            </button>
          )}
          <button
            type="button"
            disabled={!canUndo}
            onClick={() => progressStore.getState().undoLastAction()}
            className="min-h-11 rounded-lg px-2 text-sm font-medium text-pink-300 disabled:text-zinc-500"
          >
            Desfazer última marcação
          </button>
        </div>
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
      {mobile && filtersOpen && view !== 'progress' && (
        <BottomSheet
          title="Filtros"
          closeLabel="Fechar filtros"
          onClose={() => {
            setFiltersOpen(false)
            filterButton.current?.focus({ preventScroll: true })
          }}
        >
          <FilterPanel showSort={view === 'checklist'} />
        </BottomSheet>
      )}
      {view === 'progress' ? (
        <div className="grid max-w-xl gap-4">{progressPanel}</div>
      ) : (
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          {!mobile && (
            <aside className="grid gap-4">
              <FilterPanel showSort={view === 'checklist'} />
              {progressPanel}
            </aside>
          )}
          {view === 'map' ? (
            <Suspense
              fallback={
                <p role="status" className="min-h-80 p-4 text-sm text-zinc-300">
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
                mobile={mobile}
              />
            </Suspense>
          ) : (
            <Checklist
              groups={groups}
              collected={collected}
              onLocate={locate}
              onToggle={(id) => progressStore.getState().toggleCollected(id)}
              searching={Boolean(filters.query.trim())}
            />
          )}
        </div>
      )}
    </main>
  )
}
