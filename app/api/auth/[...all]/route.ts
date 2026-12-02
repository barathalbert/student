import { auth } from '@/lib/auth'
import { toNextJsHandler } from 'better-auth/next-js'

const handler = toNextJsHandler(auth)
export const GET = handler.GET

export async function POST(request: Request) {
  if (new URL(request.url).pathname.endsWith('/sign-up/email')) {
    if (Number(request.headers.get('content-length') || 0) > 4096) return Response.json({ message: 'Invalid registration details.' }, { status: 400 })
    try {
      const body = await request.clone().json()
      const validText = (value: unknown, max: number) => typeof value === 'string' && value.trim().length > 0 && value.length <= max
      if (!validText(body.name, 100) || !validText(body.schoolOrCollege, 160) || !validText(body.phoneNumber, 25) || !/^[+\d\s().-]{7,25}$/.test(body.phoneNumber)) {
        return Response.json({ message: 'Please check your registration details.' }, { status: 400 })
      }
    } catch {
      return Response.json({ message: 'Invalid registration details.' }, { status: 400 })
    }
  }
  return handler.POST(request)
}
