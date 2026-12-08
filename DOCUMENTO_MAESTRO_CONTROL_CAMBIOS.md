# DOCUMENTO MAESTRO DE CONTROL DE CAMBIOS — ROLEPLAY WIN IA

---

## RFC-0008 — CORRECCIÓN DEL ACCESO LOCAL DE PRUEBAS

- **Fecha:** 2026-11-25
- **Prioridad:** CRÍTICA
- **Estado:** Completado y verificado
- **Alcance:** Exclusivamente mecanismo de acceso local de pruebas (`index.html`) y documentación de control de cambios (`DOCUMENTO_MAESTRO_CONTROL_CAMBIOS.md`). Sin modificaciones en `app/*`, `components/*`, `lib/*`, `app/api/*`, simulador, coaching, evaluador ni personas IA.

---

### 1. Hallazgos

1. **Análisis de `index.html` previo:**
   - Validación anterior: ejecutaba `fetch("http://localhost:3000", { mode: "no-cors", cache: "no-store" })` sin `AbortController` (sin timeout) ni medición de tiempo de respuesta.
   - Detección: únicamente al cargar la página o al pulsar manualmente `Verificar nuevamente`, sin semáforo visual (`🟢 Operativo`, `🟡 Verificando`, `🔴 Detenido`) ni sondeo automático.
   - Construcción de URLs: `TARGET_URL` fija en `http://localhost:3000` con enlaces `<a href="http://localhost:3000...">` estáticos para el botón principal y los 4 módulos (`/entrenador`, `/llamadas`, `/llamadas/insights`, `/coaching`).
   - Comportamiento ante servidor apagado: cambiaba el texto superior a advertencia ámbar, pero dejaba todos los enlaces `<a href="...">` habilitados y navegables.

2. **Fallo de usabilidad y causa raíz:**
   - **Causa raíz:** Los enlaces a `http://localhost:3000` y sus rutas permanecían activos aunque `fetch` fallara, permitiendo que el navegador intentara navegar a un puerto sin servidor escuchando y mostrara `ERR_CONNECTION_REFUSED` ("localhost rechazó la conexión").
   - No existía bloqueo preventivo de clics, guía paso a paso para usuarios no técnicos (PowerShell, ruta exacta del proyecto, comando real y botón para copiar), ni sección de diagnóstico local.

3. **Validación real de arranque y requisitos del proyecto (`package.json` y `README.md`):**
   - **Comando principal recomendado:** `pnpm dev` (modo desarrollo, `next dev` con Next.js 16.3.5 Turbopack en `http://localhost:3000`).
   - **Alternativa compatible:** `npm run dev` (ejecuta el mismo script `"dev": "next dev"`).
   - **Modo producción (ensayos/presentaciones):** `pnpm build && pnpm start`.
   - **Requisitos reales:**
     - **Node.js:** `>=26` (verificado en equipo local: `v26.13.1`).
     - **pnpm:** `11.11.0` (`packageManager: "pnpm@11.11.0"`, verificado en equipo local: `11.11.0`).
     - **npm:** verificado en equipo local: `11.20.0`.

---

### 2. Acciones realizadas

Se rediseñó exclusivamente [index.html](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ROLEPLAY%20WIN%20IA/roleplay-win-ia-main/index.html) incorporando:

1. **Detección automática de entorno y semáforo visual:**
   - Estados claros: `🟡 Verificando`, `🟢 Operativo` y `🔴 Detenido`.
   - Validación de puerto `3000`, respuesta HTTP mediante `fetch` con `AbortController` (timeout de `2500 ms`) y medición de tiempo de respuesta en milisegundos (`performance.now()`).
   - Sondeo automático cada `4000 ms` cuando el servidor está detenido para detectar el arranque sin recargar la página.

