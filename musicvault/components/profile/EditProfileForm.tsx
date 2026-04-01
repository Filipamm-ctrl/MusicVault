'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'

type EditProfileFormProps = {
  userId: string
  initialUsername: string | null
  initialBio: string | null
  initialAvatarUrl: string | null
  initialAvatarPath: string | null
  isCreator: boolean
}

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

export default function EditProfileForm({
  userId,
  initialUsername,
  initialBio,
  initialAvatarUrl,
  initialAvatarPath,
  isCreator,
}: EditProfileFormProps) {
  const router = useRouter()
  const supabase = createClient()

  const [username, setUsername] = useState(initialUsername || '')
  const [bio, setBio] = useState(initialBio || '')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl)

  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!username.trim()) {
      setError('O username é obrigatório.')
      return
    }

    setIsSubmitting(true)

    let nextAvatarUrl = initialAvatarUrl
    let nextAvatarPath = initialAvatarPath
    let uploadedNewAvatarPath: string | null = null

    try {
      if (avatarFile) {
        const safeAvatarName = buildSafeFileName(avatarFile.name, 'avatar')
        const finalAvatarPath = `${userId}/${Date.now()}-${safeAvatarName}`

        const { error: avatarUploadError } = await supabase.storage
          .from('avatars')
          .upload(finalAvatarPath, avatarFile, {
            contentType: avatarFile.type || 'image/jpeg',
            cacheControl: '3600',
            upsert: false,
          })

        if (avatarUploadError) {
          throw new Error(`Erro no upload do avatar: ${avatarUploadError.message}`)
        }

        uploadedNewAvatarPath = finalAvatarPath
        nextAvatarPath = finalAvatarPath

        const { data: publicUrlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(finalAvatarPath)

        nextAvatarUrl = publicUrlData.publicUrl
      }

      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          username: username.trim(),
          bio: bio.trim(),
          avatar_url: nextAvatarUrl,
          avatar_path: nextAvatarPath,
        })
        .eq('id', userId)

      if (updateError) {
        throw new Error(updateError.message)
      }

      if (
        uploadedNewAvatarPath &&
        initialAvatarPath &&
        initialAvatarPath !== uploadedNewAvatarPath
      ) {
        await supabase.storage.from('avatars').remove([initialAvatarPath])
      }

      setAvatarUrl(nextAvatarUrl)
      setSuccess('Perfil atualizado com sucesso.')
      router.refresh()
    } catch (err) {
      if (uploadedNewAvatarPath) {
        await supabase.storage.from('avatars').remove([uploadedNewAvatarPath])
      }

      setError(err instanceof Error ? err.message : 'Ocorreu um erro inesperado.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleCopyProfile() {
    await navigator.clipboard.writeText(window.location.origin + '/dashboard/profile')
    setSuccess('Link copiado.')
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="glass-card p-6 md:p-8">
        {error && (
          <div className="mb-6 rounded-2xl bg-red-100/70 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-2xl bg-lime-100/70 p-4 text-sm text-[#324014]">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="username"
              className="mb-2 block text-sm font-semibold text-[#2E2143]"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              className="input-field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div>
            <label
              htmlFor="bio"
              className="mb-2 block text-sm font-semibold text-[#2E2143]"
            >
              Bio
            </label>
            <textarea
              id="bio"
              rows={5}
              className="input-field"
              placeholder="Conta um pouco sobre ti, o teu estilo e o que crias."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="avatar"
              className="mb-2 block text-sm font-semibold text-[#2E2143]"
            >
              Avatar
            </label>
            <input
              id="avatar"
              type="file"
              accept="image/*"
              className="input-field cursor-pointer file:mr-4 file:rounded-xl file:border-0 file:bg-violet-700 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
              onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              className="primary-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'A guardar...' : 'Guardar perfil'}
            </button>

            <button
              type="button"
              onClick={handleCopyProfile}
              className="secondary-button"
            >
              Copiar link
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-6">
        <div className="glass-card p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#5B4A75]">
            Preview do perfil
          </p>

          <div className="mt-4 flex items-center gap-4">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={username || 'Avatar'}
                width={80}
                height={80}
                className="h-20 w-20 rounded-3xl object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-linear-to-br from-violet-700 via-violet-500 to-lime-300 text-2xl font-black text-white">
                {(username || 'U').charAt(0).toUpperCase()}
              </div>
            )}

            <div>
              <h3 className="text-2xl font-black text-[#1F1633]">
                {username || 'Sem username'}
              </h3>
              <p className="mt-1 text-sm text-[#4B3D63]">
                {bio || 'Sem bio ainda.'}
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#5B4A75]">
            Estado da conta
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <span className="rounded-full bg-violet-200/60 px-3 py-1 text-sm font-semibold text-[#4C1D95]">
              Utilizador ativo
            </span>

            {isCreator && (
              <span className="rounded-full bg-lime-200/70 px-3 py-1 text-sm font-semibold text-[#324b12]">
                Creator
              </span>
            )}
          </div>
        </div>

        <div className="rounded-[28px] border border-lime-300/50 bg-lime-200/40 p-6">
          <h3 className="text-xl font-bold text-[#324014]">
            Interações úteis
          </h3>

          <ul className="mt-4 space-y-3 text-sm text-[#4D5B1C]">
            <li>Personaliza a tua identidade no MusicVault.</li>
            <li>Usa uma bio clara para explicar o teu estilo.</li>
            <li>Um avatar forte melhora o teu perfil.</li>
            <li>Se fores creator, isto reforça a tua marca pessoal.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}