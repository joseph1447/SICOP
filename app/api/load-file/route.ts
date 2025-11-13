import { NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join } from 'path'

export async function GET() {
  try {
    // Leer el archivo desde la raíz del proyecto
    const filePath = join(process.cwd(), 'Solicitud de contratacion.json')
    
    const fileContent = await readFile(filePath, 'utf-8')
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

    return NextResponse.json({
      success: true,
      data: dataArray,
      totalRecords: dataArray.length,
    })

  } catch (error: any) {
    console.error('Error al cargar el archivo:', error)
    
    if (error.code === 'ENOENT') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'No se encontró el archivo "Solicitud de contratacion.json" en la raíz del proyecto'
        },
        { status: 404 }
      )
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Error desconocido al cargar el archivo',
        details: error.stack 
      },
      { status: 500 }
    )
  }
}