2. **Comportamiento cuando `localhost` está activo (`🟢 Operativo`):**
   - Habilita el acceso principal y los 4 módulos (`/entrenador`, `/llamadas`, `/llamadas/insights`, `/coaching`).
   - Muestra un banner de apertura automática hacia `http://localhost:3000` (cuenta regresiva de 3 segundos cancelable con el botón `Quedarme en este panel`).

3. **Comportamiento cuando `localhost` NO está activo (`🔴 Detenido`):**
   - Deshabilita e intercepta los clics hacia `http://localhost:3000*` para prevenir `ERR_CONNECTION_REFUSED`.
   - Muestra el panel **Guía de recuperación** con:
     - **Diagnóstico:** `El servidor de ROLEPLAY WIN IA no está iniciado en este equipo. Se bloqueó la navegación directa para evitar el error ERR_CONNECTION_REFUSED.`
     - **Estado detectado:** `Servidor: Detenido` / `Puerto 3000: Sin respuesta`.
     - **Pasos de recuperación:** instrucciones numeradas para abrir PowerShell, ir a la carpeta del proyecto y ejecutar `pnpm dev` (con botones `Copiar` de un clic y nota sobre `npm run dev` y `pnpm build && pnpm start`).

4. **Sección `Diagnóstico local`:**
   - Muestra de forma permanente: Ruta del proyecto, Estado del servidor, URL activa, Fecha de verificación y Resultado de conectividad.

---

### 3. Evidencia de verificación y resultado final

- **Integridad del proyecto principal:** No se modificó ningún archivo bajo `app/`, `components/`, `lib/`, `conocimiento/` ni rutas API. Únicamente se actualizó `index.html` y se creó `DOCUMENTO_MAESTRO_CONTROL_CAMBIOS.md`.
- **Prueba con servidor detenido (navegador):** `index.html` mostró `🔴 Detenido`, el panel de diagnóstico y recuperación completo, la tabla `Diagnóstico local` actualizada, y al hacer clic en `Abrir aplicación` bloqueó la navegación evitando `ERR_CONNECTION_REFUSED`.
- **Prueba de arranque real del proyecto:** `pnpm dev` inició Next.js `16.3.5 (Turbopack)` en `http://localhost:3000` (`Ready in 930ms`) y respondió `HTTP 200` (`curl.exe`).
- **Prueba con servidor operativo (navegador):** Al recargar `index.html`, detectó `🟢 Operativo` (`264 ms`), actualizó `Diagnóstico local` y redirigió automáticamente a `http://localhost:3000/`, cargando la aplicación **Roleplay WIN IA** correctamente.

- **Resultado final:** Acceso local de pruebas corregido, guiado y validado en ambos estados (detenido y operativo) sin alterar el proyecto principal.

---

## RFC-0009 — DEFINICIÓN DEL PUNTO DE CARGA DE CONOCIMIENTO PARA ATC

- **Fecha:** 2026-11-25
- **Prioridad:** ALTA
- **Estado:** Completado y validado
- **Alcance:** Validación de estructura documental en `conocimiento/atc/`, definición de rutas, formatos y arquitectura futura de aprendizaje, y creación de `GUIA_CARGA_CONOCIMIENTO_ATC.md`. Sin modificaciones en Comercial, Simulador actual, Coaching, Evaluador, Personas IA, Dashboard ni APIs.

---

### 1. Hallazgos

1. **Estructura validada:**
   - Existe el repositorio `conocimiento/` (inicializado en `RFC-0001`) con las carpetas transversales `_ingesta/`, `_metadata/`, `_plantillas/`, `_vectorstore/`, `README.md` e `INVENTARIO_CONOCIMIENTO.md`.
   - Existe la academia `conocimiento/atc/` con todas las subcarpetas requeridas: `protocolos/`, `calidad/`, `llamadas/`, `transcripciones/`, `casos-reales/`, `escenarios/`, `faqs/`, `playbooks/` y `versiones/`.
2. **Aislamiento confirmado:**
   - Se verificó en `app/`, `components/` y `lib/` que no existen referencias activas a `conocimiento/` (0 coincidencias). La plataforma productiva y Comercial operan de forma totalmente independiente.

