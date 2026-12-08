# ÍNDICE DE PROCESOS OPERATIVOS ATC (`RFC-0016`)

**Fecha de organización:** `2026-11-30`  
**Ruta:** `conocimiento/atc/manuales-procesos/`  
**Total de manuales `.docx` vigentes:** `26`  
**Total de archivos `.md` operativos vinculados al evaluador IA:** `8`  
**Duplicados `.docx` eliminados:** `13` (`11` exactos + `2` funcionales)

> [!NOTE]
> Los archivos `.md` existentes en `baja/`, `cross selling/`, `facturacion/`, `queja-reclamo/` y `soporte técnico/` se conservaron intactos porque el evaluador IA en vivo (`lib/evaluator/atc-manuals.ts`) lee exclusivamente archivos `.md`/`.txt`.

---

## 1. RESUMEN POR PROCESO OPERATIVO

| Carpeta / Proceso | Cantidad de documentos | Documentos `.docx` vigentes | Documentos `.md` (Evaluador) | Observaciones |
| :--- | :---: | :--- | :--- | :--- |
| **`actualizacion-datos/`** *(Actualización de Datos)* | 1 | `Manual_Operativo_PR_ATCVOZ_002_Actualizacion_de_Datos (1).docx` (23,454 B) | — *(Pendiente `.md`)* | Carpeta nueva creada para `PR.ATCVOZ.002`. |
| **`baja/`** *(Baja del Servicio)* | 2 | `Manual Operativo - Baja del servicio VOZ.docx` (35,589 B) | `Manual Operativo - Baja del servicio VOZ.md` | Normativa `PR.ATCVOZ.030`. Se eliminó copia exacta en raíz. |
| **`cambio-plan/`** *(Cambio de Plan)* | 0 | — | — | **Vacío:** Carpeta preexistente sin manuales cargados. |
| **`cross selling/`** *(Cross Selling SVAs y Equipos)* | 2 | `MANUAL CROSS SELLING.docx` (99,213 B) | `MANUAL CROSS SELLING.md` | Normativa `PR.ATCVOZ.007` v1.4 (16/10/2025). Se eliminaron 2 copias exactas en raíz. |
| **`desuscripcion-sva/`** *(Desuscripción de SVAs)* | 3 | `Desuscripcion_FONOWIN (1).docx` (19,969 B)<br>`Desuscripcion_WINBOX (1).docx` (26,862 B)<br>`Desuscripcion_WINTV (1).docx` (28,184 B) | — *(Pendiente `.md`)* | Carpeta nueva para `PR.ATCVOZ.009`, `010` y `011`. |
| **`facturacion/`** *(Facturación, Descuentos y Devoluciones)* | 6 | `Manual_PR.ATCVOZ.022_Consultas_Facturacion_VOZ (1).docx` (21,699 B)<br>`Manual Operativo - Problemas de Facturacion VOZ.docx` (25,833 B)<br>`Manual Operativo -  Problemas de Descuentos y Devoluciones VOZ.docx` (18,412 B) | `Manual Operativo -  Problemas de Descuentos y Devoluciones VOZ.md`<br>`Manual Operativo - Consultas de Facturacion VOZ.md`<br>`Manual Operativo - Problemas de Facturacion VOZ.md` | Normativas `PR.ATCVOZ.022`, `023` y `024`. Se reemplazó `.docx` antiguo de Consultas por versión `PR.ATCVOZ.022` más completa. |
| **`informacion-general/`** *(Información General)* | 0 | — | — | **Vacío:** Carpeta preexistente sin manuales cargados. |
| **`queja-reclamo/`** *(Reclamos, Quejas y Libro de Reclamaciones)* | 2 | `Manual Operativo - Reclamos VOZ.docx` (49,140 B) | `Manual Operativo - Reclamos VOZ.md` | Se eliminó copia exacta en raíz. |
| **`recupero-equipos/`** *(Recupero de Equipos)* | 1 | `Manual_Operativo_PR_ATCVOZ_004_Recupero_de_equipos_VOZ (1).docx` (19,937 B) | — *(Pendiente `.md`)* | Carpeta nueva creada para `PR.ATCVOZ.004`. |
| **`servicios-solicitados/`** *(Servicios Solicitados Técnicos `PR.ATCVOZ.005`)* | 5 | `Manual_Cableado_Mesh_PR.ATCVOZ.005 (1).docx` (34,648 B)<br>`Manual_Cambio_de_ONT_PR.ATCVOZ.005 (1).docx` (34,770 B)<br>`Manual_Cambio_de_Patch_Cord_PR.ATCVOZ.005 (1).docx` (34,751 B)<br>`Manual_Recableado_PR.ATCVOZ.005 (1).docx` (30,649 B)<br>`Manual_Reubicacion_PR.ATCVOZ.005 (1).docx` (30,615 B) | — *(Pendiente `.md`)* | Carpeta nueva para órdenes técnicas derivadas de `PR.ATCVOZ.005`. |
| **`soporte técnico/`** *(Soporte Técnico 1ra Línea, SVAs y WiFi)* | 8 | `Manual Operativo - Soporte Tecnico Primera Linea ATC Huawei VOZ_1.docx` (57,419 B)<br>`Manual_PR_ATCVOZ_015_Soporte_SVA_DGO_Voz (1).docx` (63,036 B)<br>`Manual_PR_ATCVOZ_016_Soporte_SVA_WINTV_Voz (1).docx` (37,019 B)<br>`Manual_PR_ATCVOZ_017_Soporte_SVAs_WINBOX_MESH_FONOWIN_PARAMOUNT_UNIVERSAL (1).docx` (41,256 B)<br>`Manual_PR.ATCVOZ.001_Cambio_nombre_red_y_contraseña_WiFi_HUAWEI (1).docx` (22,475 B)<br>`Manual_PR.ATCVOZ.027_Cambio_nombre_red_y_contraseña_WiFi_ZTE (1).docx` (16,884 B) | `Manual Operativo - Soporte Tecnico Primera Linea ATC Huawei VOZ_1.md`<br>`Manual PR.ATCVOZ.015 - Soporte Tecnico SVA DGO Voz.md` | Normativas `PR.ATCVOZ.001`, `015`, `016`, `017`, `018`, `027`. Se conservó la versión completa de DGO (284,246 chars vs 64,727 chars). Falta `.md` para `016`, `017`, `001` y `027`, y actualizar `.md` de `015`. |
| **`suspension-temporal/`** *(Suspensión Temporal y Reactivación)* | 1 | `Manual_Suspension_Temporal_PR.ATCVOZ.005 (1).docx` (34,598 B) | — *(Pendiente `.md`)* | Normativa `PR.ATCVOZ.005`. |
| **`traslado/`** *(Traslado de Servicio)* | 1 | `Manual_Traslado_PR.ATCVOZ.005 (1).docx` (35,711 B) | — *(Pendiente `.md`)* | Normativa `PR.ATCVOZ.005`. |
| **`validacion-identidad/`** *(Validación de Identidad y Token)* | 0 | — | — | **Vacío:** Carpeta preexistente sin manual dedicado. |
| **`visitas-tecnicas-instalacion/`** *(Seguimiento de Visitas e Instalaciones)* | 2 | `ATENCIÓN DE CONSULTAS SOBRE WIN EN RUTA (1).docx` (22,949 B)<br>`Manual_Consulta_Ticket_Visita_Tecnica (1).docx` (20,110 B) | — *(Pendiente `.md`)* | Carpeta nueva para seguimiento de instalación, WIN en Ruta y ticket `PR.ATCVOZ.029`. |

