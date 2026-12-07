import demo from '../../tests/fixtures/demo-dataset.json'
import { datasetSchema } from '../schemas/dataset'
import { createProgressStore } from '../features/progress/store'

export const dataset = datasetSchema.parse(demo)
export const progressStore = createProgressStore(
  dataset.metadata.datasetVersion,
  () => window.localStorage,
)
