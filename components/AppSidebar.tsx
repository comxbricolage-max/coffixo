'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRouter } from 'next/navigation'

type UserRole = 'OWNER' | 'SERVEUR' | 'CAISSE'

interface AppSidebarProps {
  staff: {
    id: string
    restaurant_id: string
    role: UserRole
    name: string
    email: string
  }
}

export default function AppSidebar({ staff }: AppSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/app/login')
    router.refresh()
  }

  const isOwner = staff.role === 'OWNER'
  const isServeur = staff.role === 'SERVEUR'
  const isCaisse = staff.role === 'CAISSE'

  const menuItems = [
    { href: '/app/dashboard', label: 'Tableau de bord', icon: '📊', roles: ['OWNER', 'SERVEUR', 'CAISSE'] },
    { href: '/app/orders', label: 'Commandes', icon: '📋', roles: ['OWNER', 'SERVEUR', 'CAISSE'] },
    ...(isOwner || isServeur ? [{ href: '/app/orders/pending', label: 'Commandes en attente', icon: '⏳', roles: ['OWNER', 'SERVEUR'] }] : []),
    ...(isOwner || isCaisse ? [{ href: '/app/orders/accepted', label: 'Commandes acceptées', icon: '✅', roles: ['OWNER', 'CAISSE'] }] : []),
    ...(isOwner ? [
      { href: '/app/settings', label: 'Paramètres', icon: '⚙️', roles: ['OWNER'] },
      { href: '/app/menu', label: 'Menu', icon: '🍽️', roles: ['OWNER'] },
      { href: '/app/staff', label: 'Personnel', icon: '👥', roles: ['OWNER'] },
      { href: '/app/stock', label: 'Stock', icon: '📦', roles: ['OWNER'] },
      { href: '/app/qr-codes', label: 'QR Codes', icon: '📱', roles: ['OWNER'] },
    ] : []),
  ]

  return (
    <div className="fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-blue-600">Caffixo</h1>
        <p className="text-sm text-gray-600 mt-1">{staff.name}</p>
        <p className="text-xs text-gray-500 mt-1 capitalize">{staff.role.toLowerCase()}</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                isActive
                  ? 'bg-blue-50 text-blue-600 font-semibold'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition"
        >
          <span>🚪</span>
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  )
}

