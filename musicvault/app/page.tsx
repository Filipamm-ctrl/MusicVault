import Navbar from '@/components/layout/Navbar'
import ProductCard from '@/components/shared/ProductCard'
import Link from 'next/link'

export default function Home() {
  return (
    <main>
      <Navbar />

      <section className="px-4 pb-12 pt-8 md:px-8">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
          <div>
            <span className="mb-4 inline-block rounded-full bg-lime-200/60 px-4 py-2 text-sm font-semibold text-[#3E4E18]">
              Plataforma criativa para produtores
            </span>

            <h1 className="text-5xl font-black leading-tight text-[#1F1633] md:text-6xl">
              Monetiza a tua música com o{' '}
              <span className="gradient-text">MusicVault</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg text-[#4B3D63]">
              Vende beats, sample packs, presets e conteúdo exclusivo com uma
              experiência visual criativa, moderna e feita para creators.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/signup" className="primary-button">
                Começar agora
              </Link>

              <Link href="/login" className="secondary-button">
                Já tenho conta
              </Link>
            </div>
          </div>

          <div className="glass-card p-6">
            <div className="grid gap-4">
              <div className="rounded-3xl bg-linear-to-r from-violet-700 to-violet-500 p-5 text-white">
                <p className="text-sm opacity-90">Creator Spotlight</p>
                <h3 className="mt-2 text-2xl font-bold">Lo-fi Soul Pack</h3>
                <p className="mt-2 text-sm opacity-90">
                  Samples, stems e texturas exclusivas para produtores.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/60 p-4">
                  <p className="text-sm text-[#5B4A75]">Subscrições</p>
                  <p className="mt-2 text-2xl font-bold text-[#4C1D95]">+ Recorrência</p>
                </div>

                <div className="rounded-2xl bg-lime-200/60 p-4">
                  <p className="text-sm text-[#4D5B1C]">Assets</p>
                  <p className="mt-2 text-2xl font-bold text-[#3E4E18]">+ Vendas</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 pb-16 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-[#1F1633]">
              Assets em destaque
            </h2>
            <p className="mt-2 text-[#4B3D63]">
              Um estilo visual mais artístico para destacar creators e produtos.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <ProductCard title="Trap Drum Kit Vol. 1" price={19} />
            <ProductCard title="Vocal Preset Pack" price={12} />
            <ProductCard title="Lo-Fi Sample Pack" price={15} />
          </div>
        </div>
      </section>
    </main>
  )
}