import { NextResponse, type NextRequest } from 'next/server'
import { getSession } from '@/lib/session'

export async function middleware(request: NextRequest) {
  const response = NextResponse.next()

  if (request.nextUrl.pathname.startsWith('/app')) {
    const isAuthRoute = request.nextUrl.pathname === '/app/login' || 
                        request.nextUrl.pathname === '/app/signup'
    
    // For auth routes, allow access
    if (isAuthRoute) {
      return response
    }

    // For protected routes, check session
    const sessionId = request.cookies.get('caffixo_session')?.value
    
    if (!sessionId) {
      return NextResponse.redirect(new URL('/app/login', request.url))
    }
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

