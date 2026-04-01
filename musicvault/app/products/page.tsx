import Link from 'next/link'
import Image from 'next/image'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/lib/supabase/server'

const categoryLabels: Record<string, string> = {
  midi_pack: 'MIDI Pack',
  preset_pack: 'Preset Pack',
  sample_pack: 'Sample Pack',
  drum_kit: 'Drum Kit',
  loop_pack: 'Loop Pack',
  one_shots: 'One Shots',
  project_file: 'Project File',
  vocal_pack: 'Vocal Pack',
  fx_pack: 'FX Pack',
  template: 'Template',
}

const filterOptions = [
  'all',
  'midi_pack',
  'preset_pack',
  'sample_pack',
  'drum_kit',
  'loop_pack',
  'one_shots',
  'project_file',
  'vocal_pack',
  'fx_pack',
  'template',
]

type ProductsPageProps = {
  searchParams: Promise<{
    category?: string
  }>
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams
  const selectedCategory = params.category || 'all'
  const supabase = await createClient()

  let query = supabase
    .from('products')
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false })

  if (selectedCategory !== 'all') {
    query = query.eq('category', selectedCategory)
  }

  const { data: products } = await query

  const creatorIds =
    products?.map((product) => product.creator_id).filter(Boolean) ?? []

  let creatorsMap = new Map<string, { id: string; display_name: string }>()

  if (creatorIds.length > 0) {
    const { data: creators } = await supabase
      .from('creators')
      .select('id, display_name')
      .in('id', creatorIds)

    creatorsMap = new Map(
      (creators || []).map((creator) => [creator.id, creator])
    )
  }

  return (
    <main>
      <Navbar />

      <section className="px-4 pb-12 pt-6 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <span className="mb-4 inline-block rounded-full bg-lime-200/60 px-4 py-2 text-sm font-semibold text-[#3E4E18]">
              Explorar produtos
            </span>

            <h1 className="text-4xl font-black text-[#1F1633] md:text-5xl">
              Descobre assets no <span className="gradient-text">MusicVault</span>
            </h1>

            <p className="mt-3 max-w-2xl text-[#4B3D63]">
              Filtra por tipo de conteúdo digital e encontra exatamente o que precisas.
            </p>
          </div>

          <div className="mb-8 flex flex-wrap gap-3">
            {filterOptions.map((option) => {
              const isActive = selectedCategory === option
              const label = option === 'all' ? 'Todos' : categoryLabels[option]

              return (
                <Link
                  key={option}
                  href={option === 'all' ? '/products' : `/products?category=${option}`}
                  className={
                    isActive
                      ? 'rounded-full bg-violet-700 px-4 py-2 text-sm font-semibold text-white'
                      : 'rounded-full bg-white/60 px-4 py-2 text-sm font-semibold text-[#4C1D95] hover:bg-white/80'
                  }
                >
                  {label}
                </Link>
              )
            })}
          </div>

          {!products || products.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <h2 className="text-2xl font-bold text-[#1F1633]">
                Não encontrámos produtos
              </h2>
              <p className="mt-3 text-[#4B3D63]">
                Tenta outra categoria ou volta mais tarde.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => {
                const creator = creatorsMap.get(product.creator_id)

                return (
                  <Link
                    key={product.id}
                    href={`/product/${product.id}`}
                    className="glass-card block p-5 transition hover:-translate-y-1"
                  >
                    {product.cover_url ? (
                      <Image
                        src={product.cover_url}
                        alt={product.title}
                        width={400}
                        height={176}
                        className="mb-4 h-44 w-full rounded-3xl object-cover"
                      />
                    ) : (
                      <div className="mb-4 h-44 rounded-3xl bg-linear-to-br from-violet-700 via-violet-500 to-lime-300" />
                    )}

                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-violet-200/60 px-3 py-1 text-xs font-semibold text-[#4C1D95]">
                        {categoryLabels[product.category] || 'Produto digital'}
                      </span>

                      <span className="rounded-full bg-lime-200/70 px-3 py-1 text-xs font-semibold text-[#324b12]">
                        €{product.price}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-[#1F1633]">
                      {product.title}
                    </h2>

                    <p className="mt-2 text-sm text-[#4B3D63]">
                      {product.description || 'Sem descrição'}
                    </p>

                    <div className="mt-4 text-sm text-[#5B4A75]">
                      <strong>Criador:</strong> {creator?.display_name || 'Creator'}
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}