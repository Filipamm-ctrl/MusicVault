import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/lib/supabase/server'

export default async function CreatorsPage() {
  const supabase = await createClient()

  const { data: creators } = await supabase
    .from('creators')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <main>
      <Navbar />

      <section className="px-4 pb-12 pt-6 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <span className="mb-4 inline-block rounded-full bg-lime-200/60 px-4 py-2 text-sm font-semibold text-[#3E4E18]">
              Explorar creators
            </span>

            <h1 className="text-4xl font-black text-[#1F1633] md:text-5xl">
              Descobre talento no{' '}
              <span className="gradient-text">MusicVault</span>
            </h1>

            <p className="mt-3 max-w-2xl text-[#4B3D63]">
              Encontra produtores, artistas e sound designers com assets
              exclusivos e conteúdo publicado.
            </p>
          </div>

          {!creators || creators.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <h2 className="text-2xl font-bold text-[#1F1633]">
                Ainda não existem creators
              </h2>
              <p className="mt-3 text-[#4B3D63]">
                Os perfis públicos vão aparecer aqui assim que forem criados.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {creators.map((creator) => (
                <Link
                  key={creator.id}
                  href={`/creator/${creator.id}`}
                  className="glass-card block p-6 transition hover:-translate-y-1"
                >
                  <div className="mb-4 h-32 rounded-3xl bg-linear-to-br from-violet-700 via-violet-500 to-lime-300" />

                  <p className="text-sm font-semibold uppercase tracking-wide text-[#5B4A75]">
                    Creator
                  </p>

                  <h2 className="mt-2 text-2xl font-black text-[#1F1633]">
                    {creator.display_name}
                  </h2>

                  <p className="mt-3 text-sm text-[#4B3D63]">
                    {creator.description || 'Sem descrição.'}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="rounded-full bg-lime-200/70 px-3 py-1 text-sm font-semibold text-[#324b12]">
                      €{creator.subscription_price ?? 0}/mês
                    </span>

                    <span className="text-sm font-semibold text-[#4C1D95]">
                      Ver perfil →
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