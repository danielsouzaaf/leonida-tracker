import { dataset } from '../../app/data'
import { useFilters } from './filters'

const categoryIds = dataset.categories.map(({ id }) => id)
const sortOptions = [
  { value: 'name', label: 'Nome' },
  { value: 'region', label: 'Região' },
  { value: 'status', label: 'Status' },
] as const

export function FilterPanel({ showSort }: { showSort: boolean }) {
  const filters = useFilters()
  const selected = (filters.categoryIds ?? categoryIds).filter((id) =>
    categoryIds.includes(id),
  )
  function toggleCategory(id: string) {
    const next = selected.includes(id)
      ? selected.filter((selectedId) => selectedId !== id)
      : [...selected, id]
    filters.setCategories(next.length === categoryIds.length ? null : next)
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5">
      <div className="grid gap-3">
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
        {showSort && (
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
        )}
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
  )
}
