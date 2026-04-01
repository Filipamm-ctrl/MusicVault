'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'

type EditProductFormProps = {
  productId: string
  creatorId: string
  initialTitle: string
  initialDescription: string | null
  initialPrice: number
  initialStatus: 'draft' | 'published'
  initialCategory: string
  initialCoverUrl: string | null
  initialCoverPath: string | null
  initialFilePath: string | null
}

const categories = [
  { value: 'midi_pack', label: 'MIDI Pack' },
  { value: 'preset_pack', label: 'Preset Pack' },
  { value: 'sample_pack', label: 'Sample Pack' },
  { value: 'drum_kit', label: 'Drum Kit' },
  { value: 'loop_pack', label: 'Loop Pack' },
  { value: 'one_shots', label: 'One Shots' },
  { value: 'project_file', label: 'Project File' },
  { value: 'vocal_pack', label: 'Vocal Pack' },
  { value: 'fx_pack', label: 'FX Pack' },
  { value: 'template', label: 'Template' },
]

function sanitizeFileName(fileName: string) {
  const cleaned = fileName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()

  return cleaned
}

function buildSafeFileName(originalName: string, fallbackBase: string) {
  const trimmed = (originalName || '').trim()

  const lastDot = trimmed.lastIndexOf('.')
  const rawBase = lastDot > 0 ? trimmed.slice(0, lastDot) : trimmed
  const rawExt = lastDot > 0 ? trimmed.slice(lastDot + 1) : ''

  const safeBase = sanitizeFileName(rawBase) || fallbackBase
  const safeExt = sanitizeFileName(rawExt)

  return safeExt ? `${safeBase}.${safeExt}` : safeBase
}

