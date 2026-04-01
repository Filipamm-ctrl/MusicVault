import { redirect } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/lib/supabase/server'
import NewProductForm from '@/components/products/NewProductForm'

export default async function NewProductPage() {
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
    .maybeSingle()

  if (!creator) {
    redirect('/dashboard?error=Precisas+de+criar+um+perfil+de+creator+primeiro')
  }

  return (
    <main>
      <Navbar />

      <section className="px-4 pb-12 pt-6 md:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8">
            <span className="mb-4 inline-block rounded-full bg-lime-200/60 px-4 py-2 text-sm font-semibold text-[#3E4E18]">
              Novo produto
            </span>

            <h1 className="text-4xl font-black text-[#1F1633] md:text-5xl">
              Publica um novo asset no{' '}
              <span className="gradient-text">MusicVault</span>
            </h1>

            <p className="mt-3 max-w-2xl text-[#4B3D63]">
              Agora o upload vai direto do browser para o Supabase Storage.
            </p>
          </div>

          <NewProductForm
            creatorId={creator.id}
            creatorDisplayName={creator.display_name}
            creatorDescription={creator.description}
            creatorSubscriptionPrice={creator.subscription_price}
          />
        </div>
      </section>
    </main>
  )
}