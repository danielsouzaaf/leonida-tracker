import { create } from 'zustand'
import { z } from 'zod'
import { readPreference, writePreference } from '../../services/preferences'
import type { Filters, SortOrder } from './model'

type FilterStore = Filters & {
  setQuery: (query: string) => void
  setCategories: (ids: string[] | null) => void
  setHideCollected: (hide: boolean) => void
  setSort: (sortBy: SortOrder) => void
}

const key = 'leonida-tracker:filters:community:v1'
const schema = z.object({
  query: z.string(),
  categoryIds: z.array(z.string()).nullable(),
  hideCollected: z.boolean(),
  sortBy: z.enum(['name', 'region', 'status']),
})

export const useFilters = create<FilterStore>()((set) => ({
  query: '',
  categoryIds: null,
  hideCollected: false,
  sortBy: 'name',
  ...readPreference(key, schema),
  setQuery: (query) => set({ query }),
  setCategories: (categoryIds) => set({ categoryIds }),
  setHideCollected: (hideCollected) => set({ hideCollected }),
  setSort: (sortBy) => set({ sortBy }),
}))

useFilters.subscribe(({ query, categoryIds, hideCollected, sortBy }) => {
  writePreference(key, { query, categoryIds, hideCollected, sortBy })
})
