# Repositorio Corporativo de Conocimiento — ROLEPLAY WIN IA

## Objetivo del repositorio

Centralizar y estandarizar todo el conocimiento operativo, normativo y de calidad de **WIN** para alimentar progresivamente las cinco academias de **ROLEPLAY WIN IA Corporativo**:

- **Comercial** (`comercial`)
- **Atención al Cliente** (`atc`)
- **Fidelizaciones** (`fidelizaciones`)
- **Reclamos** (`reclamos`)
- **Atención Tecnológica** (`at`)

> **Nota de estado (RFC-0001):** Este repositorio es una infraestructura documental preparatoria. Ningún módulo productivo actual lee todavía de esta carpeta; la academia Comercial continúa operando con su base actual sin modificaciones.

---

## Estructura

```text
conocimiento/
├── README.md
├── INVENTARIO_CONOCIMIENTO.md
├── _ingesta/                  # Zona de entrada para archivos crudos antes de normalizar
├── _metadata/                 # Reservado para manifiestos, taxonomías y catálogos de versiones
├── _vectorstore/              # Reservado para índices vectoriales / embeddings futuros
├── _plantillas/               # Plantillas oficiales de ingesta documental
│   ├── plantilla-protocolo.md
│   ├── plantilla-calidad.md
│   └── plantilla-escenario.md
└── {academia}/                # comercial | atc | fidelizaciones | reclamos | at
    ├── protocolos/            # Protocolos oficiales de atención y gestión
    ├── calidad/               # Rúbricas, criterios ponderados y pautas de auditoría
    ├── llamadas/              # Referencias e índices de grabaciones reales
    ├── faqs/                  # Preguntas frecuentes y respuestas aprobadas
    ├── playbooks/             # Tarjetas de respuesta rápida y manejo de objeciones
    ├── casos-reales/          # Casos anonimizados de operación real
    ├── transcripciones/       # Transcripciones diarizadas limpias (Asesor / Cliente)
    ├── escenarios/            # Definiciones de personas y escenarios de roleplay
    └── versiones/             # Históricos y snapshots de versiones anteriores
```

---

## Convenciones

1. **Nombres de archivo:** Usar `kebab-case` en minúsculas, sin tildes ni espacios, con prefijo numérico o identificador cuando aplique (ej. `01-protocolo-validacion-identidad.md`, `criterio-desescalamiento.md`).
2. **Idioma:** Todo el contenido operativo, ejemplos y respuestas aprobadas deben redactarse en **español peruano neutro**, coherente con la operación de WIN.
3. **Trazabilidad:** Todo documento debe declarar su **Área**, **Versión** y **Fecha** en la cabecera usando las plantillas de `_plantillas/`.
4. **Cero datos sensibles:** Las transcripciones y casos reales en `transcripciones/`, `llamadas/` y `casos-reales/` deben estar anonimizados (sin DNI, teléfonos, direcciones exactas ni datos bancarios reales).

---

## Versionado

- Se utiliza versionado semántico simple (`v1.0`, `v1.1`, `v2.0`) en la cabecera de cada archivo.
- Cuando un protocolo o criterio de calidad cambia, la versión anterior se archiva en `{academia}/versiones/` indicando la fecha de reemplazo (`YYYY-MM-DD`).
- Los documentos vigentes permanecen en su carpeta principal (`protocolos/`, `calidad/`, etc.).

---

## Formato recomendado

- **Markdown (`.md`)** con codificación **UTF-8** para protocolos, pautas de calidad, FAQs, playbooks y escenarios.
- Para transcripciones diarizadas, usar una intervención por línea con prefijo explícito `Asesor:` y `Cliente:`.
- Evitar PDFs escaneados o imágenes sin texto en las carpetas productivas de conocimiento; si llegan documentos en otro formato, depositarlos temporalmente en `_ingesta/` para su conversión a Markdown.

---

## Proceso de carga futura

1. **Recepción:** Colocar el material fuente en `conocimiento/_ingesta/`.
2. **Normalización:** Convertir y estructurar usando la plantilla correspondiente en `conocimiento/_plantillas/`.
3. **Revisión de Calidad:** Validar vigencia y exactitud con el responsable de Calidad/Supervisión del área.
4. **Publicación:** Mover el archivo validado a `conocimiento/{academia}/{subcarpeta}/`.
5. **Registro:** Actualizar los conteos en `conocimiento/INVENTARIO_CONOCIMIENTO.md`.
6. **Indexación (Fases futuras):** Ejecutar el pipeline de vectorización hacia `_metadata/` y `_vectorstore/`.
