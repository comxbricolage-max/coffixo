import { redirect } from 'next/navigation'
import { getCurrentStaff } from '@/lib/auth'
import AppSidebar from '@/components/AppSidebar'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const staff = await getCurrentStaff()

  if (!staff) {
    redirect('/app/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AppSidebar staff={staff} />
      <main className="lg:pl-64">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