---

### 2. Acciones realizadas

1. Se definieron las rutas exactas de carga para ATC:
   - Protocolos: `conocimiento/atc/protocolos/` (`PDF`, `DOCX`, `MD`)
   - Pauta de Calidad: `conocimiento/atc/calidad/` (`XLSX`, `DOCX`, `PDF`)
   - Llamadas: `conocimiento/atc/llamadas/` (`MP3`, `WAV`, `M4A`)
   - Transcripciones: `conocimiento/atc/transcripciones/` (`TXT`, `DOCX`, `PDF`, `CSV`)
   - Casos Reales: `conocimiento/atc/casos-reales/` (`MD`, `DOCX`, `PDF`, `TXT`)
2. Se documentó la preparación para aprendizaje futuro (procesamiento hacia `_metadata/` y `_vectorstore/` y relación con Escenarios, Personas IA, Rúbricas, Coaching y Evaluador, sin implementar IA/RAG todavía).
3. Se creó [GUIA_CARGA_CONOCIMIENTO_ATC.md](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ROLEPLAY%20WIN%20IA/roleplay-win-ia-main/GUIA_CARGA_CONOCIMIENTO_ATC.md) con rutas, formatos, reglas de anonimización y convenciones de nombres (`PROTOCOLO_ATC_V01.pdf`, `PAUTA_CALIDAD_ATC_V01.xlsx`, `LLAMADA_ATC_FACTURACION_001.mp3`, `TRANSCRIPCION_ATC_FACTURACION_001.docx`).

---

### 3. Resultado final

- Estructura de carga para ATC validada, documentada y lista para recibir archivos reales sin afectar Comercial ni el funcionamiento actual de ROLEPLAY WIN IA.

---

## RFC-0010 — REVISIÓN DEL PROTOCOLO ATC Y DISEÑO PRELIMINAR DEL SIMULADOR ATC

- **Fecha:** 2026-11-25
- **Prioridad:** ALTA
- **Estado:** Completado (revisión documental y diseño conceptual; sin implementación de IA/RAG ni cambios en el proyecto productivo)
- **Alcance:** Revisión integral de `conocimiento/atc/protocolos/PROTOCOLO_ATC_V01.pdf.pdf`, detección de vacíos, generación de preguntas priorizadas y diseño preliminar del Simulador ATC.

---

### 1. Hallazgos principales

1. **Documento analizado:** `conocimiento/atc/protocolos/PROTOCOLO_ATC_V01.pdf.pdf` (93 páginas, título interno *Diagrama de Protocolo de Atención ATC Voz*, versión interna `V.02` del `26/08/2025`, con doble extensión `.pdf.pdf`).
2. **Cobertura funcional:** Cubre 7 bloques (Llamadas, Cliente difícil, Contingencias, Corte de llamadas, Gestiones, Facturación, Términos y definiciones). Tiene buena cobertura de apertura, cierre, speeches de gestiones, facturación y contingencias.
3. **Vacíos críticos identificados:**
   - Placeholders sin definir (`S/ XXX`, `X cuotas`, `X%`, `XX Hrs`, `XXX días`, `707-3000 Opción X`) y fecha `2024` desactualizada en pág. 9.
   - Ambigüedad entre Token (pág. 11) y preguntas de validación (pág. 56); falta detallar `ID Validator` y `Contrato de Voz`.
   - Ausencia de flujos completos para **Portabilidad**, **Cambio de plan**, **Consulta de saldo/prorrateo**, **Llamada reiterativa** (sin lámina aunque figura en índice), **Escalamiento a Supervisor** y **Descartes técnicos 1er nivel**.
   - Ausencia de **Rúbrica/Pauta de Calidad ATC** con pesos y faltas críticas.

---

### 2. Acciones realizadas

