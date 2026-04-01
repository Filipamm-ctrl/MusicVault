import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/lib/supabase/server'

type ProductPageProps = {
  params: Promise<{
    id: string
  }>
  searchParams: Promise<{
    error?: string
  }>
}

export default async function ProductPage({
  params,
  searchParams,
}: ProductPageProps) {
  const { id } = await params
  const query = await searchParams
  const supabase = await createClient()

  const { data: product, error: productError } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .eq('status', 'published')
    .single()

  if (productError || !product) {
    notFound()
  }

  const { data: creator } = await supabase
    .from('creators')
    .select('*')
    .eq('id', product.creator_id)
    .single()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  let alreadyPurchased = false

  if (user) {
    const { data: purchase } = await supabase
      .from('purchases')
      .select('id')
      .eq('user_id', user.id)
      .eq('product_id', product.id)
      .maybeSingle()

    alreadyPurchased = !!purchase
  }

  return (
    <main>
      <Navbar />

      <section className="px-4 pb-12 pt-6 md:px-8">
        <div className="mx-auto max-w-6xl">
          {query?.error && (
            <div className="mb-6 rounded-2xl bg-red-100/70 p-4 text-sm text-red-700">
              {query.error}
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="glass-card p-6 md:p-8">
              {product.cover_url ? (
                <Image
                  src={product.cover_url}
                  alt={product.title}
                  width={500}
                  height={320}
                  className="mb-6 h-80 w-full rounded-[28px] object-cover"
                />
              ) : (
                <div className="mb-6 h-80 rounded-[28px] bg-linear-to-br from-violet-700 via-violet-500 to-lime-300" />
              )}

              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-violet-200/60 px-4 py-2 text-sm font-semibold text-[#4C1D95]">
                  Asset digital
                </span>

                <span className="rounded-full bg-lime-200/70 px-4 py-2 text-sm font-semibold text-[#324b12]">
                  €{product.price}
                </span>
              </div>

              <h1 className="text-4xl font-black text-[#1F1633]">
                {product.title}
              </h1>

              <p className="mt-4 text-base leading-7 text-[#4B3D63]">
                {product.description ||
                  'Sem descrição disponível para este produto.'}
              </p>
            </div>

            <div className="space-y-6">
              <div className="glass-card p-6">
                <p className="text-sm font-semibold uppercase tracking-wide text-[#5B4A75]">
                  Criado por
                </p>

                <h2 className="mt-2 text-2xl font-black text-[#1F1633]">
                  {creator?.display_name || 'Creator'}
                </h2>

                <p className="mt-3 text-sm text-[#4B3D63]">
                  {creator?.description || 'Sem descrição de creator.'}
                </p>

                <div className="mt-5">
                  <Link
                    href={creator ? `/creator/${creator.id}` : '#'}
                    className="secondary-button inline-block text-center"
                  >
                    Ver perfil público
                  </Link>
                </div>
              </div>

              <div className="glass-card p-6">
                <p className="text-sm font-semibold uppercase tracking-wide text-[#5B4A75]">
                  Comprar
                </p>

                <h3 className="mt-2 text-3xl font-black text-[#1F1633]">
                  €{product.price}
                </h3>

                <p className="mt-3 text-sm text-[#4B3D63]">
                  Compra segura e acesso ao asset após confirmação da compra.
                </p>

                <div className="mt-6 flex flex-col gap-3">
                  {alreadyPurchased ? (
                    <>
                      <div className="secondary-button w-full text-center">
                        Já comprado
                      </div>

                      <form action={`/api/download/${product.id}`} method="GET">
                        <button type="submit" className="primary-button w-full">
                          Download do asset
                        </button>
                      </form>
                    </>
                  ) : (
                    <form action="/api/buy" method="POST">
                      <input
                        type="hidden"
                        name="product_id"
                        value={product.id}
                      />

                      <button type="submit" className="primary-button w-full">
                        Comprar agora
                      </button>
                    </form>
                  )}

                  <button className="secondary-button w-full">
                    Guardar para depois
                  </button>
                </div>
              </div>

              <div className="rounded-[28px] border border-lime-300/50 bg-lime-200/40 p-6">
                <h3 className="text-xl font-bold text-[#324014]">
                  O que vais receber
                </h3>

                <ul className="mt-4 space-y-3 text-sm text-[#4D5B1C]">
                  <li>Download digital do asset</li>
                  <li>Acesso organizado dentro da plataforma</li>
                  <li>Experiência visual dedicada ao produto</li>
                  <li>Download protegido por compra</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 glass-card p-6">
            <h2 className="text-2xl font-bold text-[#1F1633]">
              Mais detalhes
            </h2>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl bg-white/50 p-4">
                <p className="text-sm text-[#5B4A75]">Tipo</p>
                <p className="mt-2 text-lg font-bold text-[#1F1633]">
                  Produto digital
                </p>
              </div>

              <div className="rounded-2xl bg-white/50 p-4">
                <p className="text-sm text-[#5B4A75]">Estado</p>
                <p className="mt-2 text-lg font-bold text-[#1F1633]">
                  Publicado
                </p>
              </div>

              <div className="rounded-2xl bg-white/50 p-4">
                <p className="text-sm text-[#5B4A75]">Criado em</p>
                <p className="mt-2 text-lg font-bold text-[#1F1633]">
                  {new Date(product.created_at).toLocaleDateString('pt-PT')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}