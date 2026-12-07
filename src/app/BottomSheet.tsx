import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'

export function BottomSheet({
  title,
  closeLabel = 'Fechar',
  onClose,
  children,
}: {
  title: string
  closeLabel?: string
  onClose: () => void
  children: ReactNode
}) {
  const heading = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  function dismiss() {
    dialogRef.current?.close()
    onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={heading}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-auto rounded-t-2xl border border-zinc-700 bg-zinc-900 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-zinc-100 backdrop:bg-black/60"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          dismiss()
        }
      }}
      onCancel={(event) => {
        event.preventDefault()
        dismiss()
      }}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 id={heading} className="pt-2 text-lg font-semibold">
          {title}
        </h2>
        <button
          type="button"
          onClick={dismiss}
          className="min-h-11 shrink-0 rounded-lg px-3 text-sm text-pink-300 hover:bg-zinc-800"
        >
          {closeLabel}
        </button>
      </div>
      {children}
    </dialog>
  )
}
