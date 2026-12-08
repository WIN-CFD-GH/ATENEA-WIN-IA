# ANÁLISIS DE PAUTA DE CALIDAD ATC Y MODELO DE EVALUACIÓN

**Referencia:** RFC-0013  
**Fecha:** 2026-11-25  
**Documento analizado:** `conocimiento/atc/calidad/PAUTA_CALIDAD_ATC_V01.xlsx`  
**Documento contrastado:** `conocimiento/atc/protocolos/PROTOCOLO_ATC_V01.pdf.pdf`  
**Alcance:** Análisis documental y diseño conceptual del Evaluador ATC (sin cambios en UI, rutas, Simulador ATC, Simulador Comercial, Coaching ni Dashboard).

---

## 1. Identificación del documento

| Campo | Dato observado en el archivo |
| --- | --- |
| **Nombre completo** | `PAUTA_CALIDAD_ATC_V01.xlsx` |
| **Ubicación** | `conocimiento/atc/calidad/PAUTA_CALIDAD_ATC_V01.xlsx` |
| **Versión** | `V01` en nombre de archivo (sin número de versión interno en las celdas) |
| **Fecha (metadatos internos)** | Creación: `2026-11-25T16:04:40Z` · Modificación: `2026-11-25T16:06:39Z` (Autor: `Christian Johan Villarreal Garcia`) |
| **Cantidad de hojas** | `2` hojas: `PAUTA VOZ + RRSS` (101 filas) y `MP` (45 filas) |
| **Estado del documento** | Cargado en formato `.xlsx`; sin fórmulas Excel en las celdas (pesos en decimal directo) |

---

## 2. Resumen ejecutivo

`PAUTA_CALIDAD_ATC_V01.xlsx` estructura la evaluación de un asesor ATC en **4 bloques** en la hoja `PAUTA VOZ + RRSS` (3 bloques con pesos numéricos individuales que suman `1.00` dentro de cada bloque, y 1 bloque de `Atributos adicionales` sin pesos numéricos) más una matriz de **Malas Prácticas (`MP`)** separada para **VOZ** y **Digital**, clasificada en faltas **Graves** (`Nota Final 0%`), **Medias** (`Debita 40%` o `9%` de la NF) y **Leves** (`Debita 2%` de la NF).

> **Observación crítica de integridad:** El archivo **no especifica** el peso global de cada bloque respecto a la Nota Final (cada bloque suma `100%` por separado), ni la escala de calificación por atributo (binaria o parcial), ni la nota mínima aprobatoria.

---

## 3. Mapeo completo de criterios y pesos (`PAUTA VOZ + RRSS`)

### Bloque 1: Habilidades Blandas (suma interna = `1.00` / `100%`)

| Atributo | Peso en bloque | Descripción (qué evalúa) | Evidencias / Conductas a evitar |
| --- | --- | --- | --- |
| **Saludo + Personalización** | `0.05` (`5%`) | Saluda cordialmente, menciona WIN, se presenta con primer nombre y primer apellido, usa el nombre del cliente (3 veces si la duración lo permite) y adapta su estilo comunicacional. | Evitar: indicar otro operador, omitir nombre + WIN, usar alias, no personalizar o confundir nombre del cliente. |
| **Empatía** | `0.30` (`30%`) | Uso obligatorio de frases de amabilidad y empatía, escucha activa, cede espacio ante interrupciones, muestra disposición de ayuda y justifica si requiere repetir consulta. | Evitar: exceso de simpatía que induzca a reclamo/baja/ajuste, preguntas fuera de lugar, desinterés u omisión de frases de empatía. |
| **Profesionalismo + Seguridad + Lenguaje** | `0.25` (`25%`) | Tono cordial, actitud positiva, seguridad al expresarse, sin contradicciones, evita tecnicismos y muletillas. | Evitar: respuestas mecánicas/robotizadas, mala dicción/vocalización, tecnicismos, muletillas, autocorrecciones o desgano. |
| **Aseguramiento + Despedida** | `0.10` (`10%`) | Verifica comprensión con pregunta cerrada, aclara dudas antes de cerrar, agradece, desea buen día y deriva a encuesta. | Evitar: no confirmar entendimiento, usar pregunta abierta impropia, cerrar abruptamente sin solución, no agradecer o no derivar a encuesta. |
| **Tiempos de espera** | `0.30` (`30%`) | Interacción fluida; no usar espera en consultas informativas; justificar antes de poner en espera; agradecer al retomar; máx. 60s en todos los escenarios; 2 intentos de contacto antes de cerrar por no respuesta. | Evitar: vacíos <=5s que incomoden al cliente, espera innecesaria o sin aviso, abandonar al cliente cuando busca al agente, superar 60s. |