1. Se documentó el análisis completo, vacíos, preguntas (`CRÍTICA`, `IMPORTANTE`, `DESEABLE`), recomendaciones y diseño preliminar del Simulador ATC en [ANALISIS_PROTOCOLO_Y_SIMULADOR_ATC.md](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ROLEPLAY%20WIN%20IA/roleplay-win-ia-main/ANALISIS_PROTOCOLO_Y_SIMULADOR_ATC.md).
2. Se definió la propuesta de ubicación del menú lateral `SIMULADOR ATC` debajo de `Simulador de práctica` en `lib/nav/app-nav.ts` (sección `"how"`, ruta `/entrenador-atc`), sin modificar ningún archivo de `app/`, `components/` ni `lib/`.

---

### 3. Resultado final

- Revisión integral del protocolo ATC completada con trazabilidad completa y cero afectación a Comercial, Simulador actual, Coaching, Evaluador, Personas IA, Dashboard y APIs.

---

## RFC-0011 — CREACIÓN DEL MÓDULO SIMULADOR ATC

- **Fecha:** 2026-11-25
- **Prioridad:** ALTA
- **Estado:** Completado y verificado
- **Respaldo previo generado:** `C:\Users\jhonn\OneDrive - winet\2. SERVIDOR LOCAL\ROLEPLAY WIN IA\ROLEPLAY-WIN-IA_BACKUP_PRE_ATC_20261125` (`124` archivos, `14.38 MB`, `0` errores vía `robocopy /E /XD node_modules .next`, verificados `package.json`, `PROTOCOLO_ATC_V01.pdf.pdf` y `lib/nav/app-nav.ts`).

---

### 1. Archivos modificados y creados

1. **Modificado:** [lib/nav/app-nav.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ROLEPLAY%20WIN%20IA/roleplay-win-ia-main/lib/nav/app-nav.ts) — Agregado el ítem `{ key: "trainer-atc", href: "/entrenador-atc", label: "Simulador ATC", icon: "trainer", section: "how" }` inmediatamente debajo de `Simulador de práctica`.
2. **Creado:** [app/entrenador-atc/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ROLEPLAY%20WIN%20IA/roleplay-win-ia-main/app/entrenador-atc/page.tsx) — Pantalla informativa `Simulador Atención al Cliente` con Estado del conocimiento (`Protocolo: Cargado ✅`, `Pauta de calidad: Pendiente ⏳`, `Llamadas: Pendiente ⏳`, `Transcripciones: Pendiente ⏳`), Resumen del protocolo (`V.02`, `26/08/2025`, 7 procesos) y Dudas detectadas (5 preguntas críticas), sin voz, OpenAI, RAG ni lógica de evaluación.

---

### 2. Resultado de pruebas

- `pnpm typecheck` (`tsc --noEmit`): **0 errores** (`exit code 0`).
- `pnpm lint` (`eslint .`): **0 errores** (`exit code 0`).
- Verificación en navegador (`http://localhost:3000`, 0 errores de consola en todas las rutas):
  - `/entrenador-atc`: Menú lateral `Simulador ATC` visible debajo de `Simulador de práctica` y todas las secciones renderizadas correctamente.
  - `/`: Operativo (`ANALIZA TUS LLAMADAS Y PRACTICA CON ROLEPLAY DE VOZ`).
  - `/entrenador`: Operativo (`SIMULADOR DE PRÁCTICA` — Comercial intacto).
  - `/llamadas`: Operativo (`ANÁLISIS DE LLAMADAS DE VENTA`).
  - `/coaching`: Operativo (`EQUIPO COMERCIAL`).

---

## RFC-0012 — CORRECCIÓN DE EXPERIENCIA DEL SIMULADOR ATC

- **Fecha:** 2026-11-25
- **Prioridad:** ALTA
- **Estado:** Completado y verificado
- **Objetivo:** Separar la capa documental interna (solo Administrador / Calidad / Supervisor) de la experiencia del asesor en `/entrenador-atc`, replicando la estética de `Simulador de práctica`.

---

### 1. Archivos creados y modificados

