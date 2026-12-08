MANUAL OPERATIVO — SOPORTE TÉCNICO PRIMERA LÍNEA ATC HUAWEI VOZ (PR.ATCVOZ.018)
Canal: ATC VOZ · Rol: Asesor de atención al cliente (Primera línea)
APERTURA DE LA ATENCIÓN
Paso 1. Saludo y presentación
Speech:
“Buenos(as) días/tardes/noches, ¡bienvenido a WIN! Te saluda (Nombre del asesor), ¿con quién tengo el gusto de conversar?”
El asesor continúa con el Paso 2.
Paso 2. Solicitar datos del cliente
El asesor deberá solicitar al cliente la información necesaria para verificar y actualizar sus datos en el sistema CRM Experiencia, asegurando la correcta identificación del titular del servicio:
Nombres y Apellidos
Documento de identidad
Teléfono de referencia
Correo electrónico registrado al momento de contratar el servicio.
Speech:
“¡Gracias (Nombre del cliente)! Para continuar, por favor confírmame si el número de documento en consulta es (indicar). ¿Correcto?”
¿El documento de identidad figura en el sistema?
Si NO figura en el sistema:
Si el documento de identidad en consulta NO se encuentra en el sistema, informar al cliente y tipificar de la siguiente manera:
MEDIO: AtípicoTIPO: InformativoMOTIVO: Vicio / Sin consulta / Insulto
Cierre de la atención — recomendación sobre redes Wi-Fi:
“Antes de finalizar, quiero comentarte algunas consideraciones importantes sobre las redes Wi-Fi, (Nombre del cliente):Red 2.4 GHz:• Por la tecnología de esta banda, la velocidad máxima que se alcanza es de aproximadamente 50 a 60 Mbps, independientemente del plan contratado.• Te recomendamos realizar la prueba de velocidad a una distancia máxima de 2 metros del router.Red 5 GHz:• En equipos de gama media, la velocidad máxima es de aproximadamente 300 Mbps.• En equipos de gama premium, la velocidad máxima es de aproximadamente 600 Mbps.”
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si SÍ figura en el sistema: el asesor continúa con el Paso 3.
Paso 3. Validar motivo de contacto
El asesor deberá confirmar con el cliente el motivo de la llamada/atención. Esta validación permite orientar adecuadamente las acciones de soporte y garantizar la trazabilidad del caso en los sistemas de registro.
Si es cliente preferente:
Speech:
“¡De acuerdo, (nombre del cliente)! Es un gusto poder atenderte. Cuéntame, ¿cómo te puedo ayudar el día de hoy?”
Si es cliente Elite:
Speech:
“¡Nos alegra darte la bienvenida al canal de atención especializada de WIN! Cuéntame, ¿cómo te puedo ayudar el día de hoy?”
Speech para solicitar tiempo en espera:
Utiliza este speech en los momentos en los que hagas validaciones para solicitar tiempo en espera al asesor.
Speech sugerido:
“(Nombre) [apellido], permítame unos minutos en espera mientras realizo unas validaciones en su servicio y verifico la información necesaria para brindarle una solución correcta.”
El asesor continúa con el Paso 4.
DIAGNÓSTICO INICIAL
Paso 4. Verificar la VLAN
El asesor deberá validar la VLAN asignada al cliente en el sistema CRM Experiencia, siguiendo los pasos descritos a continuación:
Ingresar a la sección Información del cliente.
Dentro del apartado Información de la ONT, seleccionar la opción Consultar datos de la ONT y esperar la carga de la información.
Verificar la VLAN registrada, confirmando que corresponda al servicio contratado.
Se mostrarán las VLANs (plan residencial, plan gamer antiguo, plan gamer nuevo):
VLAN 10: Residencial
VLAN 30: Gamer
VLAN 90: Gamer
Si es Plan Gamer (VLAN 30 o 90): registrar ticket Plan Gamer.
Importante: los escenarios de Masivo o LOS ROJO de los clientes Gamer serán atendidos únicamente por el equipo de segunda línea.
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: Planes Gamer
Motivo: Transferencia no concretada
Conexión: Alámbrica
Realizar transferencia con AT GAMER:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si es Plan Residencial (VLAN 10): el asesor continúa con el Paso 5.
Paso 5. Verificar el estado del servicio
El asesor debe dirigirse al módulo de Contactos en el CRM Experiencia e ingresar el número de documento del cliente. Una vez cargada la información del cliente, hacer clic en el código de pedido para abrir la vista extendida, donde se desplegará una lista. Dentro de la sección “Información de la ONT”, seleccionar el botón “Consultar datos de la ONT” y revisar, dentro de la subsección Información Técnica, los valores del Estado de Red y Estado de ONT.
Si figura Active + Online: el asesor continúa con el Paso 6.
Si figura Inactive - Offline:
No requiere validación en NCE. Usar la lupa en CRM para corroborar el motivo (deuda, suspensión temporal, baja, etc.). Continuar según el motivo identificado (fuera del alcance de este proceso de soporte técnico).
Importante: la normativa no define tipificación ni cierre para este escenario, porque queda fuera del alcance de este proceso.
Con esto termina este proceso de soporte técnico.
Si figura “Sin registro en NCE”:
Pedir la SN al cliente.
Que no apague la ONT en un plazo de 24 horas.
Tipificar:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: Los verde - perdida total - actualizar matricula
Contingencia: en caso el cliente no pudiera brindar la SN por diferentes motivos:
Acceder a Router desde dispositivo conectado. Solicitar al cliente que desde un equipo conectado a su router siga los siguientes pasos:
Ingrese a un navegador.
Coloque en la barra de direcciones las siguientes IP: 192.168.18.1 / 192.168.1.1 / 192.168.100.1
Usuario: Epuser. Contraseña: userEp ó WINuser
SN en Device Information. Para encontrar la SN seguir los siguientes pasos:
Ingresar a System Information.
Ingresar a la opción Device.
Solicitar al cliente que nos dicte la SN que figura.
Las SN de los routers de Win comienzan con: 48575443XXXXXXXX
Importante: la normativa no indica qué sigue después de este escenario; se enlaza con el cierre de la atención.
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si figura Active-Offline: identificar el tipo de luces. Consultar o solicitar al cliente qué luces emite el router:
Luz roja (física, en el propio router): el asesor continúa con el Paso 6.
Luz verde (física, en el propio router): el asesor continúa con el Paso 6.
Sin luces (física, en el propio router): seguir el sub-flujo siguiente.
Sub-flujo: router sin luces
El asesor de ATC deberá validar que el router (ONT) se encuentre correctamente encendido en conjunto con el cliente.
Verificar el botón ON/OFF: confirmar con el cliente que el botón de encendido esté presionado.
Si el problema se soluciona: tipificar como el inconveniente reportado:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: Sin luces - Perdida total-ONT desenchufada
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el equipo sigue sin encender: descartar fallas eléctricas en la ONT. Validar conexión eléctrica: confirmar que el equipo esté correctamente enchufado. Solicitar al cliente realizar pruebas con otro tomacorriente o verificar si hay interrupciones de energía en su domicilio.
Si el equipo funciona correctamente: tipificar:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: Sin luces - Perdida total-ONT desenchufada
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el equipo sigue sin encender tras estas validaciones: generar el cambio de ONT.
Crear ticket para VT — verificar zona y agendar (cambio de router):
Verificar zona (privilegiada/roja) y tipo de vivienda antes de registrar el ticket. Descarte en CRM de distrito y tipo de vivienda, para determinar si el servicio está en zona privilegiada o zona roja.
Horarios Zonas Privilegiadas:
La Molina (8 AM - 6 PM)
Magdalena del Mar (8 AM - 6 PM)
Pueblo Libre (8 AM - 6 PM)
San Miguel (8 AM - 6 PM)
Jesús María (8 AM - 5 PM)
Lince (8 AM - 5 PM)
Surquillo (8 AM - 5 PM)
Santiago de Surco (8 AM - 5 PM)
San Isidro (8 AM - 6 PM)
San Borja (8 AM - 5 PM)
Barranco (8 AM - 6 PM)
Miraflores (8 AM - 5 PM)
Zonas Rojas:
Mirones Bajos, Cercado (máx 5 PM)
Alto Perú, Chorrillos (máx 5 PM)
José Boterin, Callao (máx 3 PM)
La Perla, Callao (máx 5 PM)
A.H Todos Unidos, Callao (máx 4 PM)
Baquijano, Callao (máx 5 PM)
Ramón Castilla, Callao (máx 4 PM)
A.H Arriba Perú, SJL (máx 6 PM)
Huascar, SJL (máx 3 PM)
Jr. Antonio Raimondi, Barrios Altos, Gamarra, La Victoria (máx 5 PM)
Unidad Vecinal Matute, La Victoria (máx 5 PM)
Av. Carcamo, Cercado (máx 5 PM)
Pamplona Baja, SJL (máx 5 PM)
Pamplona Alta, SJM (máx 3 PM)
Importante: la zona privilegiada / zona roja es información exclusiva para el descarte interno del asesor. En ningún momento debe comunicarse este dato al cliente.
Restricción de agendamiento: estos tickets solo pueden programarse dentro de un rango de 3 días, incluyendo la fecha de la llamada (ej.: si el cliente llama hoy, se agenda para hoy, mañana o pasado mañana). No se permite agendar a una semana.
Informar al cliente sobre el agendamiento para que el personal técnico se acerque.
Registrar ticket de cambio de router — sin luces:
En el sistema CRM Experiencia bandeja “Contactos” y en la ventana de “Información del cliente”, se podrá identificar la clasificación considerando lo siguiente:
Cliente Elite: figura la etiqueta “Cliente ELITE”.
Cliente Regular: no figura la etiqueta “Cliente ELITE”.
Cliente Regular con ticket: no figura la etiqueta “Cliente ELITE”. Adicionalmente, estos clientes deben contar con algún ticket VT o AT en los últimos 30 días. Para validar ello, se debe dar clic en el ícono de tickets que se encuentra al costado de la búsqueda del cliente en la ventana “Registro de llamada recibida” del módulo “Contactos” y se debe corroborar la fecha del último ticket generado.
Costos:
Cliente Elite: S/ 1.00
Cliente Regular: S/ 220.00
Cliente Regular con ticket: S/ 110.00
Plazo: 24 horas.
Si el cliente no acepta: tipificar informativo:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: Sin luces - Perdida total-ONT desenchufada
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el cliente acepta: efectuar lectura de contrato y programar la visita:
Ingresar al sistema CRM Experiencia en el módulo “Contactos” dentro de la ventana “Registro de llamada recibida” y buscar la opción “Escalar”, se deberá generar el ticket según el tipo de solicitud y clasificación del cliente (Elite, Regular o Regular con tickets):
Canal: Soporte tecnológico
Tipo: Visita técnica
Motivo:
“Cliente Elite”: Cambio de ONT 1 sol
“Cliente Regular”: Cambio de ONT
“Cliente Regular con tickets”: Cambio de ONT 50%
Observaciones:
|Cód. de pedido||Nombre del contacto||Dirección||Distrito||Provincia||Referencia||Teléfono de referencia|
Una vez confirmada la solicitud, hacer clic en la opción “Guardar”.
Validación de identidad con clave secreta:
Al hacer clic en el botón Guardar, se abrirá una ventana que permitirá al asesor seleccionar el método de envío de la clave secreta. Las opciones que el cliente puede escoger son las siguientes:
Correo electrónico: al correo del cliente registrado en el sistema.
Mensaje de texto (SMS): al número principal del cliente o a un número adicional registrado.
Se debe hacer seguimiento y orientar al cliente para que este pueda brindar la clave secreta a la brevedad, puesto que solo se cuenta con un tiempo límite de 90 segundos. De lo contrario, se deberá realizar el proceso nuevamente. Asimismo, se dispondrá de 3 intentos como máximo para ingresar la clave secreta.
Speech:
“Ahora, procederemos con la validación de identidad. Como medida de seguridad, enviaremos un código de verificación único al teléfono o correo electrónico del titular. Dispones de 3 intentos para brindarnos el código. Para iniciar esta validación, necesitamos que tengas el teléfono y correo a la mano. ¿Lo tienes?”
Si dice que no:
“Lamentablemente, no podremos proceder con tu solicitud en este momento. Vuelve a comunicarte con nosotros cuando dispongas de estos dispositivos.”
Importante: la normativa no define qué sigue después de este speech; se enlaza con el cierre de la atención.
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si dice que sí:
“¿Te gustaría que te envíe el código por SMS o por correo electrónico?De acuerdo, en unos minutos te llegará un código de 6 dígitos a tu (número/correo) registrado. Apenas lo recibas, por favor compártemelo para continuar con tu solicitud.”
Luego de haber seleccionado el método de envío, hacer clic en el botón Enviar. Acto seguido, el asesor visualizará en la pantalla un pop up “Clave Secreta” en dónde deberá completar la clave secreta de 6 dígitos (los dos primeros dígitos ya vienen por default).
El cliente debe confirmar la recepción de la clave al medio por el cual se hizo el envío:
Si eligió envío por correo electrónico, debe revisar sus bandejas de entrada, incluyendo SPAM, para encontrar la clave secreta.
Si eligió envío por SMS, debe revisar su bandeja de mensajes recibidos, para encontrar la clave secreta.
Luego de haber revisado la bandeja de entrada o mensajes de texto recibidos, el cliente debe brindar la clave secreta al asesor, con el objetivo de completar la validación. El asesor, en la pantalla de la transacción realizada, completa en el pop up “Clave secreta” los 4 dígitos pendientes de la clave brindada por el cliente.
Si la clave secreta no es correcta y no se superó el máximo de intentos:
El asesor deberá informar al cliente que la clave secreta brindada no ha pasado la validación del sistema, así también debe indicar al cliente que revise bien el código y se lo brinde nuevamente.
Si el cliente brinda un código incorrecto:
“(Nombre del cliente), el código que me indicas no coincide. Por favor, ¿podrías revisar nuevamente el código? Repito el que me dictaste es el: XXXXXX.”
Si el cliente desea cambiar el medio de envío: el asesor deberá cerrar la ventana y retornar a la elección de la modalidad de envío.
Si el cliente no desea cambiar el medio de envío: el cliente debe brindar la clave secreta al asesor, con el objetivo de completar la validación.
Si la clave secreta no es correcta y se superó el máximo de intentos (fuera del tiempo límite):
Se mostrará de forma automática un mensaje emergente indicando que el tiempo para completar la operación ha sido agotado. Si se desea enviar una nueva clave secreta se deberá iniciar nuevamente el proceso.
Si la clave secreta no es correcta y se superó el máximo de intentos (dentro del tiempo límite):
Si el asesor aún se encuentra dentro del tiempo de envío para ingresar la clave, seleccionar el botón Reenviar dentro del pop up. Este botón se mostrará solo cuando el tiempo haya culminado o se terminen los 3 intentos máximos para ingresar la clave secreta. Cabe precisar que solo se podrán generar 2 token de clave secreta (cada uno con 3 intentos).
“(Nombre del cliente), lamentablemente el código ingresado no coincide y ya alcanzamos el número máximo de intentos. En este caso, será necesario que te comuniques nuevamente en 24 horas para atender tu solicitud nuevamente.”
Importante: al final de este bloque la normativa trae una referencia heredada de una versión anterior (apunta al inicio de la fase de tipo de falla) que no corresponde a este punto del proceso; se enlaza con el cierre de la atención.
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si la clave secreta es correcta:
“¡Perfecto, (nombre del cliente)! El código es correcto. Continuemos.”
Se cerrará la ventana y se mostrará un mensaje emergente indicando el éxito de la operación. Ej. Se procedió con el cambio de plan. Este mensaje es un indicador de que se va a proceder a generar la tipificación por la operación realizada.
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Paso 6. Descartar avería masiva o mantenimiento preventivo
Descarte en Excel en línea (actualizado por operación): buscar nodo y CTO (cabecera SN-OLT-CTO).
Excel de descarte de masivos: https://docs.google.com/spreadsheets/d/1ixMtH3Ky-YBFDDl6s0QRZ56ywkQiR4SJwq3l0uhznmA/htmlview?gid=0#gid=0
El asesor también debe consultar directamente al cliente qué LOS emite el router.
¿Cuál es el resultado?
Si el cliente tiene falla masiva — registrar falla masiva o mantenimiento preventivo:
Emplear speeches correspondientes, tipificar según tipo de masivo (falla total o parcial), usando la plantilla de registro de falla masiva ANTES de tipificar.
Importante:
NO debes indicarle al cliente en NINGÚN momento que es parte de un incidente masivo o mantenimiento preventivo.
Aplicar speech PREVIA CONFIRMACIÓN DEL SUPERVISOR.
Para incidentes masivos de Internet — sin mención de la regulación OSIPTEL:
Speech:
“Lamentamos las molestias ocasionadas. Actualmente, los inconvenientes que estás presentando se deben a factores externos a WIN. Sin embargo, nuestros técnicos especializados ya están revisando todo a detalle y están trabajando para solucionarlo lo más pronto posible.”
Con mención de la regulación OSIPTEL:
Speech:
“Entiendo completamente tu malestar y lamento sinceramente los inconvenientes que esto pueda estar generando. En WIN, nos importa muchísimo tu experiencia, por eso estamos dando seguimiento prioritario para resolver esta situación lo antes posible. Si bien la afectación proviene de causas externas a nuestra red, queremos asegurarte que evaluaremos la posibilidad de compensarte por las molestias ocasionadas.”
Plantilla de registro de falla masiva (completar ANTES de tipificar):
|Escenario| FALLA MASIVA/MANTENIMIENTO|NODO||LUCES VERDES| SI/NO|LOS ROJO| SI/NO
Tipificación según tipo de masivo:
Falla masiva total:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: Masivo caída total
Falla masiva parcial:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: Masivo Intermitencia - lentitud
Cierre de la atención — recomendación sobre redes Wi-Fi:
“Antes de finalizar, quiero comentarte algunas consideraciones importantes sobre las redes Wi-Fi, (Nombre del cliente):Red 2.4 GHz:• Por la tecnología de esta banda, la velocidad máxima que se alcanza es de aproximadamente 50 a 60 Mbps, independientemente del plan contratado.• Te recomendamos realizar la prueba de velocidad a una distancia máxima de 2 metros del router.Red 5 GHz:• En equipos de gama media, la velocidad máxima es de aproximadamente 300 Mbps.• En equipos de gama premium, la velocidad máxima es de aproximadamente 600 Mbps.”
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el cliente tiene LOS rojo y no hay falla masiva — informar y descartar zona:
Informar al cliente el agendamiento según el speech establecido.
Speech:
“(Nombre del cliente), he identificado un inconveniente con (indicar), por lo que voy a escalar tu caso con el área especializada.Te comento que podría ser necesario realizar una visita técnica a tu domicilio, por eso vamos a agendarla de forma tentativa. ¿Te parece?No te preocupes que te avisaremos por correo, SMS o llamada si la visita será necesaria o no. Por favor, te pedimos que estés atento(a) a nuestras comunicaciones.”
Descarte en CRM de distrito y tipo de vivienda, para determinar si el servicio está en zona privilegiada o zona roja.
Horarios Zonas Privilegiadas:
La Molina (8 AM - 6 PM)
Magdalena del Mar (8 AM - 6 PM)
Pueblo Libre (8 AM - 6 PM)
San Miguel (8 AM - 6 PM)
Jesús María (8 AM - 5 PM)
Lince (8 AM - 5 PM)
Surquillo (8 AM - 5 PM)
Santiago de Surco (8 AM - 5 PM)
San Isidro (8 AM - 6 PM)
San Borja (8 AM - 5 PM)
Barranco (8 AM - 6 PM)
Miraflores (8 AM - 5 PM)
Zonas Rojas:
Mirones Bajos, Cercado (máx 5 PM)
Alto Perú, Chorrillos (máx 5 PM)
José Boterin, Callao (máx 3 PM)
La Perla, Callao (máx 5 PM)
A.H Todos Unidos, Callao (máx 4 PM)
Baquijano, Callao (máx 5 PM)
Ramón Castilla, Callao (máx 4 PM)
A.H Arriba Perú, SJL (máx 6 PM)
Huascar, SJL (máx 3 PM)
Jr. Antonio Raimondi, Barrios Altos, Gamarra, La Victoria (máx 5 PM)
Unidad Vecinal Matute, La Victoria (máx 5 PM)
Av. Carcamo, Cercado (máx 5 PM)
Pamplona Baja, SJL (máx 5 PM)
Pamplona Alta, SJM (máx 3 PM)
Importante: la zona privilegiada / zona roja es información exclusiva para el descarte interno del asesor. En ningún momento debe comunicarse este dato al cliente.
Registrar ticket de visita técnica (LOS rojo):
En el CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos. Luego, completar los siguientes campos dependiendo de la casuística:
Canal = Soporte tecnológico
Tipo = Visita técnica
Motivo = LOS rojo
Conexión = Alámbrica
Completar teléfono de referencia, teléfono de último contacto (número desde el cual se comunica el cliente) y referencia del domicilio. En “Información de derivación”: usar la plantilla específica de este escenario:
|Escenario| LOS EN ROJO|Dirección||Referencia||Número telefónico principal||Número telefónico adicional||Observación| Detalles o por menores del caso o si el cliente detalla horario específico.
Para LOS ROJO:
Speech:
“(Nombre del cliente), he identificado un inconveniente con (indicar), por lo que voy a escalar tu caso con el área especializada. Te comento que podría ser necesario realizar una visita técnica a tu domicilio, por eso vamos a agendarla de forma tentativa. ¿Te parece?No te preocupes que te avisaremos por correo, SMS o llamada si la visita será necesaria o no. Por favor, te pedimos que estés atento(a) a nuestras comunicaciones.”
Agendar la visita y cerrar (LOS rojo):
Consultar o informar al cliente sobre la fecha y tramo de horario para efectuar la visita, según los speech de edificio/condominio – zona privilegiada – zona roja.
Si reside en un edificio:
Speech:
“¿Cuál es el horario permitido en tu edificio para realizar trabajos técnicos?”
[Luego de la respuesta del cliente]
“Perfecto. La fecha más próxima disponible es el [Indicar fecha] entre las xx:xx y xx:xx. ¿Estás de acuerdo?”
Si reside en un distrito con restricciones:
Speech:
“Según las normativas del distrito donde te encuentras, podemos realizar la visita técnica entre las xx:xx y xx:xx. La fecha más próxima disponible es el [Indicar fecha]. ¿Estás de acuerdo?”
Si reside en una zona roja:
Speech:
“La fecha más próxima disponible es el [Indicar fecha] entre las xx:xx y xx:xx. ¿Estás de acuerdo?”
Restricción de agendamiento: estos tickets solo pueden programarse dentro de un rango de 3 días, incluyendo la fecha de la llamada (ej.: si el cliente llama hoy, se agenda para hoy, mañana o pasado mañana). No se permite agendar a una semana.
Seleccionar el tramo horario considerando el descarte de zona hecho al inicio de esta ruta (la normativa cita aquí otra actividad que no corresponde; el descarte de zona de este escenario es el realizado arriba).
Asimismo, al enviar un ticket de VT, se registrará una tipificación de forma automática en el “Histórico de Llamadas”. En esta tipificación se incluye el código ID de atención y el número de ticket generado. Por otro lado, en caso de presentar inconvenientes para el agendamiento, reportarlo con el supervisor.
Una vez agendada la visita:
Speech:
“¡Perfecto, (Nombre del cliente)! Tu visita técnica preventiva ha sido agendada para el [Indicar fecha] entre las xx:xx y xx:xx.Si la visita no fuera necesaria, te enviaremos un correo con todos los detalles.En caso sí sea necesaria, te lo confirmaremos, y recuerda que debe haber una persona mayor de edad con su DNI para recibir a nuestro técnico. Tu código de solicitud es el [Indicar ID de CRM].”
Informar al cliente que la visita quedó agendada, indicando el código de ticket.
Cierre de la atención — recomendación sobre redes Wi-Fi:
“Antes de finalizar, quiero comentarte algunas consideraciones importantes sobre las redes Wi-Fi, (Nombre del cliente):Red 2.4 GHz:• Por la tecnología de esta banda, la velocidad máxima que se alcanza es de aproximadamente 50 a 60 Mbps, independientemente del plan contratado.• Te recomendamos realizar la prueba de velocidad a una distancia máxima de 2 metros del router.Red 5 GHz:• En equipos de gama media, la velocidad máxima es de aproximadamente 300 Mbps.• En equipos de gama premium, la velocidad máxima es de aproximadamente 600 Mbps.”
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el cliente NO tiene falla masiva y NO tiene LOS rojo: el asesor continúa con el Paso 7.
VALIDACIÓN DEL ROUTER
Paso 7. Verificar la marca del router
El asesor verifica la marca del router en CRM Experiencia → botón “Consultar datos de la ONT”.
Si es router ZTE: derivar a la guía interactiva de soporte técnico de primera línea de ZTE, ingresando directamente al paso de validación de IP en CRM Experiencia de dicha guía (no desde el inicio), ya que los pasos previos (recepción, diagnóstico inicial, LOS) ya fueron cubiertos en este descarte.
Con esto termina este proceso para routers ZTE.
Si es router Huawei: el asesor continúa con el Paso 8.
Paso 8. Verificar el modelo del router (si es Huawei)
El asesor solicita al cliente foto o lectura del sticker ubicado en la parte inferior del router.
Si el modelo es vigente (EG8145V5 o HG8145X6-10): el asesor continúa con el Paso 9.
Si el modelo es descontinuado (HG8245H, HG8546M, HS8546V5): ofrecer mejora.
El asesor deberá ofrecer al cliente una mejora tecnológica, guiándose por el siguiente speech:
Speech:
“(Nombre del cliente), te comento que hemos renovado nuestros routers. En este caso, podemos ofrecerte el cambio de tu equipo sin costo alguno, para reducir la posibilidad de futuros inconvenientes con tu servicio. Si estás de acuerdo, podrías recibir tu nuevo router en un máximo de X días hábiles. ¿Qué te parece?”
Si el cliente NO acepta el cambio de router: el asesor continúa con el Paso 9.
Si el cliente acepta el cambio de router:
Verificar zona y agendar (cambio de router):
Verificar zona (privilegiada/roja) y tipo de vivienda antes de registrar el ticket. Descarte en CRM de distrito y tipo de vivienda, para determinar si el servicio está en zona privilegiada o zona roja.
Horarios Zonas Privilegiadas:
La Molina (8 AM - 6 PM)
Magdalena del Mar (8 AM - 6 PM)
Pueblo Libre (8 AM - 6 PM)
San Miguel (8 AM - 6 PM)
Jesús María (8 AM - 5 PM)
Lince (8 AM - 5 PM)
Surquillo (8 AM - 5 PM)
Santiago de Surco (8 AM - 5 PM)
San Isidro (8 AM - 6 PM)
San Borja (8 AM - 5 PM)
Barranco (8 AM - 6 PM)
Miraflores (8 AM - 5 PM)
Zonas Rojas:
Mirones Bajos, Cercado (máx 5 PM)
Alto Perú, Chorrillos (máx 5 PM)
José Boterin, Callao (máx 3 PM)
La Perla, Callao (máx 5 PM)
A.H Todos Unidos, Callao (máx 4 PM)
Baquijano, Callao (máx 5 PM)
Ramón Castilla, Callao (máx 4 PM)
A.H Arriba Perú, SJL (máx 6 PM)
Huascar, SJL (máx 3 PM)
Jr. Antonio Raimondi, Barrios Altos, Gamarra, La Victoria (máx 5 PM)
Unidad Vecinal Matute, La Victoria (máx 5 PM)
Av. Carcamo, Cercado (máx 5 PM)
Pamplona Baja, SJL (máx 5 PM)
Pamplona Alta, SJM (máx 3 PM)
Importante: la zona privilegiada / zona roja es información exclusiva para el descarte interno del asesor. En ningún momento debe comunicarse este dato al cliente.
Restricción de agendamiento: estos tickets solo pueden programarse dentro de un rango de 3 días, incluyendo la fecha de la llamada (ej.: si el cliente llama hoy, se agenda para hoy, mañana o pasado mañana). No se permite agendar a una semana.
Informar al cliente sobre el agendamiento para que el personal técnico se acerque.
Registrar el ticket de cambio de router:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida” hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: Mejora tecnológica
Motivo: Cambio de router
Conexión: Alámbrica
Completar teléfono de referencia, teléfono de último contacto y referencia de domicilio. Importante: el teléfono de último contacto NO se pregunta al cliente; el asesor lo obtiene directamente del sistema InConcert.
Completar la plantilla correspondiente al escenario “cambio de router”:
Plantilla:
|Tipo de conexión| Alámbrica|Nombre del contacto||Dirección||Distrito||Provincia||Referencia||Teléfono de referencia||Mesh conectado a ONT| SI/NO|Observación| COSTO CERO - CAMBIO DE ONT POR ANTIGÜEDAD
Programar la visita:
Clic en “Guardar y subir adjuntos” → se abre la ventana “Programación de visita técnica”. Seleccionar fecha y tramo horario, aplicando el speech correspondiente (edificio/condominio, zona privilegiada o zona roja) y respetando los horarios restringidos de esas zonas. Clic en Guardar. Informar al cliente con el speech de agendamiento de visita.
Con esto termina la atención.
Paso 9. Validar la IP en CRM Experiencia
El asesor deberá ingresar al CRM Experiencia, dirigirse a la sección “Información al Cliente”, seleccionar el campo “Información de ONT” y verificar si en el campo “IP acceso al router” se muestra la IP del cliente.
Si figura la IP: el asesor continúa con el Paso 12.
Si no figura la IP: el asesor continúa con el Paso 10.
Paso 10. Validar la IP en Smart Wifi
Verificar la IP en la app Smart Wifi:
Copiar el SN/MAC del equipo, el cuál se puede obtener en CRM Experiencia.
Ingresar a la plataforma Smart WiFi.
Buscar por número de serie (SN) e ingresar a la sección KPI View.
Dirigirse a la pestaña Topology y hacer clic sobre el gráfico del router.
Hacer clic en el botón “Internet WAN Port Information”.
Ubicar el campo “IPv4 address” y seleccionar el icono del ojo adjunto para mostrar la dirección IP.
¿Figura la IP?
Si figura la IP: el asesor continúa con el Paso 12.
Si no figura la IP: el asesor continúa con el Paso 11.
Paso 11. Enviar VAS
El asesor deberá ir a la sección Información de la ONT, dentro del módulo de Contactos en CRM Experiencia, y ubicar el botón rojo Aplicar VAS a la ONT y seguir los siguientes pasos:
Seleccionar la opción VAS - Residencial. Importante: Enviar el VAS solo una vez.
Solicitar al cliente que verifique si las luces del equipo se encienden correctamente.
Si no se valida el reinicio del router: aplicar VAS Gamer
Aplicar un VAS Gamer.
A continuación, volver a aplicar un VAS Residencial.
Solicitar nuevamente al cliente que verifique el encendido correcto de las luces del equipo.
¿Figura la IP?
Si figura la IP en CRM Experiencia: el asesor continúa con el Paso 12.
Si no figura la IP en CRM Experiencia — generar ticket a Atención Tecnológica (sin IP):
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: LOS verde
Motivo: Pérdida total/Intermitencia/Lentitud/No llega el ancho de banda
Conexión: Alámbrica
Información de derivación (plantilla):
Cliente no tiene IP|Teléfonos de contacto| (teléfono de referencia y teléfono de último contacto)
Guardar.
Realizar transferencia con AT:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
PRUEBAS DE CONECTIVIDAD
Paso 12. Realizar descarte de Ping
El asesor puede realizar el descarte por 2 vías, a su elección (indistinto): la propia página de acceso del router/ONT, o comando CMD. Sin importar la vía elegida, el flujo posterior es el mismo. El asesor deberá seguir los siguientes pasos para validar el PING:
Realizar ping en la ONT del cliente:
Ingresar a la ONT.
Seleccionar la opción de configuración (ícono de tuerca).
Navegar a Maintenance > Diagnostic > Maintenance.
En los campos de Ping Test, seleccionar el botón Start para iniciar la prueba.
Realizar ping con CMD en conjunto con el cliente:
Indicar al cliente con su ordenador pueda realizar los siguientes pasos.
Abrir el Símbolo del sistema (CMD): Presionar Windows + R, escribir cmd y presionar Enter.
Escribir el comando ping seguido de la dirección IP o nombre del dominio a probar.
Presionar Enter para ejecutar el comando.
Revisar los resultados que indicarán el tiempo de respuesta y el porcentaje de pérdida de paquetes.
Verificar el porcentaje de pérdida de paquetes en la prueba realizada para determinar si existe una interrupción o degradación del servicio.
¿Existe pérdida de paquetes?
NO (igual al 0%): el asesor continúa con el Paso 13.
SÍ (mayor al 1%) — enviar VAS:
El asesor deberá ir a la sección Información de la ONT, dentro del módulo de Contactos en CRM Experiencia, y ubicar el botón rojo Aplicar VAS a la ONT y seguir los siguientes pasos:
Seleccionar la opción VAS - Residencial. Importante: Enviar el VAS solo una vez.
Solicitar al cliente que verifique si las luces del equipo se encienden correctamente.
Si no se valida el reinicio del router: aplicar VAS Gamer
Aplicar un VAS Gamer.
A continuación, volver a aplicar un VAS Residencial.
Solicitar nuevamente al cliente que verifique el encendido correcto de las luces del equipo.
Si el problema PERSISTE: el asesor continúa con el Paso 13.
Si el problema SE SOLUCIONA — validar si el servicio Fonowin se encuentra contratado:
El asesor debe verificar en el CRM Experiencia si el cliente tiene contratado el servicio de Fono Win (telefonía fija):
Ingresar al pedido del cliente.
Revisar la sección de productos contratados o detalle del servicio.
Confirmar con el cliente si hace uso del servicio de telefonía fija.
Si NO cuenta con Fonowin contratado:
En CRM Experiencia, ubicar el panel “Registro de llamada recibida” dentro del módulo Contactos. Proceder con la tipificación según la casuística presentada:
MEDIO: EquipoTIPO: InformativoMOTIVO: Fono Win/Características
Cierre de la atención — recomendación sobre redes Wi-Fi:
“Antes de finalizar, quiero comentarte algunas consideraciones importantes sobre las redes Wi-Fi, (Nombre del cliente):Red 2.4 GHz:• Por la tecnología de esta banda, la velocidad máxima que se alcanza es de aproximadamente 50 a 60 Mbps, independientemente del plan contratado.• Te recomendamos realizar la prueba de velocidad a una distancia máxima de 2 metros del router.Red 5 GHz:• En equipos de gama media, la velocidad máxima es de aproximadamente 300 Mbps.• En equipos de gama premium, la velocidad máxima es de aproximadamente 600 Mbps.”
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si SÍ cuenta con Fonowin contratado:
Preguntar al cliente si puede realizar o recibir llamadas:
Si funciona correctamente:
En CRM Experiencia, ubicar el panel “Registro de llamada recibida” dentro del módulo Contactos. Proceder con la tipificación según la casuística presentada:
MEDIO: EquipoTIPO: InformativoMOTIVO: Fono Win/Características
Cierre de la atención — recomendación sobre redes Wi-Fi:
“Antes de finalizar, quiero comentarte algunas consideraciones importantes sobre las redes Wi-Fi, (Nombre del cliente):Red 2.4 GHz:• Por la tecnología de esta banda, la velocidad máxima que se alcanza es de aproximadamente 50 a 60 Mbps, independientemente del plan contratado.• Te recomendamos realizar la prueba de velocidad a una distancia máxima de 2 metros del router.Red 5 GHz:• En equipos de gama media, la velocidad máxima es de aproximadamente 300 Mbps.• En equipos de gama premium, la velocidad máxima es de aproximadamente 600 Mbps.”
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si presenta inconvenientes:
Registrar ticket.
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: SVA
Motivo: Fonowin
Conexión: Alámbrica
Plantilla:
|Cód. de pedido||Motivo del problema| Colocar si el problema es con el FonoWin o App.
Realizar transferencia con AT:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Paso 13. Validar plan asignado y velocidad contratada
El asesor contrasta el plan contratado (sección de productos/servicios contratados) versus la velocidad asignada (sección “Información de la ONT”).
Si la velocidad es correcta (igual o superior al plan contratado): el asesor continúa con el Paso 14.
Si la velocidad asignada es INFERIOR al plan contratado:
Cuando se identifique el incumplimiento del plan, el asesor debe enviar un correo al área de BO reportando el caso junto con el código de pedido del cliente afectado.
Asesor Elite: reporte directo a Back Office.
Asesor Preferente: correo al supervisor en turno reportando el caso.
En ambos casos, tipificar:
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: Ancho de banda – Corregir velocidad de plan
Finalizar caso.
Cierre de la atención — recomendación sobre redes Wi-Fi:
“Antes de finalizar, quiero comentarte algunas consideraciones importantes sobre las redes Wi-Fi, (Nombre del cliente):Red 2.4 GHz:• Por la tecnología de esta banda, la velocidad máxima que se alcanza es de aproximadamente 50 a 60 Mbps, independientemente del plan contratado.• Te recomendamos realizar la prueba de velocidad a una distancia máxima de 2 metros del router.Red 5 GHz:• En equipos de gama media, la velocidad máxima es de aproximadamente 300 Mbps.• En equipos de gama premium, la velocidad máxima es de aproximadamente 600 Mbps.”
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Paso 14. Realizar test de velocidad – Smart WiFi
Motivo del test: el cliente suele reportar “pérdida total” cuando en realidad es un problema de un solo dispositivo, lentitud o intermitencia. El test confirma si es efectivamente pérdida total o un problema de eficiencia. Asimismo, se corrobora que llegue la velocidad contratada en un 70% como garantía.
Informar al cliente que se procederá a realizar una prueba de velocidad en el router.
Pasos a seguir en la plataforma Smart Wifi:
Dirigirse a la opción “Issue View” y hacer clic en el botón “Speed Test”.
En el menú inferior, seleccionar el botón “Start” para iniciar la prueba.
Una vez finalizado el test, considerar el valor arrojado por el Gateway (router).
¿Qué muestra el resultado?
Si el valor arrojado por el Router (Gateway) se encuentra dentro de los parámetros: el asesor continúa con el Paso 15.
Si el resultado es asimétrico y está fuera de los parámetros de la red — gestionar problema de asimetría:
Reseteo de fábrica. Efectuarlo por la página de acceso de la ONT. Vía página de acceso del router (ingresando por IP) — credenciales según modelo:
WiFi 6: usuario: Epuser / contraseña: WIN.user
WiFi 5 (página azul): usuario: Epuser / contraseña: userEp
NOTA: De no acceder con la clave usar la clave del sticker del cliente.
Ruta: Home Page – deslizar hacía abajo – botón Restore defaults.
Aplicar VAS:
Clic en el botón rojo en “Información de la ONT” → ventana “Ingresar el VAS” → lista desplegable: VAS Residencial / VAS Gamer.
Seleccionar “VAS Residencial” → “Sí” → tipificación automática (visible en histórico de llamada).
Cambio de nombre de red. El asesor debe ingresar al CRM Experiencia, seleccionar el pedido del cliente y acceder a la sección “Información de ONT”. Luego, hacer clic en el botón “Consultar datos de la ONT”.
Vía Smart WiFi:
Desde la misma sección, copiar la MAC del cliente (Serial Number) e ingresar a la plataforma Smart WiFi mediante el enlace: https://172.16.66.76:31943
Ingresar con las credenciales correspondientes.
Buscar al cliente ingresando la MAC y acceder a su red. Hacer clic en “Wi-Fi Settings” y validar con el cliente qué red desea modificar (2.4G o 5G).
Una vez definido, hacer clic en el ícono de lápiz para cambiar el nombre de la red (SSID) y/o la contraseña, según lo solicitado.
Finalmente, confirmar con el cliente que el cambio se realizó con éxito e invitarlo a validar la conexión.
Vía página de acceso de la ONT:
El asesor solicita al cliente las credenciales que figuran en el sticker de la parte baja del router. Si el cliente las tiene, el asesor realiza la personalización directamente ahí. Si no las tiene, se recurre a Smart Wifi.
Si el problema PERSISTE — registrar ticket de ancho de banda:
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: .Los verde
Motivo: Ancho de Banda
Conexión: Alámbrica
Plantilla:
|Tipo de conexión| Alámbrico|Plan contratado||Plan en la red||Test de velocidad SW| (subida / bajada)|Test de velocidad Speedtest (En servidor de Win)| (subida / bajada)|Dispositivo donde se realizó el test||Categoría de cable||Se probó en otros dispositivos| Sí/ No.|Mesh conectado a ONT| Sí/ No.MESH o repetidores apagados, se probó en varios puertos sin éxito, no cuenta con VPN, se configura router.|Detalle|
Realizar transferencia con AT:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el problema se soluciona — validar servicio Fonowin:
El asesor debe verificar en el CRM Experiencia si el cliente tiene contratado el servicio de Fono Win (telefonía fija):
Ingresar al pedido del cliente.
Revisar la sección de productos contratados o detalle del servicio.
Confirmar con el cliente si hace uso del servicio de telefonía fija.
Si NO cuenta con Fonowin contratado:
En CRM Experiencia, ubicar el panel “Registro de llamada recibida” dentro del módulo Contactos. Proceder con la tipificación según la casuística presentada:
MEDIO: EquipoTIPO: InformativoMOTIVO: Fono Win/Características
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si SÍ cuenta con Fonowin contratado:
Preguntar al cliente si puede realizar o recibir llamadas:
Si funciona correctamente:
En CRM Experiencia, ubicar el panel “Registro de llamada recibida” dentro del módulo Contactos. Proceder con la tipificación según la casuística presentada:
MEDIO: EquipoTIPO: InformativoMOTIVO: Fono Win/Características
Cierre de la atención — recomendación sobre redes Wi-Fi:
“Antes de finalizar, quiero comentarte algunas consideraciones importantes sobre las redes Wi-Fi, (Nombre del cliente):Red 2.4 GHz:• Por la tecnología de esta banda, la velocidad máxima que se alcanza es de aproximadamente 50 a 60 Mbps, independientemente del plan contratado.• Te recomendamos realizar la prueba de velocidad a una distancia máxima de 2 metros del router.Red 5 GHz:• En equipos de gama media, la velocidad máxima es de aproximadamente 300 Mbps.• En equipos de gama premium, la velocidad máxima es de aproximadamente 600 Mbps.”
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si presenta inconvenientes:
Registrar ticket.
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: SVA
Motivo: Fonowin
Conexión: Alámbrica
Plantilla:
|Cód. de pedido||Motivo del problema| Colocar si el problema es con el FonoWin o App.
Realizar transferencia con AT:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
TIPO DE FALLA: CABLE O WI-FI
Paso 15. Tipo de falla: ¿cable o WiFi?
Descartar inicialmente dónde se da el inconveniente:
Speech sugerido:
“(Nombre del cliente), ¿el problema surge cuando utiliza cable, wifi o en ambos casos?”
Si el inconveniente es con cable o con ambos: el asesor continúa con el Paso 16.
Si el inconveniente es por WiFi: el asesor continúa con el Paso 32.
Paso 16. Validar con el cliente si cuenta con VPN activa
Aplicar el siguiente speech:
Speech:
” (Nombre del cliente), ¿de casualidad estás conectado a alguna VPN, ya sea de trabajo o personal?”
Si el cliente no utiliza una VPN: el asesor continúa con el Paso 17.
Si el cliente tiene una VPN activa — solicitar al cliente que desconecte la VPN:
Indicar al cliente que proceda a desconectarse de la VPN:
Speech:
“Por favor, desconéctala y realiza la prueba nuevamente sin esa aplicación. Esto nos ayudará a descartar si el inconveniente está relacionado con la VPN.”
Esperar la confirmación del cliente y validar si el inconveniente persiste tras desconectar la VPN.
Si el problema se soluciona tras desconectarse de la VPN: informar al cliente que la causa del inconveniente estaba relacionada con dicha conexión:
Speech:
“(Nombre), hemos realizado las validaciones correspondientes y verificamos su servicio de internet está funcionando correctamente. El problema se presenta específicamente con la conexión a la VPN, por lo que será necesario que revise dicha conexión ya que al encontrase activa, se genera una mayor latencia, lentitud o incluso inconvenientes para acceder a determinados servicios.”
Tipificar según el inconveniente:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Perdida total-Descartes físicos
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde-Lentitud - Intermitencia-Descartes físicos
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Ancho de Banda-Descartes físicos
Finaliza la atención.
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el inconveniente persiste — reinicio de dispositivo:
Solicitar al cliente que reinicie su dispositivo.
Speech sugerido:
“(Nombre) ¿podría reiniciar el dispositivo que está utilizando? Me confirma cuando esté listo y continuamos con las validaciones.”
Posteriormente, pedirle que realice un test de velocidad. El asesor continúa con el Paso 17.
Paso 17. Cliente realiza test de velocidad
Indicar al cliente que realice un test de velocidad.
Speech sugerido:
“(Nombre) Una vez que esté conectado nuevamente, ¿podría realizar un test de velocidad desde una PC o laptop conectada directamente al router por cable de red?”
Nota: recuerda que nosotros garantizamos el 70% de velocidad contratada.
¿Los resultados del test son conformes?
Si son conformes: el asesor continúa con el Paso 19 (validación de código de cable UTP).
Si NO son conformes: el flujo avanza a la validación de un segundo equipo. El asesor continúa con el Paso 18.
Paso 18. Validación de equipo secundario
Validar si el cliente tiene otro dispositivo.
¿Cliente cuenta con otro ordenador?
Speech:
“(Nombre) Para continuar con las validaciones, ¿cuenta con otro dispositivo u ordenador desde el cual podamos realizar la prueba?”
Si NO cuenta con otro ordenador: validar con el cliente el código de cable UTP. El asesor continúa con el Paso 19.
Si SÍ cuenta con otro ordenador: solicitar que realice un test de velocidad desde el otro dispositivo.
Speech sugerido:
“(Nombre) Por realice el test de velocidad desde el otro equipo, asegúrese que esté conectado por cable de red directo al router”
¿Los resultados del test son conformes?
Si NO son conformes: el asesor continúa con el Paso 19 (validación de código de cable UTP).
Si SON conformes — inconveniente con dispositivo:
Informar al cliente que el inconveniente corresponde al dispositivo.
Speech sugerido:
” (Nombre del cliente), hemos realizado las validaciones necesarias y vemos que el internet está funcionando correctamente. Entiendo la molestia que puede generar que el servicio no funcione como espera. Sin embargo, lo que estamos identificando es que el inconveniente se presenta en el dispositivo que está utilizando. Algunos equipos pueden tener ciertas características o limitantes técnicos que hacen que no puedan aprovechar completamente las condiciones del servicio.”
¿Cliente crítico?
Si NO es crítico: tipificar:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Perdida total-Descartes físicos
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde-Lentitud - Intermitencia-Descartes físicos
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Ancho de Banda-Descartes físicos
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si SÍ es crítico: se procede a generar el ticket (la normativa lo nombra como ticket AT y lo remite al registro del ticket de cambio de router):
Ingresar al sistema CRM Experiencia en el módulo “Contactos” dentro de la ventana “Registro de llamada recibida” y buscar la opción “Escalar”, se deberá generar el ticket según el tipo de solicitud y clasificación del cliente (Elite, Regular o Regular con tickets):
Canal: Soporte tecnológico
Tipo: Visita técnica
Motivo:
“Cliente Elite”: Cambio de ONT 1 sol
“Cliente Regular”: Cambio de ONT
“Cliente Regular con tickets”: Cambio de ONT 50%
Observaciones:
|Cód. de pedido||Nombre del contacto||Dirección||Distrito||Provincia||Referencia||Teléfono de referencia|
Una vez confirmada la solicitud, hacer clic en la opción “Guardar”.
Validación de identidad con clave secreta:
Al hacer clic en el botón Guardar, se abrirá una ventana que permitirá al asesor seleccionar el método de envío de la clave secreta. Las opciones que el cliente puede escoger son las siguientes:
Correo electrónico: al correo del cliente registrado en el sistema.
Mensaje de texto (SMS): al número principal del cliente o a un número adicional registrado.
Se debe hacer seguimiento y orientar al cliente para que este pueda brindar la clave secreta a la brevedad, puesto que solo se cuenta con un tiempo límite de 90 segundos. De lo contrario, se deberá realizar el proceso nuevamente. Asimismo, se dispondrá de 3 intentos como máximo para ingresar la clave secreta.
Speech:
“Ahora, procederemos con la validación de identidad. Como medida de seguridad, enviaremos un código de verificación único al teléfono o correo electrónico del titular. Dispones de 3 intentos para brindarnos el código. Para iniciar esta validación, necesitamos que tengas el teléfono y correo a la mano. ¿Lo tienes?”
Si dice que no:
“Lamentablemente, no podremos proceder con tu solicitud en este momento. Vuelve a comunicarte con nosotros cuando dispongas de estos dispositivos.”
Importante: la normativa no define qué sigue después de este speech; se enlaza con el cierre de la atención.
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si dice que sí:
“¿Te gustaría que te envíe el código por SMS o por correo electrónico?De acuerdo, en unos minutos te llegará un código de 6 dígitos a tu (número/correo) registrado. Apenas lo recibas, por favor compártemelo para continuar con tu solicitud.”
Luego de haber seleccionado el método de envío, hacer clic en el botón Enviar. Acto seguido, el asesor visualizará en la pantalla un pop up “Clave Secreta” en dónde deberá completar la clave secreta de 6 dígitos (los dos primeros dígitos ya vienen por default).
El cliente debe confirmar la recepción de la clave al medio por el cual se hizo el envío:
Si eligió envío por correo electrónico, debe revisar sus bandejas de entrada, incluyendo SPAM, para encontrar la clave secreta.
Si eligió envío por SMS, debe revisar su bandeja de mensajes recibidos, para encontrar la clave secreta.
Luego de haber revisado la bandeja de entrada o mensajes de texto recibidos, el cliente debe brindar la clave secreta al asesor, con el objetivo de completar la validación. El asesor, en la pantalla de la transacción realizada, completa en el pop up “Clave secreta” los 4 dígitos pendientes de la clave brindada por el cliente.
Si la clave secreta no es correcta y no se superó el máximo de intentos:
El asesor deberá informar al cliente que la clave secreta brindada no ha pasado la validación del sistema, así también debe indicar al cliente que revise bien el código y se lo brinde nuevamente.
Si el cliente brinda un código incorrecto:
“(Nombre del cliente), el código que me indicas no coincide. Por favor, ¿podrías revisar nuevamente el código? Repito el que me dictaste es el: XXXXXX.”
Si el cliente desea cambiar el medio de envío: el asesor deberá cerrar la ventana y retornar a la elección de la modalidad de envío.
Si el cliente no desea cambiar el medio de envío: el cliente debe brindar la clave secreta al asesor, con el objetivo de completar la validación.
Si la clave secreta no es correcta y se superó el máximo de intentos (fuera del tiempo límite):
Se mostrará de forma automática un mensaje emergente indicando que el tiempo para completar la operación ha sido agotado. Si se desea enviar una nueva clave secreta se deberá iniciar nuevamente el proceso.
Si la clave secreta no es correcta y se superó el máximo de intentos (dentro del tiempo límite):
Si el asesor aún se encuentra dentro del tiempo de envío para ingresar la clave, seleccionar el botón Reenviar dentro del pop up. Este botón se mostrará solo cuando el tiempo haya culminado o se terminen los 3 intentos máximos para ingresar la clave secreta. Cabe precisar que solo se podrán generar 2 token de clave secreta (cada uno con 3 intentos).
“(Nombre del cliente), lamentablemente el código ingresado no coincide y ya alcanzamos el número máximo de intentos. En este caso, será necesario que te comuniques nuevamente en 24 horas para atender tu solicitud nuevamente.”
Importante: al final de este bloque la normativa trae una referencia heredada de una versión anterior (apunta al inicio de la fase de tipo de falla) que no corresponde a este punto del proceso; se enlaza con el cierre de la atención.
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si la clave secreta es correcta:
“¡Perfecto, (nombre del cliente)! El código es correcto. Continuemos.”
Se cerrará la ventana y se mostrará un mensaje emergente indicando el éxito de la operación. Ej. Se procedió con el cambio de plan. Este mensaje es un indicador de que se va a proceder a generar la tipificación por la operación realizada.
Importante: al validarse la clave, la normativa indica continuar con el análisis de la tasa de negociación y, de forma general, culminar la atención. En esta ruta se sigue la indicación de continuar con el análisis de la tasa de negociación.
El asesor continúa con el Paso 22.
Paso 19. Validar con el cliente el código de cable UTP
El asesor debe solicitar al cliente que revise el tipo de cable con el cual está realizando el test de velocidad.
Speech:
“(Nombre del cliente), por favor revisa el cable conectado a tu equipo, en uno de los lados deberías ver la palabra “CAT” seguida de un número, por ejemplo “CAT 5” o “CAT 6”. ¿Podrías decirme cuál aparece en tu cable?”
Categorías y velocidades soportadas:
CAT 5: 100 Mbps
CAT 5e: 1000 Mbps
CAT 6: 1000 Mbps
CAT 6a: 10000 Mbps
CAT 7: 10000 Mbps
CAT 7a: 10000 Mbps
CAT 8: 40000 Mbps
Si la categoría del cable es 5e o mayor: el asesor continúa con el Paso 20.
Si la categoría del cable es menor a 5e — recomendar adquirir cable CAT 5e o CAT 6:
Si el cliente indica que utiliza un cable de red categoría CAT 5, el asesor debe informarle que este tipo de cable no permite alcanzar velocidades superiores a 100 Mbps, incluso si el plan contratado es mayor.
Speech sugerido:
“Sr./Sra, hemos validado que utiliza un cable CAT 5. Este tipo de cable permite velocidades de hasta 100 Mbps, por lo que no podremos validar velocidades superiores, aunque su plan contratado sea mayor.”
Tipificar según el inconveniente:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Perdida total-Descartes físicos
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde-Lentitud - Intermitencia-Descartes físicos
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Ancho de Banda-Descartes físicos
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Paso 20. Validar estado óptimo de cable de red
El asesor debe solicitar al cliente que revise el estado optimo del cable.
Speech:
“(Nombre del cliente), por favor, si puedes, ¿podrías desconectar el cable con cuidado y revisar que esté en buen estado, sin roturas o golpes que puedan estar afectando el funcionamiento? También, por favor revisa si el conector se encuentra firme.”
Si el cliente cuenta con un cable de categoría adecuada y en buen estado: el asesor continúa con el Paso 21.
Si el cable no es óptimo y se encuentra dañado — recomendar adquirir cable CAT 5e o CAT 6:
Si el cliente indica que utiliza un cable de red categoría CAT 5, el asesor debe informarle que este tipo de cable no permite alcanzar velocidades superiores a 100 Mbps, incluso si el plan contratado es mayor.
Importante: el texto de esta indicación es el mismo que el de la recomendación por categoría de cable; la normativa no trae un speech propio para el cable dañado.
Tipificar según el inconveniente:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Perdida total-Descartes físicos
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde-Lentitud - Intermitencia-Descartes físicos
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Ancho de Banda-Descartes físicos
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Paso 21. Validación de puertos LAN
Validar funcionalidad de puertos LAN:
Solicita al cliente que conecte el dispositivo a otro puerto LAN del router.
Indícale que realice la prueba en cada uno de los puertos LAN disponibles y que verifique si hay conexión en la ONT.
Speech sugerido:
“(Nombre) para continuar con la validación, ¿podría conectar su dispositivo a otro puerto LAN del router y realizar la prueba? Por favor, pruebe en cada puerto disponible y confirme si en alguno logra tener conexión.”
¿Todos los puertos LAN son funcionales?
Si SÍ: análisis de la tasa de negociación. El asesor continúa con el Paso 22.
Si NO — ticket de VT:
Generar ticket de cambio de router:
Si es mejora tecnológica (en caso el cliente no tenga responsabilidad):
Verificar zona y agendar (cambio de router):
Verificar zona (privilegiada/roja) y tipo de vivienda antes de registrar el ticket. Descarte en CRM de distrito y tipo de vivienda, para determinar si el servicio está en zona privilegiada o zona roja.
Horarios Zonas Privilegiadas:
La Molina (8 AM - 6 PM)
Magdalena del Mar (8 AM - 6 PM)
Pueblo Libre (8 AM - 6 PM)
San Miguel (8 AM - 6 PM)
Jesús María (8 AM - 5 PM)
Lince (8 AM - 5 PM)
Surquillo (8 AM - 5 PM)
Santiago de Surco (8 AM - 5 PM)
San Isidro (8 AM - 6 PM)
San Borja (8 AM - 5 PM)
Barranco (8 AM - 6 PM)
Miraflores (8 AM - 5 PM)
Zonas Rojas:
Mirones Bajos, Cercado (máx 5 PM)
Alto Perú, Chorrillos (máx 5 PM)
José Boterin, Callao (máx 3 PM)
La Perla, Callao (máx 5 PM)
A.H Todos Unidos, Callao (máx 4 PM)
Baquijano, Callao (máx 5 PM)
Ramón Castilla, Callao (máx 4 PM)
A.H Arriba Perú, SJL (máx 6 PM)
Huascar, SJL (máx 3 PM)
Jr. Antonio Raimondi, Barrios Altos, Gamarra, La Victoria (máx 5 PM)
Unidad Vecinal Matute, La Victoria (máx 5 PM)
Av. Carcamo, Cercado (máx 5 PM)
Pamplona Baja, SJL (máx 5 PM)
Pamplona Alta, SJM (máx 3 PM)
Importante: la zona privilegiada / zona roja es información exclusiva para el descarte interno del asesor. En ningún momento debe comunicarse este dato al cliente.
Restricción de agendamiento: estos tickets solo pueden programarse dentro de un rango de 3 días, incluyendo la fecha de la llamada (ej.: si el cliente llama hoy, se agenda para hoy, mañana o pasado mañana). No se permite agendar a una semana.
Informar al cliente sobre el agendamiento para que el personal técnico se acerque.
Registrar el ticket de cambio de router:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida” hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: Mejora tecnológica
Motivo: Cambio de router
Conexión: Alámbrica
Completar teléfono de referencia, teléfono de último contacto y referencia de domicilio. Importante: el teléfono de último contacto NO se pregunta al cliente; el asesor lo obtiene directamente del sistema InConcert.
Completar la plantilla correspondiente al escenario “cambio de router”:
Plantilla:
|Tipo de conexión| Alámbrica|Nombre del contacto||Dirección||Distrito||Provincia||Referencia||Teléfono de referencia||Mesh conectado a ONT| SI/NO|Observación| COSTO CERO - CAMBIO DE ONT POR ANTIGÜEDAD
Programar la visita:
Clic en “Guardar y subir adjuntos” → se abre la ventana “Programación de visita técnica”. Seleccionar fecha y tramo horario, aplicando el speech correspondiente (edificio/condominio, zona privilegiada o zona roja) y respetando los horarios restringidos de esas zonas. Clic en Guardar. Informar al cliente con el speech de agendamiento de visita.
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el cliente manifiesta que, por alguna acción en la cual se encuentre involucrado, generó dicha deficiencia, se procederá al cobro según el tipo de cliente:
Clasificación, validación de costos, lectura de contrato — cambio de router:
En el sistema CRM Experiencia bandeja “Contactos” y en la ventana de “Información del cliente”, se podrá identificar la clasificación considerando lo siguiente:
Cliente Elite: figura la etiqueta “Cliente ELITE”.
Cliente Regular: no figura la etiqueta “Cliente ELITE”.
Cliente Regular con ticket: no figura la etiqueta “Cliente ELITE”. Adicionalmente, estos clientes deben contar con algún ticket VT o AT en los últimos 30 días. Para validar ello, se debe dar clic en el ícono de tickets que se encuentra al costado de la búsqueda del cliente en la ventana “Registro de llamada recibida” del módulo “Contactos” y se debe corroborar la fecha del último ticket generado.
Costos:
Cliente Elite: S/ 1.00
Cliente Regular: S/ 220.00
Cliente Regular con ticket: S/ 110.00
Plazo: 24 horas.
Si el cliente no acepta: tipificar informativo y concluir con la atención.
Con esto termina la atención.
Si el cliente acepta: efectuar lectura de contrato y registrar el ticket de cambio de router:
Ingresar al sistema CRM Experiencia en el módulo “Contactos” dentro de la ventana “Registro de llamada recibida” y buscar la opción “Escalar”, se deberá generar el ticket según el tipo de solicitud y clasificación del cliente (Elite, Regular o Regular con tickets):
Canal: Soporte tecnológico
Tipo: Visita técnica
Motivo:
“Cliente Elite”: Cambio de ONT 1 sol
“Cliente Regular”: Cambio de ONT
“Cliente Regular con tickets”: Cambio de ONT 50%
Observaciones:
|Cód. de pedido||Nombre del contacto||Dirección||Distrito||Provincia||Referencia||Teléfono de referencia|
Una vez confirmada la solicitud, hacer clic en la opción “Guardar”.
Validación de identidad con clave secreta:
Al hacer clic en el botón Guardar, se abrirá una ventana que permitirá al asesor seleccionar el método de envío de la clave secreta. Las opciones que el cliente puede escoger son las siguientes:
Correo electrónico: al correo del cliente registrado en el sistema.
Mensaje de texto (SMS): al número principal del cliente o a un número adicional registrado.
Se debe hacer seguimiento y orientar al cliente para que este pueda brindar la clave secreta a la brevedad, puesto que solo se cuenta con un tiempo límite de 90 segundos. De lo contrario, se deberá realizar el proceso nuevamente. Asimismo, se dispondrá de 3 intentos como máximo para ingresar la clave secreta.
Speech:
“Ahora, procederemos con la validación de identidad. Como medida de seguridad, enviaremos un código de verificación único al teléfono o correo electrónico del titular. Dispones de 3 intentos para brindarnos el código. Para iniciar esta validación, necesitamos que tengas el teléfono y correo a la mano. ¿Lo tienes?”
Si dice que no:
“Lamentablemente, no podremos proceder con tu solicitud en este momento. Vuelve a comunicarte con nosotros cuando dispongas de estos dispositivos.”
Importante: la normativa no define qué sigue después de este speech; se enlaza con el cierre de la atención.
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si dice que sí:
“¿Te gustaría que te envíe el código por SMS o por correo electrónico?De acuerdo, en unos minutos te llegará un código de 6 dígitos a tu (número/correo) registrado. Apenas lo recibas, por favor compártemelo para continuar con tu solicitud.”
Luego de haber seleccionado el método de envío, hacer clic en el botón Enviar. Acto seguido, el asesor visualizará en la pantalla un pop up “Clave Secreta” en dónde deberá completar la clave secreta de 6 dígitos (los dos primeros dígitos ya vienen por default).
El cliente debe confirmar la recepción de la clave al medio por el cual se hizo el envío:
Si eligió envío por correo electrónico, debe revisar sus bandejas de entrada, incluyendo SPAM, para encontrar la clave secreta.
Si eligió envío por SMS, debe revisar su bandeja de mensajes recibidos, para encontrar la clave secreta.
Luego de haber revisado la bandeja de entrada o mensajes de texto recibidos, el cliente debe brindar la clave secreta al asesor, con el objetivo de completar la validación. El asesor, en la pantalla de la transacción realizada, completa en el pop up “Clave secreta” los 4 dígitos pendientes de la clave brindada por el cliente.
Si la clave secreta no es correcta y no se superó el máximo de intentos:
El asesor deberá informar al cliente que la clave secreta brindada no ha pasado la validación del sistema, así también debe indicar al cliente que revise bien el código y se lo brinde nuevamente.
Si el cliente brinda un código incorrecto:
“(Nombre del cliente), el código que me indicas no coincide. Por favor, ¿podrías revisar nuevamente el código? Repito el que me dictaste es el: XXXXXX.”
Si el cliente desea cambiar el medio de envío: el asesor deberá cerrar la ventana y retornar a la elección de la modalidad de envío.
Si el cliente no desea cambiar el medio de envío: el cliente debe brindar la clave secreta al asesor, con el objetivo de completar la validación.
Si la clave secreta no es correcta y se superó el máximo de intentos (fuera del tiempo límite):
Se mostrará de forma automática un mensaje emergente indicando que el tiempo para completar la operación ha sido agotado. Si se desea enviar una nueva clave secreta se deberá iniciar nuevamente el proceso.
Si la clave secreta no es correcta y se superó el máximo de intentos (dentro del tiempo límite):
Si el asesor aún se encuentra dentro del tiempo de envío para ingresar la clave, seleccionar el botón Reenviar dentro del pop up. Este botón se mostrará solo cuando el tiempo haya culminado o se terminen los 3 intentos máximos para ingresar la clave secreta. Cabe precisar que solo se podrán generar 2 token de clave secreta (cada uno con 3 intentos).
“(Nombre del cliente), lamentablemente el código ingresado no coincide y ya alcanzamos el número máximo de intentos. En este caso, será necesario que te comuniques nuevamente en 24 horas para atender tu solicitud nuevamente.”
Importante: al final de este bloque la normativa trae una referencia heredada de una versión anterior (apunta al inicio de la fase de tipo de falla) que no corresponde a este punto del proceso; se enlaza con el cierre de la atención.
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si la clave secreta es correcta:
“¡Perfecto, (nombre del cliente)! El código es correcto. Continuemos.”
Se cerrará la ventana y se mostrará un mensaje emergente indicando el éxito de la operación. Ej. Se procedió con el cambio de plan. Este mensaje es un indicador de que se va a proceder a generar la tipificación por la operación realizada.
Importante: al validarse la clave, la normativa indica continuar con el análisis de la tasa de negociación y, de forma general, culminar la atención. En esta ruta se sigue la indicación de continuar con el análisis de la tasa de negociación.
El asesor continúa con el Paso 22.
Paso 22. Análisis de la tasa de negociación
El asesor deberá realizar la validación de la tasa de negociación en los puertos LAN del router del cliente. Para ello, seguir los siguientes pasos:
Solicitar al cliente que conecte su dispositivo a cada uno de los puertos LAN disponibles en el router.
En cada conexión, validar con el cliente la velocidad de enlace (tasa de negociación), que puede consultarse desde el Smart Wifi.
Verificar que la tasa de negociación sea acorde a las especificaciones del servicio contratado o superior, dependiendo del equipo y plan.
NOTA: la tasa de negociación debe ser mayor o igual a la velocidad mínima garantizada.
Si el resultado está dentro de los parámetros: el asesor continúa con el Paso 24.
Si el resultado está fuera de los parámetros: el asesor continúa con el Paso 23.
Paso 23. Validar con el cliente si tiene otro cable
El asesor deberá consultar con el cliente si dispone de otro cable de red para realizar pruebas de categoría CAT 5e o superior.
Speech sugerido:
“(Nombre), para continuar con las pruebas, ¿cuenta con otro cable de red CAT 5e o superior que podamos utilizar?”
En caso afirmativo: solicitar al cliente que utilice dicho cable para conectar su dispositivo al router y repetir el análisis de la tasa de negociación (Paso 22).
Si el cliente no dispone de otro cable o persiste el inconveniente a pesar de efectuar la prueba con otro cable: el asesor continúa con el Paso 24.
Paso 24. Inconveniente en todo el servicio o en alguna app o web en específico
Sondear al cliente si el inconveniente es por todo el servicio o por alguna web o app en específico:
Speech sugerido:
“(Nombre), para entender mejor el inconveniente, ¿se presenta en todo su servicio o únicamente al ingresar a alguna web o aplicación en específico?”
Si es por un aplicativo o web en específico: la normativa indica ir al soporte de servicios especiales.
Importante: el soporte de servicios especiales no está desarrollado en este documento; la normativa solo lo menciona.
Si es en todo el servicio: verificar conexión directa al router desde Smart Wi-Fi. El asesor continúa con el Paso 25.
Paso 25. Verificar conexión directa al router (Smart Wi-Fi)
Verificar conexión directa al router desde Smart Wi-Fi.
Ruta: KPI View → Topology → Show Access Devices.
Si el problema es con el mesh y no el router: la normativa indica ir al soporte de mesh.
Importante: el soporte de mesh no está desarrollado en este documento; la normativa solo lo menciona.
Si el problema es con un dispositivo tercero: informar y tipificar como informativo.
Speech sugerido:
“(Nombre), hemos identificado que el repetidor es de una marca externa a WIN, por lo que no podemos acceder a su configuración. Podemos validar que su router y servicio funcionen correctamente; para revisar el repetidor, deberá contactarse con su fabricante.”
Tipificar según el inconveniente:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Perdida total-Configuración accediendo al router
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde-Lentitud - Intermitencia-Configuración accediendo al router
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Ancho de Banda-Configuración accediendo al router
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el problema es con el router: descarte en otros dispositivos. El asesor continúa con el Paso 26.
Paso 26. Descarte en otros dispositivos
Consultar al cliente si cuenta con otro dispositivo.
Speech sugerido:
“(Nombre), para continuar con las validaciones, ¿cuenta con otro dispositivo u ordenador desde el cual podamos realizar la prueba?”
Si el cliente tiene otro dispositivo: el asesor continúa con el Paso 27.
Si el cliente no tiene otro dispositivo: informar al cliente que es necesario contar con otro dispositivo para el descarte.
Cliente no crítico: tipificar:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Perdida total-Descartes físicos
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde-Lentitud - Intermitencia-Descartes físicos
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Ancho de Banda-Descartes físicos
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Cliente crítico: el asesor continúa con el Paso 28.
Paso 27. Prueba en otro dispositivo
Solicitar que haga la prueba en otro dispositivo. Si el cliente manifiesta que ya probó con otro dispositivo:
Si se soluciona el inconveniente con otro dispositivo — reinicio de dispositivo:
Deberás solicitar al cliente que reinicie el equipo desde el cual está realizando las pruebas de conexión.
Solicitar al cliente que apague y encienda nuevamente el dispositivo.
Esperar la confirmación de que el dispositivo ha reiniciado correctamente.
Luego, tipificar según el inconveniente:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Perdida total-Descartes físicos
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde-Lentitud - Intermitencia-Descartes físicos
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Ancho de Banda-Descartes físicos
Finalmente, cerrar la atención.
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el inconveniente persiste: el asesor continúa con el Paso 28.
Paso 28. Realizar reseteo de fábrica
Realizar reseteo de fábrica por la vía página de acceso del router (ingresando por IP de servicio) — credenciales según modelo:
WiFi 6: usuario: Epuser / contraseña: WIN.user
WiFi 5 (página azul): usuario: Epuser / contraseña: userEp
NOTA: De no acceder con la clave usar la clave del sticker del cliente.
Ruta: Home Page – deslizar hacía abajo – botón Restore defaults.
El asesor continúa con el Paso 29 (aplicar VAS).
Paso 29. Aplicar VAS
Aplicar VAS:
Clic en el botón rojo en “Información de la ONT” → ventana “Ingresar el VAS” → lista desplegable: VAS Residencial / VAS Gamer.
Seleccionar “VAS Residencial” → “Sí” → tipificación automática (visible en histórico de llamada).
El asesor continúa con el Paso 30 (cambio de nombre de red).
Paso 30. Cambio de nombre de red
Vía Smart Wifi:
CRM Experiencia → seleccionar el pedido del cliente → “Información de ONT” → clic en “Consultar datos de la ONT” → copiar la MAC (Serial Number) → ingresar a Smart Wifi (https://172.16.66.76:31943) con las credenciales correspondientes → buscar al cliente por MAC y acceder a su red → clic en “Wi-Fi Settings” → validar con el cliente qué red desea modificar (2.4G o 5G) → clic en el ícono de lápiz para cambiar el SSID y/o la contraseña → confirmar con el cliente el éxito del cambio e invitarlo a validar la conexión.
Vía página de acceso de la ONT:
El asesor solicita al cliente las credenciales que figuran en el sticker de la parte baja del router. Si el cliente las tiene, el asesor realiza la personalización directamente ahí. Si no las tiene, se recurre a Smart Wifi.
Si el problema PERSISTE: el asesor continúa con el Paso 31.
Si el problema se soluciona: tipificar como informativo según el inconveniente:
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Perdida total-Configuración accediendo al router
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde-Lentitud - Intermitencia-Configuración accediendo al router
MEDIO: Internet con cableTIPO: ProblemaMOTIVO: LOS verde - Ancho de Banda-Configuración accediendo al router
Luego, validar si el cliente cuenta con Fonowin contratado:
El asesor debe verificar en el CRM Experiencia si el cliente tiene contratado el servicio de Fono Win (telefonía fija):
Ingresar al pedido del cliente.
Revisar la sección de productos contratados o detalle del servicio.
Confirmar con el cliente si hace uso del servicio de telefonía fija.
Si NO cuenta con Fonowin contratado:
En CRM Experiencia, ubicar el panel “Registro de llamada recibida” dentro del módulo Contactos. Proceder con la tipificación según la casuística presentada:
MEDIO: EquipoTIPO: InformativoMOTIVO: Fono Win/Características
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si SÍ cuenta con Fonowin contratado:
Preguntar al cliente si puede realizar o recibir llamadas:
Si funciona correctamente:
En CRM Experiencia, ubicar el panel “Registro de llamada recibida” dentro del módulo Contactos. Proceder con la tipificación según la casuística presentada:
MEDIO: EquipoTIPO: InformativoMOTIVO: Fono Win/Características
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si presenta inconvenientes:
Registrar ticket.
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: SVA
Motivo: Fonowin
Conexión: Alámbrica
Plantilla:
|Cód. de pedido||Motivo del problema| Colocar si el problema es con el FonoWin o App.
Realizar transferencia con AT:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Paso 31. Descarte según el inconveniente por cable y registro del ticket a AT
Ir a descarte según el problema (pérdida total, intermitencia, lentitud o ancho de banda por cable) y registrar el ticket que corresponda:
Si el inconveniente es pérdida total por cable:
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: .Los verde
Motivo: Perdida Total
Conexión: Alámbrica
Plantilla:
|VPN| SI/NO|Dispositivos descartados||Código de cable||Estado óptimo de cable| SI|Puertos validados||Teléfonos de contacto|
Realizar transferencia con AT:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el inconveniente es intermitencia:
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: .Los verde
Motivo: Intermitencia
Conexión: Alámbrica
Plantilla:
|VPN| SI/NO|Dispositivos descartados||Código de cable||Estado óptimo de cable| SI|Puertos validados||Teléfonos de contacto|
Realizar transferencia con AT:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el inconveniente es lentitud:
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: .Los verde
Motivo: Lentitud
Conexión: Alámbrica
Plantilla:
|VPN| SI/NO|Dispositivos descartados||Código de cable||Estado óptimo de cable| SI|Puertos validados||Teléfonos de contacto|
Realizar transferencia con AT:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el inconveniente es ancho de banda:
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: .Los verde
Motivo: Ancho de Banda
Conexión: Alámbrica
Plantilla:
|Tipo de conexión| Alámbrico|Plan contratado||Plan en la red||Test de velocidad SW| (subida / bajada)|Test de velocidad Speedtest (En servidor de Win)| (subida / bajada)|Dispositivo donde se realizó el test||Categoría de cable||Se probó en otros dispositivos| Sí/ No.|Mesh conectado a ONT| Sí/ No.MESH o repetidores apagados, se probó en varios puertos sin éxito, no cuenta con VPN, se configura router.|Detalle|
Realizar transferencia con AT:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
TIPO DE FALLA: WI-FI
Paso 32. Descarte general Wifi: validar tecnología en la que se encuentra conectado el cliente
1. Indagación inicial con el cliente
Consultar la red: preguntar al cliente a qué nombre de red Wi-Fi (SSID) tiene conectado el dispositivo afectado.
Speech:
“(Nombre), para continuar con la validación, ¿podría indicarme a qué nombre de red Wi-Fi está conectado el dispositivo afectado?”
Redes con el mismo nombre: si ambas bandas comparten el mismo SSID, recomendar al cliente renombrarlas para diferenciarlas fácilmente y evitar fallas de itinerancia.
Speech sugerido:
“(Nombre), hemos identificado que ambas bandas tienen el mismo nombre de red. Le recomendamos diferenciarlas para continuar con las siguientes pruebas.”
Ejemplo de sugerencia: MiRed_2.4G y MiRed_5G
2. Verificación técnica obligatoria
Nota de protocolo: el asesor siempre debe realizar la validación técnica en el sistema para confirmar la banda activa del dispositivo, independientemente de la respuesta del cliente.
El asesor debe validar la información utilizando una de las siguientes opciones:
App Smart WiFi:
Ingresar a la sección Topology.
Identificar la banda (SSID) a la que está conectado el dispositivo del cliente.
Configuración del Router:
Ingresar al portal de administración del router.
Verificar el dispositivo conectado y revisar la interfaz asignada:
SSID1: conexión en banda 2.4 GHz
SSID5: conexión en banda 5 GHz
SN no registrado en Smart WiFi:
Nota: contingencia: ingresar a la IP para verificar a qué red se encuentra conectado el cliente.
Reporte interno: el asesor deberá alertar al supervisor, indicando SN y código de pedido.
Luego de la confirmación del registro:
Aplicar VAS Residencial.
Indicar al cliente que apague y encienda el botón ON/OFF del router.
En CRM, verificar el estado de ONT y Red (Active/Offline) para confirmar que se apagó el router.
IMPORTANTE: verificar que el dispositivo se encuentre conectado directamente al router. De encontrarse conectado a un mesh o repetidor de terceros, pedirle al cliente que se conecte directamente al router.
Speech sugerido:
“(Nombre), para continuar con la validación, ¿podría confirmar si su dispositivo está conectado directamente al router? Si está conectado a un mesh o repetidor de terceros, por favor conéctelo directamente al router.”
El asesor continúa con el Paso 33.
Paso 33. Revisar cobertura Wifi
Ingresar en Smart Wifi. Verificar topología en Smart WiFi.
Ruta: KPI View → Topology → Show Access Devices.
Nota: si no aparece el dispositivo, preguntarle a qué distancia se encuentra.
El asesor continúa con el Paso 34.
Paso 34. Rango óptimo de distancia
Validar el rango óptimo de distancia entre el dispositivo y el router.
Leyenda de cobertura:
Buena/Óptimo: color verde.
Regular: color celeste.
Mala/Baja: color amarillo.
Si está fuera del rango óptimo (cobertura mala/baja): el asesor continúa con el Paso 35.
Si está dentro del rango óptimo (cobertura buena o regular): el asesor continúa con el Paso 39.
Paso 35. Validar si el equipo del cliente soporta la banda 5GHz
El asesor deberá validar con el cliente si el equipo desde el cual realiza la conexión soporta la banda Wi-Fi de 5GHz, ya que no todos los dispositivos son compatibles con esta frecuencia.
Consultar al cliente el modelo del equipo desde el cual se conecta (ej. laptop, smartphone, tablet).
Verificar con el cliente (o guiarlo) si el dispositivo detecta la red de 5GHz emitida por el router. En caso de no visualizarla, es posible que el equipo no sea compatible con dicha banda.
Si el dispositivo soporta la banda 5GHz: el asesor continúa con el Paso 36.
Si el dispositivo no es compatible con la banda 5GHz: el asesor continúa con el Paso 37.
Paso 36. Recomendar conectarse a red 5GHz
El asesor deberá recomendar al cliente conectarse a la banda 5 GHz, guiándose del documento.
Importante: la normativa no indica de qué documento se trata.
Speech:
“Y si estás cerca del módem, te recomiendo usar la red 5GHz. Es más rápida y estable, perfecta para ver videos, jugar o trabajar en línea sin interrupciones”.
Si el cliente acepta la recomendación: el asesor continúa con el Paso 43.
Si el cliente no acepta la recomendación: el asesor continúa con el Paso 37 (condiciones de la vivienda).
Paso 37. Condiciones de la vivienda
Validar las condiciones de la vivienda. Preguntar: ¿dónde se encuentra ubicado el router? ¿Cómo se encuentra ubicado el router?
Nota: condiciones óptimas se refiere que el router no se moviera del lugar de instalación sugerido por el técnico ni se encuentre en un lugar cerrado.
Si las condiciones son óptimas: el asesor continúa con el Paso 43.
Si las condiciones NO son óptimas: verificación de entorno físico. El asesor continúa con el Paso 38.
Paso 38. Verificación de entorno físico
Preguntar al cliente: ¿qué dispositivos tiene alrededor del router (microondas, espejos, refrigeradora, etc.)?
Si las condiciones son óptimas / no hay artefactos u objetos que generen el inconveniente — informar limitantes de la banda 2.4GHz:
El asesor deberá informar al cliente sobre las limitaciones técnicas de la banda Wi-Fi de 2.4GHz.
Speech:
“(Nombre del cliente), la 2.4GHz te conviene si estás lejos del módem, ya que tiene mayor alcance y cubre mejor los ambientes del hogar.”
Informar que, debido a estas limitantes, el rendimiento del servicio podría verse afectado si se conecta únicamente a esta banda.
Tipificar:
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: Ancho de banda-Informativo de banda - distancia 2.4gh
Finalmente, se procede al cierre:
Cierre de la atención — recomendación sobre redes Wi-Fi:
“Antes de finalizar, quiero comentarte algunas consideraciones importantes sobre las redes Wi-Fi, (Nombre del cliente):Red 2.4 GHz:• Por la tecnología de esta banda, la velocidad máxima que se alcanza es de aproximadamente 50 a 60 Mbps, independientemente del plan contratado.• Te recomendamos realizar la prueba de velocidad a una distancia máxima de 2 metros del router.Red 5 GHz:• En equipos de gama media, la velocidad máxima es de aproximadamente 300 Mbps.• En equipos de gama premium, la velocidad máxima es de aproximadamente 600 Mbps.”
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si las condiciones NO son óptimas / sí hay artefactos u objetos:
Ofrecer la reubicación del router. El asesor debe sugerir al cliente la posibilidad de reubicar el dispositivo ONT a un lugar más adecuado para mejorar la calidad de la señal y el rendimiento del servicio.
Criterios a considerar:
Plazo estimado para la reubicación: 24 horas.
Costos según tipo de cliente:
Cliente Elite: S/ 1.00
Cliente Regular: S/ 120.00 - Modalidad de pago: 6 cuotas de S/ 20.00
Cliente Regular con Ticket activo: S/ 60.00 - Modalidad de pago: 6 cuotas de S/ 10.00
Si el cliente acepta la reubicación: ir al material de reubicación de router. Posterior al registro, se procede al cierre de la atención.
Importante: el material de reubicación de router no forma parte de este documento; la normativa solo lo menciona.
Cierre de la atención — recomendación sobre redes Wi-Fi:
“Antes de finalizar, quiero comentarte algunas consideraciones importantes sobre las redes Wi-Fi, (Nombre del cliente):Red 2.4 GHz:• Por la tecnología de esta banda, la velocidad máxima que se alcanza es de aproximadamente 50 a 60 Mbps, independientemente del plan contratado.• Te recomendamos realizar la prueba de velocidad a una distancia máxima de 2 metros del router.Red 5 GHz:• En equipos de gama media, la velocidad máxima es de aproximadamente 300 Mbps.• En equipos de gama premium, la velocidad máxima es de aproximadamente 600 Mbps.”
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el cliente no acepta la propuesta de reubicación — validar si el cliente califica al alquiler de mesh:
El asesor debe validar si el distrito del cliente cumple con las reglas de venta y si la zona se encuentra clasificada como de alto riesgo o bajo riesgo.
DISTRITOS DE ALTO RIESGO
LIMA:
Callao
Carabayllo
Comas
El Agustino
Independencia
La Perla
La Punta
Los Olivos
Rímac
San Juan de Lurigancho
San Juan de Miraflores
San Martín de Porres
Santa Anita
Villa El Salvador
Villa María del Triunfo
Provincia:
Castilla (Piura)
Chimbote
José Leonardo Ortiz (Chiclayo)
La Victoria (Chiclayo)
Piura
Santa (Chimbote)
Veintiséis de Octubre (Piura)
REGLAS DE DISPOSITIVOS: MESH
ZONA ALTO RIESGO:
Con 0 Mesh: Aplica como máximo 2 WINBOX / 1 MESH Y/O 1 WINBOX
Con 1 Mesh: Aplica como máximo 2 WINBOX / 1 MESH O 1 WINBOX
ZONA BAJO RIESGO:
Con 0 Mesh: Aplica como máximo 2 WINBOX / 2 MESH Y/O 2 WINBOX
Con 1 Mesh:
2 MESH Y/O 1 WINBOX
1 MESH Y/O 2 WINBOX
Con 2 Mesh:
2 WINBOX
2 MESH
1 MESH Y 1 WINBOX
Si se cumplen las reglas de venta: tipificar la consulta:
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Ancho de banda-Corregir velocidad de plan
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Ancho de banda - Configuración accediendo al router
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Ancho de banda-Informativo de banda - distancia 2.4gh
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Ancho de banda-Informativo de banda - distancia 5gh
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Lentitud - Intermitencia- Configuración accediendo al router
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Lentitud - Intermitencia-Cambio de nombre de red (SSID)+ clave
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Mesh-Reinicio de dispositivo
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Repetidores externos-Orientación general
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: LOS verde - Perdida total-WIFI desactivado
Y si se trata de un Mesh (en alquiler), ir al proceso PR.ATCVOZ.007.PROCESO DE CROSS SELLING. Asimismo, ofrecer el cableado del mesh. Si el cliente acepta, completar el siguiente formulario: https://forms.cloud.microsoft/pages/responsepage.aspx?id=B1bL-kMKCUSswbHiafr3qBVjy62v5PNOlTcZW7V3MJVUQ0RCWTVDM1hNS0M2S0tMSDU1WFZDRloxUy4u&route=shorturl
Con esto termina la atención.
Si no se cumplen las reglas de venta:
En caso de no cumplir los requisitos de venta, el asesor de ATC comunica al cliente que por el momento no se podrá continuar con la venta y si desea podrá contactarse más adelante.
Speech:
“(Nombre del cliente), te comento que, lamentablemente, por el momento no podremos continuar con la venta. Te pedimos, por favor, comunicarte nuevamente con nosotros más adelante.”
Tipificar como informativo:
MEDIO: EquiposTIPO: InformativoMOTIVO: Mesh / Cómo solicitar cableado
Finalmente, se procede al cierre:
Cierre de la atención — recomendación sobre redes Wi-Fi:
“Antes de finalizar, quiero comentarte algunas consideraciones importantes sobre las redes Wi-Fi, (Nombre del cliente):Red 2.4 GHz:• Por la tecnología de esta banda, la velocidad máxima que se alcanza es de aproximadamente 50 a 60 Mbps, independientemente del plan contratado.• Te recomendamos realizar la prueba de velocidad a una distancia máxima de 2 metros del router.Red 5 GHz:• En equipos de gama media, la velocidad máxima es de aproximadamente 300 Mbps.• En equipos de gama premium, la velocidad máxima es de aproximadamente 600 Mbps.”
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Paso 39. Verificar calidad de señal (dBm)
El asesor deberá seguir los siguientes pasos:
Acceder al sistema SmartWifi y dirigirse al módulo Home Insight.
En el buscador, pegar la MAC copiada para localizar la ficha del cliente en SmartWifi.
Seleccionar la opción KPI View, luego acceder a Devices.
En el campo RSSI se mostrarán los valores de potencia de la señal Wi-Fi en dBm.
El asesor debe revisar esta medida para evaluar la calidad de la señal recibida por el cliente.
Si el cliente está SIN saturación (rango igual o superior a -50 dBm, ejemplo: -35 dBm): el asesor continúa con el Paso 41.
Importante: la normativa nombra este destino como “Revisar dispositivo del cliente”, pero el paso que corresponde en este flujo es el Refresh de Canales.
Si el cliente está CON saturación (rango menor a -50 dBm, ejemplo: -80 dBm): el asesor continúa con el Paso 40.
Paso 40. Solicitar al cliente acercarse al router
El asesor debe pedir al cliente que se acerque físicamente al router para realizar pruebas de conectividad y así descartar problemas de señal relacionados con la distancia.
Si persiste: el asesor continúa con el Paso 41.
Importante: la normativa nombra este destino como “Revisar dispositivo del cliente”, pero el paso que corresponde en este flujo es el Refresh de Canales.
Si se soluciona:
Ofrecer la reubicación del router. El asesor debe sugerir al cliente la posibilidad de reubicar el dispositivo ONT a un lugar más adecuado para mejorar la calidad de la señal y el rendimiento del servicio.
Criterios a considerar:
Plazo estimado para la reubicación: 24 horas.
Costos según tipo de cliente:
Cliente Elite: S/ 1.00
Cliente Regular: S/ 120.00 - Modalidad de pago: 6 cuotas de S/ 20.00
Cliente Regular con Ticket activo: S/ 60.00 - Modalidad de pago: 6 cuotas de S/ 10.00
Si el cliente acepta la reubicación: ir al material de reubicación de router. Posterior al registro, se procede al cierre de la atención.
Importante: el material de reubicación de router no forma parte de este documento; la normativa solo lo menciona.
Cierre de la atención — recomendación sobre redes Wi-Fi:
“Antes de finalizar, quiero comentarte algunas consideraciones importantes sobre las redes Wi-Fi, (Nombre del cliente):Red 2.4 GHz:• Por la tecnología de esta banda, la velocidad máxima que se alcanza es de aproximadamente 50 a 60 Mbps, independientemente del plan contratado.• Te recomendamos realizar la prueba de velocidad a una distancia máxima de 2 metros del router.Red 5 GHz:• En equipos de gama media, la velocidad máxima es de aproximadamente 300 Mbps.• En equipos de gama premium, la velocidad máxima es de aproximadamente 600 Mbps.”
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el cliente no acepta la propuesta de reubicación — validar si el cliente califica al alquiler de mesh:
El asesor debe validar si el distrito del cliente cumple con las reglas de venta y si la zona se encuentra clasificada como de alto riesgo o bajo riesgo.
DISTRITOS DE ALTO RIESGO
LIMA:
Callao
Carabayllo
Comas
El Agustino
Independencia
La Perla
La Punta
Los Olivos
Rímac
San Juan de Lurigancho
San Juan de Miraflores
San Martín de Porres
Santa Anita
Villa El Salvador
Villa María del Triunfo
Provincia:
Castilla (Piura)
Chimbote
José Leonardo Ortiz (Chiclayo)
La Victoria (Chiclayo)
Piura
Santa (Chimbote)
Veintiséis de Octubre (Piura)
REGLAS DE DISPOSITIVOS: MESH
ZONA ALTO RIESGO:
Con 0 Mesh: Aplica como máximo 2 WINBOX / 1 MESH Y/O 1 WINBOX
Con 1 Mesh: Aplica como máximo 2 WINBOX / 1 MESH O 1 WINBOX
ZONA BAJO RIESGO:
Con 0 Mesh: Aplica como máximo 2 WINBOX / 2 MESH Y/O 2 WINBOX
Con 1 Mesh:
2 MESH Y/O 1 WINBOX
1 MESH Y/O 2 WINBOX
Con 2 Mesh:
2 WINBOX
2 MESH
1 MESH Y 1 WINBOX
Si se cumplen las reglas de venta: tipificar la consulta:
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Ancho de banda-Corregir velocidad de plan
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Ancho de banda - Configuración accediendo al router
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Ancho de banda-Informativo de banda - distancia 2.4gh
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Ancho de banda-Informativo de banda - distancia 5gh
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Lentitud - Intermitencia- Configuración accediendo al router
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Lentitud - Intermitencia-Cambio de nombre de red (SSID)+ clave
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Mesh-Reinicio de dispositivo
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: Repetidores externos-Orientación general
MEDIO: Internet Wi-FiTIPO: ProblemaMOTIVO: LOS verde - Perdida total-WIFI desactivado
Y si se trata de un Mesh (en alquiler), ir al proceso PR.ATCVOZ.007.PROCESO DE CROSS SELLING. Asimismo, ofrecer el cableado del mesh. Si el cliente acepta, completar el siguiente formulario: https://forms.cloud.microsoft/pages/responsepage.aspx?id=B1bL-kMKCUSswbHiafr3qBVjy62v5PNOlTcZW7V3MJVUQ0RCWTVDM1hNS0M2S0tMSDU1WFZDRloxUy4u&route=shorturl
Con esto termina la atención.
Si no se cumplen las reglas de venta:
En caso de no cumplir los requisitos de venta, el asesor de ATC comunica al cliente que por el momento no se podrá continuar con la venta y si desea podrá contactarse más adelante.
Speech:
“(Nombre del cliente), te comento que, lamentablemente, por el momento no podremos continuar con la venta. Te pedimos, por favor, comunicarte nuevamente con nosotros más adelante.”
Tipificar como informativo:
MEDIO: EquiposTIPO: InformativoMOTIVO: Mesh / Cómo solicitar cableado
Finalmente, se procede al cierre:
Cierre de la atención — recomendación sobre redes Wi-Fi:
“Antes de finalizar, quiero comentarte algunas consideraciones importantes sobre las redes Wi-Fi, (Nombre del cliente):Red 2.4 GHz:• Por la tecnología de esta banda, la velocidad máxima que se alcanza es de aproximadamente 50 a 60 Mbps, independientemente del plan contratado.• Te recomendamos realizar la prueba de velocidad a una distancia máxima de 2 metros del router.Red 5 GHz:• En equipos de gama media, la velocidad máxima es de aproximadamente 300 Mbps.• En equipos de gama premium, la velocidad máxima es de aproximadamente 600 Mbps.”
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Paso 41. Refresh de canales
Realizar los siguientes pasos en el Smart Wi-fi:
Ingresa a Smart Wi-Fi e introduce la dirección MAC del cliente.
Dirígete a Más → Wi-Fi Optimization.
Desactiva los botones Auto Channel de las bandas de 2.4 GHz y 5 GHz y, posteriormente, vuelve a activarlos.
El asesor continúa con el Paso 42.
Paso 42. Configuración de dominio
En la IP del cliente realiza lo siguiente:
Ingresa a CRM Experiencia, accede a la información de la ONT y copia la IP que figura.
Utilizando la IP obtenida e introduce las credenciales correspondientes según el modelo del equipo: Wi-Fi 6 o Wi-Fi 5.
Vía página de acceso del router (ingresando por IP de servicio) — credenciales según modelo:
WiFi 6: usuario: Epuser / contraseña: WIN.user
WiFi 5 (página azul): usuario: Epuser / contraseña: userEp
NOTA: De no acceder con la clave usar la clave del sticker del cliente
Ingresa a la plataforma ir a Advanced.
Dirígete a WLAN y selecciona la banda 2.4 GHz. Ingresa a Advanced Network y, en Regulatory Domain, selecciona Brasil. Haz clic en Apply.
El asesor continúa con el Paso 43.
Paso 43. Revisar dispositivo del cliente
El asesor a través del Smart Wifi, buscar al cliente por MAC desde el módulo Home Insight y acceder al dispositivo reportado. Una vez ubicado, deberá:
Ir a la sección KPI View.
Seleccionar el dispositivo correspondiente.
Verificar el histórico de la señal (dBm) para identificar si la potencia de la señal ha sido constantemente baja o si presenta variaciones significativas en el tiempo.
Esta información permitirá evaluar si el inconveniente está relacionado con la ubicación del equipo, interferencias o limitaciones del propio dispositivo.
El asesor continúa con el Paso 44.
Paso 44. Solicitar al cliente que reinicie su dispositivo
El asesor debe pedir al cliente que reinicie el dispositivo con el que está realizando las pruebas de conectividad, con el fin de descartar fallos temporales en el equipo que puedan estar afectando la navegación o la velocidad del servicio.
Speech sugerido:
“(Nombre), para descartar cualquier inconveniente temporal, ¿podría reiniciar el dispositivo desde el que estamos realizando las pruebas? Luego continuamos con la validación.”
El asesor continúa con el Paso 45.
Paso 45. Solicitar al cliente realizar el test de velocidad
Solicitar al cliente que realice una prueba de velocidad ingresando a la página: www.speedtest.net, seleccionando como servidor: Lima - WIN. La prueba debe realizarse desde una PC o laptop conectado a la Red Wifi.
Speech sugerido:
“(Nombre), ¿podría realizar un test de velocidad en Speedtest, seleccionando el servidor Lima - WIN, desde una PC o laptop conectada a su red Wi-Fi?”
Importante: informar al cliente que, mediante conexión cableada, WIN garantiza el 70% de la velocidad contratada.
El asesor continúa con el Paso 46.
Paso 46. Realizar test de velocidad
Informar al cliente que se procederá a realizar una prueba de velocidad en el router.
Speech sugerido:
“(Nombre), vamos a realizar una prueba de velocidad para validar el rendimiento de su servicio y continuar con la atención.”
Pasos a seguir en la plataforma Smart Wifi:
Dirigirse a la opción “Issue View” y hacer clic en el botón “Speed Test”.
En el menú inferior, seleccionar el botón “Start” para iniciar la prueba.
Una vez finalizado el test, considerar el valor arrojado por el Gateway (router).
El asesor continúa con el Paso 47.
Paso 47. Validar resultados del test de velocidad
El asesor debe comparar los resultados del test de velocidad realizado por el cliente con los valores obtenidos desde Smart Wifi.
Validar que ambos resultados estén dentro de los parámetros establecidos.
Si existe una diferencia significativa entre ambos, se deberá considerar la posibilidad de interferencias, limitaciones del equipo o problemas en la red interna.
Según los resultados:
Si ambos test reflejan velocidades dentro del rango esperado: el asesor continúa con el Paso 48.
Si persiste una diferencia considerable o los valores están fuera del rango: el asesor continúa con el Paso 55.
Importante: en esta salida la normativa lleva directamente a la validación de alquiler de mesh, sin pasar por la prueba en ventana de incógnito.
Paso 48. Validar con el cliente si está conforme con la cobertura
El asesor debe consultar al cliente si está satisfecho con la cobertura Wi-Fi dentro de su domicilio.
Speech sugerido:
“(Nombre), según el resultado del test de velocidad, ¿considera que la velocidad de su conexión Wi-Fi es adecuada en su domicilio?”
Si el cliente está conforme: tipificar:
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: Ancho de banda-Informativo de banda - distancia 2.4gh
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: Ancho de banda-Informativo de banda - distancia 5gh
Pérdida total:
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: LOS verde - Perdida total-WIFI desactivado
Lentitud/Intermitencia:
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: Lentitud - Intermitencia-Cambio de nombre de red (SSID)+ clave
Finalmente, se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el cliente no está conforme: el asesor continúa con el Paso 49.
Importante: en este punto la normativa deja sin número la actividad de destino; por el orden del proceso, corresponde la prueba en ventana de incógnito.
Paso 49. Indicar al cliente que acceda desde una ventana en incógnito
El asesor debe solicitar al cliente que repita el test de velocidad desde una ventana en modo incógnito del navegador. Esto permitirá descartar interferencias causadas por extensiones, cookies o historial del navegador.
Instrucciones para el cliente:
En Google Chrome: presionar Ctrl + Shift + N (o Cmd + Shift + N en Mac).
En Mozilla Firefox: presionar Ctrl + Shift + P.
El asesor continúa con el Paso 50.
Paso 50. Solicitar al cliente realizar el test de velocidad (incógnito)
Solicitar al cliente que realice una prueba de velocidad ingresando a la página: www.speedtest.net, seleccionando como servidor: Lima - WIN. La prueba debe realizarse desde una PC o laptop conectado a la Red Wifi.
Speech sugerido:
“(Nombre), ¿podría realizar un test de velocidad en Speedtest, seleccionando el servidor Lima - WIN, desde una PC o laptop conectada a su red Wi-Fi?”
Importante: informar al cliente que, mediante conexión cableada, WIN garantiza el 70% de la velocidad contratada.
El asesor continúa con el Paso 51.
Paso 51. Realizar test de velocidad (incógnito)
Informar al cliente que se procederá a realizar una prueba de velocidad en el router.
Speech sugerido:
“(Nombre), vamos a realizar una prueba de velocidad para validar el rendimiento de su servicio y continuar con la atención.”
Pasos a seguir en la plataforma Smart Wifi:
Dirigirse a la opción “Issue View” y hacer clic en el botón “Speed Test”.
En el menú inferior, seleccionar el botón “Start” para iniciar la prueba.
Una vez finalizado el test, considerar el valor arrojado por el Gateway (router).
El asesor continúa con el Paso 52.
Paso 52. Validar resultados del test de velocidad (incógnito)
El asesor debe comparar los resultados del test de velocidad realizado por el cliente con los valores obtenidos desde Smart Wifi.
Validar que ambos resultados estén dentro de los parámetros establecidos.
Si existe una diferencia significativa entre ambos, se deberá considerar la posibilidad de interferencias, limitaciones del equipo o problemas en la red interna.
Según los resultados:
Si ambos test reflejan velocidades dentro del rango esperado: el asesor continúa con el Paso 53.
Si persiste una diferencia considerable o los valores están fuera del rango: el asesor continúa con el Paso 55.
Paso 53. Validar con el cliente si está conforme con la cobertura (incógnito)
El asesor debe consultar al cliente si está satisfecho con la cobertura Wi-Fi dentro de su domicilio.
Speech sugerido:
“(Nombre), según el resultado del test de velocidad, ¿considera que la velocidad de su conexión Wi-Fi es adecuada en su domicilio?”
Si el cliente está conforme: tipificar:
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: Ancho de banda-Informativo de banda - distancia 2.4gh
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: Ancho de banda-Informativo de banda - distancia 5gh
Pérdida total:
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: LOS verde - Perdida total-WIFI desactivado
Lentitud/Intermitencia:
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: Lentitud - Intermitencia-Cambio de nombre de red (SSID)+ clave
Finalmente, se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el cliente no está conforme: el asesor continúa con el Paso 54.
Paso 54. Validación de resultados en incógnito
Decisión: ¿los resultados del test son conformes?
NO: se evalúa si es necesario probar en otro equipo.
Decisión: ¿es la primera prueba realizada?
NO — problema persiste, cliente no crítico: tipificar:
Ancho de banda:
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: Ancho de banda-Informativo de banda - distancia 2.4gh
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: Ancho de banda-Informativo de banda - distancia 5gh
Pérdida total:
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: LOS verde - Perdida total-WIFI desactivado
Lentitud/Intermitencia:
MEDIO: Internet WiFiTIPO: ProblemaMOTIVO: Lentitud - Intermitencia-Cambio de nombre de red (SSID)+ clave
Fin de la atención.
Cierre de la atención — recomendación sobre redes Wi-Fi:
“Antes de finalizar, quiero comentarte algunas consideraciones importantes sobre las redes Wi-Fi, (Nombre del cliente):Red 2.4 GHz:• Por la tecnología de esta banda, la velocidad máxima que se alcanza es de aproximadamente 50 a 60 Mbps, independientemente del plan contratado.• Te recomendamos realizar la prueba de velocidad a una distancia máxima de 2 metros del router.Red 5 GHz:• En equipos de gama media, la velocidad máxima es de aproximadamente 300 Mbps.• En equipos de gama premium, la velocidad máxima es de aproximadamente 600 Mbps.”
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
SÍ: solicitar al cliente probar en otro dispositivo.
Decisión: ¿el cliente acepta probar en otro dispositivo?
SÍ: el flujo redirige al evento “Pruebas de 2do equipo” (para reiniciar pruebas con el nuevo dispositivo). La normativa no numera este destino; por su contenido, corresponde a la validación de equipo secundario (Paso 18).
NO: se evalúa el perfil del cliente. Decisión: ¿cliente crítico?
Si el cliente es crítico (registrar ticket a AT):
Importante: el título de esta actividad en la normativa dice “por cable”, pero los tickets corresponden a Wi-Fi (conexión inalámbrica).
Si el inconveniente es pérdida total:
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: .Los verde
Motivo: Perdida Total
Conexión: Inalámbrica
Plantilla:
|Dispositivo(s) afectado(s)| 1 dispositivo / Todos los dispositivos|VPN descartada| SI/NO|Banda con inconveniente| 2.4GHz / 5GHz / Ambas|Conexión directa al router (no mesh/repetidor de terceros)| SI/NO|Distancia al router| Dentro / Fuera del rango óptimo|Condiciones de ubicación del router| Óptimas / No óptimas|Entorno físico (interferencias: microondas, espejos, etc.)| Óptimo / No óptimo|Nivel de señal (DBM)| (valor, ej. -35 dBm)|Reseteo de fábrica realizado| SI/NO|VAS aplicado| SI/NO|Teléfono de contacto|
Realizar transferencia con AT:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el inconveniente es intermitencia:
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: .Los verde
Motivo: Intermitencia
Conexión: Inalámbrica
Plantilla:
|Dispositivo(s) afectado(s)| 1 dispositivo / Todos los dispositivos|VPN descartada| SI/NO|Banda con inconveniente| 2.4GHz / 5GHz / Ambas|Conexión directa al router (no mesh/repetidor de terceros)| SI/NO|Distancia al router| Dentro / Fuera del rango óptimo|Condiciones de ubicación del router| Óptimas / No óptimas|Entorno físico (interferencias: microondas, espejos, etc.)| Óptimo / No óptimo|Nivel de señal (DBM)| (valor, ej. -35 dBm)|Reseteo de fábrica realizado| SI/NO|VAS aplicado| SI/NO|Teléfono de contacto|
Realizar transferencia con AT:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el inconveniente es lentitud:
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: .Los verde
Motivo: Lentitud
Conexión: Inalámbrica
Plantilla:
|Dispositivo(s) afectado(s)| 1 dispositivo / Todos los dispositivos|VPN descartada| SI/NO|Banda con inconveniente| 2.4GHz / 5GHz / Ambas|Conexión directa al router (no mesh/repetidor de terceros)| SI/NO|Distancia al router| Dentro / Fuera del rango óptimo|Condiciones de ubicación del router| Óptimas / No óptimas|Entorno físico (interferencias: microondas, espejos, etc.)| Óptimo / No óptimo|Nivel de señal (DBM)| (valor, ej. -35 dBm)|Reseteo de fábrica realizado| SI/NO|VAS aplicado| SI/NO|Teléfono de contacto|
Realizar transferencia con AT:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el inconveniente es ancho de banda:
Crear ticket para AT:
En CRM Experiencia, dentro del módulo de Contactos, en el panel de “Registro de llamada recibida”, hacer clic en el botón Escalar. A continuación, en el desplegable Tipo usuario, seleccionar Cliente. Ingresar el número de documento del cliente y seleccionar la dirección del pedido en donde se presenta la incidencia, y esperar que carguen los demás campos.
Para generar el ticket para AT, completar la información de Canal, Tipo y Motivo según la casuística presentada:
Canal: Soporte tecnológico
Tipo: .Los verde
Motivo: Ancho de Banda
Conexión: Inalámbrica
Plantilla:
|Dispositivo(s) afectado(s)| 1 dispositivo / Todos los dispositivos|VPN descartada| SI/NO|Banda con inconveniente| 2.4GHz / 5GHz / Ambas|Conexión directa al router (no mesh/repetidor de terceros)| SI/NO|Distancia al router| Dentro / Fuera del rango óptimo|Condiciones de ubicación del router| Óptimas / No óptimas|Entorno físico (interferencias: microondas, espejos, etc.)| Óptimo / No óptimo|Nivel de señal (DBM)| (valor, ej. -35 dBm)|Reseteo de fábrica realizado| SI/NO|VAS aplicado| SI/NO|Teléfono de contacto|
Realizar transferencia con AT:
Realizar el intento de transferencia de 20 segundos al equipo de Atención Tecnológica.
Speech:
“Para que tengas la mejor atención posible, te voy a transferir con el área de (indicar área), quienes podrán ayudarte de inmediato. Solo te pido un momento, por favor.”
En caso de transferencia exitosa:
Importante: transferir y contextualizar al equipo de 2da línea sobre la solicitud del cliente. Si se logra el contacto con el asesor de AT, el asesor de ATC debe brindarle la información del cliente (Nombres), además del número de ticket.
Fin de la atención (en este caso no se aplica el cierre de la atención). Con esto termina la atención.
En caso de transferencia no exitosa:
Informar al cliente que no ha sido posible completar la transferencia en estos momentos. Indicarle que se ha registrado su caso y que un equipo especializado se contactará con él en un plazo no mayor a 20 minutos.
Speech:
“(Nombre del cliente), en este momento, todos nuestros especialistas están en atención. Así que voy a registrar tu ticket N.º XXX para que se comuniquen contigo apenas quede uno disponible, dentro de un máximo de 20 minutos. ¿Te parece bien?”
Nota: antes de culminar la atención, indicar al cliente el código ID generado por la derivación con Atención Tecnológica. Este código se encuentra dentro de la tipificación generada automáticamente al generar el ticket de AT.
Fin de la atención. Se procede al cierre:
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
Si el cliente NO es crítico: finalizar la atención y tipificar:
MEDIO: Internet WifiTIPO: ProblemaMOTIVO: dependiendo de la casuística
Con esto termina la atención.
Validar con el cliente si está conforme con la cobertura.
Importante: la normativa repite aquí la pregunta de conformidad ya realizada en el paso anterior.
Decisión: ¿cliente conforme?
SÍ: finalizar la atención y tipificar:
MEDIO: Internet WifiTIPO: ProblemaMOTIVO: dependiendo de la casuística
Con esto termina la atención.
NO: validar si el cliente califica al alquiler de mesh. El asesor continúa con el Paso 55.
Paso 55. Validar si el cliente califica al alquiler de mesh
El asesor debe validar si el distrito del cliente cumple con las reglas de venta y si la zona se encuentra clasificada como de alto riesgo o bajo riesgo.
DISTRITOS DE ALTO RIESGO
LIMA:
Callao
Carabayllo
Comas
El Agustino
Independencia
La Perla
La Punta
Los Olivos
Rímac
San Juan de Lurigancho
San Juan de Miraflores
San Martín de Porres
Santa Anita
Villa El Salvador
Villa María del Triunfo
Provincia:
Castilla (Piura)
Chimbote
José Leonardo Ortiz (Chiclayo)
La Victoria (Chiclayo)
Piura
Santa (Chimbote)
Veintiséis de Octubre (Piura)
REGLAS DE DISPOSITIVOS: MESH
ZONA ALTO RIESGO:
Con 0 Mesh: Aplica como máximo 2 WINBOX / 1 MESH Y/O 1 WINBOX
Con 1 Mesh: Aplica como máximo 2 WINBOX / 1 MESH O 1 WINBOX
ZONA BAJO RIESGO:
Con 0 Mesh: Aplica como máximo 2 WINBOX / 2 MESH Y/O 2 WINBOX
Con 1 Mesh:
2 MESH Y/O 1 WINBOX
1 MESH Y/O 2 WINBOX
Con 2 Mesh:
2 WINBOX
2 MESH
1 MESH Y 1 WINBOX
Si se cumplen las reglas de venta y se trata de un Mesh (en alquiler): ir al proceso PR.ATCVOZ.007.PROCESO DE CROSS SELLING. Asimismo, ofrecer el cableado del mesh. Si el cliente acepta, completar el siguiente formulario: https://forms.cloud.microsoft/pages/responsepage.aspx?id=B1bL-kMKCUSswbHiafr3qBVjy62v5PNOlTcZW7V3MJVUQ0RCWTVDM1hNS0M2S0tMSDU1WFZDRloxUy4u&route=shorturl
Con esto termina la atención.
Si no se cumplen las reglas de venta:
Importante: la normativa enviaba esta rama a una actividad que ya no forma parte de ella; en este manual se enlaza con el cierre de la atención.
Cierre de la atención:
Hacer la pregunta de aseguramiento:
“¿Todo claro con la información brindada (nombre del cliente)?”
Si responde que no: absolver dudas/consultas.
Si responde que sí:
“¿Hay algo más en lo que pueda ayudarte?”
Importante: derivar a encuesta únicamente a encuesta o fomentar el uso de la app a clientes conformes con la atención.
Encuesta en frío:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Mañana recibirás una encuesta por WhatsApp para calificar tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Encuesta en caliente:
“¡Ha sido un gusto atenderte hoy (Nombre del cliente)!Recuerda que siempre puedes comunicarte con nosotros cuando lo necesites.Te voy a transferir a una breve encuesta para que califiques tu experiencia con esta atención, tu opinión nos ayudará muchísimo a seguir mejorando.¡Muchas gracias, que tengas un(a) excelente día/tarde/noche!”
Con esto termina la atención.