### Bloque 2: Conocimientos y explicación (suma interna = `1.00` / `100%`)

| Atributo | Peso en bloque | Descripción (qué evalúa) | Evidencias / Conductas a evitar |
| --- | --- | --- | --- |
| **Identificación requerimiento (consulta, solicitud, problema)** | `0.20` (`20%`) | Identifica la consulta/solicitud, sondea para detectar el servicio afectado y parafrasea si la consulta es extensa. | Evitar: repreguntar sin motivo, no sondear la necesidad real, no escuchar completo o interpretar mal. |
| **Conocimiento del servicio** | `0.50` (`50%`) | Explica características, restricciones, beneficios, SLA/plazos (AT, Fide, VT, delivery, ajuste, recojo, cambio de plan, baja, SVA) y alcances (WiFi, TV). | Evitar: información incorrecta/incompleta, falsas expectativas, omitir consultas adicionales o no entregar código (SAR, baja, variaciones, VT, datos, clave WiFi). |
| **Contrato y Speech normados** | `0.20` (`20%`) | Aplica contrato de variación (alta/baja SVA, cross) y speeches normados (masivos internet, caída ICC/CRM, cliente BL, SAR, soporte/OSIPTEL). | Evitar: omitir speeches obligatorios (SAR, OSIPTEL soporte, Retención Elite, Masivos, caída CRM/ICC). |
| **Cross - Autogestión** | `0.10` (`10%`) | Solo si se brindó solución, ofrece Cross-selling/Upselling acorde al cliente, rebate 2 veces ante negativa y educa en uso de `miportal.win.pe` / App Mi WIN. | Evitar: no ofrecer cross/upselling, no recomendar Mi Portal / App Mi WIN, no rebatir o rebatir solo 1 vez. |

### Bloque 3: Conocimientos y uso Sistemas (suma interna = `1.00` / `100%`)

| Atributo | Peso en bloque | Descripción (qué evalúa) | Evidencias / Conductas a evitar |
| --- | --- | --- | --- |
| **Validación identidad** | `0.20` (`20%`) | Valida identidad según tipo de gestión (informativa no amerita; confidencial/variación sí exige datos y preguntas). | Evitar: omitir datos obligatorios, validar incompleto, dar por válida sin preguntar o violar confidencialidad. |
| **Registro en sistema (Tipificación)** | `0.35` (`35%`) | Tipifica en CRM (medio/tipo/motivo), dentro de 10 min (30 min con incidencia), observaciones coherentes, plantillas autorizadas, una tipificación por requerimiento. | Evitar: no registrar en CRM, tipologías/plantillas incorrectas, observaciones incompletas, excepciones sin autorización de supervisor. |
| **Uso herramientas + aplicación flujo/diagrama** | `0.45` (`45%`) | Aplica descartes y flujos vigentes, usa aplicativos (`SW`, `SCP`, `ACS AVSystem`, `WINFORCE`, `TRIAJE`, `Equifax + Bot Maker`), respeta disponibilidad VT y transferencias (AT/Fide). | Evitar: derivación incorrecta/innecesaria, omitir herramientas o pasos de flujo/descarte, no validar cobertura en traslado. |

### Bloque 4: Atributos adicionales (sin peso numérico en columna B)

- `Respeto` (no levantar voz, no insultar, no ser irónico, no interrumpir).
- `Reputacion Marca` (no descalificar a WIN, proveedores ni otros asesores).
- `Fraude` (no realizar gestiones sin autorización o en beneficio propio/tercero).
- `Atención inmediata` (contestar antes de 4 segundos; sujeto a elevar caso a Jira).
- `ICC - S1` (tageo en InConcert según consulta inicial).
- `Digital` (notas internas en S1 con nombre completo, DNI e IP en soporte).

---

## 4. Faltas críticas e impactos (`MP` — VOZ y Digital)

