# Manuales de Procesos ATC — Carga de Conocimiento

Coloca aquí los manuales operativos de cada proceso de Atención al Cliente (ATC) para que el evaluador IA cruce los pasos obligatorios del proceso con la **Pauta de Calidad ATC** (`PAUTA_CALIDAD_ATC_V01.xlsx`).

## Estructura de carpetas por proceso

| Carpeta | Escenario / Proceso en Simulador ATC |
| --- | --- |
| `facturacion/` | Facturación (ciclo, recibos, Notas de Crédito) |
| `consulta-saldo/` | Consulta de saldo / deuda y reconexión |
| `cambio-plan/` | Cambio de plan / oferta y comodato de equipos |
| `informacion-general/` | Información general y autogestión (App Mi WIN) |
| `validacion-identidad/` | Validación de identidad y token de 6 dígitos |
| `queja-reclamo/` | Queja / Reclamo y Libro de Reclamaciones |
| `suspension-temporal/` | Suspensión temporal (normativa OSIPTEL) |
| `traslado/` | Mudanza y traslado de servicio |
| `baja/` | Baja total y derivación a Fidelizaciones |

## Formatos soportados por el evaluador en vivo
- **Lectura automática en tiempo real:** archivos `.md` o `.txt` (UTF-8) colocados dentro de la carpeta del proceso correspondiente (o en la raíz de `manuales-procesos/` si aplican a todos los procesos).
- **Si tienes manuales en `.pdf` o `.docx`:** guárdalos aquí y conviértelos a `.md` (o pídelo en el chat) para que el evaluador pueda leer su contenido paso a paso al calificar la llamada.
