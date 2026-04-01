import { login } from '@/app/auth/actions'

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="glass-card w-full max-w-md p-8">
        <h1 className="text-3xl font-black text-[#1F1633]">Bem-vindo de volta</h1>
        <p className="mt-2 text-sm text-[#4B3D63]">
          Entra na tua conta e continua a construir o teu vault criativo.
        </p>

        <form action={login} className="mt-8 space-y-4">
          <input
            name="email"
            type="email"
            placeholder="Email"
            required
            className="input-field"
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            required
            className="input-field"
          />

          <button type="submit" className="primary-button w-full">
            Entrar
          </button>
        </form>

        {params?.error && (
          <div className="mt-4 rounded-2xl bg-red-100/70 p-3 text-sm text-red-700">
            {params.error}
          </div>
        )}
      </div>
    </main>
  )
}