### Faltas GRAVES (Eliminatorias → `Nota Final 0%`)
1. **Maltrato al cliente** (voz violenta/levantar la voz, confrontar, ironía/desprecio, insultos/palabras soeces; en Digital incluye uso de MAYÚSCULAS).
2. **Abandono de llamada / caso** (no retomar tras MUTE >60s generando corte, silencio prolongado, sin atención desde inicio salvo masivo declarado, problemas de sistema del socio sin alerta/ticket).
3. **Deriva de forma incorrecta y/o innecesaria a canal de atención** *(en VOZ es Grave = 0%; en Digital figura como Medio = -40%)*: derivar a presencial/IVR/otras áreas/supervisor para desentenderse, o derivar a la web de WIN para presentar reclamo.
4. **Corte intencional de llamada / Cierre de caso intencional** (cortar con encuesta sin justificación o mientras el cliente habla).
5. **Fraude** (uso fraudulento de sistemas, información confidencial a terceros, pedir tarjetas/claves AAA, pedir abonos a cuentas personales, descuentos sin llamada, variaciones/bajas/retenciones/credenciales SVA/cambio de correo o teléfono sin autorización del titular).
6. **No dejar registro en CRM** (excepto caída general de CRM o negativa/falta de datos del cliente).
7. **Retiene la llamada de manera intencional** (>5 segundos tras despedida sin cortar para evitar llamadas o encuesta; en Digital `Retiene llamada (Call Out)` >5s).

### Faltas MEDIAS (Débito porcentual sobre Nota Final `NF`)
- **Mala información** que afecte económica/temporalmente al usuario final: **Debita 40% de la NF** (VOZ y Digital).
- **Genera variación sin validar ID del titular**: **Debita 40% de la NF** (VOZ y Digital).
- **Brinda información confidencial** (DNI, dirección, correo, contacto a tercero): **Debita 40% de la NF** (VOZ y Digital).
- **Manejo de tiempos** (demora >4 segundos en primer contacto en VOZ): **Debita 40% de la NF**.
- **Deriva de forma incorrecta/innecesaria** (en Digital): **Debita 40% en la NF**.
- **Atiende fuera de plazo (SLA)** (>60s después del Bot en Digital): **Debita 9% de la NF**.

### Faltas LEVES
- **No brinda promociones ni beneficios** (no ofrece oferta comercial vigente): **Debita 2% de la NF** (VOZ y Digital).

---

## 5. Modelo de cálculo reconstruido

Con base estricta en los datos presentes en `PAUTA_CALIDAD_ATC_V01.xlsx`:

1. **Puntaje por bloque ($b \in \{1, 2, 3\}$):**
   $$\text{Score}_b = \sum_{i \in b} w_{b,i} \cdot s_{b,i}$$
   donde cada bloque suma $\sum w_{b,i} = 1.00$ (`100%`).
2. **Nota Base:**
   $$\text{Nota Base} = W_1 \cdot \text{Score}_1 + W_2 \cdot \text{Score}_2 + W_3 \cdot \text{Score}_3$$
   *(Nota: $W_1, W_2, W_3$ —pesos globales de cada bloque— **no constan en el Excel**).*
3. **Aplicación de Malas Prácticas (`MP`):**
   - Si existe $\ge 1$ falta **Grave**: $\text{Nota Final} = 0\%$.
   - Si no hay faltas Graves: se debitan las faltas **Medias** (`-40%` o `-9%`) y **Leves** (`-2%`) sobre la Nota Final, con piso en `0%`.
4. **Aprobación / Desaprobación:** El archivo **no define** el umbral mínimo aprobatorio (ej. 80%, 85%, etc.).

---

## 6. Comparación `PROTOCOLO_ATC_V01` vs. `PAUTA_CALIDAD_ATC_V01`

- **Criterios cubiertos por el Protocolo:** Saludo/presentación, uso del nombre del cliente, espera máx. 60s con aviso, validación de titularidad/preguntas/token, speeches normados (SAR, masivos, caída CRM/ICC, OSIPTEL), aseguramiento con pregunta cerrada, fomento de App Mi WIN y derivación a encuesta.
- **Criterios exigidos por Calidad que NO aparecen en el Protocolo:**
  1. **Cross-selling / Upselling (`10%` del Bloque 2) y regla de 2 rebates** ante negativa, más la falta leve `-2%` por no brindar promociones/beneficios.
  2. **Reglas de SLA de primer contacto** (`<= 4s` en VOZ, `-40% NF`; `<= 60s` en Digital, `-9% NF`).
  3. **Reglas detalladas de tipificación CRM** (desfase máx. 10 min / 30 min con incidencia; 1 tipificación por cada requerimiento).
  4. **Personalización mínima 3 veces** en la llamada y penalización por vacíos `<= 5s` que incomoden.
  5. **Listado de herramientas técnicas** (`SW`, `SCP`, `ACS AVSystem`, `WINFORCE`, `TRIAJE`, `Equifax + Bot Maker`).
