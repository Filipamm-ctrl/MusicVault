import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  const formData = await req.formData()
  const productId = String(formData.get('product_id'))

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  const { error } = await supabase.from('purchases').insert({
    user_id: user.id,
    product_id: productId,
  })

  if (error) {
    return NextResponse.redirect(
      new URL(
        `/product/${productId}?error=${encodeURIComponent(error.message)}`,
        req.url
      )
    )
  }

  return NextResponse.redirect(new URL(`/product/${productId}`, req.url))
}