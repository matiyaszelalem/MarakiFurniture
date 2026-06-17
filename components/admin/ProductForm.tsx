"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { useActionState } from "react"
import { ArrowLeft, Loader2, Save } from "lucide-react"
import { PRODUCT_CATEGORIES, PRODUCT_MATERIALS, type ProductFormState, type CategoryRow, type MaterialRow } from "@/app/(admin)/admin/products/constants"
import { useToast } from "@/components/ui/toast"
import { Field, inputCls, Select } from "@/components/admin/form-fields"
import { ProductImageUpload } from "@/components/admin/ProductImageUpload"
import { toProductKey } from "@/lib/slugify"

export interface ProductFormValues {
  id?: number
  product_key: string
  name_en: string
  name_am?: string
  category: string
  material: string
  price_val: number
  rating: number
  in_stock: boolean
  sku?: string
  cost_val?: number
  stock_quantity?: number
  low_stock_threshold?: number
  image_url?: string
  description_en?: string
  description_am?: string
}

interface ProductFormProps {
  action: (
    prevState: ProductFormState | undefined,
    formData: FormData
  ) => Promise<ProductFormState> | Promise<any>

  initial?: ProductFormValues
  submitLabel: string
  /** Categories fetched from DB — falls back to hardcoded constants when empty. */
  categories?: CategoryRow[]
  /** Materials fetched from DB — falls back to hardcoded constants when empty. */
  materials?: MaterialRow[]
}

