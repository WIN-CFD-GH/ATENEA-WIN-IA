# ANÁLISIS INTEGRAL DEL PROTOCOLO ATC Y DISEÑO PRELIMINAR DEL SIMULADOR ATC

**Referencia:** RFC-0010  
**Fecha:** 2026-11-25  
**Documento analizado:** `conocimiento/atc/protocolos/PROTOCOLO_ATC_V01.pdf.pdf`  
**Estado:** Revisión documental y diseño conceptual (sin implementación de IA/RAG ni cambios en el código productivo)

---

## 1. Identificación del protocolo cargado

| Campo | Valor observado |
| --- | --- |
| **Ruta exacta** | `conocimiento/atc/protocolos/PROTOCOLO_ATC_V01.pdf.pdf` |
| **Nombre del archivo** | `PROTOCOLO_ATC_V01.pdf.pdf` *(doble extensión `.pdf.pdf`)* |
| **Título interno** | `DIAGRAMA DE PROTOCOLO DE ATENCIÓN ATC VOZ` (CFD — Centro de formación y desarrollo WIN) |
| **Versión** | `V.02` interna (pág. 1) vs. `V01` en nombre de archivo |
| **Fecha interna** | `26/08/2025 16:11` (pág. 1) |
| **Cantidad de páginas** | `93` páginas |
| **Estado del documento** | Cargado en formato PDF de presentación; pendiente de limpieza/normalización a Markdown en `conocimiento/atc/protocolos/` |

---

## 2. Resumen ejecutivo y cobertura funcional

El documento contiene **7 módulos operativos**:
1. Protocolo de llamadas (págs. 3–40)
2. Protocolo de cliente difícil (págs. 41–48)
3. Protocolo de contingencias (págs. 49–71)
4. Protocolo de corte de llamadas (pág. 72)
5. Protocolo de gestiones (págs. 73–84)
6. Protocolo de facturación (págs. 85–90)
7. Términos y definiciones — Residencial y Gamer (págs. 91–93)

### Cobertura por etapa de atención

| Etapa | Cobertura | Hallazgos clave en el PDF |
| --- | --- | --- |
| **Apertura** | Alta | Saludo (3 opciones + horario en devolución), presentación con nombre y apellido (2 opciones), consulta de nombre del cliente y validación del motivo con parafraseo (págs. 7, 23, 72). |
| **Validación** | Media-Alta | Diferencia consulta general, información confidencial y variación de contrato; titular vs. tercero; preguntas de seguridad (mín. 2 correctas, bloqueo 24h) y Token de 6 dígitos (3 intentos) (págs. 10–11, 14, 24–26, 35, 56). |
| **Gestión** | Media-Alta | Amplio catálogo de *speeches* para gestiones (suspensión, traslado, cambio ONT/Winbox/Patch Cord, mesh, titularidad, WiFi), facturación (ciclo 12/28, medios de pago, reconexión 24h), contingencias (masivos, recojo equipos, revendedor, mandos Gamer) y transferencias asistidas/no asistidas (págs. 13–40, 49–90). |
| **Empatía** | Media | Incluye frases de contención en reclamos, mala gestión previa, error de facturación y cliente ofensivo (2 advertencias antes de cortar, pág. 42), pero carece de técnicas por perfil emocional y escalado a supervisor. |
| **Cierre** | Alta | Confirmación de entendimiento, entrega de ID de CRM cuando aplica, fomento de App Mi WIN, transferencia a encuesta de satisfacción (y contingencia por correo en 48h) y despedida estándar (págs. 9, 12, 13, 47). |

---

## 3. Vacíos e inconsistencias detectadas

1. **Placeholders sin valores reales (`XXX` / desactualizados):**
   - Costos, cuotas, descuentos y plazos marcados como `S/ XXX`, `X cuotas`, `X%`, `XX Hrs`, `XXX días` (págs. 35, 50, 76, 78, 79, 81, 82, 83).
   - Año `2024` desactualizado en el speech de cierre WiFi/Soporte (pág. 9).
   - `Telf. 707-3000 Opción X` sin especificar el número de opción por área (pág. 15).
2. **Ambigüedades en Validación de Identidad:**
   - Menciona `ID Validator` (pág. 25) y `Contrato de Voz` (pág. 26) sin explicar su funcionamiento ni preguntas.
   - Contradicción entre pág. 11 (separa trámites con Token vs. trámites solo con preguntas) y pág. 56 (agrupa los 14 trámites bajo preguntas de validación).
   - No define procedimiento para terceros autorizados (ej. familiar de adulto mayor) en gestiones o soporte.
3. **Escenarios clave ausentes o incompletos para el Simulador ATC:**
   - **Portabilidad:** no documentado (solo se menciona `FONOWIN` en validación).
   - **Cambio de plan (Upgrade/Downgrade) y Planes vigentes:** solo figura speech de fecha de ejecución (pág. 21) y advertencia de Mesh/Winbox (pág. 18), sin tabla de planes, precios ni reglas de elegibilidad.
   - **Consulta de saldo detallada:** faltan reglas de prorrateo, cargos por reconexión/penalidades y detalle de conceptos del recibo.
   - **Llamada reiterativa:** aparece en el índice de Cliente Difícil (pág. 41), pero falta su lámina de procedimiento.
   - **Escalamiento a Supervisor en línea:** no está documentado qué hacer cuando el cliente exige hablar con un supervisor.
   - **Descartes técnicos de 1er nivel:** no detalla qué pruebas realiza ATC antes de derivar a Atención Tecnológica o agendar VT.
4. **Falta de criterios de evaluación (Rúbrica ATC):**
   - El PDF provee guiones (*speeches*), pero no define ponderaciones, faltas críticas/eliminatorias ni reglas de cumplimiento para el Evaluador y Coaching.

