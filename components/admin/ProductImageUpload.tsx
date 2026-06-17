"use client"

import { useRef, useState } from "react"
import { Upload, Loader2, Trash2, ImageIcon } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import { compressImageFile } from "@/lib/imageUtils"

interface ProductImageUploadProps {
  /** Existing image URL (edit mode) — rendered as the preview. */
  initialImageUrl?: string | null
  /** Path prefix used for stable storage keys, e.g. the product id. */
  uploadPathPrefix: string
}

/**
 * Uploads a single product photo to the `product-images` Supabase Storage
 * bucket and keeps a hidden `image_url` input in sync with the public URL.
 *
 * Uses the browser (cookie-authenticated) client, so the admin must be logged
 * in to satisfy the storage RLS policies.
 */
export function ProductImageUpload({
  initialImageUrl,
  uploadPathPrefix,
}: ProductImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(
    initialImageUrl ?? null
  )
  const [uploading, setUploading] = useState(false)
  const [originalSize, setOriginalSize] = useState<number | null>(null)
  const [compressedSize, setCompressedSize] = useState<number | null>(null)
  const { toast } = useToast()

  const handleFile = async (file: File | undefined) => {
    if (!file) return

    // Basic validation
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please choose an image file.",
        variant: "error",
      })
      return
    }
    // Compress image client-side to reduce upload size and improve load times
    setOriginalSize(file.size)
    let toUpload: File = file
    try {
      const compressed = await compressImageFile(file)
      toUpload = compressed
      setCompressedSize(compressed.size)
    } catch (e) {
      // If compression fails, fall back to original file
      toUpload = file
      setCompressedSize(file.size)
    }

    if (toUpload.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Maximum image size is 5 MB.",
        variant: "error",
      })
      return
    }

    setUploading(true)
    try {
      const supabase = createClient()
      const ext = toUpload.name.split(".").pop()?.toLowerCase() || "jpg"
      const safePrefix =
        uploadPathPrefix.replace(/[^a-zA-Z0-9-_]/g, "") || "new"
      const path = `${safePrefix}-${Date.now()}.${ext}`

      const { error } = await supabase.storage
        .from("product-images")
        .upload(path, toUpload, {
          cacheControl: "3600",
          upsert: false,
          contentType: toUpload.type,
        })

      if (error) throw error

      const { data: pub } = supabase.storage
        .from("product-images")
        .getPublicUrl(path)

      setImageUrl(pub.publicUrl)
      // Show size delta toast
      if (originalSize && compressedSize) {
        const beforeKB = Math.round(originalSize / 102.4) / 10
        const afterKB = Math.round(compressedSize / 102.4) / 10
        toast({
          title: 'Image compressed',
          description: `Saved ${beforeKB - afterKB} KB (${beforeKB} → ${afterKB} KB)`,
        })
      }
      toast({
        title: "Image uploaded",
        description: "The product photo is ready to save.",
      })
    } catch (err: any) {
      toast({
        title: "Upload failed",
        description: err?.message ?? "Could not upload the image.",
        variant: "error",
      })
    } finally {
      setUploading(false)
    }
  }

  const handleRemove = () => {
    setImageUrl(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="font-sans text-[13px] font-medium text-foreground">
        Product photo <span className="text-muted-foreground">(optional)</span>
      </label>

      {/* Hidden field keeps the form action in sync with the chosen URL */}
      <input type="hidden" name="image_url" value={imageUrl ?? ""} />

      {imageUrl ? (
        <div className="flex items-start gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt="Product preview"
            className="h-28 w-28 shrink-0 rounded-[10px] border border-border object-cover"
          />
          <div className="flex flex-col gap-2">
            <p className="font-sans text-[12px] text-muted-foreground">
              Image attached. Replace or remove it before saving.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-border bg-background px-3 py-1.5 font-sans text-[12px] font-medium text-foreground transition-colors hover:border-primary disabled:opacity-60"
              >
                <Upload size={13} />
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-destructive/30 bg-destructive/5 px-3 py-1.5 font-sans text-[12px] font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-60"
              >
                <Trash2 size={13} />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={cn(
            "flex h-32 w-full flex-col items-center justify-center gap-2 rounded-[10px] border-2 border-dashed border-border bg-secondary/30 transition-colors hover:border-primary hover:bg-secondary/50 disabled:opacity-60"
          )}
        >
          {uploading ? (
            <>
              <Loader2 size={20} className="animate-spin text-primary" />
              <span className="font-sans text-[12px] text-muted-foreground">
                Uploading…
              </span>
            </>
          ) : (
            <>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <ImageIcon size={18} className="text-primary" />
              </div>
              <span className="font-sans text-[13px] font-medium text-foreground">
                Click to upload a product photo
              </span>
              <span className="font-sans text-[11px] text-muted-foreground">
                PNG or JPG, up to 5 MB
              </span>
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </div>
  )
}
