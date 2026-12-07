import { dataset } from '../../app/data'
import { useFilters } from './filters'

const categoryIds = dataset.categories.map(({ id }) => id)
const counts = new Map<string, number>()
for (const { categoryId } of dataset.collectibles)
  counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1)

const groupLabels: Record<string, string> = {
  Collectibles: 'Colecionáveis',
  Activities: 'Atividades',
  Crime: 'Crimes',
  Places: 'Locais e serviços',
  Other: 'Outros',
}
const categoryGroups = new Map<string, typeof dataset.categories>()
for (const category of dataset.categories) {
  const key = category.group ?? 'Collectibles'
  const group = categoryGroups.get(key) ?? []
  group.push(category)
  categoryGroups.set(key, group)
}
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
          Buscar no catálogo
          <input
            type="search"
            value={filters.query}
            onChange={(event) => filters.setQuery(event.currentTarget.value)}
            className="min-h-11 min-w-0 rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-base"
            placeholder="Nome, categoria, região ou ID"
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
        <div className="grid gap-1 md:max-h-72 md:overflow-auto">
          {[...categoryGroups].map(([group, categories]) => (
            <details
              key={group}
              className="rounded-lg border border-zinc-800 px-2"
            >
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium">
                {groupLabels[group] ?? group}
              </summary>
              {categories.map(({ id, name }) => (
                <label
                  key={id}
                  className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(id)}
                    onChange={() => toggleCategory(id)}
                  />
                  <span className="min-w-0 flex-1">{name}</span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 tabular-nums text-zinc-400"
                  >
                    {counts.get(id) ?? 0}
                  </span>
                </label>
              ))}
            </details>
          ))}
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
