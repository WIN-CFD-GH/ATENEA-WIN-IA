# GUÍA DE CARGA DE CONOCIMIENTO — ATENCIÓN AL CLIENTE (ATC)

**Proyecto:** ROLEPLAY WIN IA Corporativo  
**Academia:** Atención al Cliente (`atc`)  
**Referencia:** RFC-0009  
**Estado:** Preparado para carga documental (sin impacto en Comercial ni en el sistema productivo actual)

---

## 1. Propósito y aislamiento operativo

Esta guía define **qué información cargar, dónde almacenarla, qué formatos usar y cómo nombrar los archivos** para construir la base documental de **Atención al Cliente (ATC)**.

> **Garantía de no afectación:** Actualmente ningún módulo productivo (`app/`, `components/`, `lib/`, `app/api/`, Simulador actual, Coaching, Evaluador, Personas IA ni Comercial) lee archivos desde `conocimiento/`. Cargar documentos en `conocimiento/atc/` **no altera** el funcionamiento actual de la plataforma.

---

## 2. Qué información cargar y dónde cargarla

La raíz del repositorio documental es:

```text
roleplay-win-ia-main/conocimiento/atc/
```

| Tipo de información | Qué incluye | Ruta exacta de carga |
| --- | --- | --- |
| **Protocolos** | Manuales de atención, flujos operativos, validación de identidad, escalamientos y políticas vigentes de ATC. | `conocimiento/atc/protocolos/` |
| **Pauta de Calidad** | Matrices de evaluación, rúbricas ponderadas, criterios críticos/eliminatorios y guías de auditoría de calidad ATC. | `conocimiento/atc/calidad/` |
| **Llamadas** | Grabaciones reales de llamadas ATC (facturación, consultas, averías administrativas, solicitudes) previamente anonimizadas o autorizadas para entrenamiento interno. | `conocimiento/atc/llamadas/` |
| **Transcripciones** | Transcripciones de llamadas ATC (preferiblemente diarizadas con turnos `Asesor:` y `Cliente:`). | `conocimiento/atc/transcripciones/` |
| **Casos Reales** | Casos operativos reales anonimizados, incidencias recurrentes, casuísticas complejas y resoluciones aprobadas. | `conocimiento/atc/casos-reales/` |

### Carpetas complementarias ya disponibles en `conocimiento/atc/`

- `conocimiento/atc/escenarios/` — Escenarios estructurados para roleplay (a generar en fases posteriores).
- `conocimiento/atc/faqs/` — Preguntas frecuentes y respuestas oficiales.
- `conocimiento/atc/playbooks/` — Guías rápidas de respuesta y manejo de objeciones/situaciones difíciles.
- `conocimiento/atc/versiones/` — Respaldo histórico de versiones anteriores cuando un documento se actualice.
- `conocimiento/_ingesta/` — Zona temporal opcional si se requiere depositar material crudo antes de clasificarlo o normalizarlo.

---

## 3. Formatos soportados y recomendados

| Tipo de información | Formatos soportados | Formato recomendado |
| --- | --- | --- |
| **Protocolos** | `PDF`, `DOCX`, `MD` | `MD` (UTF-8) o `PDF` con texto seleccionable (evitar PDFs escaneados como imagen) |
| **Pauta de Calidad** | `XLSX`, `DOCX`, `PDF` (y `MD` normalizado) | `XLSX` para matrices de puntaje + `MD` para criterios |
| **Llamadas** | `MP3`, `WAV`, `M4A` | `MP3` o `WAV` con audio claro |
| **Transcripciones** | `TXT`, `DOCX`, `PDF`, `CSV` (y `MD` diarizado) | `DOCX`, `TXT` o `MD` con etiquetas `Asesor:` / `Cliente:` |
| **Casos Reales** | `MD`, `DOCX`, `PDF`, `TXT` | `MD` o `DOCX` anonimizado |

---

## 4. Convenciones de nombres

Para mantener trazabilidad desde la carga inicial:

- Usar **mayúsculas**, guion bajo (`_`) como separador, **sin tildes, sin `ñ` ni espacios**, e incluir **área (`ATC`)**, **tema/categoría** y **versión o correlativo** (`V01`, `001`).

### Ejemplos oficiales por tipo de archivo

| Tipo | Ruta destino | Ejemplo de nombre |
| --- | --- | --- |
| Protocolo | `conocimiento/atc/protocolos/` | `PROTOCOLO_ATC_V01.pdf` |
| Pauta de Calidad | `conocimiento/atc/calidad/` | `PAUTA_CALIDAD_ATC_V01.xlsx` |
| Llamada real | `conocimiento/atc/llamadas/` | `LLAMADA_ATC_FACTURACION_001.mp3` |
| Transcripción | `conocimiento/atc/transcripciones/` | `TRANSCRIPCION_ATC_FACTURACION_001.docx` |
| Caso real | `conocimiento/atc/casos-reales/` | `CASO_ATC_FACTURACION_001.docx` |

> **Nota de normalización futura:** Cuando los documentos pasen por la fase de normalización hacia Markdown usando las plantillas de `conocimiento/_plantillas/`, se conservará la trazabilidad hacia el archivo fuente original y se actualizarán los conteos en `conocimiento/INVENTARIO_CONOCIMIENTO.md`.

---

## 5. Reglas mínimas de seguridad y privacidad antes de cargar

1. **Anonimización obligatoria:** En llamadas, transcripciones y casos reales se deben omitir o enmascarar DNI/RUC, teléfonos personales, direcciones exactas, correos privados y datos bancarios.
2. **Vigencia:** Cargar únicamente protocolos y pautas vigentes; si existe una versión previa, moverla a `conocimiento/atc/versiones/`.
3. **Emparejamiento audio-transcripción:** Si una llamada tiene su transcripción, mantener el mismo identificador numérico y tema (ej. `LLAMADA_ATC_FACTURACION_001.mp3` y `TRANSCRIPCION_ATC_FACTURACION_001.docx`).

---

## 6. Preparación para aprendizaje futuro (sin implementación de IA/RAG aún)

En fases posteriores, los archivos cargados en `conocimiento/atc/` serán procesados mediante un flujo controlado:

1. **Procesamiento documental:**
   - Extracción de texto y limpieza (anonimización y diarización `Asesor:` / `Cliente:`).
   - Normalización a Markdown estructurado usando `conocimiento/_plantillas/`.
   - Registro de metadatos (área, categoría, versión, vigencia) en `conocimiento/_metadata/` y fragmentación/indexación en `conocimiento/_vectorstore/`.
2. **Relación con los módulos de ROLEPLAY WIN IA:**
   - **Escenarios:** Los `casos-reales/` y `protocolos/` definirán situaciones prácticas de ATC (motivo de contacto, nivel de complejidad, objetivo operativo).
   - **Personas IA:** Las `llamadas/` y `transcripciones/` aportarán patrones reales de lenguaje, tono, emociones y objeciones/reclamos del cliente ATC.
   - **Rúbricas:** La `calidad/` definirá los criterios ponderados, comportamientos esperados y faltas críticas específicas de ATC.
   - **Coaching:** Los `protocolos/`, `faqs/` y `playbooks/` alimentarán las recomendaciones contextuales y planes de refuerzo para asesores.
   - **Evaluador:** Evaluará tanto llamadas reales como sesiones de práctica ATC contrastando la transcripción contra la rúbrica de `calidad/` y los `protocolos/` vigentes.
