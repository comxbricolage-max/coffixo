import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">Caffixo</h1>
          <Link 
            href="/app/login" 
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Se connecter
          </Link>
        </div>
      </header>

      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-5xl font-bold mb-6 text-gray-900">
          Gérez votre restaurant avec des QR codes
        </h2>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Simplifiez les commandes, améliorez l&apos;expérience client et optimisez vos opérations avec Caffixo.
        </p>
        <div className="flex gap-4 justify-center">
          <Link 
            href="/app/login" 
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-lg"
          >
            Commencer
          </Link>
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-900">
            Fonctionnalités
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-xl font-bold mb-2">Commandes par QR Code</h3>
              <p className="text-gray-600">
                Vos clients scannent un QR code et commandent directement depuis leur téléphone.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold mb-2">Mises à jour en temps réel</h3>
              <p className="text-gray-600">
                Suivez les commandes en direct avec des notifications instantanées.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-bold mb-2">Gestion complète</h3>
              <p className="text-gray-600">
                Menu, commandes, personnel et stock, tout en un seul endroit.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2024 Caffixo. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  )
}

