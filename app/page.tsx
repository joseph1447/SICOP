'use client'

import { useState, useRef, useMemo } from 'react'
import './globals.css'

interface LicitacionData {
  [key: string]: any
}

export default function Home() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<LicitacionData[]>([])
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string>('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(50)
  const [filters, setFilters] = useState<{ [key: string]: string }>({})
  const [modalContent, setModalContent] = useState<{ field: string; value: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = async (file: File) => {
    setLoading(true)
    setError(null)
    setData([])
    setStatus('Procesando archivo...')

    try {
      const fileContent = await file.text()
      const jsonData = JSON.parse(fileContent)
      
      // Convertir los datos a un array si es necesario
      let dataArray: any[] = []
      
      if (Array.isArray(jsonData)) {
        dataArray = jsonData
      } else if (typeof jsonData === 'object' && jsonData !== null) {
        // Si es un objeto, buscar arrays dentro de él
        const findArrays = (obj: any): any[] => {
          if (Array.isArray(obj)) {
            return obj
          }
          if (typeof obj === 'object' && obj !== null) {
            for (const key in obj) {
              const result = findArrays(obj[key])
              if (result.length > 0) {
                return result
              }
            }
          }
          return []
        }
        
        dataArray = findArrays(jsonData)
        
        // Si no se encontró un array, convertir el objeto en un array de un elemento
        if (dataArray.length === 0) {
          dataArray = [jsonData]
        }
      }

      setData(dataArray)
      setCurrentPage(1)
      setFilters({})
      setStatus(`✅ Archivo cargado exitosamente. ${dataArray.length} registros encontrados.`)
    } catch (err: any) {
      setError(err.message || 'Error al procesar el archivo JSON')
      setStatus('')
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.type === 'application/json' || file.name.endsWith('.json')) {
        handleFileUpload(file)
      } else {
        setError('Por favor, selecciona un archivo JSON válido.')
      }
    }
  }

  const handleLoadLocalFile = async () => {
    setLoading(true)
    setError(null)
    setData([])
    setStatus('Cargando archivo local...')

    try {
      const response = await fetch('/api/load-file')
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error al cargar el archivo')
      }

      const result = await response.json()
      
      if (result.data && Array.isArray(result.data)) {
        setData(result.data)
        setCurrentPage(1)
        setFilters({})
        setStatus(`✅ Archivo cargado exitosamente. ${result.data.length} registros encontrados.`)
      } else {
        setStatus('✅ Archivo cargado, pero no se encontraron datos.')
      }
    } catch (err: any) {
      setError(err.message || 'Error al cargar el archivo local')
      setStatus('')
    } finally {
      setLoading(false)
    }
  }

  // Obtener las columnas de la tabla basándose en los datos
  const getColumns = () => {
    if (data.length === 0) return []
    
    // Obtener todas las claves únicas de todos los objetos
    const allKeys = new Set<string>()
    data.forEach(item => {
      Object.keys(item).forEach(key => allKeys.add(key))
    })
    
    return Array.from(allKeys)
  }

  const columns = getColumns()

  // Filtrar datos basándose en los filtros
  const filteredData = useMemo(() => {
    if (Object.keys(filters).length === 0) return data
    
    return data.filter(row => {
      return Object.entries(filters).every(([column, filterValue]) => {
        if (!filterValue.trim()) return true
        const cellValue = String(row[column] || '').toLowerCase()
        return cellValue.includes(filterValue.toLowerCase())
      })
    })
  }, [data, filters])

  // Calcular paginación
  const totalPages = Math.ceil(filteredData.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentData = filteredData.slice(startIndex, endIndex)

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleFilterChange = (column: string, value: string) => {
    setFilters(prev => ({ ...prev, [column]: value }))
    setCurrentPage(1)
  }

  const clearFilters = () => {
    setFilters({})
    setCurrentPage(1)
  }

  const hasActiveFilters = Object.values(filters).some(f => f.trim() !== '')

  // Función para determinar si un campo es largo (más de 50 caracteres)
  const isLongField = (value: any): boolean => {
    const str = String(value || '')
    return str.length > 50
  }

  const truncateText = (text: string, maxLength: number = 50): string => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  const openModal = (field: string, value: any) => {
    setModalContent({ field, value: String(value || '') })
  }

  const closeModal = () => {
    setModalContent(null)
  }

  return (
    <div className="container">
      <div className="header">
        <h1>📊 SICOP - Datos Abiertos</h1>
        <p>Visualizador de Solicitudes de Contratación</p>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <label style={{ cursor: 'pointer' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
            <button 
              className="button" 
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
            >
              📁 Subir Archivo JSON
            </button>
          </label>
          <button 
            className="button" 
            onClick={handleLoadLocalFile}
            disabled={loading}
          >
            {loading ? 'Cargando...' : '📄 Cargar Archivo Local'}
          </button>
        </div>
        <p style={{ marginTop: '15px', color: '#64748b', fontSize: '0.9rem' }}>
          Sube un archivo JSON o carga el archivo "Solicitud de contratacion.json" desde la raíz del proyecto
        </p>
      </div>

      {status && (
        <div className="info">
          <strong>Estado:</strong> {status}
        </div>
      )}

      {error && (
        <div className="error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Procesando solicitud...</p>
        </div>
      )}

      {data.length > 0 && (
        <div className="table-container">
          <div className="table-header-controls">
            <div className="table-header-left">
              <h2>
                Datos Cargados ({filteredData.length.toLocaleString()} de {data.length.toLocaleString()} registros)
              </h2>
              {hasActiveFilters && (
                <button className="clear-filters-btn" onClick={clearFilters}>
                  ✕ Limpiar Filtros
                </button>
              )}
            </div>
            <div className="table-header-right">
              <label className="items-per-page-label">
                Mostrar:
                <select 
                  value={itemsPerPage} 
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value))
                    setCurrentPage(1)
                  }}
                  className="items-per-page-select"
                >
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                  <option value={200}>200</option>
                </select>
              </label>
            </div>
          </div>

          {/* Filtros */}
          <div className="filters-container">
            <div className="filters-grid">
              {columns.slice(0, 4).map((col) => (
                <div key={col} className="filter-item">
                  <label className="filter-label">{col}</label>
                  <input
                    type="text"
                    placeholder={`Filtrar por ${col}...`}
                    value={filters[col] || ''}
                    onChange={(e) => handleFilterChange(col, e.target.value)}
                    className="filter-input"
                  />
                </div>
              ))}
            </div>
            {columns.length > 4 && (
              <details className="more-filters">
                <summary>Mostrar más filtros ({columns.length - 4})</summary>
                <div className="filters-grid">
                  {columns.slice(4).map((col) => (
                    <div key={col} className="filter-item">
                      <label className="filter-label">{col}</label>
                      <input
                        type="text"
                        placeholder={`Filtrar por ${col}...`}
                        value={filters[col] || ''}
                        onChange={(e) => handleFilterChange(col, e.target.value)}
                        className="filter-input"
                      />
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>

          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currentData.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length} className="no-data">
                      No se encontraron registros con los filtros aplicados
                    </td>
                  </tr>
                ) : (
                  currentData.map((row, idx) => (
                    <tr key={startIndex + idx}>
                      {columns.map((col) => {
                        const value = row[col]
                        const displayValue = value !== null && value !== undefined ? String(value) : '-'
                        const isLong = isLongField(value)
                        
                        return (
                          <td key={col} className={isLong ? 'long-field' : ''}>
                            {isLong ? (
                              <div className="long-field-content">
                                <span className="truncated-text">{truncateText(displayValue)}</span>
                                <button 
                                  className="view-full-btn"
                                  onClick={() => openModal(col, value)}
                                  title="Ver contenido completo"
                                >
                                  👁️ Ver completo
                                </button>
                              </div>
                            ) : (
                              displayValue
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="pagination-btn"
                onClick={() => handlePageChange(1)}
                disabled={currentPage === 1}
              >
                « Primera
              </button>
              <button
                className="pagination-btn"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                ‹ Anterior
              </button>
              <span className="pagination-info">
                Página {currentPage} de {totalPages}
              </span>
              <button
                className="pagination-btn"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Siguiente ›
              </button>
              <button
                className="pagination-btn"
                onClick={() => handlePageChange(totalPages)}
                disabled={currentPage === totalPages}
              >
                Última »
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modal para contenido largo */}
      {modalContent && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{modalContent.field}</h3>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <div className="modal-body">
              <p>{modalContent.value}</p>
            </div>
            <div className="modal-footer">
              <button className="button" onClick={closeModal}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
