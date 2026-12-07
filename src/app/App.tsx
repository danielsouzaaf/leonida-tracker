import demo from '../../tests/fixtures/demo-dataset.json'

export function App() {
  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col justify-center px-6 py-12 sm:px-12">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
        Leonida Tracker
      </h1>
      <p className="mt-4 text-lg text-zinc-300">
        Rastreador de colecionáveis de GTA VI.
      </p>
      <p className="mt-8 border-l-2 border-pink-400 pl-4 text-sm text-pink-200">
        {demo.metadata.label}
      </p>
    </main>
  )
}
