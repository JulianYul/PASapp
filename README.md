# PASapp

Plataforma de Autoprotección y Seguridad Ciudadana para la Región de Murcia.

## Aplicación

PASapp es una PWA pública de React, TypeScript y Vite. El primer MVP funciona como aplicación estática: no requiere una cuenta, no inicializa el SDK de Firebase y no lee ni escribe datos en Firestore. Las alertas en tiempo real, recursos territoriales y administración no se muestran hasta disponer de integraciones y datos validados.

La app guarda la lista personal de preparación solo en el almacenamiento local del navegador.

## Requisitos locales

- Node.js 24.22.3 (versión fijada en `.nvmrc`)
- npm

## Desarrollo

```powershell
npm ci
npm run dev
```

El servidor local escucha solo en `127.0.0.1`. No se necesita `.env.local` ni configuración de Firebase para usar la aplicación pública.

## Compilar y previsualizar

```powershell
npm run build
npm run preview
```

La compilación genera el sitio estático en `dist/`. Vite PWA prepara el service worker para mantener los recursos esenciales de la aplicación disponibles sin conexión. Los datos mostrados localmente no equivalen a alertas actuales ni a recursos operativos.

## Firebase Emulator Suite

El scaffold conserva Firebase Authentication y Firestore Emulator para desarrollar y probar reglas en el proyecto aislado `demo-pasapp`.

```powershell
npm run emulators
npm run test:rules
```

Las reglas de Firestore deben seguir denegando todo acceso hasta que haya una matriz de permisos aprobada y una batería de pruebas positiva y negativa. No ejecutes pruebas contra un proyecto real.

## Firebase Hosting

`firebase.json` publica únicamente `dist/` en Firebase Hosting y redirige rutas de la SPA a `index.html`. La configuración no despliega Firestore, Authentication, Functions ni otros servicios.

Para preparar un despliegue:

1. Ejecutar `npm run build`.
2. Revisar el contenido de `dist/` y el destino de Firebase.
3. Publicar solo Hosting, con aprobación explícita del usuario.

No configures despliegue automático a producción. No actives facturación, Cloud Functions ni servicios de pago.
