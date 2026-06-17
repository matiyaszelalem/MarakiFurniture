'use client'

import { useState, useEffect } from 'react'

export interface Product {
  id: number
  product_key: string
  name_en: string
  name_am?: string
  category: string
  material: string
  price_val: number
  price_display: string
  rating: number
  in_stock: boolean
  gradient?: string
  sku?: string
  cost_val?: number
  stock_quantity?: number
  low_stock_threshold?: number
  image_url?: string
  description_en?: string
  description_am?: string
}

export function useProducts(category?: string, material?: string) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const params = new URLSearchParams()
        if (category) params.append('category', category)
        if (material) params.append('material', material)

        const res = await fetch(`/api/products?${params}`)
        if (!res.ok) throw new Error('Failed to fetch')
        const data = await res.json()
        setProducts(data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [category, material])

  return { products, loading, error }
}
