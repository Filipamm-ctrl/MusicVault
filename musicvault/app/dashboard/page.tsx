import { redirect } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/lib/supabase/server'
import EditProfileForm from '@/components/profile/EditProfileForm'

export default async function ProfilePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: creator } = await supabase
    .from('creators')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  return (
    <main>
      <Navbar />

      <section className="px-4 pb-12 pt-6 md:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8">
            <span className="mb-4 inline-block rounded-full bg-violet-200/60 px-4 py-2 text-sm font-semibold text-[#4C1D95]">
              O teu perfil
            </span>

            <h1 className="text-4xl font-black text-[#1F1633]">
              Edita a tua identidade
            </h1>

            <p className="mt-3 max-w-2xl text-[#4B3D63]">
              Atualiza username, bio e avatar para tornares o teu perfil mais forte.
            </p>
          </div>

          <EditProfileForm
            userId={user.id}
            initialUsername={profile?.username}
            initialBio={profile?.bio}
            initialAvatarUrl={profile?.avatar_url}
            initialAvatarPath={profile?.avatar_path}
            isCreator={!!creator}
          />
        </div>
      </section>
    </main>
  )
}