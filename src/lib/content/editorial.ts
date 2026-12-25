/**
 * Reescriburas editoriales de los artículos heredados.
 *
 * ## Por qué existe esta capa y no se edita el export
 *
 * El cuerpo de los 78 artículos vive en `content/wp-export/posts.json`, que es
 * un volcado de WordPress. Si se corrigieran los encabezados ahí, el siguiente
 * `npm run sync:content` los borraría sin avisar: se perdería el trabajo y
 * nadie sabría por qué. Esta capa se aplica **después** de leer el volcado, así
 * que sobrevive a cualquier re-sincronización.
 *
 * ## Qué cambia y qué no
 *
 * Solo el texto de los encabezados `<h2>`. No se toca ni una frase del cuerpo:
 * el contenido es del cliente y lo que se corrige es la forma de titularlo, no
 * lo que dice.
 *
 * ## Por qué encabezados en forma de pregunta
 *
 * Un buscador con respuesta generativa extrae pares pregunta-respuesta. Un
 * titular como «Señales que indican que debe llamar a un técnico» es buena
 * prosa, pero no se puede citar como respuesta a nada: no formula la pregunta
 * que el lector trae. «¿Qué señales indican que hay que llamar a un técnico?»
 * sí, y el párrafo que viene debajo es exactamente la respuesta.
 *
 * Antes de esta capa, 70 de los 77 artículos no tenían ni un solo encabezado
 * en forma de pregunta. El piloto cubre cinco; el resto se irá extendiendo con
 * el mismo criterio: si el párrafo responde a una pregunta, el encabezado la
 * formula.
 *
 * ## Regla de redacción
 *
 * El texto nuevo no inventa contenido. Se limita a convertir en pregunta lo que
 * el encabezado ya afirmaba. Cuando el original era una afirmación con sujeto
 * propio («La prevención empieza con una instalación bien atendida»), la
 * pregunta recoge lo que el párrafo responde de verdad, no lo que el titular
 * sugería.
 */

