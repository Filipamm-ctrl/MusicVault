import { redirect, notFound } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/lib/supabase/server'
import EditProductForm from '@/components/products/EditProductForm'

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: creator } = await supabase
    .from('creators')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!creator) {
    redirect('/dashboard?error=Precisas+de+ser+creator')
  }

  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .eq('creator_id', creator.id)
    .single()

  if (error || !product) {
    notFound()
  }

  return (
    <main>
      <Navbar />

      <section className="px-4 pb-12 pt-6 md:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8">
            <span className="mb-4 inline-block rounded-full bg-violet-200/60 px-4 py-2 text-sm font-semibold text-[#4C1D95]">
              Editar produto
            </span>

            <h1 className="text-4xl font-black text-[#1F1633]">
              Atualiza o teu asset
            </h1>

            <p className="mt-3 text-[#4B3D63]">
              Altera os dados do produto e substitui capa ou ficheiro quando
              precisares.
            </p>
          </div>

          <EditProductForm
  productId={product.id}
  creatorId={creator.id}
  initialTitle={product.title}
  initialDescription={product.description}
  initialPrice={product.price}
  initialStatus={product.status}
  initialCategory={product.category}
  initialCoverUrl={product.cover_url}
  initialCoverPath={product.cover_path}
  initialFilePath={product.file_path}
/>
        </div>
      </section>
    </main>
  )
}