---

## 4. Preguntas para completar el modelo operativo ATC

### CRÍTICA (bloquean la creación de escenarios, personas y rúbrica ATC)
1. ¿Cuál es la regla vigente de validación de identidad: los 8 trámites de la pág. 11 exigen **Token obligatorio** o aplican **preguntas de validación** como indica la pág. 56? ¿Qué son exactamente `ID Validator` y las preguntas de `Contrato de Voz`?
2. ¿Cuáles son los valores reales de los placeholders pendientes (`S/ XXX`, `X cuotas`, `X%` de descuento, `XX Hrs` de bloqueo, `XXX días` en edificios Alto Valor, y opciones del `707-3000`)?
3. ¿Cuál es la **Pauta de Calidad / Rúbrica oficial de ATC** (criterios, pesos y faltas críticas eliminatorias, p. ej. revelar incidente masivo, omitir validación de titularidad, no tipificar)?
4. ¿Cuál es el procedimiento cuando el cliente exige hablar con un **Supervisor en línea**?
5. ¿Qué reglas y flujos aplican para **Cambio de plan (Upgrade/Downgrade)**, **Consulta de saldo/prorrateo** y **Portabilidad** en ATC?

### IMPORTANTE (necesarias para realismo en simulaciones y coaching)
6. ¿Cuál es el protocolo completo para **Llamada reiterativa** (umbral de llamadas previas, speech y acción de contención/escalamiento)?
7. ¿Qué descartes técnicos de 1er nivel debe realizar el asesor ATC antes de transferir a Atención Tecnológica o agendar Visita Técnica?
8. ¿Cómo debe proceder el asesor si un **tercero** llama en representación de un **cliente adulto mayor** o persona con discapacidad?
9. ¿Se debe actualizar la fecha (`2024` en pág. 9) y confirmar si la versión vigente es `V.02` (`26/08/2025`) para estandarizar el archivo?

### DESEABLE (enriquecen la biblioteca de escenarios y personas)
10. ¿Qué distritos/zonas adicionales (provincias fuera de Lima/Callao) tienen horarios restringidos o zonas rojas para visitas técnicas?
11. ¿Qué porcentaje aproximado de llamadas ATC corresponde a cada casuística (Facturación, Soporte/WiFi, Gestiones, Reclamos, Información general) para priorizar escenarios en el simulador?

---

## 5. Recomendaciones

1. **Normalizar el archivo:** Renombrar `PROTOCOLO_ATC_V01.pdf.pdf` eliminando la doble extensión y aclarando si corresponde a `V02`, y convertirlo a Markdown estructurado en `conocimiento/atc/protocolos/` una vez resueltas las dudas críticas.
2. **Cargar la Pauta de Calidad ATC:** Depositar la matriz oficial en `conocimiento/atc/calidad/` para poder construir la rúbrica del Evaluador ATC sin mezclarla con la rúbrica comercial.
3. **Priorizar los 6 escenarios base en Fase 1:** Iniciar con Facturación, Cambio de plan, Consulta de saldo, Información general, Migración y Portabilidad (completando antes los vacíos críticos de Portabilidad y Cambio de plan).

---

## 6. Diseño preliminar del Simulador ATC y ubicación en el menú

### 6.1 Ubicación en el menú lateral (`lib/nav/app-nav.ts`)

Sin modificar aún la aplicación productiva, el menú lateral actual en `APP_NAV_ITEMS` (sección `"how"` — `"Cómo llamar mejor"`) se ampliará en fase de implementación así:

```text
Inicio                    (/)
Cómo llamar mejor
  ├── Análisis de llamadas  (/llamadas)
  ├── Insights de llamadas  (/llamadas/insights)
  ├── Simulador de práctica (/entrenador)          <-- Comercial (intacto)
  └── Simulador ATC         (/entrenador-atc)      <-- Nuevo módulo ATC
Coaching
  └── Vista supervisor      (/coaching)
```

### 6.2 Estructura de la pantalla principal de `Simulador ATC`

1. **Biblioteca de escenarios:**
   - Facturación (ciclo 12/28, medios de pago, recibo pendiente, error de facturación)
   - Migración (alta/cambio a Gamer, revendedor, validación técnica)
   - Consulta de saldo (estado de cuenta, fecha de corte/vencimiento, suspensión sin pago reflejado)
   - Cambio de plan (upgrade/downgrade, impacto en Mesh/Winbox en comodato)
   - Portabilidad *(sujeto a definición operativa en preguntas críticas)*
   - Información general (cobertura 2.4/5 GHz, uso de App Mi WIN, consultas no sensibles)
2. **Biblioteca de clientes (Personas IA ATC):**
   - **Cliente colaborativo:** responde con claridad y sigue indicaciones paso a paso.
   - **Cliente confundido:** no entiende su recibo, ciclo de facturación o uso de App Mi WIN.
   - **Cliente molesto:** exige solución inmediata, amenaza con reclamo o baja por falla/cobro.
   - **Cliente impaciente:** rechaza validaciones de seguridad/token o tiempos de espera.
   - **Cliente adulto mayor:** requiere lenguaje sencillo, ritmo pausado y guía clara para autogestión o apoyo en domicilio.
3. **Selector de nivel de dificultad:**
   - **Básico:** consulta estándar + cliente colaborativo/confundido + sin excepciones complejas.
   - **Intermedio:** validación de identidad/token + gestión con reglas de plazo/tarifa o transferencia.
   - **Avanzado:** cliente molesto/impaciente + contingencia, reclamo/Libro de Reclamaciones o negativa a validación.
