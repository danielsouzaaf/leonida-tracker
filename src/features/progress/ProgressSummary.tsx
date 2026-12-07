import type { getProgress } from './model'

export function ProgressSummary({
  progress,
}: {
  progress: ReturnType<typeof getProgress>
}) {
  const percentage = progress.total
    ? Math.round((progress.collected / progress.total) * 100)
    : 0

  return (
    <section
      aria-labelledby="progress-title"
      className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"
    >
      <h2 id="progress-title" className="text-sm font-medium text-zinc-300">
        Progresso geral
      </h2>
      <div
        className="mt-2 flex items-baseline justify-between gap-3"
        aria-live="polite"
      >
        <p className="text-4xl font-semibold tabular-nums">{percentage}%</p>
        <p className="text-sm text-zinc-300">
          {progress.collected} de {progress.total} coletados
        </p>
      </div>
      <progress
        aria-labelledby="progress-title"
        value={progress.collected}
        max={progress.total || 1}
        className="mt-3 block h-2 w-full overflow-hidden rounded-full"
      />
      <details className="mt-3">
        <summary className="min-h-11 cursor-pointer py-3 text-sm text-zinc-300">
          Progresso por categoria
        </summary>
        <ul className="mt-5 grid gap-3 border-t border-zinc-800 pt-4">
          {progress.categories.map(({ category, total, collected }) => (
            <li
              key={category.id}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                {category.name}
              </span>
              <span className="shrink-0 tabular-nums text-zinc-300">
                {collected} / {total}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}