---

## 2. DUPLICADOS DETECTADOS Y ELIMINADOS

### 2.1 Duplicados exactos (idéntico hash SHA-256, `11` archivos eliminados en raíz)

| Archivo eliminado (raíz) | Versión idéntica conservada | Motivo |
| :--- | :--- | :--- |
| `MANUAL CROSS SELLING (1).docx` | `cross selling/MANUAL CROSS SELLING.docx` | Copia exacta (SHA-256 `cad017b1cb99`, 99,213 B) |
| `MANUAL CROSS SELLING.docx` | `cross selling/MANUAL CROSS SELLING.docx` | Copia exacta (SHA-256 `cad017b1cb99`, 99,213 B) |
| `Manual Operativo -  Problemas de Descuentos y Devoluciones VOZ.docx` | `facturacion/Manual Operativo -  Problemas de Descuentos y Devoluciones VOZ.docx` | Copia exacta (SHA-256 `2bcd3c4bc78b`, 18,412 B) |
| `Manual Operativo - Baja del servicio VOZ.docx` | `baja/Manual Operativo - Baja del servicio VOZ.docx` | Copia exacta (SHA-256 `e790318b1d2c`, 35,589 B) |
| `Manual Operativo - Consultas de Facturacion VOZ (1).docx` | Consolidado en versión funcional más completa (`PR.ATCVOZ.022`) | Copia exacta del `.docx` anterior (`b0ffff4b271e`, 33,773 B) |
| `Manual Operativo - Consultas de Facturacion VOZ.docx` | Consolidado en versión funcional más completa (`PR.ATCVOZ.022`) | Copia exacta del `.docx` anterior (`b0ffff4b271e`, 33,773 B) |
| `Manual Operativo - Problemas de Facturacion VOZ.docx` | `facturacion/Manual Operativo - Problemas de Facturacion VOZ.docx` | Copia exacta (SHA-256 `47f4b36bd559`, 25,833 B) |
| `Manual Operativo - Reclamos VOZ.docx` | `queja-reclamo/Manual Operativo - Reclamos VOZ.docx` | Copia exacta (SHA-256 `c41b5951e723`, 49,140 B) |
| `Manual Operativo - Soporte Tecnico Primera Linea ATC Huawei VOZ_1 (1).docx` | `soporte técnico/Manual Operativo - Soporte Tecnico Primera Linea ATC Huawei VOZ_1.docx` | Copia exacta (SHA-256 `8b099a114aa5`, 57,419 B) |
| `Manual Operativo - Soporte Tecnico Primera Linea ATC Huawei VOZ_1.docx` | `soporte técnico/Manual Operativo - Soporte Tecnico Primera Linea ATC Huawei VOZ_1.docx` | Copia exacta (SHA-256 `8b099a114aa5`, 57,419 B) |
| `Manual PR.ATCVOZ.015 - Soporte Tecnico SVA DGO Voz.docx` | Consolidado en versión funcional más completa (`Manual_PR_ATCVOZ_015...`) | Copia exacta del `.docx` anterior (`c73ea5771dc7`, 32,456 B) |