/** Path público → { texto original del h2 → texto nuevo }. */
export const REESCRITURAS: Record<string, Record<string, string>> = {
  "/calidad/agua-purificada-calidad-cada-dia/": {
    "Agua purificada no significa lo mismo en todos los casos":
      "¿Por qué «agua purificada» no significa lo mismo siempre?",
    "Qué aporta un dispensador conectado a la red":
      "¿Qué aporta conectarlo a la red?",
    "Higiene, mantenimiento y servicio: la parte que no se ve":
      "¿Qué hay detrás de la higiene y el mantenimiento?",
    "Cómo elegir un sistema de agua purificada con criterio":
      "¿Cómo se elige con criterio?",
    "Una decisión práctica para el día a día":
      "¿Por qué es una decisión práctica?",
  },
  "/calidad/certificaciones-de-purificadores-de-agua/": {
    "Qué validan las certificaciones de purificadores de agua":
      "¿Qué validan las certificaciones de un purificador?",
    "Las normas más conocidas y cómo interpretarlas":
      "¿Cómo se interpretan las normas más conocidas?",
    "Certificación, instalación y mantenimiento: las tres partes de la calidad":
      "¿Por qué la calidad son tres partes y no una?",
    "Cómo evaluar una certificación antes de elegir":
      "¿Cómo evaluar una certificación antes de elegir?",
    "Señales de una solución confiable":
      "¿Qué señales indican una solución confiable?",
  },
  "/calidad/evaluacion-filtros-bacterianos/": {
    "Qué evalúa realmente un filtro bacteriano":
      "¿Qué evalúa realmente un filtro bacteriano?",
    "Evaluación de filtros bacterianos: las evidencias que debe pedir":
      "¿Qué evidencias conviene pedir de un filtro bacteriano?",
    "Cómo convertir la evaluación en un plan de mantenimiento":
      "¿Cómo se convierte esa evaluación en un plan de mantenimiento?",
    "Señales de que es momento de revisar el sistema":
      "¿Qué señales indican que hay que revisar el sistema?",
    "Elegir un proveedor que responda por todo el sistema":
      "¿Cómo elegir un proveedor que responda por todo el sistema?",
  },
  "/casos/caso-planta-con-agua-filtrada/": {
    "El reto: abastecer a muchos usuarios sin fricción":
      "¿Cuál era el reto de la planta?",
    "La solución para una planta con agua filtrada":
      "¿Qué solución se instaló?",
    "Qué cambió en la operación diaria":
      "¿Qué cambió en la operación diaria?",
    "Cómo elegir el sistema adecuado para su instalación":
      "¿Cómo elegir el sistema para una instalación así?",
    "Agua disponible también es una decisión operativa":
      "¿Por qué el agua disponible es una decisión operativa?",
  },
  "/cobertura/agua-purificada-panama-oeste/": {
    "Qué esperan hoy los clientes de agua purificada en Panamá Oeste":
      "¿Qué esperan hoy los clientes en Panamá Oeste?",
    "Agua purificada Panamá Oeste para casa, oficina y alto tránsito":
      "¿Qué solución corresponde a cada espacio?",
    "Lo que de verdad marca la diferencia en un sistema de purificación":
      "¿Qué marca la diferencia de verdad?",
    "El error más común al comparar opciones":
      "¿Cuál es el error más común al comparar?",
    "Flexibilidad real: alquiler, compra o plan con opción a compra":
      "¿Qué modalidad es más flexible?",
    "Higiene y confianza: por qué el formato Touchless® gana terreno":
      "¿Por qué gana terreno el formato Touchless®?",
    "Servicio técnico: el factor que casi siempre decide a largo plazo":
      "¿Por qué decide el servicio técnico a largo plazo?",
    "Cómo saber si ya es momento de cambiar de sistema":
      "¿Cómo saber si toca cambiar de sistema?",
  },
  "/cobertura/hidratacion-empresarial-panama-oeste/": {
    "Cuando el agua es parte de la operación":
      "¿Cuándo pasa el agua a ser parte de la operación?",
    "Qué debe incluir una solución de hidratación empresarial":
      "¿Qué debe incluir la solución?",
    "Cómo elegir el equipo según el flujo de personas":
      "¿Cómo se elige el equipo según el flujo de personas?",
    "El servicio técnico no es un extra":
      "¿Por qué el servicio técnico no es un extra?",
    "Flexibilidad para administrar mejor el presupuesto":
      "¿Cómo ayuda la flexibilidad al presupuesto?",
    "Una decisión visible para empleados y visitantes":
      "¿Por qué es una decisión visible?",
  },
  "/equipos/agua-fria-purificada-sin-botellon/": {
    "Qué cambia con el agua fría purificada sin botellón":
      "¿Qué cambia al pasar al agua fría sin botellón?",
    "Cuándo merece la pena instalar un sistema sin botellón":
      "¿Cuándo merece la pena instalarlo?",
    "Lo que de verdad hay que comparar antes de decidir":
      "¿Qué hay que comparar antes de decidir?",
    "En casa: comodidad, sabor y menos fricción":
      "¿Qué cambia en casa?",
    "En empresas: continuidad operativa e imagen":
      "¿Qué cambia en una empresa?",
    "Lo que suele preocupar y la respuesta honesta":
      "¿Qué suele preocupar a quien lo considera?",
    "Cómo elegir sin complicarte de más":
      "¿Cómo elegir sin complicarse?",
  },
  "/equipos/como-elegir-bebederos-comerciales-fiables/": {
    "Qué debe resolver un bebedero comercial":
      "¿Qué debe resolver un bebedero comercial?",
    "Bebederos comerciales según el nivel de tráfico":
      "¿Qué bebedero corresponde a cada nivel de tráfico?",
    "La filtración no debe ser un elemento secundario":
      "¿Por qué la filtración no es secundaria?",
    "Higiene: diseño, uso y mantenimiento":
      "¿Cómo se sostiene la higiene?",
    "Comprar, alquilar o elegir un plan flexible":
      "¿Conviene comprar, alquilar o un plan flexible?",
    "Preguntas que conviene hacer antes de instalar":
      "¿Qué preguntas hacer antes de instalar?",
    "El valor está en la continuidad del servicio":
      "¿Dónde está el valor real?",
  },
  "/equipos/como-elegir-fuente-touchless-escolar/": {
    "Cómo elegir una fuente touchless escolar según la demanda":
      "¿Cómo se elige según la demanda?",
    "Priorice higiene sin complicar el uso":
      "¿Cómo se prioriza la higiene sin complicar el uso?",
    "Revise la instalación antes de comprar":
      "¿Qué revisar en la instalación antes de comprar?",
    "No compare solo el precio de la fuente":
      "¿Por qué no comparar solo el precio?",
    "Señales de que está eligiendo bien":
      "¿Qué señales indican que se elige bien?",
  },
  "/equipos/dispensador-para-oficina-panama-que-elegir/": {
    "Qué debe resolver un dispensador para oficina Panamá":
      "¿Qué debe resolver un dispensador de oficina?",
    "No todos los equipos sirven para el mismo tipo de oficina":
      "¿Por qué no sirve el mismo equipo para toda oficina?",
    "La pureza del agua importa más de lo que parece":
      "¿Por qué importa la pureza del agua?",
    "El precio importa, pero el coste real importa más":
      "¿Por qué importa más el coste real?",
    "Suscripción, alquiler con opción a compra o compra directa":
      "¿Qué modalidad conviene?",
    "Señales de un proveedor confiable":
      "¿Qué señales indican un proveedor confiable?",
    "Cómo elegir sin complicarse de más":
      "¿Cómo elegir sin complicarse?",
    "Dispensador para oficina Panamá según el uso real":
      "¿Cómo cambia según el uso real?",
    "Lo que más valoran hoy las oficinas":
      "¿Qué valoran hoy las oficinas?",
  },
  "/equipos/dispensador-purificador-para-hogar-como-elegir/": {
    "Por qué un dispensador purificador para hogar tiene sentido hoy":
      "¿Por qué tiene sentido hoy en casa?",
    "Qué debe ofrecer un buen dispensador purificador para hogar":
      "¿Qué debe ofrecer?",
    "Comprar, alquilar o suscribirse: qué opción conviene más":
      "¿Qué modalidad conviene en casa?",
    "Señales de que en casa ya hace falta cambiar de sistema":
      "¿Qué señales indican que toca cambiar?",
    "Errores comunes al elegir un sistema de agua para casa":
      "¿Qué errores se cometen al elegir?",
    "Qué gana una familia cuando cambia a agua purificada conectada":
      "¿Qué gana la familia con el cambio?",
    "Elegir bien es elegir tranquilidad":
      "¿Por qué elegir bien es elegir tranquilidad?",
  },
  "/equipos/dispensador-purificador-para-oficina/": {
    "Por qué un dispensador purificador para oficina cambia la operativa":
      "¿Qué cambia en la operativa de la oficina?",
    "Qué debe ofrecer un buen sistema para oficina":
      "¿Qué debe ofrecer el sistema?",
    "Coste fijo frente a gasto variable":
      "¿Por qué importa pasar a coste fijo?",
    "Menos botellones, más espacio y menos incidencias":
      "¿Qué se gana en espacio e incidencias?",
    "Cómo elegir el modelo adecuado sin complicarse":
      "¿Cómo elegir el modelo?",
    "Lo que muchas empresas pasan por alto":
      "¿Qué se suele pasar por alto?",
    "Cuándo compensa dar el paso":
      "¿Cuándo compensa dar el paso?",
  },
  "/equipos/dispensadores-purificadores-para-empresas/": {
    "Por qué las empresas están cambiando su forma de hidratarse":
      "¿Por qué las empresas están cambiando?",
    "Qué debe ofrecer un dispensador para uso empresarial":
      "¿Qué debe ofrecer un dispensador empresarial?",
    "Dispensadores purificadores para empresas según el espacio":
      "¿Qué dispensador corresponde a cada espacio?",
    "Comprar, alquilar o elegir una suscripción":
      "¿Qué modalidad conviene a la empresa?",
    "Cómo calcular la capacidad que necesita su empresa":
      "¿Cómo se calcula la capacidad?",
    "El mantenimiento es parte de la calidad del agua":
      "¿Por qué el mantenimiento es parte de la calidad?",
    "Una decisión que se nota cada día":
      "¿Cómo se nota la decisión cada día?",
  },
  "/equipos/fuente-de-agua-cual-elegir-y-por-que/": {
    "Qué debe ofrecer una buena fuente de agua":
      "¿Qué debe ofrecer una buena fuente?",
    "Fuente de agua para casa, oficina o alto tránsito":
      "¿Qué fuente corresponde a cada espacio?",
    "Tipos de fuente de agua y cómo elegir":
      "¿Qué tipos hay y cómo se eligen?",
    "Higiene, filtración y confianza":
      "¿Qué papel juegan higiene y filtración?",
    "El mantenimiento no es un extra":
      "¿Por qué el mantenimiento no es un extra?",
    "Comprar, alquilar o buscar una opción flexible":
      "¿Qué modalidad conviene?",
    "Señales de que necesitas cambiar tu fuente de agua actual":
      "¿Qué señales indican que hay que cambiarla?",
  },
  "/equipos/fuente-de-agua-para-alto-trafico/": {
    "Qué exige una fuente de agua para alto tráfico":
      "¿Qué exige una fuente para alto tráfico?",
    "Calcule la demanda antes de elegir el modelo":
      "¿Cómo se calcula la demanda antes de elegir?",
    "La higiene debe formar parte del diseño":
      "¿Por qué la higiene forma parte del diseño?",
    "Instalación y servicio: la diferencia entre tener un equipo y contar con una solución":
      "¿Qué diferencia hay entre un equipo y una solución?",
    "Señales de que su instalación necesita una fuente de mayor capacidad":
      "¿Qué señales piden más capacidad?",
  },
  "/equipos/fuente-de-agua-touchless-cuando-compensa/": {
    "Qué resuelve una fuente de agua touchless":
      "¿Qué resuelve una fuente touchless?",
    "Fuente de agua touchless y agua purificada: por qué van juntas":
      "¿Por qué van juntas touchless y purificación?",
    "Dónde tiene más sentido instalarla":
      "¿Dónde tiene más sentido instalarla?",
    "Lo que hay que mirar antes de elegir una fuente de agua touchless":
      "¿Qué mirar antes de elegir?",
    "Higiene sí, pero con una visión realista":
      "¿Qué cabe esperar de la higiene sin contacto?",
    "Cuándo compensa frente a otras opciones":
      "¿Cuándo compensa frente a otras opciones?",
    "El valor del servicio detrás del equipo":
      "¿Qué valor aporta el servicio?",
    "La decisión correcta no empieza por el precio":
      "¿Por qué no empezar por el precio?",
  },
  "/equipos/guia-bebederos-plantas-industriales/": {
    "Guía para bebederos en plantas: qué evaluar primero":
      "¿Qué evaluar primero en una planta?",
    "Calidad del agua: la base de una buena decisión":
      "¿Por qué la calidad del agua es la base?",
    "Higiene y acceso sin contacto":
      "¿Qué aporta el acceso sin contacto?",
    "Caudal y capacidad: donde más se cometen errores":
      "¿Dónde se comete el error más frecuente?",
    "Mantenimiento: un requisito operativo, no un extra":
      "¿Por qué el mantenimiento es un requisito?",
    "Comprar, alquilar o elegir un plan flexible":
      "¿Qué modalidad conviene en una planta?",
  },
  "/equipos/mejores-dispensadores-sin-botellon-hogar/": {
    "Qué hace que un dispensador sin botellón sea realmente una buena compra":
      "¿Qué hace buena una compra así?",
    "Mejores dispensadores sin botellón hogar: qué tipo elegir":
      "¿Qué tipo conviene en casa?",
    "Lo que más valora una familia en el día a día":
      "¿Qué valora una familia en el día a día?",
    "Cómo comparar opciones sin caer en promesas vacías":
      "¿Cómo comparar sin promesas vacías?",
    "Cuándo merece más la pena alquilar, suscribirse o comprar":
      "¿Cuándo conviene cada modalidad?",
    "Señales de que has encontrado una opción fiable":
      "¿Qué señales indican una opción fiable?",
  },
  "/equipos/mejores-equipos-para-llenar-botellas/": {
    "Qué deben ofrecer los mejores equipos para llenar botellas":
      "¿Qué debe ofrecer un equipo para llenar botellas?",
    "Fuente mural Touchless® con llenador automático":
      "¿Cuándo conviene una fuente mural con llenador?",
    "Dispensador purificador sin botellón para hogares y oficinas":
      "¿Cuándo conviene un dispensador sin botellón?",
    "Cómo elegir según el nivel de tráfico":
      "¿Cómo se elige según el tráfico?",
    "El coste real va más allá de comprar el equipo":
      "¿Por qué el coste real va más allá del equipo?",
    "Señales de que necesita actualizar su punto de hidratación":
      "¿Qué señales indican que hay que actualizarlo?",
  },
  "/equipos/mejores-fuentes-touchless-comerciales-panama/": {
    "Qué distingue a las mejores fuentes touchless comerciales":
      "¿Qué distingue a las mejores fuentes touchless?",
    "Fuente de pared con llenador de botellas: la opción para alto tránsito":
      "¿Cuándo conviene una fuente de pared con llenador?",
    "La purificación importa tanto como el sistema touchless":
      "¿Por qué importa igual la purificación?",
    "Cómo elegir una fuente touchless comercial en Panamá":
      "¿Cómo se elige en Panamá?",
    "Instalación y mantenimiento: donde se protege la inversión":
      "¿Dónde se protege la inversión?",
    "Cuándo conviene una solución comercial y cuándo otra más compacta":
      "¿Cuándo conviene una solución compacta?",
  },
  "/equipos/mejores-opciones-agua-residencial/": {
    "Mejores opciones de agua residencial según tu necesidad":
      "¿Qué opción de agua residencial conviene a cada necesidad?",
    "Cómo elegir entre las opciones de agua residencial":
      "¿Cómo elegir entre las opciones?",
    "Agua fría, higiene y comodidad diaria":
      "¿Qué aporta el agua fría en el día a día?",
    "Compra, alquiler o plan mensual: qué conviene más":
      "¿Conviene comprar, alquilar o pagar un plan mensual?",
    "Señales de que tu sistema necesita atención":
      "¿Qué señales indican que el sistema necesita atención?",
  },
  "/equipos/mejores-sistemas-hidratacion-empresarial/": {
    "Qué debe resolver un sistema de hidratación empresarial":
      "¿Qué debe resolver un sistema de hidratación empresarial?",
    "Mejores sistemas de hidratación empresarial según el espacio":
      "¿Qué sistema encaja en cada espacio?",
    "Cómo comparar sistemas de hidratación para empresas":
      "¿Cómo se comparan dos sistemas?",
    "Compra, alquiler o suscripción: qué modalidad conviene":
      "¿Qué modalidad conviene a una empresa?",
    "El mantenimiento es parte de la calidad del agua":
      "¿Por qué el mantenimiento es parte de la calidad?",
    "Una elección que se nota cada día":
      "¿Cómo se nota la elección cada día?",
  },
  "/equipos/purificador-de-agua-panama-que-elegir/": {
    "Qué debe ofrecer un purificador de agua Panamá":
      "¿Qué debe ofrecer un purificador en Panamá?",
    "Purificador de agua Panama para casa, oficina o alto tráfico":
      "¿Qué purificador corresponde a cada espacio?",
    "Lo que muchas comparativas no explican":
      "¿Qué suelen omitir las comparativas?",
    "Calidad certificada y mantenimiento: dos puntos que no se negocian":
      "¿Por qué no se negocian calidad y mantenimiento?",
    "Cómo tomar una buena decisión sin complicarse":
      "¿Cómo decidir sin complicarse?",
    "Cuándo merece la pena cambiar de sistema":
      "¿Cuándo merece la pena cambiar?",
    "Una compra práctica, no una apuesta":
      "¿Por qué es una compra práctica?",
  },
  "/equipos/resena-dispensador-conectado-a-tuberia/": {
    "Qué debe ofrecer un dispensador conectado a tubería":
      "¿Qué debe ofrecer un dispensador conectado a la tubería?",
    "Reseña del dispensador conectado a tubería: los puntos decisivos":
      "¿Cuáles son los puntos decisivos?",
    "El coste real: cuota, compra y servicio técnico":
      "¿Cuál es el coste real?",
    "Cuándo merece la pena instalarlo":
      "¿Cuándo merece la pena instalarlo?",
    "Cómo tomar una decisión con seguridad":
      "¿Cómo decidir con seguridad?",
  },
  "/equipos/resenas-llenadores-automaticos/": {
    "Qué revelan las reseñas de llenadores automáticos":
      "¿Qué revelan las reseñas de llenadores automáticos?",
    "No valore solo el equipo: valore el servicio":
      "¿Por qué valorar el servicio y no solo el equipo?",
    "Señales de una opinión creíble":
      "¿Qué señales hacen creíble una opinión?",
    "Capacidad, velocidad y ubicación: el contexto cambia la elección":
      "¿Por qué el contexto cambia la elección?",
    "Purificación: la parte que no siempre se ve":
      "¿Qué hay que mirar en la purificación?",
    "Preguntas que conviene hacer antes de contratar":
      "¿Qué preguntas hacer antes de contratar?",
    "Una decisión basada en experiencia verificable":
      "¿Cómo se decide con experiencia verificable?",
  },
  "/equipos/tipos-de-purificadores-sin-botellon/": {
    "Tipos de purificadores sin botellón según el espacio":
      "¿Qué tipos de purificador sin botellón hay según el espacio?",
    "No todos filtran de la misma forma":
      "¿Filtran todos igual?",
    "Cómo elegir entre los distintos purificadores sin botellón":
      "¿Cómo elegir entre los distintos tipos?",
    "Qué aporta un servicio integral de purificación":
      "¿Qué aporta un servicio integral?",
    "La elección correcta empieza por el uso real":
      "¿Por qué conviene empezar por el uso real?",
  },
  "/planes/ahorro-mensual-sin-botellones-empresariales/": {
    "Por qué los botellones elevan el coste real":
      "¿Por qué los botellones elevan el coste real?",
    "Cómo calcular el ahorro mensual sin botellones empresariales":
      "¿Cómo se calcula el ahorro mensual?",
    "Agua purificada: el valor que acompaña al ahorro":
      "¿Qué valor acompaña al ahorro?",
    "El equipo adecuado depende del uso real":
      "¿De qué depende el equipo adecuado?",
    "Mantener el ahorro exige mantenimiento planificado":
      "¿Cómo se mantiene el ahorro en el tiempo?",
    "Una decisión que mejora la operación diaria":
      "¿Cómo mejora la operación diaria?",
  },
  "/planes/alquiler-con-opcion-a-compra-agua/": {
    "Qué significa el alquiler con opción a compra de agua":
      "¿Qué significa el alquiler con opción a compra?",
    "Cuándo conviene más esta modalidad":
      "¿Cuándo conviene esta modalidad?",
    "Lo que debe incluir un buen plan":
      "¿Qué debe incluir un buen plan?",
    "Hogar, oficina o alto tráfico: no todas las necesidades son iguales":
      "¿Cómo cambia según el espacio?",
    "La diferencia entre precio y coste real":
      "¿Qué diferencia hay entre precio y coste real?",
    "Ventajas reales del alquiler con opción a compra de agua":
      "¿Qué ventajas tiene de verdad?",
    "Qué preguntas conviene hacer antes de firmar":
      "¿Qué preguntar antes de firmar?",
    "Por qué esta fórmula encaja bien con decisiones inteligentes":
      "¿Por qué encaja con decisiones ajustadas?",
  },
  "/planes/alquiler-de-dispensador-de-agua-que-conviene/": {
    "Por qué el alquiler de dispensador de agua gana terreno":
      "¿Por qué gana terreno el alquiler?",
    "Qué incluye realmente un buen servicio de alquiler":
      "¿Qué incluye un buen alquiler?",
    "Alquiler o compra: depende del uso y del horizonte de decisión":
      "¿Alquilar o comprar?",
    "Qué debe evaluar una empresa antes de contratar":
      "¿Qué debe evaluar una empresa?",
    "Qué valora una familia al elegir este servicio":
      "¿Qué valora una familia?",
    "Señales de que una propuesta merece confianza":
      "¿Qué señales dan confianza?",
    "El precio importa, pero no es lo único":
      "¿Qué más hay que mirar?",
    "Cómo tomar una buena decisión sin complicarse":
      "¿Cómo decidir sin complicarse?",
  },
  "/planes/alquiler-versus-compra-de-purificadores/": {
    "Alquiler versus compra de purificadores: la diferencia real":
      "¿Cuál es la diferencia real entre alquilar y comprar?",
    "Cuándo conviene alquilar un purificador de agua":
      "¿Cuándo conviene alquilar?",
    "Cuándo puede ser mejor comprar":
      "¿Cuándo puede ser mejor comprar?",
    "Qué evaluar antes de decidir":
      "¿Qué evaluar antes de decidir?",
    "Una decisión basada en servicio, no solo en precio":
      "¿Por qué decidir por servicio y no solo por precio?",
  },
  "/planes/compra-o-renta-purificador/": {
    "Compra o renta purificador: qué cambia realmente":
      "¿Qué cambia realmente entre comprar y rentar un purificador?",
    "Cuándo conviene comprar un purificador":
      "¿Cuándo conviene comprar un purificador?",
    "Cuándo renta un purificador tiene más sentido":
      "¿Cuándo tiene más sentido rentarlo?",
    "El mantenimiento no es un extra, es parte de la decisión":
      "¿Qué peso tiene el mantenimiento en la decisión?",
    "Una solución distinta para cada nivel de consumo":
      "¿Cambia la respuesta según el nivel de consumo?",
    "Cómo tomar la decisión sin complicarla":
      "¿Cómo tomar la decisión sin complicarla?",
  },
  "/planes/guia-presupuesto-purificadores-agua/": {
    "Empiece por calcular la demanda real de agua":
      "¿Por qué empezar por la demanda real de agua?",
    "Qué debe incluir el presupuesto de un purificador":
      "¿Qué debe incluir el presupuesto?",
    "Compra, alquiler o rent-to-own: elija según su flujo de caja":
      "¿Qué modalidad encaja según el flujo de caja?",
    "Cómo comparar dos presupuestos sin caer en falsas economías":
      "¿Cómo comparar dos presupuestos sin falsas economías?",
    "Preguntas que debe hacer antes de aprobar el gasto":
      "¿Qué preguntas hacer antes de aprobar el gasto?",
    "Presupueste valor operativo, no solo un equipo":
      "¿Por qué presupuestar el valor operativo?",
  },
  "/planes/guia-suscripcion-agua-purificada-oficina/": {
    "Qué debe incluir una suscripción de agua purificada en oficina":
      "¿Qué debe incluir la suscripción?",
    "Cómo elegir el plan según el uso de la oficina":
      "¿Cómo se elige el plan según el uso?",
    "Alquiler, suscripción o compra: qué opción conviene":
      "¿Qué opción conviene a una oficina?",
    "Señales de un proveedor de confianza":
      "¿Qué señales indican un proveedor de confianza?",
    "Instalación e higiene: aspectos que no deben improvisarse":
      "¿Qué no debe improvisarse?",
    "Errores que elevan el coste real":
      "¿Qué errores elevan el coste real?",
  },
  "/planes/planes-flexibles-purificacion-empresarial/": {
    "Planes flexibles de purificación empresarial según su operación":
      "¿Qué plan flexible encaja según la operación?",
    "Cómo elegir el equipo y el plan adecuado":
      "¿Cómo se elige el equipo y el plan?",
    "La pureza depende del mantenimiento, no solo del equipo":
      "¿Por qué la pureza depende del mantenimiento?",
    "Una decisión que mejora la experiencia diaria":
      "¿Cómo mejora la experiencia diaria?",
  },
  "/planes/planes-mensuales-versus-compra-directa/": {
    "Planes mensuales versus compra directa: la diferencia real":
      "¿Cuál es la diferencia real entre plan mensual y compra?",
    "Cuándo conviene un plan mensual":
      "¿Cuándo conviene un plan mensual?",
    "Cuándo tiene sentido la compra directa":
      "¿Cuándo tiene sentido comprar?",
    "Compare el coste total, no solo la cuota o el precio":
      "¿Por qué comparar el coste total?",
    "Preguntas que ayudan a elegir bien":
      "¿Qué preguntas ayudan a elegir?",
  },
  "/planes/prueba-gratis-dispensador-de-agua/": {
    "Por qué pedir una prueba gratis de dispensador de agua":
      "¿Por qué pedir una prueba gratis?",
    "Qué conviene evaluar durante la prueba":
      "¿Qué conviene evaluar durante la prueba?",
    "Prueba gratis de dispensador de agua en casa":
      "¿Cómo funciona la prueba en casa?",
    "Prueba gratis de dispensador de agua para oficinas y espacios compartidos":
      "¿Cómo funciona en oficinas?",
    "Qué diferencia una buena prueba de una simple promoción":
      "¿Qué distingue una prueba real de una promoción?",
    "Cómo saber si merece la pena seguir después de la prueba":
      "¿Cómo saber si merece la pena seguir?",
  },
  "/planes/suscripcion-dispensador-de-agua-que-conviene/": {
    "Qué aporta una suscripción de dispensador de agua":
      "¿Qué aporta una suscripción?",
    "Suscripción dispensador de agua frente a compra directa":
      "¿Qué diferencia hay con la compra directa?",
    "Cuándo compensa más este modelo":
      "¿Cuándo compensa este modelo?",
    "Qué debe incluir una buena suscripción dispensador de agua":
      "¿Qué debe incluir?",
    "El papel de la calidad del agua y la higiene":
      "¿Qué papel juegan la calidad y la higiene?",
    "Lo que suelen preguntar hogares y empresas antes de decidir":
      "¿Qué preguntan antes de decidir?",
    "Señales de que necesitas cambiar de modelo":
      "¿Qué señales indican que hay que cambiar?",
    "Elegir bien no es buscar lo más barato":
      "¿Por qué no basta con lo más barato?",
  },
  "/recursos/agua-filtrada-versus-agua-embotellada/": {
    "Agua filtrada versus agua embotellada: la diferencia real":
      "¿Cuál es la diferencia real entre agua filtrada y embotellada?",
    "Calidad del agua: qué debe evaluar antes de decidir":
      "¿Qué se debe evaluar de la calidad antes de decidir?",
    "Costos: compare el gasto completo, no solo el precio inicial":
      "¿Cómo se comparan los costos completos?",
    "Higiene y comodidad en espacios compartidos":
      "¿Qué cambia en higiene y comodidad?",
    "Cómo elegir una solución de agua filtrada confiable":
      "¿Cómo elegir una solución confiable?",
  },
  "/recursos/botellones-o-dispensador-purificador/": {
    "Botellones o dispensador purificador: la diferencia práctica":
      "¿Cuál es la diferencia práctica?",
    "El coste no es solo la cuota mensual":
      "¿Por qué el coste no es solo la cuota?",
    "Higiene: donde está el verdadero cambio":
      "¿Dónde está el cambio real en higiene?",
    "Espacio y logística: lo que se gana al conectar el equipo":
      "¿Qué se gana en espacio y logística?",
    "Cómo elegir un dispensador purificador sin equivocarse":
      "¿Cómo elegir sin equivocarse?",
    "Cuándo conviene cada alternativa":
      "¿Cuándo conviene cada alternativa?",
  },
  "/recursos/purificador-vs-botellones-de-agua/": {
    "Purificador vs botellones de agua: la diferencia real":
      "¿Cuál es la diferencia real entre purificador y botellones?",
    "Coste visible y coste oculto":
      "¿Qué coste se ve y qué coste se esconde?",
    "Higiene y manipulación diaria":
      "¿Qué cambia en la higiene y la manipulación?",
    "Espacio, comodidad y esfuerzo físico":
      "¿Cuánto espacio y esfuerzo se ahorra?",
    "Purificador vs botellones de agua en oficinas y espacios compartidos":
      "¿Cómo cambia en oficinas y espacios compartidos?",
    "Cuándo un botellón todavía puede tener sentido":
      "¿Cuándo puede tener sentido un botellón?",
    "Qué conviene mirar antes de decidir":
      "¿Qué conviene mirar antes de decidir?",
  },
  "/servicio/cada-cuanto-cambiar-filtros-de-agua/": {
    "Cada cuánto cambiar filtros de agua según el tipo de filtro":
      "¿Cada cuánto se cambian los filtros según el tipo?",
    "Lo que realmente define cada cuánto cambiar filtros agua":
      "¿Qué define realmente cada cuánto cambiar los filtros?",
    "Señales de que el filtro ya pide reemplazo":
      "¿Qué señales indican que el filtro pide reemplazo?",
    "Cambiar antes no siempre es mejor":
      "¿Cambiar el filtro antes de tiempo es mejor?",
    "En hogar, oficina y espacios compartidos no se aplica la misma regla":
      "¿Cambia la frecuencia entre hogar, oficina y espacios compartidos?",
    "La importancia de un mantenimiento preventivo de verdad":
      "¿Por qué importa el mantenimiento preventivo?",
    "Entonces, cada cuánto cambiar filtros de agua":
      "Entonces, ¿cada cuánto hay que cambiar los filtros?",
  },
  "/servicio/cambiar-filtro-fuente-agua/": {
    "Cuándo cambiar filtro fuente de agua":
      "¿Cuándo hay que cambiar el filtro de una fuente de agua?",
    "Por qué el cambio no es solo reemplazar un cartucho":
      "¿Por qué cambiarlo no es solo reemplazar un cartucho?",
    "Qué revisar antes de programar el mantenimiento":
      "¿Qué revisar antes de programar el mantenimiento?",
    "El procedimiento adecuado para cambiar el filtro":
      "¿Cuál es el procedimiento adecuado?",
    "Cambiar el filtro usted mismo o contar con servicio técnico":
      "¿Conviene cambiarlo uno mismo o llamar al técnico?",
    "Una fuente bien mantenida mantiene la confianza":
      "¿Qué se gana manteniendo la fuente al día?",
  },
  "/servicio/como-detectar-fugas-en-dispensadores/": {
    "Por qué una fuga requiere atención inmediata":
      "¿Por qué una fuga en un dispensador requiere atención inmediata?",
    "Cómo detectar fugas en dispensadores paso a paso":
      "¿Cómo detectar una fuga en un dispensador paso a paso?",
    "Señales que indican que debe llamar a un técnico":
      "¿Qué señales indican que hay que llamar a un técnico?",
    "Qué hacer mientras llega el servicio técnico":
      "¿Qué hacer mientras llega el servicio técnico?",
    "La prevención empieza con una instalación bien atendida":
      "¿Cómo se previenen las fugas desde la instalación?",
  },
  "/servicio/como-programar-mantenimiento-de-fuentes-de-agua/": {
    "Por qué el mantenimiento programado protege su operación":
      "¿Por qué el mantenimiento programado protege la operación?",
    "Cómo programar mantenimiento de fuentes según su uso":
      "¿Cómo se programa el mantenimiento según el uso?",
    "Frecuencias recomendadas: el calendario debe ser flexible":
      "¿Cada cuánto conviene revisar una fuente?",
    "Señales que no deben esperar a la próxima visita":
      "¿Qué señales no pueden esperar a la próxima visita?",
    "Quién debe ser responsable del calendario":
      "¿Quién debe llevar el calendario de mantenimiento?",
  },
  "/servicio/como-reducir-botellones-en-oficina/": {
    "Por qué los botellones generan fricción operativa":
      "¿Por qué los botellones generan fricción en la oficina?",
    "Cómo reducir botellones en oficina con agua conectada a red":
      "¿Cómo se reducen con agua conectada a la red?",
    "Antes de elegir, calcula el uso real de tu oficina":
      "¿Cómo se calcula el uso real de la oficina?",
    "Compara el coste total, no solo el equipo":
      "¿Por qué comparar el coste total?",
    "Haz que el cambio funcione en el día a día":
      "¿Cómo se hace funcionar el cambio cada día?",
    "Un servicio integral para una hidratación sin interrupciones":
      "¿Qué aporta un servicio integral?",
  },
  "/servicio/como-reemplazar-botellones-de-agua/": {
    "Cómo reemplazar botellones de agua de forma práctica":
      "¿Cómo se reemplazan de forma práctica?",
    "Qué se gana al dejar atrás los botellones":
      "¿Qué se gana al dejarlos atrás?",
    "Cómo elegir la alternativa correcta a los botellones":
      "¿Cómo elegir la alternativa?",
    "El error más común al sustituir botellones":
      "¿Cuál es el error más común?",
    "Cuando merece la pena hacer el cambio ahora":
      "¿Cuándo merece la pena cambiar ya?",
  },
  "/servicio/cuanto-dura-un-filtro-purificador/": {
    "Cada etapa de filtración tiene un ritmo distinto":
      "¿Dura lo mismo cada etapa de filtración?",
    "Señales de que el filtro necesita cambio":
      "¿Qué señales indican que el filtro pide cambio?",
    "Qué puede acortar la vida útil de un filtro":
      "¿Qué acorta la vida útil de un filtro?",
    "Cómo aprovechar el filtro sin comprometer la calidad":
      "¿Cómo se aprovecha el filtro sin perder calidad?",
    "Hogar, oficina o zona de alto tránsito: no todos consumen igual":
      "¿Cambia la duración entre hogar y oficina?",
    "El mantenimiento convierte un buen equipo en una solución fiable":
      "¿Por qué el mantenimiento cambia el resultado?",
  },
  "/servicio/guia-mantenimiento-fuentes-de-agua/": {
    "Por qué el mantenimiento de una fuente de agua no debe esperar":
      "¿Por qué el mantenimiento no debe esperar?",
    "Guía de mantenimiento de fuentes de agua según su uso":
      "¿Cómo cambia el mantenimiento según el uso?",
    "Señales de que su fuente necesita servicio técnico":
      "¿Qué señales piden servicio técnico?",
    "Cómo adaptar el mantenimiento al tipo de espacio":
      "¿Cómo se adapta al tipo de espacio?",
    "Qué debe incluir un buen servicio de mantenimiento":
      "¿Qué incluye un buen mantenimiento?",
  },
  "/servicio/instalacion-de-dispensador-de-agua-sin-errores/": {
    "Por qué la instalación marca la diferencia":
      "¿Por qué la instalación marca la diferencia?",
    "Qué revisar antes de la instalación de dispensador de agua":
      "¿Qué revisar antes de instalar?",
    "Cómo se realiza una instalación profesional":
      "¿Cómo es una instalación profesional?",
    "Errores comunes que conviene evitar":
      "¿Qué errores conviene evitar?",
    "Instalación en casa, oficina o alto tránsito: no es lo mismo":
      "¿Cómo cambia según el espacio?",
    "Qué debería incluir un servicio de instalación serio":
      "¿Qué debe incluir el servicio?",
    "Cuándo conviene pedir revisión o mantenimiento":
      "¿Cuándo pedir revisión?",
  },
  "/servicio/mantenimiento-de-dispensadores-de-agua/": {
    "Por qué el mantenimiento de dispensadores de agua no se debe improvisar":
      "¿Por qué no se debe improvisar el mantenimiento?",
    "Qué incluye un buen mantenimiento de dispensadores de agua":
      "¿Qué incluye un buen mantenimiento?",
    "Señales de que su equipo necesita atención":
      "¿Qué señales indican que necesita atención?",
    "La frecuencia ideal depende del uso, no de una regla genérica":
      "¿Cada cuánto hay que hacerlo?",
    "Lo que gana una empresa con un plan de mantenimiento":
      "¿Qué gana una empresa con un plan?",
    "En casa, el mantenimiento también protege la decisión de compra":
      "¿Qué protege el mantenimiento en casa?",
    "Qué buscar en un proveedor de mantenimiento de dispensadores de agua":
      "¿Qué buscar en el proveedor?",
    "Mantenimiento y calidad del agua: una relación directa":
      "¿Qué relación hay con la calidad del agua?",
  },
  "/servicio/que-mantenimiento-necesita-fuente-touchless/": {
    "Por qué una fuente touchless requiere mantenimiento":
      "¿Por qué una fuente touchless necesita mantenimiento?",
    "Qué mantenimiento necesita una fuente touchless en la práctica":
      "¿Qué mantenimiento necesita en la práctica?",
    "Revisiones técnicas que evitan paradas inesperadas":
      "¿Qué revisiones evitan paradas?",
    "Señales de que la fuente necesita atención antes de la próxima visita":
      "¿Qué señales no deben esperar?",
    "Mantenimiento incluido o gestión por cuenta propia":
      "¿Conviene incluirlo en el plan o gestionarlo aparte?",
  },
  "/servicio/razones-eliminar-botellones-corporativos/": {
    "7 razones para eliminar botellones corporativos":
      "¿Por qué eliminar los botellones corporativos?",
    "Qué debe incluir una alternativa a los botellones":
      "¿Qué debe incluir la alternativa?",
  },
  "/servicio/reparacion-fuente-agua-panama/": {
    "Reparación fuente agua Panamá: cuándo actuar":
      "¿Cuándo hay que actuar?",
    "Qué fallas son más frecuentes en una fuente de agua":
      "¿Qué fallas son más frecuentes?",
    "Reparar o sustituir: depende del equipo y del uso":
      "¿Conviene reparar o sustituir?",
    "Qué debe incluir un buen servicio técnico":
      "¿Qué incluye un buen servicio técnico?",
    "La higiene no se negocia":
      "¿Por qué la higiene no se negocia?",
    "Cómo elegir un proveedor de reparación sin sorpresas":
      "¿Cómo elegir proveedor sin sorpresas?",
    "Cuando la prevención cuesta menos que la urgencia":
      "¿Cuándo sale más barata la prevención?",
    "Lo que de verdad importa después de la reparación":
      "¿Qué importa después de la reparación?",
  },
  "/servicio/reparacion-fuentes-murales/": {
    "Cuándo solicitar reparación de fuentes murales":
      "¿Cuándo hay que solicitar la reparación de una fuente mural?",
    "Fallas frecuentes y qué puede estar ocurriendo":
      "¿Cuáles son las fallas más frecuentes?",
    "Qué debe incluir una reparación profesional":
      "¿Qué debe incluir una reparación profesional?",
    "Reparación o reemplazo: una decisión basada en operación":
      "¿Conviene reparar o reemplazar?",
    "El mantenimiento evita interrupciones innecesarias":
      "¿Cómo evita el mantenimiento las interrupciones?",
  },
  "/servicio/servicio-tecnico-purificadores-comerciales/": {
    "Qué debe cubrir un buen servicio técnico para purificadores comerciales":
      "¿Qué debe cubrir el servicio técnico?",
    "Fallos más comunes en purificadores de uso comercial":
      "¿Qué fallos son más comunes?",
    "Por qué el mantenimiento preventivo reduce costes reales":
      "¿Cómo reduce costes el mantenimiento preventivo?",
    "Servicio técnico y calidad del agua: una relación directa":
      "¿Qué relación hay entre servicio y calidad del agua?",
    "Cómo elegir un proveedor de servicio tecnico purificadores comerciales":
      "¿Cómo elegir proveedor?",
    "Cuándo intervenir antes de que aparezca una avería grave":
      "¿Cuándo intervenir antes de la avería?",
    "Más que reparar: asegurar continuidad y confianza":
      "¿Qué se gana además de la reparación?",
  },
  "/soluciones/agua-purificada-para-escuelas/": {
    "Por qué el agua purificada para escuelas exige otro nivel":
      "¿Por qué una escuela exige otro nivel?",
    "Qué debe tener una solución de agua purificada para escuelas":
      "¿Qué debe tener la solución?",
    "Fuentes Touchless® y dispensadores sin botella":
      "¿Qué formato conviene en una escuela?",
    "El coste real: no solo el precio del equipo":
      "¿Cuál es el coste real?",
    "Cómo evaluar un proveedor sin complicarse":
      "¿Cómo evaluar al proveedor?",
    "Cuándo conviene instalar una solución centralizada":
      "¿Cuándo conviene centralizar?",
    "Beneficios que sí nota la escuela en el día a día":
      "¿Qué beneficios se notan cada día?",
    "Qué preguntar antes de decidir":
      "¿Qué preguntar antes de decidir?",
  },
  "/soluciones/agua-purificada-para-oficinas-que-conviene/": {
    "Por qué el agua purificada para oficinas ya no se decide solo por precio":
      "¿Por qué no basta el precio?",
    "Qué debe ofrecer un buen sistema de agua purificada para oficinas":
      "¿Qué debe ofrecer el sistema?",
    "Dispensador purificador o fuente touchless: depende del uso real":
      "¿Dispensador o fuente touchless?",
    "Lo que suele pasar cuando la empresa elige mal":
      "¿Qué pasa cuando se elige mal?",
    "Qué valora una oficina cuando quiere cambiar a un sistema mejor":
      "¿Qué se valora al cambiar de sistema?",
    "Cómo evaluar una propuesta sin perder tiempo":
      "¿Cómo evaluar una propuesta rápido?",
    "Cuando el agua deja de ser un problema operativo":
      "¿Cuándo deja de ser un problema?",
  },
  "/soluciones/beneficios-agua-filtrada-oficina/": {
    "Beneficios del agua filtrada en la oficina para su equipo":
      "¿Qué beneficios trae el agua filtrada a la oficina?",
    "Más higiene en las zonas compartidas":
      "¿Qué cambia en la higiene de las zonas compartidas?",
    "Ahorro operativo y costes más previsibles":
      "¿Cómo se ahorra y se hace previsible el coste?",
    "Una solución pensada para cada espacio de trabajo":
      "¿Por qué la solución depende del espacio?",
    "Cuándo conviene instalar agua filtrada en la oficina":
      "¿Cuándo conviene instalarla?",
  },
  "/soluciones/como-calcular-consumo-agua-oficina/": {
    "Diferencie el consumo total del agua de hidratación":
      "¿En qué se diferencia el consumo total del agua de hidratación?",
    "Cómo calcular el consumo de agua de una oficina":
      "¿Cómo se calcula el consumo de una oficina?",
    "Cómo calcular consumo agua oficina para elegir el equipo":
      "¿Cómo se usa ese cálculo para elegir el equipo?",
    "Ajuste el cálculo según su operación real":
      "¿Por qué ajustar el cálculo a la operación real?",
    "Controle variaciones y posibles fugas":
      "¿Cómo se controlan las variaciones y las fugas?",
    "Convierta el cálculo en una decisión de servicio":
      "¿Cómo se convierte el cálculo en una decisión?",
  },
  "/soluciones/como-elegir-purificador-para-casa/": {
    "Cómo elegir purificador para casa según tu uso real":
      "¿Cómo se elige según el uso real?",
    "No todos los sistemas filtran igual":
      "¿En qué se diferencian los sistemas?",
    "El mantenimiento no es un detalle menor":
      "¿Por qué el mantenimiento no es un detalle?",
    "El tamaño y el diseño sí importan":
      "¿Por qué importan tamaño y diseño?",
    "Agua fría, capacidad y ritmo de consumo":
      "¿Cómo influye el ritmo de consumo?",
    "Comprar, alquilar o elegir una modalidad flexible":
      "¿Qué modalidad conviene en casa?",
    "Qué preguntas hacer antes de decidir":
      "¿Qué preguntas hacer antes de decidir?",
    "Cómo elegir purificador para casa sin pagar de más":
      "¿Cómo no pagar de más?",
  },
  "/soluciones/guia-de-hidratacion-para-oficinas-eficaz/": {
    "Qué debe resolver una guía de hidratación para oficinas":
      "¿Qué debe resolver esta guía?",
    "Hidratación, productividad e imagen interna":
      "¿Qué relación hay con la productividad?",
    "Cómo elegir el sistema adecuado":
      "¿Cómo se elige el sistema adecuado?",
    "La higiene no se promete, se sostiene":
      "¿Cómo se sostiene la higiene?",
    "Coste real frente a coste aparente":
      "¿Qué diferencia hay entre coste real y aparente?",
    "Señales de que tu oficina necesita mejorar su punto de agua":
      "¿Qué señales indican que hay que mejorarlo?",
    "Qué pedir a un proveedor antes de decidir":
      "¿Qué pedir a un proveedor antes de decidir?",
    "La mejor guía de hidratación para oficinas es la que se puede aplicar":
      "¿Cómo se aplica en la práctica?",
  },
  "/soluciones/guia-para-agua-purificada-escolar/": {
    "Por qué el agua purificada debe planificarse en una escuela":
      "¿Por qué el agua purificada debe planificarse en una escuela?",
    "Guía para agua purificada escolar: qué evaluar primero":
      "¿Qué hay que evaluar primero en una escuela?",
    "El mantenimiento no es un extra":
      "¿Por qué el mantenimiento no es un extra?",
    "Cómo comparar propuestas sin quedarse solo con el precio":
      "¿Cómo comparar propuestas sin mirar solo el precio?",
    "Una decisión que se nota todos los días":
      "¿Cómo se nota la decisión en el día a día?",
  },
  "/soluciones/guia-para-elegir-fuente-corporativa/": {
    "1. Empiece por el número real de usuarios":
      "¿Por qué empezar por el número real de usuarios?",
    "2. Defina dónde se consume el agua":
      "¿Por qué importa dónde se consume el agua?",
    "3. Priorice purificación comprobable, no solo agua fría":
      "¿Por qué exigir purificación comprobable?",
    "4. La higiene debe estar integrada en el uso diario":
      "¿Cómo se integra la higiene en el uso diario?",
    "5. Elija la temperatura y el caudal según el entorno":
      "¿Cómo se eligen temperatura y caudal?",
    "Guía para elegir fuente corporativa con servicio incluido":
      "¿Qué aporta contratar con servicio incluido?",
    "7. Compare la propuesta completa, no solo la cifra mensual":
      "¿Por qué comparar la propuesta completa?",
  },
  "/soluciones/hidratacion-para-plantas-industriales/": {
    "Qué exige realmente la hidratación para plantas industriales":
      "¿Qué exige la hidratación en una planta?",
    "El error de elegir solo por precio":
      "¿Por qué es un error elegir solo por precio?",
    "Agua purificada y operación diaria":
      "¿Cómo se relaciona con la operación diaria?",
    "Qué tipo de solución suele funcionar mejor":
      "¿Qué solución suele funcionar mejor?",
    "Factores clave antes de instalar un sistema":
      "¿Qué factores mirar antes de instalar?",
    "La higiene ya no se negocia":
      "¿Por qué la higiene ya no se negocia?",
    "Flexibilidad comercial que sí ayuda a decidir":
      "¿Qué flexibilidad ayuda a decidir?",
    "Cómo saber si tu planta necesita mejorar su sistema de hidratación":
      "¿Cómo saber si hay que mejorarlo?",
  },
  "/soluciones/purificador-para-casa-con-ninos/": {
    "Qué debe ofrecer un purificador para casa con niños":
      "¿Qué debe ofrecer un purificador cuando hay niños?",
    "La higiene importa más cuando todos usan el mismo equipo":
      "¿Por qué la higiene pesa más en casa?",
    "Cómo elegir según la rutina de su familia":
      "¿Cómo se elige según la rutina de la familia?",
    "Filtración, ultrafiltración y calidad del agua":
      "¿Qué tecnología conviene para una casa?",
    "Señales de que su casa se beneficiaría de un purificador":
      "¿Qué señales indican que la casa lo necesita?",
    "Preguntas que conviene hacer antes de contratar":
      "¿Qué preguntas hacer antes de contratar?",
  },
  "/soluciones/purificadores-de-agua-para-hogares-cual-elegir/": {
    "Por qué los purificadores de agua para hogares ganan terreno":
      "¿Por qué ganan terreno en los hogares?",
    "Qué debe ofrecer un buen sistema para casa":
      "¿Qué debe ofrecer un sistema para casa?",
    "Purificadores agua hogares: qué opciones suelen encajar mejor":
      "¿Qué opciones suelen encajar mejor?",
    "Lo que muchas familias pasan por alto al comparar":
      "¿Qué se pasa por alto al comparar?",
    "Cómo elegir sin complicarse de más":
      "¿Cómo elegir sin complicarse?",
    "El valor de un servicio integral en purificadores de agua para hogares":
      "¿Qué aporta un servicio integral?",
    "Cuándo merece la pena dar el paso":
      "¿Cuándo merece la pena dar el paso?",
  },
  "/tecnologia/como-funciona-agua-purificada-empresarial/": {
    "Cómo funciona el agua purificada empresarial":
      "¿Cómo funciona el agua purificada en una empresa?",
    "El agua se dispensa fría y lista para beber":
      "¿Cómo se dispensa el agua?",
    "Qué determina la capacidad necesaria":
      "¿Qué determina la capacidad necesaria?",
    "El mantenimiento es parte del funcionamiento":
      "¿Por qué el mantenimiento es parte del funcionamiento?",
    "Compra, alquiler o suscripción: qué cambia realmente":
      "¿Qué cambia entre comprar, alquilar o suscribirse?",
    "Una solución que debe adaptarse al ritmo de su espacio":
      "¿Por qué debe adaptarse al ritmo del espacio?",
  },
  "/tecnologia/como-funciona-dispensador-sin-botellon/": {
    "Cómo funciona un dispensador sin botellón conectado a la red":
      "¿Cómo funciona un dispensador sin botellón?",
    "Frío continuo sin cargar ni almacenar recipientes":
      "¿Cómo se consigue frío continuo sin garrafones?",
    "Higiene: el valor de un sistema cerrado y mantenido":
      "¿Qué aporta un sistema cerrado y mantenido?",
    "Qué necesita su espacio para instalarlo":
      "¿Qué necesita el espacio para instalarlo?",
    "Señales de que necesita mantenimiento":
      "¿Qué señales indican que necesita mantenimiento?",
  },
  "/tecnologia/filtros-industriales-para-agua-como-elegirlos/": {
    "Qué son los filtros industriales y cuándo se necesitan":
      "¿Cuándo se necesita un filtro industrial?",
    "La calidad del agua de entrada determina la solución":
      "¿Por qué manda la calidad del agua de entrada?",
    "Capacidad, caudal y consumo: tres datos que no se deben confundir":
      "¿En qué se diferencian capacidad, caudal y consumo?",
    "Cómo elegir filtros industriales sin pagar por lo que no necesita":
      "¿Cómo no pagar por lo que no se necesita?",
    "El mantenimiento protege la calidad y la continuidad":
      "¿Cómo protege el mantenimiento la continuidad?",
    "Una solución de hidratación, no solo un equipo":
      "¿Por qué es más que un equipo?",
  },
  "/tecnologia/guia-filtracion-industrial-agua-segura/": {
    "Qué debe resolver un sistema de filtración industrial":
      "¿Qué debe resolver un sistema de filtración industrial?",
    "Guía de filtración industrial: cómo definir la necesidad real":
      "¿Cómo se define la necesidad real?",
    "Las etapas de filtración deben trabajar como un sistema":
      "¿Por qué las etapas deben trabajar como un sistema?",
    "Mantenimiento: el factor que protege la inversión":
      "¿Cómo protege el mantenimiento la inversión?",
    "Cómo comparar propuestas sin quedarse solo con el precio":
      "¿Cómo comparar propuestas más allá del precio?",
    "Una solución diseñada para el uso diario":
      "¿Qué significa diseñada para el uso diario?",
  },
  "/tecnologia/osmosis-o-ultrafiltracion-domestica/": {
    "Ósmosis o ultrafiltración doméstica: la diferencia real":
      "¿Cuál es la diferencia real entre ósmosis y ultrafiltración?",
    "Cuándo conviene un sistema de ósmosis":
      "¿Cuándo conviene la ósmosis?",
    "Cuándo la ultrafiltración doméstica tiene más sentido":
      "¿Cuándo tiene más sentido la ultrafiltración?",
    "Lo que casi nadie te dice sobre sabor, presión y uso diario":
      "¿Qué pasa con el sabor y la presión?",
    "Para hogares: decidir según necesidad, no por exceso":
      "¿Por qué decidir por necesidad y no por exceso?",
    "Para oficinas y espacios compartidos":
      "¿Qué cambia en oficinas y espacios compartidos?",
    "El coste real no es solo la cuota o el precio de compra":
      "¿Cuál es el coste real?",
  },
  "/tecnologia/por-que-el-agua-sabe-mal/": {
    "Por qué el agua sabe mal: las causas más habituales":
      "¿Por qué sabe mal el agua?",
    "El problema puede estar en el edificio, no solo en el agua":
      "¿Puede estar el problema en el edificio?",
    "Cuándo preocuparse por el sabor del agua":
      "¿Cuándo hay que preocuparse por el sabor?",
    "Cómo recuperar un agua de buen sabor":
      "¿Cómo se recupera un buen sabor?",
    "El mantenimiento protege el sabor y la confianza":
      "¿Cómo protege el mantenimiento el sabor?",
  },
  "/tecnologia/que-elimina-un-filtro-ultrafiltrante/": {
    "Lo que un filtro ultrafiltrante no elimina por sí solo":
      "¿Qué no elimina por sí solo un ultrafiltro?",
    "Ultrafiltración y ósmosis inversa: no son lo mismo":
      "¿En qué se diferencia de la ósmosis inversa?",
    "La calidad no depende solo del filtro":
      "¿De qué más depende la calidad?",
    "Cómo saber si la ultrafiltración es adecuada para su espacio":
      "¿Cómo saber si es adecuada para el espacio?",
  },
  "/tecnologia/que-es-ultrafiltracion-de-agua/": {
    "Qué es la ultrafiltración de agua":
      "¿Qué es la ultrafiltración de agua?",
    "Cómo funciona la ultrafiltración de agua en un sistema real":
      "¿Cómo funciona en un sistema real?",
    "Por qué se usa tanto en hogares y empresas":
      "¿Por qué se usa tanto en hogares y empresas?",
    "Ultrafiltración frente a filtración convencional":
      "¿En qué se diferencia de la filtración convencional?",
    "Cuándo merece la pena elegir un sistema con ultrafiltración de agua":
      "¿Cuándo merece la pena elegir ultrafiltración?",
    "Qué conviene revisar antes de contratar":
      "¿Qué conviene revisar antes de contratar?",
  },
  "/tecnologia/sistema-de-purificacion-4-etapas-conviene/": {
    "Qué es un sistema de purificación 4 etapas":
      "¿Qué es un sistema de purificación de 4 etapas?",
    "Cómo funciona un sistema de purificación 4 etapas":
      "¿Cómo funciona?",
    "Qué ventajas ofrece frente a sistemas más simples":
      "¿Qué ventajas tiene frente a sistemas más simples?",
    "Cuándo sí conviene un sistema de purificación 4 etapas":
      "¿Cuándo sí conviene?",
    "Cuándo puede no ser la opción adecuada":
      "¿Cuándo puede no ser la opción adecuada?",
    "Qué revisar antes de contratar o comprar":
      "¿Qué revisar antes de contratar?",
    "Sistema de purificación 4 etapas para hogar u oficina":
      "¿Cambia entre hogar y oficina?",
    "El valor real está en el servicio integral":
      "¿Dónde está el valor real?",
  },
  "/tecnologia/ultrafiltracion-vs-osmosis-inversa/": {
    "Ultrafiltración vs ósmosis inversa: la diferencia real":
      "¿Cuál es la diferencia real entre ultrafiltración y ósmosis?",
    "Cuándo conviene la ultrafiltración":
      "¿Cuándo conviene la ultrafiltración?",
    "Cuándo tiene sentido la ósmosis inversa":
      "¿Cuándo tiene sentido la ósmosis inversa?",
    "Lo que cambia en el día a día":
      "¿Qué cambia en el día a día?",
    "Coste, mantenimiento y servicio: donde se decide la compra":
      "¿Qué pesa en la decisión de compra?",
    "Ultrafiltración vs ósmosis inversa en una decisión inteligente":
      "¿Cómo se decide bien entre las dos?",
  },
};

