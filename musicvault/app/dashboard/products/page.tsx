import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/lib/supabase/server'
import { deleteProduct } from '@/app/auth/actions'

type ProductsPageProps = {
  searchParams: Promise<{
    error?: string
  }>
}

export default async function ProductsDashboardPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: creator } = await supabase
    .from('creators')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!creator) {
    redirect('/dashboard?error=Precisas+de+criar+um+perfil+de+creator')
  }

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('creator_id', creator.id)
    .order('created_at', { ascending: false })

  return (
    <main>
      <Navbar />

      <section className="px-4 pb-12 pt-6 md:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="mb-3 inline-block rounded-full bg-lime-200/60 px-4 py-2 text-sm font-semibold text-[#3E4E18]">
                Os teus produtos
              </span>

              <h1 className="text-4xl font-black text-[#1F1633]">
                Biblioteca de assets
              </h1>

              <p className="mt-2 text-[#4B3D63]">
                Gere os teus drafts e produtos publicados.
              </p>
            </div>

            <Link
              href="/dashboard/products/new"
              className="primary-button text-center"
            >
              + Novo produto
            </Link>
          </div>

          {params?.error && (
            <div className="mb-6 rounded-2xl bg-red-100/70 p-4 text-sm text-red-700">
              {params.error}
            </div>
          )}

          {!products || products.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <h2 className="text-2xl font-bold text-[#1F1633]">
                Ainda não tens produtos
              </h2>

              <p className="mt-3 text-[#4B3D63]">
                Cria o teu primeiro asset para começares a construir o teu
                catálogo.
              </p>

              <div className="mt-6">
                <Link
                  href="/dashboard/products/new"
                  className="primary-button"
                >
                  Criar primeiro produto
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {products.map((product) => (
                <div key={product.id} className="glass-card p-6">
                  {product.cover_url ? (
                    <Image
                      src={product.cover_url}
                      alt={product.title}
                      width={500}
                      height={160}
                      className="mb-4 h-40 w-full rounded-3xl object-cover"
                    />
                  ) : (
                    <div className="mb-4 h-40 rounded-3xl bg-linear-to-br from-violet-700 via-violet-500 to-lime-300" />
                  )}

                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-[#1F1633]">
                        {product.title}
                      </h2>

                      <p className="mt-2 text-sm text-[#4B3D63]">
                        {product.description || 'Sem descrição'}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        product.status === 'published'
                          ? 'bg-lime-200/70 text-[#324b12]'
                          : 'bg-violet-200/60 text-[#4C1D95]'
                      }`}
                    >
                      {product.status === 'published' ? 'Publicado' : 'Draft'}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="rounded-full bg-white/60 px-3 py-1 text-sm font-semibold text-[#1F1633]">
                      €{product.price}
                    </span>

                    <span className="text-xs text-[#5B4A75]">
                      {new Date(product.created_at).toLocaleDateString('pt-PT')}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href={`/dashboard/products/${product.id}/edit`}
                      className="secondary-button text-center"
                    >
                      Editar
                    </Link>

                    {product.status === 'published' && (
                      <Link
                        href={`/product/${product.id}`}
                        className="secondary-button text-center"
                      >
                        Ver produto
                      </Link>
                    )}

                    <form action={deleteProduct}>
                      <input type="hidden" name="product_id" value={product.id} />
                      <button
                        type="submit"
                        className="rounded-2xl border border-red-200 bg-red-100 px-4 py-3 text-sm font-semibold text-red-700"
                      >
                        Apagar
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}