- **Requisitos adicionales de Calidad:** Matriz de Malas Prácticas (`MP`) con impacto directo `0%` / `-40%` / `-9%` / `-2%` y control de `Atributos adicionales` (`Respeto`, `Reputación Marca`, `Fraude`, `ICC-S1`).

---

## 7. DUDAS PARA ACLARAR

### CRÍTICAS (impiden construir el Evaluador ATC exacto)
1. **Pesos globales de los bloques ($W_1, W_2, W_3$):** Cada bloque suma `100%` por separado en el Excel (`Habilidades Blandas`, `Conocimientos y explicación`, `Conocimientos y uso Sistemas`). ¿Cuánto pesa cada bloque sobre el `100%` total de la Nota Base?
2. **Escala de puntuación por atributo ($s_{b,i}$):** ¿Cada atributo se califica de forma binaria (`Cumple = 100%` / `No Cumple = 0%`) o admite cumplimiento parcial?
3. **Umbral mínimo de aprobación:** ¿Con qué nota final mínima aprueba un asesor ATC (ej. 80%, 85%, 90%)?
4. **Criterio de débito de faltas Medias/Leves:** El `-40%`, `-9%` y `-2%` ¿se restan directamente en puntos porcentuales de la Nota Final (ej. `95% - 40% = 55%`) o se aplican de forma multiplicativa?
5. **Cross-selling en ATC:** La Pauta exige ofrecer Cross/Upselling y rebatir 2 veces (`10%` del Bloque 2 y `-2%` en MP), pero el Protocolo ATC no incluye ofertas comerciales ni argumentos de rebate. ¿Qué ofertas y guiones aplican en ATC?

### IMPORTANTES (afectan precisión)
6. **Diferencia VOZ vs. Digital en derivación incorrecta:** En `MP VOZ` es falta `Grave (0%)`, mientras que en `MP Digital` aparece como `Medio (-40%)`. ¿Es intencional o debe unificarse?
7. **Bloque `Atributos adicionales`:** ¿Funciona exclusivamente como disparador de `MP` o alguno de sus ítems (`Atención inmediata`, `ICC-S1`) tiene peso propio?
8. **Evaluación en Simulador sin CRM real:** En las simulaciones de voz/texto, ¿cómo se evaluará el `35%` de `Registro en sistema (Tipificación)` y el `45%` de `Uso herramientas`? (¿mediante formulario simulado de tipificación post-llamada o excluyendo temporalmente esos subcriterios?)

### DESEABLES (mejoran calidad futura)
9. **Ejemplos reales de audios calificados:** Contar con 3–5 llamadas reales ya auditadas con esta pauta en `conocimiento/atc/llamadas/` y `transcripciones/` para calibrar el Evaluador ATC.
10. **Faltas por escenario:** Definir qué atributos aplican como `No Aplica (N/A)` según el tipo de gestión (ej. consulta informativa no requiere validación ni espera).

---

## 8. Diseño conceptual del Evaluador ATC (sin implementación aún)

- **Variables de entrada:**
  - `transcript`: transcripción diarizada (`Asesor:` / `Cliente:`) con marcas de tiempo (para medir silencio/espera >60s, vacío >5s y primer contacto >4s).
  - `scenarioType`: tipo de gestión (`Facturación`, `Consulta de saldo`, `Cambio de plan`, `Portabilidad`, `Información general`, `Validación de identidad`).
  - `protocolRules`: reglas aplicables del `PROTOCOLO_ATC_V01` según `scenarioType`.
  - `crmSimulation` *(opcional)*: tipificación y observaciones ingresadas por el asesor al cierre de la simulación.
- **Criterios a evaluar:** los 12 atributos ponderados de los 3 bloques de `PAUTA VOZ + RRSS` + detector de Malas Prácticas (`MP VOZ`: 7 Graves, 4 Medias, 1 Leve) con evidencia textual citada de la transcripción.
- **Ponderaciones:** pesos internos exactos del Excel (`0.05/0.30/0.25/0.10/0.30`, `0.20/0.50/0.20/0.10`, `0.20/0.35/0.45`) pendientes únicamente de confirmar $W_1, W_2, W_3$ y la nota mínima aprobatoria.
- **Resultado esperado:**
  - Puntaje por bloque (`Habilidades Blandas`, `Conocimientos y explicación`, `Conocimientos y uso Sistemas`).
  - Lista de Malas Prácticas detectadas (`Grave`, `Media`, `Leve`) con cita de evidencia.
  - `Nota Final` calculada (`0%` automático ante falta Grave) + estado (`Aprobado` / `Desaprobado`) + recomendaciones de coaching accionables.
