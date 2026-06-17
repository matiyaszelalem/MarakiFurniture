export const PRODUCT_CATEGORIES = [
  "Living Room",
  "Bedroom",
  "Dining",
  "Office",
  "Outdoor",
] as const

export const PRODUCT_MATERIALS = [
  "Wanza",
  "Zigba",
  "Kosso",
  "Kerero",
  "Bamboo",
] as const

export type ProductFormState = {
  ok: boolean
  error?: string
  fieldErrors?: Record<string, string>
}

/** A lightweight category/material row fetched from the DB. */
export interface CategoryRow {
  id: number
  name_en: string
  name_am: string | null
  sort_order: number
}

export interface MaterialRow {
  id: number
  name_en: string
  name_am: string | null
  sort_order: number
}
