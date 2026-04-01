import Link from 'next/link'
import Image from 'next/image'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'

type CreatorPageProps = {
  params: Promise<{
    slug: string
  }>
}

export default async function CreatorPage({ params }: CreatorPageProps) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: creator, error } = await supabase
    .from('creators')
    .select('*')
    .eq('id', slug)
    .single()

  if (error || !creator) {
    notFound()
  }

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('creator_id', creator.id)
    .eq('status', 'published')
    .order('created_at', { ascending: false })

  return (
    <main>
      <Navbar />

      <section className="px-4 pb-12 pt-6 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="glass-card mb-8 p-8">
            <h1 className="text-4xl font-black text-[#1F1633]">
              {creator.display_name}
            </h1>

            <p className="mt-4 max-w-2xl text-[#4B3D63]">
              {creator.description || 'Sem descrição'}
            </p>

            <div className="mt-5">
              <span className="rounded-full bg-lime-200/70 px-4 py-2 text-sm font-semibold text-[#324b12]">
                €{creator.subscription_price ?? 0}/mês
              </span>
            </div>
          </div>

          {!products || products.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <h2 className="text-2xl font-bold text-[#1F1633]">
                Sem produtos publicados
              </h2>
              <p className="mt-3 text-[#4B3D63]">
                Este creator ainda não publicou conteúdo.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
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
                      height={160}
                      className="mb-4 h-40 w-full rounded-3xl object-cover"
                    />
                  ) : (
                    <div className="mb-4 h-40 rounded-3xl bg-linear-to-br from-violet-700 via-violet-500 to-lime-300" />
                  )}

                  <h3 className="text-xl font-bold text-[#1F1633]">
                    {product.title}
                  </h3>

                  <p className="mt-2 text-sm text-[#4B3D63]">
                    {product.description || 'Sem descrição'}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="rounded-full bg-lime-200/70 px-3 py-1 text-sm font-semibold text-[#324b12]">
                      €{product.price}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}