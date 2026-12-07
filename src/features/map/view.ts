import { createStore } from 'zustand/vanilla'
import { z } from 'zod'
import type { Dataset } from '../../schemas/dataset'
import { readPreference, writePreference } from '../../services/preferences'
import type { Point } from './coordinates'

export const boundsPadding = 0.5
const key = 'leonida-tracker:map:v1'

export function createMapViewStore({ map, metadata }: Dataset) {
  const schema = z.object({
    datasetVersion: z.literal(metadata.datasetVersion),
    x: z
      .number()
      .min(-map.width * boundsPadding)
      .max(map.width * (1 + boundsPadding)),
    y: z
      .number()
      .min(-map.height * boundsPadding)
      .max(map.height * (1 + boundsPadding)),
    zoom: z.number().min(map.minZoom).max(map.maxZoom),
  })
  type View = Point & { zoom: number }
  return createStore<{ view: View | undefined; save: (view: View) => void }>()(
    (set) => ({
      view: readPreference(key, schema),
      save: (view) => {
        set({ view })
        writePreference(key, {
          datasetVersion: metadata.datasetVersion,
          ...view,
        })
      },
    }),
  )
}
