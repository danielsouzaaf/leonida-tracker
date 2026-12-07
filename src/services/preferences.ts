import type { z } from 'zod'

export function readPreference<T>(key: string, schema: z.ZodType<T>) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw === null ? undefined : schema.parse(JSON.parse(raw))
  } catch {
    return undefined
  }
}

export function writePreference(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Preferences remain usable for the current session.
  }
}
