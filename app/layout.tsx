import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SICOP - Descarga de Datos Abiertos',
  description: 'Aplicación para descargar datos de licitaciones del SICOP',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}

