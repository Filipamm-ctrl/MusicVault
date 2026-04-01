type ProductCardProps = {
  title: string
  price: number
}

export default function ProductCard({ title, price }: ProductCardProps) {
  return (
    <div className="glass-card p-5">
      <div className="mb-4 h-36 rounded-2xl bg-linear-to-br from-violet-700/80 via-violet-500/70 to-lime-300/80" />

      <h2 className="text-lg font-bold text-[#1F1633]">{title}</h2>
      <p className="mt-2 text-sm text-[#4B3D63]">
        Asset criativo para produtores e artistas.
      </p>

      <div className="mt-5 flex items-center justify-between">
        <span className="rounded-full bg-lime-200/70 px-3 py-1 text-sm font-semibold text-[#324b12]">
          €{price}
        </span>

        <button className="primary-button py-2">
          Comprar
        </button>
      </div>
    </div>
  )
}