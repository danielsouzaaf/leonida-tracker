import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { dataset, progressStore } from '../../app/data'
import type { UserProgress } from '../../schemas/progress'
import { getBackupSummary, parseProgress } from './backup'
import type { ImportResult } from './store'

const knownIds = new Set(dataset.collectibles.map(({ id }) => id))
const buttonStyle =
  'min-h-11 rounded-lg border border-zinc-700 px-3 text-sm hover:bg-zinc-800'
const dangerStyle =
  'min-h-11 rounded-lg border border-red-700 px-3 text-sm text-red-200 hover:bg-red-950'

const failures = {
  invalid: 'O arquivo não contém um backup de progresso válido.',
  unreadable:
    'O progresso salvo não pôde ser lido. Para recuperar pelo arquivo, confirme a substituição.',
  unavailable:
    'Não foi possível salvar no navegador. O progresso atual foi mantido.',
} satisfies Record<Exclude<ImportResult, 'saved'>, string>

export function BackupPanel() {
  const [preview, setPreview] = useState<{
    name: string
    progress: UserProgress
  } | null>(null)
  const [confirmation, setConfirmation] = useState<'replace' | 'reset' | null>(
    null,
  )
  const [feedback, setFeedback] = useState<{
    text: string
    error?: boolean
  } | null>(null)
  const pendingRead = useRef(0)
  const summary = preview ? getBackupSummary(preview.progress, knownIds) : null

  function exportBackup() {
    const content = progressStore.getState().exportProgress()
    const url = URL.createObjectURL(
      new Blob([content], { type: 'application/json' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = 'leonida-tracker-progresso.json'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    input.value = ''
    const request = ++pendingRead.current
    setConfirmation(null)
    setPreview(null)
    setFeedback({ text: 'Lendo o arquivo…' })

    try {
      const progress = parseProgress(JSON.parse(await file.text()))
      if (request !== pendingRead.current) return
      setPreview({ name: file.name, progress })
      setFeedback(null)
    } catch {
      if (request === pendingRead.current) {
        setFeedback({ text: failures.invalid, error: true })
      }
    }
  }

  function apply(action: 'merge' | 'replace' | 'reset') {
    const store = progressStore.getState()
    if (action !== 'reset' && !preview) return

    const result =
      action === 'reset'
        ? store.resetProgress()
        : store.importProgress(preview?.progress, action)

    setConfirmation(null)
    if (result === 'saved') {
      ++pendingRead.current
      setPreview(null)
      setFeedback({
        text: action === 'reset' ? 'Progresso apagado.' : 'Backup importado.',
      })
    } else {
      setFeedback({ text: failures[result], error: true })
    }
  }

  return (
    <details className="rounded-2xl border border-zinc-800 bg-zinc-900 px-4">
      <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium">
        Backup do progresso
      </summary>
      <div className="grid gap-3 pb-4">
        <button type="button" onClick={exportBackup} className={buttonStyle}>
          Exportar progresso em JSON
        </button>
        <label className="grid gap-1 text-sm">
          Importar backup em JSON
          <input
            type="file"
            accept=".json,application/json"
            onChange={(event) => void readFile(event)}
            className="min-h-11 w-full text-sm text-zinc-300 file:mr-2 file:min-h-11 file:cursor-pointer file:rounded-lg file:border file:border-zinc-700 file:bg-zinc-950 file:px-2"
          />
        </label>

        {preview && summary && (
          <section
            aria-labelledby="backup-preview"
            className="min-w-0 rounded-lg border border-zinc-800 p-3 text-sm"
          >
            <h2 id="backup-preview" className="font-medium">
              Prévia da importação
            </h2>
            <p className="mt-2 wrap-anywhere text-zinc-300">{preview.name}</p>
            <p className="wrap-anywhere text-zinc-300">
              Dataset de origem: {summary.datasetVersion}
            </p>
            <p className="mt-2">
              Itens no catálogo atual: {summary.knownCount}
            </p>
            {summary.unknownIds.length > 0 && (
              <details className="mt-2 text-amber-200">
                <summary className="min-h-11 cursor-pointer py-2">
                  IDs fora do catálogo: {summary.unknownIds.length}
                </summary>
                <p>
                  Esses registros serão preservados no backup e no progresso,
                  sem entrar nos contadores atuais.
                </p>
                <ul className="mt-2 max-h-28 list-inside list-disc overflow-auto">
                  {summary.unknownIds.map((id) => (
                    <li key={id} className="wrap-anywhere">
                      {id}
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <div className="mt-3 grid gap-2">
              <button
                type="button"
                onClick={() => apply('merge')}
                className={buttonStyle}
              >
                Mesclar progresso
              </button>
              <button
                type="button"
                onClick={() => setConfirmation('replace')}
                className={dangerStyle}
              >
                Substituir progresso
              </button>
            </div>
          </section>
        )}

        <button
          type="button"
          onClick={() => setConfirmation('reset')}
          className={dangerStyle}
        >
          Apagar progresso
        </button>
        {confirmation && (
          <section
            aria-labelledby="backup-confirmation"
            className="rounded-lg border border-red-800 p-3 text-sm"
          >
            <h2 id="backup-confirmation" className="font-medium">
              {confirmation === 'replace'
                ? 'Confirmar substituição'
                : 'Confirmar exclusão'}
            </h2>
            <p className="my-2 text-zinc-300">
              {confirmation === 'replace'
                ? 'O backup substituirá todo o progresso atual neste navegador, inclusive os registros fora do catálogo.'
                : 'Todas as marcações deste navegador serão apagadas, inclusive os registros fora do catálogo.'}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => apply(confirmation)}
                className={dangerStyle}
              >
                {confirmation === 'replace'
                  ? 'Confirmar substituição'
                  : 'Confirmar exclusão'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className={buttonStyle}
              >
                Cancelar
              </button>
            </div>
          </section>
        )}
        {feedback && (
          <p
            role={feedback.error ? 'alert' : 'status'}
            className={
              feedback.error
                ? 'text-sm text-amber-200'
                : 'text-sm text-emerald-300'
            }
          >
            {feedback.text}
          </p>
        )}
      </div>
    </details>
  )
}
