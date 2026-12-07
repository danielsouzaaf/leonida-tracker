import { useState } from 'react'
import type { getChecklist } from './model'
import type { Collected } from '../progress/store'

export function Checklist({
  collected,
  groups,
  onLocate,
  onToggle,
  searching = false,
}: {
  collected: Collected
  groups: ReturnType<typeof getChecklist>
  onLocate: (id: string) => void
  onToggle: (id: string) => void
  searching?: boolean
}) {
  return (
    <section aria-labelledby="checklist-title" className="min-w-0">
      <h2
        id="checklist-title"
        className="mb-3 text-2xl font-semibold tracking-tight"
      >
        Checklist
      </h2>
      {groups.length === 0 && (
        <p role="status" className="mt-5 text-zinc-300">
          Nenhum item corresponde aos filtros.
        </p>
      )}

      {groups.map((group) => (
        <CategoryList
          key={group.category.id}
          group={group}
          collected={collected}
          onLocate={onLocate}
          onToggle={onToggle}
          defaultOpen={
            searching || groups.length === 1 || group.items.length <= 8
          }
        />
      ))}
    </section>
  )
}

const pageSize = 50

function CategoryList({
  group,
  collected,
  onLocate,
  onToggle,
  defaultOpen,
}: {
  group: ReturnType<typeof getChecklist>[number]
  collected: Collected
  onLocate: (id: string) => void
  onToggle: (id: string) => void
  defaultOpen: boolean
}) {
  const [limit, setLimit] = useState(pageSize)
  const { category, items } = group
  const [override, setOverride] = useState<boolean | null>(null)
  const open = override ?? defaultOpen
  const trackable = category.trackable !== false
  return (
    <section aria-labelledby={`checklist-${category.id}`} className="mt-6">
      <h3
        id={`checklist-${category.id}`}
        className="mb-2 text-sm font-medium text-zinc-300"
      >
        <button
          type="button"
          onClick={() => setOverride(!open)}
          aria-expanded={open}
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border border-zinc-800 px-3 text-left"
        >
          <span>{category.name}</span>
          <span className="tabular-nums">{items.length}</span>
        </button>
      </h3>
      {open && (
        <>
          <ul className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-900">
            {items.slice(0, limit).map((item) => {
              const checked = Object.hasOwn(collected, item.id)
              return (
                <li key={item.id} className="flex items-center gap-1 pr-2">
                  {trackable ? (
                    <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg p-3 hover:bg-zinc-800">
                      <input
                        type="checkbox"
                        aria-label={item.name}
                        checked={checked}
                        onChange={() => onToggle(item.id)}
                      />
                      <ItemName item={item} />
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
                  ) : (
                    <div className="min-w-0 flex-1 p-3">
                      <ItemName item={item} />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => onLocate(item.id)}
                    aria-label={`Localizar ${item.name} no mapa`}
                    className="min-h-11 shrink-0 rounded-lg px-2 text-xs font-medium text-pink-300 hover:bg-zinc-800"
                  >
                    No mapa
                  </button>
                </li>
              )
            })}
          </ul>
          {limit < items.length && (
            <button
              type="button"
              className="mt-2 min-h-11 rounded-lg border border-zinc-700 px-3 text-sm text-pink-300"
              onClick={() => setLimit(limit + pageSize)}
            >
              Mostrar mais em {category.name} ({items.length - limit})
            </button>
          )}
        </>
      )}
    </section>
  )
}

function ItemName({
  item,
}: {
  item: ReturnType<typeof getChecklist>[number]['items'][number]
}) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block font-medium">{item.name}</span>
      {item.region && (
        <span className="block text-sm text-zinc-400">{item.region}</span>
      )}
    </span>
  )
}