export function ProductForm({
  action,
  initial,
  submitLabel,
  categories: dbCategories,
  materials: dbMaterials,
}: ProductFormProps) {
  const [state, formAction, pending] = useActionState(action, undefined)
  const { toast } = useToast()
  const [inStock, setInStock] = useState(initial?.in_stock ?? true)
  const [nameEnValue, setNameEnValue] = useState(initial?.name_en ?? "")

  // Auto-generated product key preview
  const autoKey = useMemo(() => toProductKey(nameEnValue), [nameEnValue])

  useEffect(() => {
    if (!state) return
    if (state.ok) {
      toast({ title: "Saved", description: "Product was saved successfully." })
    } else if (state.error) {
      toast({
        title: "Couldn't save",
        description: state.error,
        variant: "error",
      })
    }
  }, [state, toast])

  const fieldError = (name: string) => state?.fieldErrors?.[name]

  // Merge DB categories/materials with fallback to constants
  const categoryOptions = dbCategories?.length
    ? dbCategories.map((c) => c.name_en)
    : [...PRODUCT_CATEGORIES]
  const materialOptions = dbMaterials?.length
    ? dbMaterials.map((m) => m.name_en)
    : [...PRODUCT_MATERIALS]

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <Link
        href="/admin/products"
        className="inline-flex w-fit items-center gap-1.5 font-sans text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft size={15} />
        Back to products
      </Link>

      {initial?.id != null && <input type="hidden" name="id" value={initial.id} />}

      {/* ── Photo upload ── */}
      <div className="card-base p-6">
        <ProductImageUpload
          initialImageUrl={initial?.image_url}
          uploadPathPrefix={initial?.id ? String(initial.id) : "new"}
        />
      </div>

      {/* ── Main fields ── */}
      <div className="card-base grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
        {/* English name — auto-generates the product key */}
        <Field label="English name" error={fieldError("name_en")} required>
          <input
            name="name_en"
            value={nameEnValue}
            onChange={(e) => setNameEnValue(e.target.value)}
            required
            placeholder="Wanza Dining Table"
            className={inputCls(!!fieldError("name_en"))}
          />
        </Field>

        {/* Product key — read-only preview, server auto-generates */}
        <Field
          label="Product key"
          error={fieldError("product_key")}
          hint="Auto-generated from the product name"
        >
          <input
            name="product_key"
            value={initial?.product_key || autoKey}
            readOnly
            placeholder="wanzaDiningTable"
            className={inputCls(!!fieldError("product_key"))}
          />
        </Field>

        <Field label="Category" error={fieldError("category")} required>
          <Select
            name="category"
            defaultValue={initial?.category ?? ""}
            error={!!fieldError("category")}
          >
            <option value="" disabled>
              Select…
            </option>
            {categoryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Material" error={fieldError("material")} required>
          <Select
            name="material"
            defaultValue={initial?.material ?? ""}
            error={!!fieldError("material")}
          >
            <option value="" disabled>
              Select…
            </option>
            {materialOptions.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Amharic name (optional)" error={fieldError("name_am")}>
          <input
            name="name_am"
            defaultValue={initial?.name_am}
            placeholder="ዋንዛ"
            className={inputCls(false)}
          />
        </Field>

        <Field label="SKU (optional)" error={fieldError("sku")}>
          <input
            name="sku"
            defaultValue={initial?.sku}
            placeholder="MK-WD-001"
            className={inputCls(false)}
          />
        </Field>

        <Field
          label="Price (ETB)"
          error={fieldError("price_val")}
          required
          hint="Whole number, no commas"
        >
          <input
            name="price_val"
            type="number"
            min={0}
            step={1}
            defaultValue={initial?.price_val ?? 0}
            required
            placeholder="45000"
            className={inputCls(!!fieldError("price_val"))}
          />
        </Field>

        <Field
          label="Cost per unit (ETB)"
          error={fieldError("cost_val")}
          hint="Your cost for inventory valuation"
        >
          <input
            name="cost_val"
            type="number"
            min={0}
            step={1}
            defaultValue={initial?.cost_val ?? 0}
            placeholder="20000"
            className={inputCls(!!fieldError("cost_val"))}
          />
        </Field>

        <Field label="Rating" error={fieldError("rating")} required>
          <Select
            name="rating"
            defaultValue={String(initial?.rating ?? 5)}
            error={!!fieldError("rating")}
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {"★".repeat(r)} {r} star{r > 1 ? "s" : ""}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          label="Stock quantity"
          error={fieldError("stock_quantity")}
          hint="Current inventory units"
        >
          <input
            name="stock_quantity"
            type="number"
            min={0}
            step={1}
            defaultValue={initial?.stock_quantity ?? 0}
            placeholder="10"
            className={inputCls(!!fieldError("stock_quantity"))}
          />
        </Field>

        <Field
          label="Low-stock threshold"
          error={fieldError("low_stock_threshold")}
          hint="Alert when stock falls to this level"
        >
          <input
            name="low_stock_threshold"
            type="number"
            min={0}
            step={1}
            defaultValue={initial?.low_stock_threshold ?? 3}
            placeholder="3"
            className={inputCls(!!fieldError("low_stock_threshold"))}
          />
        </Field>

        <div className="flex flex-col gap-1.5">
          <label className="font-sans text-[13px] font-medium text-foreground">
            Stock status
          </label>
          <button
            type="button"
            onClick={() => setInStock((v) => !v)}
            className={`flex h-[42px] w-full items-center justify-between rounded-[8px] border px-4 font-sans text-[14px] font-medium transition-colors ${
              inStock
                ? "border-success/30 bg-success/5 text-success"
                : "border-destructive/30 bg-destructive/5 text-destructive"
            }`}
          >
            <span>{inStock ? "In stock" : "Out of stock"}</span>
            <span
              className={`relative h-5 w-9 rounded-full transition-colors ${
                inStock ? "bg-success" : "bg-destructive"
              }`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
                  inStock ? "left-[18px]" : "left-0.5"
                }`}
              />
            </span>
          </button>
          <input type="hidden" name="in_stock" value={inStock ? "on" : "off"} />
        </div>
      </div>

      {/* ── Descriptions ── */}
      <div className="card-base grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field
            label="Description (English)"
            error={fieldError("description_en")}
          >
            <textarea
              name="description_en"
              defaultValue={initial?.description_en}
              rows={3}
              placeholder="Describe the piece…"
              className="w-full rounded-[8px] border bg-background px-3.5 py-2.5 font-sans text-[15px] text-foreground placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12 resize-none"
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Description (Amharic)" error={fieldError("description_am")}>
            <textarea
              name="description_am"
              defaultValue={initial?.description_am}
              rows={3}
              placeholder="ቁራጭን ይገልፃሉ…"
              className="w-full rounded-[8px] border bg-background px-3.5 py-2.5 font-sans text-[15px] text-foreground placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12 resize-none"
            />
          </Field>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Link href="/admin/products" className="btn-ghost px-5 py-2.5 text-[14px]">
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="btn-primary px-6 py-2.5 text-[14px] disabled:opacity-80"
        >
          {pending ? (
            <>
              <Loader2 size={16} className="mr-2 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save size={16} className="mr-1.5" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  )
}