export default function EditProductForm({
  productId,
  creatorId,
  initialTitle,
  initialDescription,
  initialPrice,
  initialStatus,
  initialCategory,
  initialCoverUrl,
  initialCoverPath,
  initialFilePath,
}: EditProductFormProps) {
  const router = useRouter()
  const supabase = createClient()

  const [title, setTitle] = useState(initialTitle)
  const [description, setDescription] = useState(initialDescription || '')
  const [price, setPrice] = useState(String(initialPrice))
  const [status, setStatus] = useState<'draft' | 'published'>(initialStatus)
  const [category, setCategory] = useState(initialCategory)

  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [assetFile, setAssetFile] = useState<File | null>(null)

  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault()
    setError(null)

    if (!title.trim()) {
      setError('O título é obrigatório.')
      return
    }

    setIsSubmitting(true)

    let nextCoverUrl = initialCoverUrl
    let nextCoverPath = initialCoverPath
    let nextFilePath = initialFilePath

    let uploadedNewCoverPath: string | null = null
    let uploadedNewAssetPath: string | null = null

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        throw new Error('Sessão inválida. Faz login novamente.')
      }

      if (coverFile) {
        const safeCoverName = buildSafeFileName(coverFile.name, 'cover-file')
        const finalCoverPath = `${user.id}/${Date.now()}-${safeCoverName}`

        const { error: coverUploadError } = await supabase.storage
          .from('product-covers')
          .upload(finalCoverPath, coverFile, {
            contentType: coverFile.type || 'image/jpeg',
            cacheControl: '3600',
            upsert: false,
          })

        if (coverUploadError) {
          throw new Error(`Erro no upload da nova capa: ${coverUploadError.message}`)
        }

        uploadedNewCoverPath = finalCoverPath
        nextCoverPath = finalCoverPath

        const { data: publicUrlData } = supabase.storage
          .from('product-covers')
          .getPublicUrl(finalCoverPath)

        nextCoverUrl = publicUrlData.publicUrl
      }

      if (assetFile) {
        const safeAssetName = buildSafeFileName(assetFile.name, 'asset-file')
        const finalAssetPath = `${user.id}/${Date.now()}-${safeAssetName}`

        const { error: assetUploadError } = await supabase.storage
          .from('product-files')
          .upload(finalAssetPath, assetFile, {
            contentType: assetFile.type || 'application/octet-stream',
            cacheControl: '3600',
            upsert: false,
          })

        if (assetUploadError) {
          throw new Error(`Erro no upload do novo asset: ${assetUploadError.message}`)
        }

        uploadedNewAssetPath = finalAssetPath
        nextFilePath = finalAssetPath
      }

      const { error: updateError } = await supabase
        .from('products')
        .update({
          creator_id: creatorId,
          title: title.trim(),
          description: description.trim(),
          price: Number(price || 0),
          status,
          category,
          cover_url: nextCoverUrl,
          cover_path: nextCoverPath,
          file_path: nextFilePath,
        })
        .eq('id', productId)

      if (updateError) {
        throw new Error(`Erro ao atualizar produto: ${updateError.message}`)
      }

      if (
        uploadedNewCoverPath &&
        initialCoverPath &&
        initialCoverPath !== uploadedNewCoverPath
      ) {
        await supabase.storage.from('product-covers').remove([initialCoverPath])
      }

      if (
        uploadedNewAssetPath &&
        initialFilePath &&
        initialFilePath !== uploadedNewAssetPath
      ) {
        await supabase.storage.from('product-files').remove([initialFilePath])
      }

      router.push('/dashboard/products')
      router.refresh()
    } catch (err) {
      if (uploadedNewCoverPath) {
        await supabase.storage.from('product-covers').remove([uploadedNewCoverPath])
      }

      if (uploadedNewAssetPath) {
        await supabase.storage.from('product-files').remove([uploadedNewAssetPath])
      }

      setError(err instanceof Error ? err.message : 'Ocorreu um erro inesperado.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="glass-card p-6 md:p-8">
      {error && (
        <div className="mb-6 rounded-2xl bg-red-100/70 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="title" className="mb-2 block text-sm font-semibold text-[#2E2143]">
            Título
          </label>
          <input
            id="title"
            type="text"
            className="input-field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="category" className="mb-2 block text-sm font-semibold text-[#2E2143]">
            Categoria
          </label>
          <select
            id="category"
            className="input-field"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="description" className="mb-2 block text-sm font-semibold text-[#2E2143]">
            Descrição
          </label>
          <textarea
            id="description"
            rows={5}
            className="input-field"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="price" className="mb-2 block text-sm font-semibold text-[#2E2143]">
              Preço (€)
            </label>
            <input
              id="price"
              type="number"
              min="0"
              step="1"
              className="input-field"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="status" className="mb-2 block text-sm font-semibold text-[#2E2143]">
              Estado
            </label>
            <select
              id="status"
              className="input-field"
              value={status}
              onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
            >
              <option value="draft">Guardar como draft</option>
              <option value="published">Publicar</option>
            </select>
          </div>
        </div>

        {initialCoverUrl && (
          <div>
            <p className="mb-2 block text-sm font-semibold text-[#2E2143]">
              Capa atual
            </p>
            <Image
              src={initialCoverUrl}
              alt={initialTitle}
              width={400}
              height={176}
              className="h-44 w-full rounded-3xl object-cover"
            />
          </div>
        )}

        <div>
          <label htmlFor="cover" className="mb-2 block text-sm font-semibold text-[#2E2143]">
            Nova capa
          </label>
          <input
            id="cover"
            type="file"
            accept="image/*"
            className="input-field cursor-pointer file:mr-4 file:rounded-xl file:border-0 file:bg-violet-700 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
            onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
          />
        </div>

        <div>
          <label htmlFor="asset_file" className="mb-2 block text-sm font-semibold text-[#2E2143]">
            Novo ficheiro do asset
          </label>
          <input
            id="asset_file"
            type="file"
            className="input-field cursor-pointer file:mr-4 file:rounded-xl file:border-0 file:bg-[#6B8E23] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
            onChange={(e) => setAssetFile(e.target.files?.[0] ?? null)}
          />
        </div>

        <div className="rounded-2xl bg-white/40 p-4 text-sm text-[#4B3D63]">
          Se não escolheres novos ficheiros, o produto mantém a capa e o asset atuais.
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" className="primary-button" disabled={isSubmitting}>
            {isSubmitting ? 'A guardar...' : 'Guardar alterações'}
          </button>

          <a href="/dashboard/products" className="secondary-button text-center">
            Voltar
          </a>
        </div>
      </form>
    </div>
  )
}