### 2.2 Duplicados funcionales (`2` archivos reemplazados por versión más completa)

| Archivo descartado | Archivo conservado | Criterio de selección |
| :--- | :--- | :--- |
| `facturacion/Manual Operativo - Consultas de Facturacion VOZ.docx` (18,256 chars, 292 párrafos) | `facturacion/Manual_PR.ATCVOZ.022_Consultas_Facturacion_VOZ (1).docx` (22,532 chars, 294 párrafos) | Incluye referencia explícita `PR.ATCVOZ.022`, *Mapa rápido de derivaciones*, *Procesos relacionados* y *Observaciones sobre la normativa original*. |
| `soporte técnico/Manual PR.ATCVOZ.015 - Soporte Tecnico SVA DGO Voz.docx` (64,727 chars, 563 párrafos) | `soporte técnico/Manual_PR_ATCVOZ_015_Soporte_SVA_DGO_Voz (1).docx` (284,246 chars, 2,734 párrafos) | Versión íntegra paso a paso con opciones IVR y flujos completos de atención. |

---

## 3. VACÍOS DETECTADOS Y RECOMENDACIONES

### Vacíos identificados
1. **Procesos sin documentación (carpetas vacías):** `cambio-plan/`, `informacion-general/`, `validacion-identidad/`.
2. **Procesos del mapa ATC sin manual dedicado:** `Consulta de Saldo`, `Portabilidad`, `Migraciones`, `Retenciones`, `Cobranza` y `Soporte Técnico Primera Línea ZTE` (solo existe manual de cambio de WiFi ZTE `PR.ATCVOZ.027`, a diferencia de Huawei que tiene `PR.ATCVOZ.018`).
3. **Manuales sin conversión `.md` para el Evaluador IA:** Los `18` nuevos manuales `.docx` (en `actualizacion-datos/`, `desuscripcion-sva/`, `recupero-equipos/`, `servicios-solicitados/`, `suspension-temporal/`, `traslado/`, `visitas-tecnicas-instalacion/` y 4 de `soporte técnico/`) aún no tienen archivo `.md` legible por `lib/evaluator/atc-manuals.ts`, y el `.md` de `facturacion/Consultas` y `soporte técnico/DGO` corresponde a las versiones previas.
4. **Nombres con sufijo `(1)`:** Varios archivos conservan el sufijo `(1)` de descarga en su nombre original.

### Recomendaciones
1. Solicitar a Formación / Calidad los manuales faltantes de **Cambio de Plan**, **Validación de Identidad**, **Información General**, **Consulta de Saldo**, **Portabilidad**, **Cobranza** y **Soporte 1ra Línea ZTE**.
2. Generar los archivos `.md` UTF-8 correspondientes para los nuevos manuales y regenerar los `.md` de `PR.ATCVOZ.022` y `PR.ATCVOZ.015` en un RFC posterior para que el Evaluador IA lea el 100% de las versiones vigentes.
3. Actualizar `conocimiento/INVENTARIO_CONOCIMIENTO.md` con el conteo real de archivos ATC.
