import catalogUrl from '../data/collectibles.json?url'
import { createMapViewStore } from '../features/map/view'
import { datasetSchema } from '../schemas/dataset'
import { createProgressStore } from '../features/progress/store'

const response = await fetch(catalogUrl)
if (!response.ok) throw new Error(`Catálogo indisponível (${response.status})`)
export const dataset = datasetSchema.parse(await response.json())
export const progressStore = createProgressStore(
  dataset.metadata.datasetVersion,
  () => window.localStorage,
)

export const mapViewStore = createMapViewStore(dataset)
