---
description: Despliegue automático en Vercel (atenas) tras cada cambio validado en ATENEA.
---

# Despliegue Automático en Vercel — ATENEA

Cada vez que se implemente y valide un cambio en ATENEA (código, configuración, migraciones o documentación):

1. **Validar antes de subir:**
   - Ejecutar `.\node_modules\.bin\eslint.cmd` sobre los archivos modificados/creados y `.\node_modules\.bin\tsc.cmd --noEmit` (o `pnpm typecheck` / `pnpm lint`) para confirmar `0` errores.
   - Nunca incluir `.env.local`, binarios pesados (`*.wav`, `*.mp3`, `*.m4a`, `*.docx`, `*.pdf`, `*.xlsx`) ni carpetas temporales.

2. **Publicar automáticamente en GitHub (`origin/main`):**
   - Mantener la configuración local del repo con el autor vinculado a Vercel Hobby (`user.email = cfdwingh@gmail.com`) para evitar bloqueos de despliegue.
   - Hacer `git add` de los archivos del cambio, `git commit` con mensaje claro y `git push origin main` (con `BypassSandbox: true`).
   - *Excepción:* si el usuario indica explícitamente **"no desplegar todavía"** o **"solo local/validar"**, omitir el `commit` y `push`.

3. **Verificar despliegue en Vercel:**
   - Confirmar mediante `list_deployments` / `get_deployment` en el proyecto `atenas` (`prj_0HPKEgV2PiPrPn28YasYWlUhY69M`) que el despliegue disparado por el push inicia correctamente (`BUILDING` / `READY`) y reportar la URL/inspector al usuario.
