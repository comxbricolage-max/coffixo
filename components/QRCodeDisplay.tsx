'use client'

import { useEffect, useState, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'

interface Table {
  id: string
  table_number: number
  is_comptoir: boolean
  qr_code_data: string
}

export default function QRCodeDisplay({
  table,
  restaurantId,
}: {
  table: Table
  restaurantId: string
}) {
  const [qrUrl, setQrUrl] = useState('')
  const qrRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
    const url = `${baseUrl}/order?data=${encodeURIComponent(table.qr_code_data)}`
    setQrUrl(url)
  }, [table.qr_code_data])

  const handlePrint = () => {
    if (!qrRef.current) return

    const svgElement = qrRef.current.querySelector('svg')
    if (!svgElement) return

    const svgData = new XMLSerializer().serializeToString(svgElement)
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const svgUrl = URL.createObjectURL(svgBlob)

    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>QR Code - ${table.is_comptoir ? 'Comptoir' : `Table ${table.table_number}`}</title>
            <style>
              @media print {
                @page { margin: 20mm; }
              }
              body {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                margin: 0;
                font-family: Arial, sans-serif;
              }
              h1 { margin-bottom: 20px; font-size: 24px; }
              .qr-code { margin: 20px; }
              img { width: 200px; height: 200px; }
            </style>
          </head>
          <body>
            <h1>${table.is_comptoir ? 'Comptoir' : `Table ${table.table_number}`}</h1>
            <div class="qr-code">
              <img src="${svgUrl}" alt="QR Code" />
            </div>
            <p>Scannez pour commander</p>
          </body>
        </html>
      `)
      printWindow.document.close()
      setTimeout(() => {
        printWindow.print()
        URL.revokeObjectURL(svgUrl)
      }, 500)
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
      <h3 className="font-bold mb-2">
        {table.is_comptoir ? 'Comptoir' : `Table ${table.table_number}`}
      </h3>
      <div ref={qrRef} className="flex justify-center mb-4">
        {qrUrl && <QRCodeSVG value={qrUrl} size={150} />}
      </div>
      <button
        onClick={handlePrint}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
      >
        Imprimer
      </button>
    </div>
  )
}

