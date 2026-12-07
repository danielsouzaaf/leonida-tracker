import { useStore } from 'zustand'
import { dataset, progressStore } from '../../app/data'
import { useFilters } from './filters'
import { getChecklist } from './model'
import type { Collected } from '../progress/store'

const categoryIds = dataset.categories.map(({ id }) => id)
const sortOptions = [
  { value: 'name', label: 'Nome' },
  { value: 'region', label: 'Região' },
  { value: 'status', label: 'Status' },
] as const

export function Checklist({ collected }: { collected: Collected }) {
  const filters = useFilters()
  const selected = filters.categoryIds ?? categoryIds
  const groups = getChecklist(dataset, filters, collected)
  const canUndo = useStore(progressStore, (state) => state.lastChange !== null)

  function toggleCategory(id: string) {
    const next = selected.includes(id)
      ? selected.filter((selectedId) => selectedId !== id)
      : [...selected, id]
    filters.setCategories(next.length === categoryIds.length ? null : next)
  }

  return (
    <section aria-labelledby="checklist-title" className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3">
        <h2
          id="checklist-title"
          className="text-2xl font-semibold tracking-tight"
        >
          Checklist
        </h2>
        <button
          type="button"
          disabled={!canUndo}
          onClick={() => progressStore.getState().undoLastAction()}
          className="min-h-11 rounded-lg px-2 text-sm font-medium text-pink-300 disabled:text-zinc-500"
        >
          Desfazer última marcação
        </button>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="grid gap-1.5 text-sm">
            Buscar colecionáveis
            <input
              type="search"
              value={filters.query}
              onChange={(event) => filters.setQuery(event.currentTarget.value)}
              className="min-h-11 min-w-0 rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-base"
              placeholder="Nome, região ou ID"
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            Ordenar por
            <select
              value={filters.sortBy}
              onChange={(event) => {
                const option = sortOptions.find(
                  ({ value }) => value === event.currentTarget.value,
                )
                if (option) filters.setSort(option.value)
              }}
              className="min-h-11 rounded-lg border border-zinc-700 bg-zinc-950 px-3"
            >
              {sortOptions.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className="mt-4 border-t border-zinc-800 pt-2">
          <legend className="pr-2 text-sm font-medium text-zinc-300">
            Categorias
          </legend>
          <div className="flex flex-wrap gap-x-4">
            {dataset.categories.map(({ id, name }) => (
              <label
                key={id}
                className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(id)}
                  onChange={() => toggleCategory(id)}
                />
                {name}
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-4 text-sm text-pink-300">
            <button
              type="button"
              className="min-h-11"
              onClick={() => filters.setCategories(null)}
            >
              Selecionar categorias
            </button>
            <button
              type="button"
              className="min-h-11"
              onClick={() => filters.setCategories([])}
            >
              Desmarcar categorias
            </button>
          </div>
        </fieldset>

        <label className="flex min-h-11 cursor-pointer items-center gap-2 border-t border-zinc-800 text-sm">
          <input
            type="checkbox"
            checked={filters.hideCollected}
            onChange={(event) =>
              filters.setHideCollected(event.currentTarget.checked)
            }
          />
          Ocultar coletados
        </label>
      </div>

      {groups.length === 0 && (
        <p role="status" className="mt-5 text-zinc-300">
          Nenhum item corresponde aos filtros.
        </p>
      )}

      {groups.map(({ category, items }) => (
        <section
          key={category.id}
          aria-labelledby={`checklist-${category.id}`}
          className="mt-6"
        >
          <h3
            id={`checklist-${category.id}`}
            className="mb-2 text-sm font-medium text-zinc-300"
          >
            {category.name}
          </h3>
          <ul className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-900">
            {items.map((item) => {
              const checked = Object.hasOwn(collected, item.id)
              return (
                <li key={item.id}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg p-3 hover:bg-zinc-800">
                    <input
                      type="checkbox"
                      aria-label={item.name}
                      checked={checked}
                      onChange={() =>
                        progressStore.getState().toggleCollected(item.id)
                      }
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{item.name}</span>
                      {item.region && (
                        <span className="block text-sm text-zinc-400">
                          {item.region}
                        </span>
                      )}
                    </span>
                    <span
                      className={
                        checked
                          ? 'text-xs text-emerald-300'
                          : 'text-xs text-zinc-400'
                      }
                    >
                      {checked ? 'Coletado' : 'Pendente'}
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </section>
  )
}
