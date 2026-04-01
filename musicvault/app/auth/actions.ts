'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function signup(formData: FormData) {
  const email = String(formData.get('email') || '').trim()
  const password = String(formData.get('password') || '').trim()

  if (!email || !password) {
    redirect('/signup?error=Email+e+password+sao+obrigatorios')
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signUp({
    email,
    password,
  })

  if (error) {
    redirect(`/signup?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/dashboard')
}

export async function login(formData: FormData) {
  const email = String(formData.get('email') || '').trim()
  const password = String(formData.get('password') || '').trim()

  if (!email || !password) {
    redirect('/login?error=Email+e+password+sao+obrigatorios')
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/dashboard')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function createCreatorProfile(formData: FormData) {
  const displayName = String(formData.get('display_name') || '').trim()
  const description = String(formData.get('description') || '').trim()
  const subscriptionPrice = Number(formData.get('subscription_price') || 0)

  if (!displayName) {
    redirect('/dashboard?error=O+nome+do+creator+e+obrigatorio')
  }

  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect('/login')
  }

  const { error } = await supabase.from('creators').insert({
    user_id: user.id,
    display_name: displayName,
    description,
    subscription_price: subscriptionPrice,
  })

  if (error) {
    redirect(`/dashboard?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/dashboard')
}

export async function deleteProduct(formData: FormData) {
  const productId = String(formData.get('product_id') || '').trim()

  if (!productId) {
    redirect('/dashboard/products?error=Produto+invalido')
  }

  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect('/login')
  }

  const { data: creator, error: creatorError } = await supabase
    .from('creators')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (creatorError || !creator) {
    redirect('/dashboard?error=Precisas+de+ser+creator+primeiro')
  }

  const { data: product } = await supabase
    .from('products')
    .select('cover_path, file_path')
    .eq('id', productId)
    .eq('creator_id', creator.id)
    .single()

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', productId)
    .eq('creator_id', creator.id)

  if (error) {
    redirect(`/dashboard/products?error=${encodeURIComponent(error.message)}`)
  }

  if (product?.cover_path) {
    await supabase.storage.from('product-covers').remove([product.cover_path])
  }

  if (product?.file_path) {
    await supabase.storage.from('product-files').remove([product.file_path])
  }

  redirect('/dashboard/products')
}