# SICOP - Visualizador de Datos Abiertos

Aplicación Next.js para visualizar datos de licitaciones del Sistema de Contratación Pública (SICOP) de Costa Rica.

## Características

- ✅ Interfaz moderna y responsive
- ✅ Carga de archivos JSON manualmente o desde el sistema de archivos
- ✅ Visualización de datos en tabla interactiva con paginación
- ✅ Manejo de errores y estados de carga
- ✅ Soporte para archivos grandes con paginación eficiente
- ✅ Selector de cantidad de registros por página

## Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Ejecutar en modo desarrollo:
```bash
npm run dev
```

3. Abrir en el navegador:
```
http://localhost:3000
```

## Uso

La aplicación ofrece dos formas de cargar datos:

### Opción 1: Subir archivo JSON manualmente
1. Haz clic en el botón "📁 Subir Archivo JSON"
2. Selecciona un archivo JSON desde tu computadora
3. Los datos se procesarán y mostrarán en la tabla

### Opción 2: Cargar archivo local
1. Coloca el archivo `Solicitud de contratacion.json` en la raíz del proyecto
2. Haz clic en el botón "📄 Cargar Archivo Local"
3. Los datos se cargarán automáticamente desde el archivo

### Visualización
- Los datos se muestran en una tabla con todas las columnas encontradas
- Usa la paginación para navegar entre páginas
- Ajusta la cantidad de registros por página (25, 50, 100, 200)

## Estructura del Proyecto

```
├── app/
│   ├── api/
│   │   └── load-file/
│   │       └── route.ts      # API route para cargar archivo local
│   ├── page.tsx               # Página principal con tabla
│   ├── layout.tsx            # Layout principal
│   └── globals.css           # Estilos globales
├── Solicitud de contratacion.json  # Archivo JSON de datos (opcional)
└── package.json
```

## Tecnologías

- Next.js 14
- React 18
- TypeScript
- Node.js File System API

## Notas

- La aplicación maneja automáticamente archivos JSON grandes mediante paginación
- Soporta tanto arrays directos como objetos anidados con arrays
- El archivo local debe estar en la raíz del proyecto con el nombre exacto: `Solicitud de contratacion.json`

