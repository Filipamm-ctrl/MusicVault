import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

type RouteContext = {
  params: Promise<{
    productId: string
  }>
}

export async function GET(req: Request, { params }: RouteContext) {
  const { productId } = await params

  const supabase = await createClient()
  const adminSupabase = createAdminClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  const { data: purchase } = await supabase
    .from('purchases')
    .select('id')
    .eq('user_id', user.id)
    .eq('product_id', productId)
    .maybeSingle()

  if (!purchase) {
    return NextResponse.redirect(
      new URL(
        `/product/${productId}?error=${encodeURIComponent(
          'Precisas de comprar este produto primeiro.'
        )}`,
        req.url
      )
    )
  }

  const { data: product, error: productError } = await supabase
    .from('products')
    .select('id, file_path, status')
    .eq('id', productId)
    .eq('status', 'published')
    .single()

  if (productError || !product || !product.file_path) {
    return NextResponse.redirect(
      new URL(
        `/product/${productId}?error=${encodeURIComponent(
          'Ficheiro indisponível para download.'
        )}`,
        req.url
      )
    )
  }

  const { data: signedData, error: signedError } = await adminSupabase.storage
    .from('product-files')
    .createSignedUrl(product.file_path, 60, {
      download: true,
    })

  if (signedError || !signedData?.signedUrl) {
    console.error('SIGNED URL ERROR:', signedError)
    return NextResponse.redirect(
      new URL(
        `/product/${productId}?error=${encodeURIComponent(
          'Não foi possível gerar o link de download.'
        )}`,
        req.url
      )
    )
  }

  return NextResponse.redirect(signedData.signedUrl)
}