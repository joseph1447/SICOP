import { NextRequest, NextResponse } from 'next/server'
import JSZip from 'jszip'

const POST_URL = 'https://www.sicop.go.cr/moduloPcont/servlet/cont/rp/CE_DA_SC_CONTROLLER_JSON.java'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { fechaInicio = '15082025', fechaFin = '13112025' } = body

    // Headers similares a los del script Python
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Content-Type': 'application/x-www-form-urlencoded',
      'Referer': 'https://www.sicop.go.cr/moduloPcont/pcont/rp/CE_MOD_DATOSABIERTOSVIEW.jsp',
    }

    // Payload para crear el archivo
    const payload = new URLSearchParams({
      'bgnYmd': fechaInicio,
      'endYmd': fechaFin,
      'instNmSC': '',
      'instCdSC': '',
      'proceTypeSC': '',
      'cmd': 'create',
    })

    // Paso 1: Crear el archivo ZIP en el servidor
    const createResponse = await fetch(POST_URL, {
      method: 'POST',
      headers: headers,
      body: payload.toString(),
    })

    if (!createResponse.ok) {
      throw new Error(`Error al iniciar la creación. Código: ${createResponse.status}`)
    }

    const fileNameZip = (await createResponse.text()).trim()

    // Extraer el ID del nombre del archivo (ej: "Solicitud de contratac 1763075772004.zip")
    const matchId = fileNameZip.match(/(\d+)\.zip/)
    if (!matchId) {
      throw new Error('No se pudo encontrar el ID del archivo en la respuesta.')
    }

    const requestId = matchId[1]

    // Esperar un poco para que el servidor genere el archivo
    await new Promise(resolve => setTimeout(resolve, 3000))

    // Paso 2: Descargar el archivo ZIP
    const downloadUrl = `${POST_URL}?cmd=download&requestID=${requestId}`
    
    const downloadResponse = await fetch(downloadUrl, {
      method: 'GET',
      headers: headers,
    })

    if (!downloadResponse.ok) {
      throw new Error(`Error al descargar el archivo. Código: ${downloadResponse.status}`)
    }

    const contentType = downloadResponse.headers.get('Content-Type') || ''
    
    if (!contentType.includes('application/zip') && !contentType.includes('application/octet-stream')) {
      const textResponse = await downloadResponse.text()
      throw new Error(`El servidor no devolvió un archivo ZIP. Respuesta: ${textResponse.substring(0, 200)}`)
    }

    // Obtener el contenido del ZIP como ArrayBuffer
    const zipBuffer = await downloadResponse.arrayBuffer()

    // Extraer el contenido del ZIP
    const zip = await JSZip.loadAsync(zipBuffer)
    
    // Buscar el archivo JSON dentro del ZIP
    let jsonData: any = null
    let jsonFileName = ''

    for (const fileName in zip.files) {
      if (fileName.endsWith('.json')) {
        jsonFileName = fileName
        const file = zip.files[fileName]
        const content = await file.async('string')
        jsonData = JSON.parse(content)
        break
      }
    }

    if (!jsonData) {
      // Si no hay JSON, intentar buscar cualquier archivo de texto
      for (const fileName in zip.files) {
        const file = zip.files[fileName]
        if (!file.dir) {
          try {
            const content = await file.async('string')
            jsonData = JSON.parse(content)
            jsonFileName = fileName
            break
          } catch (e) {
            // Continuar buscando
          }
        }
      }
    }

    if (!jsonData) {
      throw new Error('No se encontró un archivo JSON válido dentro del ZIP.')
    }

    // Convertir los datos a un array si es necesario
    let dataArray: any[] = []
    
    if (Array.isArray(jsonData)) {
      dataArray = jsonData
    } else if (typeof jsonData === 'object') {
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
      fileName: jsonFileName,
      totalRecords: dataArray.length,
    })

  } catch (error: any) {
    console.error('Error en la descarga:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Error desconocido al descargar los datos',
        details: error.stack 
      },
      { status: 500 }
    )
  }
}