1. **Creado:** [lib/domain/atc-trainer.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ROLEPLAY%20WIN%20IA/roleplay-win-ia-main/lib/domain/atc-trainer.ts) — Catálogo tipado de `Nivel de Cliente` (hostilidad Nivel 1 a Nivel 5) y `Tipo de Gestión` (6 escenarios provisionales), preparado para futura generación desde fuentes internas sin implementarlo aún.
2. **Actualizado:** [app/entrenador-atc/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ROLEPLAY%20WIN%20IA/roleplay-win-ia-main/app/entrenador-atc/page.tsx) — Eliminada toda información interna (`Estado del conocimiento`, `Resumen del protocolo`, `Dudas detectadas`, rutas `/conocimiento/*`) y `Biblioteca de Personas`. Muestra encabezado `Simulador ATC`, estado `ATC - Fase de Construcción` / `Escenarios en preparación`, `Nivel de Cliente` (Niveles 1–5) y `Tipo de Gestión` (6 tarjetas informativas).

---

### 2. Resultado de verificaciones

- `pnpm typecheck` (`tsc --noEmit`) y `pnpm lint` (`eslint .`): **0 errores** (`exit code 0`).
- Verificación en navegador (`http://localhost:3000`, 0 errores de consola):
  - `/entrenador-atc`: Renderiza exclusivamente vista de entrenamiento del asesor con los 5 niveles de hostilidad y 6 tipos de gestión, sin exponer repositorios internos.
  - `/entrenador`: Simulador Comercial sin cambios y operativo.

---

## RFC-0013 — ANÁLISIS DE PAUTA DE CALIDAD ATC Y MODELO DE EVALUACIÓN

- **Fecha:** 2026-11-25
- **Prioridad:** CRÍTICA
- **Estado:** Completado (análisis documental y diseño conceptual; sin modificaciones en UI, rutas, Simulador ATC, Simulador Comercial, Coaching ni Dashboard)
- **Documento analizado:** `conocimiento/atc/calidad/PAUTA_CALIDAD_ATC_V01.xlsx` (2 hojas: `PAUTA VOZ + RRSS` y `MP`).

---

### 1. Hallazgos principales

1. **Estructura de evaluación:** 3 bloques ponderados (`Habilidades Blandas`, `Conocimientos y explicación`, `Conocimientos y uso Sistemas`) cuyos pesos internos suman `1.00` (`100%`) dentro de cada bloque, más 1 bloque de `Atributos adicionales` sin peso numérico y 1 hoja de Malas Prácticas (`MP VOZ` y `MP Digital`).
2. **Faltas críticas (`MP`):** 7 tipos de faltas **Graves** en VOZ (`Nota Final 0%`), 4 **Medias** en VOZ (`-40% NF`) y 1 **Leve** (`-2% NF`).
3. **Vacíos críticos detectados en el Excel:**
   - No figuran los pesos globales de cada bloque ($W_1, W_2, W_3$) sobre la Nota Final.
   - No figura la escala por atributo (binaria vs. parcial) ni la nota mínima aprobatoria.
   - Calidad exige `Cross - Autogestión` (`10%` Bloque 2) y 2 rebates comerciales, pero el Protocolo ATC no contiene ofertas ni guiones de cross-selling.

---

### 2. Acciones realizadas

- Se documentó el análisis exhaustivo, tablas de criterios/pesos, matriz de faltas críticas, fórmula de cálculo, comparación Protocolo vs. Calidad, dudas priorizadas y diseño conceptual del Evaluador ATC en [ANALISIS_PAUTA_CALIDAD_ATC.md](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ROLEPLAY%20WIN%20IA/roleplay-win-ia-main/ANALISIS_PAUTA_CALIDAD_ATC.md).

---

### 3. Resultado final

- Modelo de evaluación ATC reconstruido fielmente a partir de `PAUTA_CALIDAD_ATC_V01.xlsx`, con 0 modificaciones en la interfaz y módulos existentes.
