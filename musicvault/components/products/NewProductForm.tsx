'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type NewProductFormProps = {
  creatorId: string
  creatorDisplayName: string
  creatorDescription: string | null
  creatorSubscriptionPrice: number | null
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

export default function NewProductForm({
  creatorId,
  creatorDisplayName,
  creatorDescription,
  creatorSubscriptionPrice,
}: NewProductFormProps) {
  const router = useRouter()
  const supabase = createClient()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [status, setStatus] = useState<'draft' | 'published'>('draft')
  const [category, setCategory] = useState('sample_pack')
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [assetFile, setAssetFile] = useState<File | null>(null)

  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (!title.trim()) {
      setError('O título é obrigatório.')
      return
    }

    if (!assetFile) {
      setError('Seleciona o ficheiro do asset.')
      return
    }

    setIsSubmitting(true)

    let uploadedCoverPath: string | null = null
    let uploadedFilePath: string | null = null

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setError('Sessão inválida. Faz login novamente.')
        setIsSubmitting(false)
        return
      }

      let coverUrl: string | null = null
      let coverPath: string | null = null
      let filePath: string | null = null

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
          throw new Error(`Erro no upload da capa: ${coverUploadError.message}`)
        }

        uploadedCoverPath = finalCoverPath
        coverPath = finalCoverPath

        const { data: publicUrlData } = supabase.storage
          .from('product-covers')
          .getPublicUrl(finalCoverPath)

        coverUrl = publicUrlData.publicUrl
      }

      const safeAssetName = buildSafeFileName(assetFile.name, 'asset-file')
      const finalAssetPath = `${user.id}/${Date.now()}-${safeAssetName}`

      if (!finalAssetPath.includes('/') || finalAssetPath.endsWith('/')) {
        throw new Error('O caminho do ficheiro ficou inválido antes do upload.')
      }

      const { error: assetUploadError } = await supabase.storage
        .from('product-files')
        .upload(finalAssetPath, assetFile, {
          contentType: assetFile.type || 'application/octet-stream',
          cacheControl: '3600',
          upsert: false,
        })

      if (assetUploadError) {
        throw new Error(`Erro no upload do asset: ${assetUploadError.message}`)
      }

      uploadedFilePath = finalAssetPath
      filePath = finalAssetPath

      const { error: insertError } = await supabase.from('products').insert({
        creator_id: creatorId,
        title: title.trim(),
        description: description.trim(),
        price: Number(price || 0),
        status,
        category,
        cover_url: coverUrl,
        cover_path: coverPath,
        file_url: null,
        file_path: filePath,
      })

      if (insertError) {
        throw new Error(`Erro ao guardar produto: ${insertError.message}`)
      }

      router.push('/dashboard/products')
      router.refresh()
    } catch (err) {
      if (uploadedCoverPath) {
        await supabase.storage.from('product-covers').remove([uploadedCoverPath])
      }

      if (uploadedFilePath) {
        await supabase.storage.from('product-files').remove([uploadedFilePath])
      }

      setError(err instanceof Error ? err.message : 'Ocorreu um erro inesperado.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.35fr_0.85fr]">
      <div className="glass-card p-6 md:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#1F1633]">
              Detalhes do produto
            </h2>
            <p className="mt-1 text-sm text-[#4B3D63]">
              Upload direto para o Supabase Storage.
            </p>
          </div>

          <span className="rounded-full bg-violet-200/60 px-3 py-1 text-sm font-semibold text-[#4C1D95]">
            Creator
          </span>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl bg-red-100/70 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="title" className="mb-2 block text-sm font-semibold text-[#2E2143]">
              Título do produto
            </label>
            <input
              id="title"
              type="text"
              placeholder="Ex: Midnight Lo-Fi Sample Pack"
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
              placeholder="Descreve o conteúdo do pack, sonoridade, género, BPM, instrumentos, mood..."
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
                placeholder="19"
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

          <div>
            <label htmlFor="cover" className="mb-2 block text-sm font-semibold text-[#2E2143]">
              Imagem de capa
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
              Ficheiro do asset
            </label>
            <input
              id="asset_file"
              type="file"
              className="input-field cursor-pointer file:mr-4 file:rounded-xl file:border-0 file:bg-[#6B8E23] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
              onChange={(e) => setAssetFile(e.target.files?.[0] ?? null)}
              required
            />
          </div>

          <div className="rounded-2xl bg-white/40 p-4 text-sm text-[#4B3D63]">
            A capa vai para o bucket público <strong>product-covers</strong> e o
            asset vai para o bucket privado <strong>product-files</strong>.
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" className="primary-button" disabled={isSubmitting}>
              {isSubmitting ? 'A guardar...' : 'Guardar produto'}
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-6">
        <div className="glass-card p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#5B4A75]">
            A publicar como
          </p>

          <h3 className="mt-2 text-2xl font-black text-[#1F1633]">
            {creatorDisplayName}
          </h3>

          <p className="mt-2 text-sm text-[#4B3D63]">
            {creatorDescription || 'Sem descrição de creator ainda.'}
          </p>

          <div className="mt-4">
            <span className="rounded-full bg-lime-200/70 px-3 py-1 text-sm font-semibold text-[#324b12]">
              €{creatorSubscriptionPrice ?? 0}/mês
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}