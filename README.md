# PASapp

Base inicial de la PWA multiplataforma de PASapp (React, TypeScript y Vite). La estructura está preparada para ES/EN y una capa visual responsive; los textos y tokens actuales son provisionales.

## Requisitos locales

- Node.js 24.22.3 (`.nvmrc`).
- npm.
- JDK 21 o posterior para el emulador de Firestore.

El proyecto fija el CLI de Firebase como dependencia local. No requiere iniciar sesión en Firebase para ejecutar los emuladores.

## Instalar

```powershell
npm ci
Copy-Item .env.example .env.local
```

`.env.local` apunta exclusivamente al proyecto de emulación `demo-pasapp`. No guardes configuración de producción en ese archivo.

## Desarrollo local

En una terminal, inicia Authentication, Firestore y Emulator UI:

```powershell
npm run emulators
```

La interfaz local se abre en <http://127.0.0.1:4000>. En otra terminal:

```powershell
npm run dev
```

El servidor de Vite escucha solo en `127.0.0.1`. En desarrollo, la app exige `VITE_FIREBASE_TARGET=emulator`, el proyecto `demo-pasapp` y los hosts locales exactos; si falta o no coincide algún valor, se detiene antes de inicializar Firebase. No hay fallback a producción.

## Pruebas de reglas

```powershell
npm run test:rules
```

El comando inicia y cierra los emuladores con el ID `demo-pasapp`. Comprueba que usuarios anónimos y autenticados no puedan leer ni escribir en Firestore. Crea un usuario temporal únicamente en el emulador de Authentication. No consulta ni modifica Firebase remoto.

## Configuración de producción

La app solo acepta producción en un build de producción y exige `VITE_FIREBASE_TARGET=production` junto al ID `pasapp-7f3c91` y la configuración de una app web. Usa `.env.production.local` para esos valores; nunca uses esa configuración al ejecutar pruebas. `.env.production.example` muestra los nombres esperados, sin credenciales reales.

No hay configuración de Firebase Hosting ni comando de despliegue en este scaffold.
