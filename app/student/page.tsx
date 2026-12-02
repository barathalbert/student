import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import StudentDashboard from '@/components/student-dashboard'

export default async function StudentPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/login')
  return <StudentDashboard student={{ name: session.user.name, email: session.user.email, phoneNumber: session.user.phoneNumber, schoolOrCollege: session.user.schoolOrCollege }} />
}
