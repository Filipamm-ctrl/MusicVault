import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/app/auth/actions'

export default async function Navbar() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  let isCreator = false

  if (user) {
    const { data: creator } = await supabase
      .from('creators')
      .select('id')
      .eq('user_id', user.id)
      .maybeSingle()

    isCreator = !!creator
  }

  return (
    <header className="sticky top-0 z-50 px-4 py-4 md:px-8">
      <nav className="glass-card mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 md:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-3 text-2xl font-black tracking-tight"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-violet-700 via-violet-500 to-lime-300 text-white shadow-md">
              M
            </span>

            <span className="gradient-text">MusicVault</span>
          </Link>

          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/products"
              className="rounded-full px-4 py-2 text-sm font-semibold text-[#2E2143] transition hover:bg-white/40"
            >
              Products
            </Link>

            <Link
              href="/creators"
              className="rounded-full px-4 py-2 text-sm font-semibold text-[#2E2143] transition hover:bg-white/40"
            >
              Creators
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          {user ? (
            <>
              <Link
                href="/library"
                className="hidden rounded-full px-4 py-2 text-sm font-semibold text-[#2E2143] transition hover:bg-white/40 md:inline-flex"
              >
                Library
              </Link>

              <Link
                href="/dashboard/profile"
                className="hidden rounded-full px-4 py-2 text-sm font-semibold text-[#2E2143] transition hover:bg-white/40 md:inline-flex"
              >
                Profile
              </Link>

              <Link
                href="/dashboard"
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#2E2143] transition hover:bg-white/40"
              >
                Dashboard
              </Link>

              {isCreator ? (
                <Link
                  href="/dashboard/products/new"
                  className="primary-button hidden md:inline-flex"
                >
                  + Novo produto
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className="primary-button hidden md:inline-flex"
                >
                  Tornar-me creator
                </Link>
              )}

              <form action={logout}>
                <button type="submit" className="secondary-button">
                  Logout
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#2E2143] transition hover:bg-white/40"
              >
                Login
              </Link>

              <Link href="/signup" className="primary-button">
                Criar conta
              </Link>
            </>
          )}
        </div>
      </nav>

      <div className="mx-auto mt-3 flex max-w-6xl items-center gap-2 px-1 md:hidden">
        <Link
          href="/products"
          className="glass-card flex-1 px-4 py-3 text-center text-sm font-semibold text-[#2E2143]"
        >
          Products
        </Link>

        <Link
          href="/creators"
          className="glass-card flex-1 px-4 py-3 text-center text-sm font-semibold text-[#2E2143]"
        >
          Creators
        </Link>

        {user && (
          <>
            <Link
              href="/library"
              className="glass-card flex-1 px-4 py-3 text-center text-sm font-semibold text-[#2E2143]"
            >
              Library
            </Link>

            <Link
              href="/dashboard/profile"
              className="glass-card flex-1 px-4 py-3 text-center text-sm font-semibold text-[#2E2143]"
            >
              Profile
            </Link>
          </>
        )}
      </div>
    </header>
  )
}