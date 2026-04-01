import Link from 'next/link'
import Image from 'next/image'
import { redirect } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/lib/supabase/server'

type Product = {
  id: string
  title: string
  description: string | null
  price: number
  cover_url: string | null
  created_at: string
  creator_id: string
}

type Purchase = {
  id: string
  created_at: string
  product: Product | null
}

export default async function LibraryPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: purchases, error } = await supabase
    .from('purchases')
    .select(
      `
        id,
        created_at,
        product:products (
          id,
          title,
          description,
          price,
          cover_url,
          created_at,
          creator_id
        )
      `
    )
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .returns<Purchase[]>()

  if (error) {
    redirect(`/?error=${encodeURIComponent(error.message)}`)
  }

  const creatorIds =
    purchases
      ?.map((purchase) => purchase.product?.creator_id)
      .filter(Boolean) ?? []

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
              A tua biblioteca
            </span>

            <h1 className="text-4xl font-black text-[#1F1633] md:text-5xl">
              Os teus assets comprados
            </h1>

            <p className="mt-3 max-w-2xl text-[#4B3D63]">
              Encontra aqui todos os produtos que compraste e faz download
              quando quiseres.
            </p>
          </div>

          {!purchases || purchases.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <h2 className="text-2xl font-bold text-[#1F1633]">
                Ainda não compraste nada
              </h2>

              <p className="mt-3 text-[#4B3D63]">
                Explora creators e produtos publicados para começares a tua
                biblioteca.
              </p>

              <div className="mt-6 flex justify-center gap-3">
                <Link href="/creators" className="secondary-button">
                  Explorar creators
                </Link>

                <Link href="/products" className="primary-button">
                  Ver produtos
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {purchases.map((purchase) => {
                const product = purchase.product

                if (!product) return null

                const creator = creatorsMap.get(product.creator_id)

                return (
                  <div key={purchase.id} className="glass-card p-5">
                    {product?.cover_url ? (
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
                        Comprado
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
                      <p>
                        <strong>Criador:</strong>{' '}
                        {creator?.display_name || 'Creator'}
                      </p>
                      <p>
                        <strong>Comprado em:</strong>{' '}
                        {new Date(purchase.created_at).toLocaleDateString(
                          'pt-PT'
                        )}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link
                        href={`/product/${product.id}`}
                        className="secondary-button text-center"
                      >
                        Ver produto
                      </Link>

                      <form
                        action={`/api/download/${product.id}`}
                        method="GET"
                      >
                        <button type="submit" className="primary-button">
                          Download
                        </button>
                      </form>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}