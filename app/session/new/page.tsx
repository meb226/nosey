import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { NewSessionForm } from '@/components/NewSessionForm'

export const dynamic = 'force-dynamic'

export default async function NewSession() {
  const user = await currentUser()
  if (!user) redirect('/')

  return <NewSessionForm />
}
