import community from '../data/collectibles.json'
import { createMapViewStore } from '../features/map/view'
import { datasetSchema } from '../schemas/dataset'
import { createProgressStore } from '../features/progress/store'

export const dataset = datasetSchema.parse(community)
export const progressStore = createProgressStore(
  dataset.metadata.datasetVersion,
  () => window.localStorage,
)

export const mapViewStore = createMapViewStore(dataset)