/** Normaliza un encabezado para compararlo: sin marcado, sin espacios de más. */
function normaliza(texto: string): string {
  return texto.replace(/\s+/g, " ").trim();
}

/**
 * Aplica las reescrituras de una ruta al HTML del cuerpo.
 *
 * Sustituye el contenido completo del `<h2>` cuyo texto coincida. Se reemplaza
 * el interior y no el atributo, para no perder un `id` que ya existiera.
 */
export function aplicarEditorial(
  html: string,
  path: string,
): { html: string; reescritos: number } {
  const mapa = REESCRITURAS[path];
  if (!mapa) return { html, reescritos: 0 };

  let reescritos = 0;
  const resultado = html.replace(
    /<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi,
    (entero, atributos: string | undefined, interior: string) => {
      const texto = normaliza(interior.replace(/<[^>]+>/g, ""));
      const nuevo = mapa[texto];
      if (!nuevo) return entero;
      reescritos += 1;
      return `<h2${atributos ?? ""}>${nuevo}</h2>`;
    },
  );

  return { html: resultado, reescritos };
}

/** Rutas con reescritura, para las comprobaciones. */
export function rutasConEditorial(): string[] {
  return Object.keys(REESCRITURAS);
}

/** Cuántas reescrituras declara una ruta. */
export function cuentaReescrituras(path: string): number {
  return Object.keys(REESCRITURAS[path] ?? {}).length;
}
