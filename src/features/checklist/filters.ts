import { create } from 'zustand'
import type { Filters, SortOrder } from './model'

type FilterStore = Filters & {
  setQuery: (query: string) => void
  setCategories: (ids: string[] | null) => void
  setHideCollected: (hide: boolean) => void
  setSort: (sortBy: SortOrder) => void
}

export const useFilters = create<FilterStore>()((set) => ({
  query: '',
  categoryIds: null,
  hideCollected: false,
  sortBy: 'name',
  setQuery: (query) => set({ query }),
  setCategories: (categoryIds) => set({ categoryIds }),
  setHideCollected: (hideCollected) => set({ hideCollected }),
  setSort: (sortBy) => set({ sortBy }),
}))
