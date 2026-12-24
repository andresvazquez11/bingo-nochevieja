/* Bingo de Nochevieja: bolas que saca y canta la familia, dibujadas encima del tablero (cantes.js, cantes2.js y cantes3.js). En el de los Panas manda panas.js.
   Cada escena: id, p = dibujo, q = quién sale («*» = cualquiera que juegue), con = quién más habla, c = quién canta el número, n = título, t = carteles, fx = efectos (audio/fx), f = diálogos.
   «ma:@real_x@texto» = un audio suyo de verdad (audio/ma/real_x.mp3). Lo demás se graba con: node --env-file=.env generar-noche.mjs --si   → audio/<voz>/nv_*.mp3 y noche-audios.js */
(function (raiz) {
  "use strict";
  const CANTES = [
    // Mariló
    { id: "n_tirolina", p: "tirolina", q: ["ma"], c: "ma", n: "Mariló, de Superman en la tirolina", fx: ["tirolina", "zum", "golpe", "pop"], f: ["ma:@real_superman@Yo no estoy pa tirarme en Superman."] },
    { id: "n_esqui", p: "esqui", q: ["ma"], c: "ma", n: "Mariló esquiando", fx: ["esqui", "derrape", "golpe", "pop"], f: ["ma:@real_pistaroja@Vamos cuesta abajo y sin freno, como si fuéramos con los esquís, como por una pista roja.", "ma:@real_miedo@Mira que a mí me gusta esquiar, pero me da miedo todo. Me da miedo todo, hasta esquiar.", "ma:@real_borreguiles@Yo voy a la nieve, pero yo de Borreguiles no salgo, lo digo."] },
    { id: "n_bici", p: "bici", q: ["ma"], c: "ma", n: "Mariló, a Tenerife en bicicleta", fx: ["bici", "golpe", "pop"], f: ["ma:@real_tenerife@Que parece que voy a llegar a Tenerife con la bicicleta.", "ma:@real_spinning@Si yo hoy al gimnasio a hacer spinning un día y mira cómo me he quedado.", "ma:@real_noirmas@Es que no voy a ir más, es que no voy a ir más.", "ma:@real_traumatizada@Es que estoy aquí traumatizada, vamos.", "ma:@real_imserso@Es como de Imserso, como yo le digo."] },
    { id: "n_parking", p: "parking", q: ["ma"], c: "ma", n: "Mariló no encuentra su coche", fx: ["aparca", "mando", "pop"], f: ["ma:@real_robado@O me han robado el coche o no me acuerdo. Tío, mi coche no está.|ma:¡Anda! En mi sitio hay una bola.", "ma:@real_aparcado@Ahora no sé dónde he aparcado, de lo borracha que salgo del fisio.|ma:Mi coche no, pero mira lo que he encontrado.", "ma:@real_hueco@Ay, por favor, que he visto un hueco aquí y digo: me han quitado el coche.|ma:¡Anda! En mi sitio hay una bola."] },
    { id: "n_giro", p: "giro", q: ["ma"], c: "ma", n: "El giro de coleta de Mariló", fx: ["remolino", "golpe", "pop"], f: ["ma:@real_coleta@Que pego un giro de coleta y estoy tres días que no puedo mover el cuello."] },
    { id: "n_estrategia", p: "estrategia", q: ["ma"], c: "ma", n: "La estrategia de Mariló", fx: ["trompeta", "golpe", "pop"], f: ["ma:@real_atacar@Nos vamos a ir pa allá, nos vamos a ir pa acá, le vamos a atacar a estas, a estas sí, a estas no.", "ma:@real_asino@No, así no, no, así no, no, así no."] },
    { id: "n_planetas", p: "planetas", q: ["ma"], c: "ma", n: "El sistema solar de Mariló", fx: ["espacio", "pop"], f: ["ma:@real_planetas@Nosotros estamos muy orgullosos de nuestro sistema solar, ¿vale? Ay, cuando he visto el proyecto me he quedado loca."] },
    { id: "n_lupa", p: "lupa", q: ["ma"], c: "ma", n: "Mariló busca el número con lupa", fx: ["lupa", "pop"], f: ["ma:@real_quenumero@¿Qué ¡piii, piii! número es ese?", "ma:@real_esenumero@¿Ese número qué es?", "ma:@real_gordo@Han estado todo el rato saliendo noventas, ochentas… o sea, números altos. Y ahora el gordo ya salió."] },
    { id: "n_tienda", p: "tienda", q: ["ma"], c: "ma", n: "Las rebajas de Mariló", t: ["MODA FIESTA", "REBAJAS"], fx: ["perchas", "pop"], f: ["ma:@real_rebajas@Por eso nadie lo coge. Por eso está en rebajas.|ma:Anda, si esta lleva regalo dentro."] },
    { id: "n_hoguera", p: "hoguera", q: ["ma"], c: "ma", n: "A Mariló le arde", fx: ["fuego", "golpe", "pop"], f: ["ma:@real_arde@Que me arde, me arde, me arde."] },
    { id: "n_deberes", p: "correo", q: ["ma"], c: "ma", n: "Mariló no hace más deberes", t: ["DEBERES", "Para: Andrés"], fx: ["papel", "pop"], f: ["ma:@real_trabajos@Ya yo no voy a hacer más trabajos del colegio. Andrés, te los voy a derivar a ti.|ma:Mira, y este viene con sorpresa."] },
    { id: "n_eurovision", p: "baile", q: ["ma", "*", "*"], c: "ma", n: "Mariló en Eurovisión", fx: ["baile", "golpe", "pop"], f: ["ma:@real_eurovision@Es como un Eurovisión."] },
    { id: "n_pelea2", p: "pelea", q: ["ma"], c: "ma", n: "Mariló no quiere tonterías", fx: ["pelea", "golpe", "pop"], f: ["ma:@real_tonterias@Vamos, a mí que no me digan tonterías."] },
    { id: "n_torre2", p: "torre", q: ["ma"], c: "ma", n: "A Mariló se le cae la torre", fx: ["torre", "golpe", "pop"], f: ["ma:@real_mecago@Me ¡piii! en todo."] },
    { id: "n_cohetes2", p: "cohetes", q: ["ma"], c: "ma", n: "A Mariló le hace ilusión esta escena", fx: ["cohete", "fuegos", "pop"], f: ["ma:@real_ilusion@¿Os queréis creer que es que me hace ilusión esta escena que estoy viviendo ahora?"] },
    { id: "n_champan2", p: "champan", q: ["ma"], c: "ma", n: "Mariló descorcha por fin", fx: ["corcho", "golpe", "pop"], f: ["ma:@real_aleluya@Por favor. Aleluya."] },
    { id: "n_uvas2", p: "uvas", q: ["ma"], c: "ma", n: "Mariló y las doce campanadas", fx: ["campana", "fuegos", "pop"], f: ["ma:¡Que esto son los cuartos! ¡Todavía no, todavía no!|ma:¡Ahora sí!"] },
    // Tomy
    { id: "n_coche", p: "coche", q: ["to", "*", "*"], c: "to", n: "Tomy tarda tres minutos", t: ["¡YA LLEGO!"], fx: ["frenazo", "pop"], f: ["to:@real_tresminutos@Amigo, saliendo de la piscina, voy pa allá. Tardo tres minutos.", "to:@real_bulla@Me he venido de bulla a recoger a Berta, tío.", "to:@real_malaga@Amigacho, yo creo que terminamos antes, porque estamos ya en Málaga.", "to:@real_toque@Amigacho, estoy por allí antes de que salgáis. Te pego un toque."] },
    { id: "n_bateria", p: "bateria", q: ["to"], c: "to", n: "Tomy se queda sin batería", fx: ["apagon", "chut", "pop"], f: ["to:@real_bateria@Me ha cargado muy poco y se me ha quedado sin batería."] },
    { id: "n_importante", p: "noticias", q: ["to"], c: "to", n: "Tomy: una cosa importante", t: ["IMPORTANTE", "SE ME HABÍA OLVIDADO"], fx: ["noticias", "pop"], f: ["to:@real_importante@Importante, que eso se me había olvidado decirte."] },
    { id: "n_pelea", p: "pelea", q: ["to"], c: "to", n: "Tomy pregunta si ha habido movimiento", fx: ["pelea", "golpe", "pop"], f: ["to:@real_movimiento@¿Cómo ha ido la mañana? ¿Tranquila o ha habido movimiento?"] },
    { id: "n_playa", p: "playa", q: ["to"], con: ["ad"], c: "to", n: "Las vacaciones de Tomy", fx: ["olas", "pop"], f: ["ad:@real_vacaciones@Qué bien le sientan las vacaciones a Tomy, ¿eh? Se lo ve descansado, tiene otra cara, mirá."] },
    { id: "n_champan", p: "champan", q: ["to"], c: "to", n: "Tomy abre el champán", fx: ["corcho", "golpe", "pop"], f: ["to:¡Cuidado, que esto sale disparado!|to:¡Ole! ¡Y con premio dentro!"] },
    // Andrés
    { id: "n_dron", p: "dron", q: ["ad"], c: "ad", n: "El dron de Andrés", t: ["viral"], fx: ["dron", "pop"], f: ["ad:@real_envivo@Mira, los estoy viendo casi en vivo, ¿eh?", "ad:@real_volando@Está siempre volando por ahí, por esa zona.", "ad:@real_viral@Les cuento toda la historia y todo, y sabés qué, ahí se hace viral."], num: { 47: "ad:@real_n47@No llegó al 47, pero en otro video lo tiene." } },
    { id: "n_helicoptero", p: "helicoptero", q: ["ad", "*", "*", "*"], c: "ad", n: "Andrés y el equipo en el helicóptero", fx: ["helicoptero", "pop"], f: ["ad:@real_helicoptero@O subí a todo el equipo de fútbol ahí arriba del helicóptero o podés mandar tres o cuatro nenitos que griten en inglés o una cosa de esas.", "ad:@real_chanchullos@Lo podés usar para alguno de tus chanchullos."] },
    { id: "n_martillo", p: "martillo", q: ["ad"], c: "ad", n: "Andrés y el martillo", fx: ["martillo", "golpe", "pop"], f: ["ad:@real_martillo@Se golpeó con un martillo un dedo y estuvo un mes y medio sin trabajar."] },
    { id: "n_luces2", p: "luces", q: ["ad"], c: "ad", n: "Andrés vende luces navideñas", fx: ["luces", "pop"], f: ["ad:@real_navidenas@Me parece que nos vamos a dedicar a vender luces navideñas, ¿eh?"] },
    { id: "n_corazon2", p: "corazon", q: ["ad"], c: "ad", n: "El corazón que va cargando", fx: ["latido", "golpe", "pop"], f: ["ad:@real_acacorazon@Y acá tiene un corazón que va cargando."] },
    { id: "n_chupines", p: "tienda", q: ["ad"], c: "ad", n: "Andrés y los pantalones chupines", t: ["OTRA ÉPOCA", "CHUPINES"], fx: ["perchas", "pop"], f: ["ad:@real_chupines@¿No se acordaba de otra época donde se cortaban los pantalones? Se los hacían chupines."] },
    { id: "n_detective", p: "lupa", q: ["ad"], c: "ad", n: "Andrés investiga", fx: ["lupa", "pop"], f: ["ad:@real_conocia@Igual eso me imagino que fue alguien que te conocía, ¿no?", "ad:@real_telefono@Che, ¿y ese muchacho sin teléfono, incomunicado del mundo, está trabajando?"] },
    { id: "n_cohetes", p: "cohetes", q: ["ad"], c: "ad", n: "Los fuegos artificiales de Andrés", fx: ["cohete", "fuegos", "pop"], f: ["ad:Tranquilos, que esto está todo calculado.|ad:¡Mirá lo que venía en el último!"] },
    // Diana
    { id: "n_noticias", p: "noticias", q: ["di"], c: "di", n: "Diana: ¡último momento, chisme!", t: ["ÚLTIMO MOMENTO", "RECONTRA CHISME"], fx: ["noticias", "pop"], f: ["di:@real_chisme@Les tengo un recontra rechisme, pero chisme placa de crónica, placa roja con la musiquita que diga…"] },
    { id: "n_puchero", p: "puchero", q: ["di"], c: "di", n: "Diana calienta el puchero", fx: ["hierve", "golpe", "pop"], f: ["di:@real_calentoncito@Dale un calentamiento, un calentoncito, fijate que no se te queme."] },
    { id: "n_consulta", p: "consulta", q: ["di"], c: "di", n: "Diana pasa consulta", t: ["¡NIVEL GRAVE!"], fx: ["pulso", "golpe", "pop"], f: ["di:@real_nivelgrave@Ay, Mariloli, por favor. Estás en un nivel grave, ¿eh?", "di:@real_limitaciones@Uno sabe las limitaciones físicas que ya estamos teniendo."] },
    { id: "n_baile", p: "baile", q: ["di", "*", "*", "*"], c: "di", n: "Diana: la vida es una sola", fx: ["baile", "golpe", "pop"], f: ["di:@real_vidaunasola@La vida es solo una, Mariloli. Así que con perimenopausia, con bochorno, con el auto, sin el auto, con tirolina, sin tirolina, hay que disfrutarla.", "di:@real_eslogan@Tus amigachas de acá, estamos más o menos iguales, pero hay una que instaló el eslogan: la vida es una sola."] },
    { id: "n_torre", p: "torre", q: ["di"], c: "di", n: "Diana y la torre: cada vez peor", fx: ["torre", "golpe", "pop"], f: ["di:@real_peor@Fue cada vez peor, cada vez peor, cada vez peor, hasta que en un momento no me podía mover."] },
    { id: "n_caja", p: "caja", q: ["di"], c: "di", n: "Diana abre la caja fuerte", fx: ["teclas", "golpe", "pop"], f: ["di:@real_pin@Ponés tu usuario, la contraseña esa que te llegó, y después te pide el PIN, y ya está."] },
    { id: "n_cobro", p: "cobro", q: ["di"], c: "di", n: "Diana: hay que pagar siempre", fx: ["cobro", "pop"], f: ["di:@real_pagar@Tenés que pagar siempre.", "di:@real_yaqueestoy@O hacerlo otro día o, ya que estoy acá, hacer todo."] },
    // Abuelo Pepe
    { id: "n_papas", p: "papas", q: ["pe"], c: "pe", n: "El abuelo Pepe echa las papas", fx: ["freir", "golpe", "pop"], f: ["pe:@real_papas@Llámame pa echar las papas. Llámame un poquito antes, cuando vayas a salir."] },
    { id: "n_descarga", p: "descarga", q: ["pe"], c: "pe", n: "El abuelo Pepe y las películas flojas", fx: ["descarga", "golpe", "pop"], f: ["pe:@real_peliculas@Para bajar películas y eso, que estoy bajando en el ordenador y algunas vienen muy flojas.", "pe:@real_internet@Te quiero hacer una pregunta sobre internet."] },
    { id: "n_uvas", p: "uvas", q: ["pe"], c: "pe", n: "Las uvas del abuelo Pepe", fx: ["campana", "fuegos", "pop"], f: ["pe:Las uvas, peladas y de una en una, que nadie se atragante.|pe:¡Anda! Esta no es una uva."] },
    { id: "n_reyes2", p: "reyes", q: ["pe", "*", "*"], c: "pe", n: "El rey Pepe", fx: ["cabalgata", "pop"], f: ["pe:A mí me han dicho que venía a por papas, y mira cómo voy.|pe:¡Toma, que esta es más gorda!"] },
    // Bea
    { id: "n_tapon", p: "tapon", q: ["be"], c: "be", n: "Bea y el tapón de la gasolina", fx: ["tapon", "golpe", "pop"], f: ["be:@real_tapon@Mira, a mi padre se le ha roto el tapón de la gasolina.|be:¡Pero si el tapón era esto!", "be:@real_dichoso@Yo no sé si tú entiendes de este tema o conoces a alguien que pueda entender dónde podemos buscar ese dichoso tapón.|be:¡Pero si el tapón era esto!"] },
    { id: "n_amazon", p: "correo", q: ["be"], c: "be", n: "Los pedidos de Bea", t: ["¡TU PEDIDO!", "No es compatible"], fx: ["papel", "pop"], f: ["be:@real_amazon@Se lo estoy buscando por el Amazon, pero en el Amazon los que me salen no son compatibles.|be:A ver este."] },
    { id: "n_cole", p: "cole", q: ["be", "ol", "bt"], c: "be", n: "La clase de la seño Bea", fx: ["tiza", "pop"], f: ["be:A ver, clase. ¿Quién sabe qué número es este?|be:¿Nadie? Pues lo digo yo.", "be:Silencio, que esto entra en el examen.|be:Repetid todos conmigo."] },
    { id: "n_cobro2", p: "caja", q: ["be"], c: "be", n: "Bea abre la caja de los regalos", fx: ["teclas", "golpe", "pop"], f: ["be:La contraseña la puse yo, y ahora no me acuerdo.|be:¡Era mi cumpleaños!"] },
    // David
    { id: "n_foto", p: "foto", q: ["da"], c: "da", n: "Las fotos de David", fx: ["camara", "pop"], f: ["da:@real_foto@La foto es de las pocas que salgo bien. De las poquillas que salgo bien, porque las demás salgo destrozado perdido."] },
    { id: "n_carrera", p: "carrera", q: ["da"], c: "da", n: "David llega a la meta", fx: ["zum", "carrera", "grada", "pop"], f: ["da:@real_fotografo@Soy un fotógrafo en la carrera.|da:@real_compromiso@Que es sin compromiso.", "da:¡Paso, paso, que voy lanzado!|da:@real_compromiso@Que es sin compromiso."] },
    { id: "n_gol2", p: "gol", q: ["da", "*"], c: "da", n: "El golazo de David", t: ["¡GOOOL!"], fx: ["grada", "chut", "pop"], f: ["da:Esta la meto yo, sin compromiso ninguno."] },
    // Oli
    { id: "n_papas2", p: "papas", q: ["pe"], con: ["ol"], c: "ol", n: "Oli llama a Tomy: las papas", fx: ["freir", "golpe", "pop"], f: ["ol:@real_oli_papas@Tommy, dice el abuelo que a qué hora vas a estar aquí pa que vaya friendo las papas."] },
    { id: "n_tarta2", p: "tarta", q: ["ol"], c: "ol", n: "Oli felicita al tito Tommy", fx: ["velas", "golpe", "pop"], f: ["ol:@real_felicidades@Felicidades, Tito Tommy."] },
    { id: "n_reyes", p: "reyes", q: ["ol", "*", "*"], c: "ol", n: "La cabalgata de Oli", fx: ["cabalgata", "pop"], f: ["ol:¡Caramelos para todos!|ol:¡Y esto para el bingo!"] },
    { id: "n_piscina3", p: "piscina", q: ["ol"], c: "ol", n: "Oli bucea a por la bola", fx: ["chapuzon", "burbujas", "pop"], f: ["ol:¡La he encontrado yo! ¡Estaba abajo del todo!"] },
    // Berta
    { id: "n_tarta", p: "tarta", q: ["bt"], c: "bt", n: "El cumple de Berta es mañana", fx: ["velas", "golpe", "pop"], f: ["bt:@real_cumple@Aunque mi cumple es mañana, pero gracias."] },
    { id: "n_impresora", p: "impresora", q: ["bt", "bn"], c: "bt", n: "El llavero de Berta", t: ["BERTA"], fx: ["impresora", "golpe", "pop"], f: ["bt:@real_llavero@Benicio, ¿me puedes hacer a mí un llavero que ponga Berta?", "bt:@real_girl@¿Lo podrías poner que ponga «Berta» en grande y abajo un chiquitito que ponga «niña» en inglés, o sea, «girl»?"] },
    { id: "n_arana", p: "arana", q: ["bt"], c: "bt", n: "Berta y la araña", fx: ["arana", "pop"], f: ["bt:@real_aranas@Tengo un pánico a las arañas, ¿es falsa o verdadera?", "bt:@real_halloween@Pues, chico, ¿de qué habéis disfrazado en Halloween?"] },
    { id: "n_tijeras", p: "tijeras", q: ["bt"], con: ["ma"], c: "bt", n: "Berta, de peluquera", fx: ["tijeras", "pop"], f: ["ma:@real_peluquera@Tía, está haciendo de peluquera."] },
    { id: "n_piscina2", p: "piscina", q: ["bt"], c: "bt", n: "Berta bucea a por la bola", fx: ["chapuzon", "burbujas", "pop"], f: ["bt:¡Caso resuelto! ¡Estaba en el fondo!"] },
    // Benicio
    { id: "n_carril", p: "carril", q: ["bn", "*"], c: "bn", n: "Benicio cuenta una carrera", fx: ["natacion", "grada", "golpe", "pop"], f: ["bn:@real_carrera@Había una vez una persona que le gustaba nadar. Y esa persona tenía un enemigo que era más rápido.", "bn:@real_competir@Y le encantaba mariposa, así que tenían que competir entre ellos para ver quién era mejor."] },
    { id: "n_meteoro", p: "meteoro", q: ["bn"], c: "bn", n: "Benicio y los meteoros", fx: ["golpe", "meteoro", "pop"], f: ["bn:@real_meteoro@Este es de meteoro.", "bn:@real_muchos@Y ahí hay muchos más."] },
    { id: "n_corazon", p: "corazon", q: ["bn"], c: "bn", n: "El corazón de Benicio", fx: ["latido", "golpe", "pop"], f: ["bn:@real_papas_quiero@Me gusta hablar con mis papás, que los quiero mucho."] },
    { id: "n_luces", p: "luces", q: ["bn"], c: "bn", n: "Benicio y sus luces", fx: ["luces", "pop"], f: ["bn:@real_luces@Y ahora tiene un montón de luces.", "bn:@real_arcoiris@Este es de arcoíris, este es el de fuego.", "bn:@real_morado@Me gusta el colorcito moradito."] },
    { id: "n_gol", p: "gol", q: ["bn", "*"], c: "bn", n: "Golazo de Benicio", t: ["¡GOOOL!"], fx: ["grada", "chut", "pop"], f: ["bn:@real_messi@Aguante Messi, aguante Messi.", "bn:@real_mate@Me encanta el mate, el mate."] },
    { id: "n_piscina", p: "piscina", q: ["bn"], c: "bn", n: "Benicio, graduado del CNA", fx: ["chapuzon", "burbujas", "pop"], f: ["bn:@real_graduado@Soy graduado del CNA.", "bn:@real_soyben@Hola, soy Benicio."] },
  ];
  const CANTA = { ma: "¡El {w}!", to: "¡El {w}!", ad: "¡El {w}!", di: "¡El {w}, che!", pe: "¡El {w}!", be: "¡El {w}!", da: "¡El {w}!", ol: "¡El {w}!", bt: "¡El {w}!", bn: "¡El {w}!" }, VOCES = Object.keys(CANTA);
  const trozos = s => s.split("|").map(l => { const m = /^(\w\w):(?:@(\w+)@)?(.*)$/.exec(l); return { q: m[1], real: m[2] || "", t: m[3] }; });
  const huella = s => { let a = 0x811c9dc5, b = 0x1b873593; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 2246822507) ^ (b >>> 13); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  const clave = l => l.real || "nv_" + huella(l.q + "|" + l.t);
  const dialogos = x => [...x.f, ...Object.values(x.num || {})];
  if (typeof module !== "undefined") { module.exports = { CANTES, CANTA, VOCES, trozos, clave, dialogos }; return; }

  /* ---------- a partir de aquí, solo en el navegador ---------- */
  const hay = new Set(raiz.NOCHE_AUDIOS || []), puede = () => !(raiz.PANAS && PANAS.on) && !!raiz.Cantes && S.acc === "mix" && persModo !== "normal" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cortes = 0, prox = 0, ult = 99, voz = "";
  // Casi todas las bolas: una de cada seis o siete, más o menos, sale con el bombo o una película, para variar
  function toca(c) { if (!puede()) return false; if (c < ult) prox = 0; ult = c; if (c < prox) return false; prox = c + 1 + (c > 2 && Math.random() < .17 ? 1 : 0); return true; }
  function elenco(Q) { const usa = new Set(Q.filter(q => q !== "*")), R = []; for (let q of Q) { if (q === "*") { q = Reparto.elige(VOCES.filter(z => vOn(z) && !usa.has(z)), z => "cantecara/" + z); if (q) usa.add(q); } const c = q && hablaCara(q); R.push(c ? c.u : ""); } return R; }
  const vale = (x, n) => [x.c, ...x.q, ...(x.con || [])].every(q => q === "*" || vOn(q)) && hay.has(x.c + "/nv_n" + n);
  // empieza() = justo antes de decir el número; llega() = la bola cae en su casilla. Devuelve true, "corte" (la han parado) o false (no se ha podido)
  async function cante(n, id, empieza, llega) {
    if (!raiz.Cantes || (raiz.PANAS && PANAS.on)) return false; const L = CANTES.filter(x => (!id || x.id === id) && Cantes.E[x.p] && vale(x, n)); if (!L.length) return false;
    const N = !id && L.filter(z => z.num && z.num[n]), O = L.filter(z => z.c !== voz && z.p !== toca.dib), x = N && N.length ? N[0] : Reparto.elige(O.length ? O : L, z => "cante/" + z.id), f = trozos(x.num && x.num[n] && !(id && Math.random() < .5) ? x.num[n] : Reparto.elige(x.f, z => "cante/" + z)), nc = cortes; voz = x.c; toca.dib = x.p; Reparto.usa(f.map(l => l.q + "/" + clave(l)));
    const suena = [], son = (k, v) => { if (!S.sfxOn || !(x.fx || []).includes(k)) return; const a = new Audio(`audio/fx/${k}.mp3`); a.volume = v; suena.push(a); a.play().catch(() => { }); }, di = l => say(l.t, clave(l), l.q);
    let r = false; try { r = await raiz.Cantes.corre(x.p, { n, caras: elenco(x.q), t: x.t, son, llega, dice: i => f[i] ? di(f[i]) : 0, canta: () => { if (empieza) empieza(); return say(CANTA[x.c].replace("{w}", words(n)), "nv_n" + n, x.c); } }); }
    finally { suena.forEach(a => { let v = a.volume; const q = setInterval(() => { v -= .12; if (v <= 0) { a.pause(); clearInterval(q); } else a.volume = v; }, 40); }); }
    return cortes !== nc ? "corte" : r;
  }
  const muestra = id => { const x = CANTES.find(z => z.id === id), L = Array.from({ length: 90 }, (_, i) => i + 1).filter(n => !S.called.includes(n) && hay.has(x.c + "/nv_n" + n)); return cante(L.length ? L[Math.floor(Math.random() * L.length)] : 47, id).then(r => r === true); };
  raiz.NOCHE = { CANTES, tocaCante: toca, cante, muestra, corta: () => { cortes++; if (raiz.Cantes && !(raiz.PANAS && PANAS.on)) raiz.Cantes.corta(); } };
})(typeof window !== "undefined" ? window : globalThis);
