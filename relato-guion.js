/* Guion de «La historia de la noche»: cada partida cuenta una historia y las películas, los memes y las bolas forman parte de ella.
   Formato de cada diálogo: "quién:texto|quién:texto". Quién: ma Mariló · to Tomy · di Diana · ad Andrés · pe Abuelo Pepe · be Bea · da David · ol Oli · bt Berta · bn Benicio.
   Audios: audio/<quién>/rl_<clave>_<línea>.mp3 (node --env-file=.env generar-audios.mjs marilo --si). Si cambias un texto, borra su mp3 y vuelve a generar. */
// OJO: Tomy es la pareja de Mariló, NO el padre de Berta. Que nunca se llamen «papá» ni «hija».
"use strict";
// En qué «sitio» de la historia encaja cada película
const RL_CAT={ mar:["jaws","titanic","natacion","chiringuito"], bicho:["jurasico","kingkong","cazafantasmas","pajaros","leon","pokemon"], robo:["papel","mision","indy","torrente","matrix"],
  fiesta:["eurovision","feria","sanfermin","tomatina","quijote"], tele:["grandprix","ruleta","pasapalabra","saber","calamar","masterchef"], viaje:["regreso","et","starwars","atasco","tiempo"],
  magia:["potter","anillos","frozen","reyes","poppins"], deporte:["iniesta","panenka","rocky","forrest","mario"], casa:["ikea","avecina","simpsons","taper","escrutinio","loteria","uvas"] };

const RL_TRAMAS={
  uvas:{ n:"El misterio de las doce uvas",
    inicio:"ma:Un momento, un momento. ¿Quién ha cogido las doce uvas que dejé yo en la cocina?|pe:A mí no me mires, que yo he venido a por las papas.|ma:Pues de aquí no se mueve nadie. Vamos a sacar bolas hasta que aparezcan.",
    caps:["be:He pasado lista. Faltan doce uvas y nadie levanta la mano.|to:Yo la levanto, pero para pedir otro cartón.",
      "bt:¡He encontrado una pista! Hay un rabito de uva al lado del bombo.|ma:No lo toques, Berta, que eso es una prueba.",
      "di:Yo no digo nada, pero acá hay uno que mastica cada vez que sale una bola.|da:Son frutos secos. Sin compromiso.",
      "ma:Tomy, abre la boca.|to:Que esto es salmorejo, Mariló, de toda la vida.",
      "bn:He hecho los cálculos. Quedan nueve sospechosos y un abuelo.|pe:Oye, que el abuelo te está oyendo.",
      "ad:Revisé las cámaras del bingo. Se ve una mano, una uva y una bata de cuadros.|pe:Batas de cuadros hay muchas.",
      "ol:¡Abuelo, tienes una pepita en la barbilla!|pe:Eso es un lunar nuevo.",
      "ma:Pepe, última oportunidad. ¿Dónde están las uvas?|pe:Te lo digo cuando alguien cante bingo. Palabra de abuelo."],
    linea:"di:Línea cantada, y las uvas siguen sin aparecer, ¿eh?|ma:El que ha cantado línea queda libre de sospecha. De momento.",
    resumen:"be:Resumen para el que estaba en el baño: faltan doce uvas y sobran sospechosos.",
    final:"pe:Está bien, lo confieso. Las uvas las cogí yo.|ma:¡Pepe! ¿Las doce?|pe:Las estaba pelando una a una, para que nadie se atragante esta noche.|ma:Ay, Pepe, que me haces llorar. Ven aquí.|bt:¡Caso cerrado! ¡Feliz año!",
    pasa:{ mar:"to:He mirado en el agua, y de uvas, nada. Ni mojadas ni secas.", bicho:"bt:¿Y si las uvas se las ha comido el bicho ese?|ma:Ese no come fruta, Berta, hija.",
      robo:"di:Esos sí que son profesionales. El de las uvas dejó los rabitos, un desastre.", fiesta:"ma:Mucha fiesta, mucha fiesta, y a las doce en punto, ¿qué nos comemos? ¿Aceitunas?",
      tele:"be:Pregunta para el concurso: fruta redonda, doce unidades, desaparecida. Empieza por la u.", viaje:"da:Por ese camino no ha huido el ladrón. Lo he mirado corriendo, y no hay ni una pepita.",
      magia:"ol:¿Y no pueden hacer magia para que vuelvan las uvas?|ma:Pues ya que se ponen, que vuelvan peladas.", deporte:"ad:¡Qué nivel! Así tendríamos que haber defendido las uvas nosotros.",
      casa:"ma:¿Ves? En todas las casas pasa algo. En la nuestra, lo de las uvas." },
    meme:["ma:Reíos, reíos, que el ladrón también se está riendo.","be:Muy gracioso, pero las uvas siguen sin aparecer."] },

  papas:{ n:"Tomy está llegando",
    inicio:"pe:Ya estamos todos, menos Tomy, que tenía que traer las papas.|to:¡Estoy llegando, estoy llegando! Tres minutos. Bueno, cinco.|ma:Id sacando bolas, que yo lo conozco.",
    caps:["ma:Tomy, ¿por dónde vas?|to:Por el camino. Y mientras, canto los números por teléfono, que yo puedo con todo.",
      "pe:El aceite ya está caliente.|to:Pues bájalo un poquito, que he parado a saludar a un primo.",
      "di:Che, Tomy, ¿tenés las papas?|to:Las papas, sí. El coche no sé dónde lo he dejado.",
      "da:Tomy, vente corriendo, que son diez kilómetros de nada.|to:Corriendo vas tú, David, que yo llevo las papas y la dignidad.",
      "be:Tomy, esto es un retraso. Te lo apunto en la agenda.|to:Señorita, es que un perro se ha comido el mapa.",
      "bt:¡Tomy, que tengo un hueco en el plato!|to:Guárdame ese hueco, Berta, que lo lleno de papas.",
      "ad:Según el ordenador, Tomy está a tres minutos desde hace una hora.|to:Eso es el wifi, que va lento.",
      "pe:Tomy, que se enfría el aceite, se enfría la noche y me enfrío yo.|to:¡Que ya veo la puerta! ¡Que nadie cante bingo sin mí!"],
    linea:"to:¿Que han cantado línea? ¿Sin mí? Pues acelero.|pe:Acelera, pero no me agites las papas.",
    resumen:"di:Para el que se perdió algo: Tomy salió hace un rato largo, y sigue llegando.",
    final:"to:¡Ya estoy aquí! ¿Qué me he perdido?|ma:El bingo entero, Tomy.|to:Pero traigo las papas.|pe:Entonces has llegado justo a tiempo. ¡A la mesa todo el mundo!",
    pasa:{ mar:"to:¿Habéis visto eso? Pues ahí estoy yo, con el agua por las rodillas y las papas en alto.", bicho:"to:No os lo vais a creer: me ha salido un bicho al paso. Le he dado una papa y me ha dejado seguir.",
      robo:"to:Me han querido quitar las papas. ¡Las papas, Pepe! Las he defendido como un león.", fiesta:"to:Me he encontrado una fiesta por el camino. Cinco minutos y sigo, de verdad.|ma:Cinco minutos tuyos son dos horas nuestras.",
      tele:"to:Que me han metido en un concurso, Mariló. Si gano, llevo papas para todo el barrio.", viaje:"to:Por ahí voy yo ahora mismo. El navegador dice que dé la vuelta al mundo y luego a la derecha.",
      magia:"to:Un señor muy raro me ha ofrecido traerme volando. Le he dicho que no, que las papas se marean.", deporte:"to:Voy a toda velocidad, igualito que ese. Pero con más barriga.",
      casa:"to:Me he equivocado de casa. Muy simpáticos, eso sí: me han dado una croqueta." },
    meme:["pe:Eso es lo que hace Tomy en vez de venir: mirar vídeos.","to:Qué risa, casi se me caen las papas."] },

  tapon:{ n:"En busca del tapón perdido",
    inicio:"be:Atención, clase. A mi padre se le ha perdido el tapón de la gasolina, y hay que encontrarlo antes de las uvas.|pe:Es negro, redondo y muy sentido.|da:Pues a buscar. Sin compromiso.",
    caps:["ma:Pepe, ¿dónde lo viste por última vez?|pe:En el coche, Mariló. Por eso sé que falta.",
      "to:¡He encontrado un tapón!|be:Eso es de una botella, Tomy.|to:Un tapón es un tapón.",
      "bn:Puedo diseñar uno e imprimirlo en tres dimensiones. Tarda nueve horas.|pe:¿Y eso gasta mucha tinta?",
      "be:En internet me salen dos mil tapones, y ninguno es el nuestro.|ad:Eso es el wifi, que busca para otro lado.",
      "ol:Abuelo, he hecho carteles: se busca tapón, muy cariñoso.|pe:Qué artista. Se parece y todo.",
      "di:Ojo, que me llegó un chisme: lo vieron esta noche, y rodando.|be:¿Rodando? ¿Como una bola de bingo?",
      "bt:El bombo hace un ruido raro. ¡Clac, clac!|ad:Eso es normal. Creo. A ver, que no lo toque nadie.",
      "da:He contado las bolas. Hay ochenta, y una negra que no tiene número.|be:Pues que alguien cante bingo ya, que lo abrimos."],
    linea:"be:Línea. Un positivo. Y otro positivo para quien encuentre el tapón.|pe:Y yo le pongo un plato de papas.",
    resumen:"da:Resumen de la etapa: un tapón perdido, un abuelo a pie y muchos kilómetros por delante.",
    final:"bt:¡Lo he encontrado! ¡El tapón estaba dentro del bombo!|be:¿En el bombo? ¿Toda la noche dando vueltas?|pe:Con razón. Yo ya lo había tachado dos veces.|ma:Pues ponlo en el coche, Pepe, y mañana nos llevas a todos a por churros.",
    pasa:{ mar:"be:¿Habéis mirado en el fondo? Un tapón negro, en el agua, no se ve nada.", bicho:"pe:Ese bicho tiene cara de haberse tragado un tapón.", robo:"di:Esos se lo llevan todo. Seguro que el tapón también.",
      fiesta:"ma:Con tanta gente ahí, alguien lo habrá pisado. ¡Mirad debajo de los zapatos!", tele:"be:Si en ese concurso dieran de premio un tapón de gasolina, me apuntaba ahora mismo.",
      viaje:"pe:Así da gusto viajar, con el depósito bien tapado. Qué envidia.", magia:"ol:¿Y si pedimos el tapón por arte de magia?|be:Pide también el recibo, por si hay que devolverlo.",
      deporte:"da:Con esa energía busco yo el tapón, y no aparece.", casa:"ma:En esa casa seguro que hay un cajón lleno de tapones. En todas las casas hay un cajón." },
    meme:["be:Os reís mucho y buscáis poco.","pe:Muy gracioso. ¿Llevaba un tapón en la mano, o me lo ha parecido?"] },

  bola91:{ n:"La bola ochenta y una",
    inicio:"ad:Che, tenemos un problema. Conté las bolas y hay ochenta y una.|bn:Imposible. El bingo tiene ochenta.|ad:Justamente. Una de estas no es nuestra.",
    caps:["bn:Una bola sin dueño puede colarse en cualquier película.|ma:Lo que me faltaba, una bola suelta por ahí y sin abrigo.",
      "bt:¡La he visto! Era brillante y se reía.|to:Eso era una aceituna, Berta.",
      "di:Me contaron que la ochenta y una trae un deseo. El que la ve, lo pide.|pe:Yo pido papas.",
      "da:La he seguido por el monte. Bajando es rapidísima.|be:Es una bola, David. Baja sola.",
      "bn:He puesto una trampa: una caja, un palo y un cartón de bingo.|ad:Ingeniería pura. Me saco el sombrero.",
      "ol:Le he hecho un dibujo, para que no se sienta sola.|ma:Ay, qué bonito. ¿Y si lo único que quería era jugar?",
      "pe:Ha pasado por la cocina. Me falta una papa.|to:Eso he sido yo, Pepe.",
      "bn:¡Está en el bombo! Cuando alguien cante bingo, saldrá a saludar.|ma:Pues que alguien cante ya, que quiero conocerla."],
    linea:"di:Línea. ¿Y si la ochenta y una le está soplando los números?|bn:Eso explicaría muchas cosas.",
    resumen:"ad:Resumen: hay ochenta y una bolas. Ochenta están trabajando y una está de paseo.",
    final:"bn:¡La tengo! Es la ochenta y una. Y lleva algo escrito.|ma:¿Qué pone, Benicio?|bn:Pone: gracias por dejarme jugar con vosotros.|pe:Pues que se siente, que en esta mesa siempre cabe una más.",
    pasa:{ mar:"bt:¡Ahí, ahí! ¡La ochenta y una estaba flotando!|da:Eso era una boya.", bicho:"ma:Pobrecita mi bola, con ese bicho tan grande al lado.", robo:"di:Esa bola es una profesional. Entra, mira y se va sin dejar huella.",
      fiesta:"to:Normal que no vuelva, si está de fiesta. Yo tampoco volvería.", tele:"be:Ahora sale hasta en la tele. Esta bola tiene más vida social que yo.", viaje:"bn:Según mis cálculos, esa bola ha viajado más que todos nosotros juntos.",
      magia:"ol:Yo creo que es una bola mágica. Las normales no se escapan.", deporte:"da:¿Habéis visto qué forma física? Esa bola entrena a diario.", casa:"pe:Esa bola se ha buscado piso. Y con lo que están los alquileres." },
    meme:["bn:Al fondo, a la derecha, estaba la ochenta y una. Lo juro.","ma:Ya está la bola haciendo el tonto otra vez."] },

  chisme:{ n:"El chisme de Diana",
    inicio:"di:Buenas noches a todos. Tengo el chisme del año, y lo cuento cuando alguien cante bingo.|ma:¿Cómo que cuando canten bingo? ¡Dilo ahora!|di:Ah, no. Primero, las bolas.",
    caps:["ma:Dame una pista, una chiquitita.|di:Es de alguien que está jugando esta noche.",
      "to:A mí que me registren. Bueno, mejor no.|di:Tranquilo, Tomy. Por ahora.",
      "be:Diana, los secretos, en clase, se cuentan en voz alta.|di:Buen intento, seño.",
      "pe:¿Es de mí? Yo no he sido, pero si he sido, tenía motivos.|di:Segunda pista: tiene que ver con el bingo.",
      "bt:¡Ya lo sé! ¡Alguien ha copiado!|di:Frío, frío. Pero con vos quiero hablar después.",
      "ad:Diana, a mí me lo podés decir, que no se lo cuento a nadie.|di:Andrés, tenés el micrófono abierto.",
      "da:He hecho una apuesta conmigo mismo, y voy perdiendo.|ma:Diana, que me va a dar algo, de verdad.",
      "di:Última pista: todos lo saben, y nadie lo dice.|ma:¡Que alguien cante bingo, por favor! ¡Quien sea!"],
    linea:"ma:¡Línea! Pues medio chisme, Diana, que ya vamos por la mitad.|di:Por una línea te doy una letra: la e.",
    resumen:"to:Resumen: Diana sabe algo, Mariló no vive y yo voy perdiendo.",
    final:"ma:¡El chisme, Diana, el chisme! ¡Ahora mismo!|di:Está bien. El chisme es que a esta familia le encanta estar junta, y el año que viene repetimos.|to:¿Y ya está? ¿Toda la noche para eso?|di:Ah, y que Mariló ya compró los cartones. En las rebajas.|ma:¡Es que estaban baratísimos!",
    pasa:{ mar:"di:En mi chisme también hay alguien con el agua al cuello.", bicho:"ma:¿El chisme da más miedo que eso?|di:Depende de si sos vos.", robo:"di:Ni con un plan como ese me sacan el chisme.",
      fiesta:"di:En una fiesta así me enteré yo de todo.", tele:"be:Diana, al concurso: cincuenta puntos si lo cuentas.|di:Paso.", viaje:"di:El chisme ya dio la vuelta al mundo. Falta que llegue a esta mesa.",
      magia:"ma:¿No hay un hechizo para que Diana hable?|di:Uno solo: cantar bingo.", deporte:"da:A esa velocidad corren los chismes en esta familia.", casa:"ma:En esa casa seguro que se lo cuentan todo. No como aquí." },
    meme:["di:El del vídeo no es el del chisme. Se parece, pero no.","ma:No me distraigas con vídeos, Diana, que te conozco."] }
};

// Comentarios de cada película (dos o más por película) y, el último, el recuerdo que se dice muchas bolas después
const RL_PELIS={
  bombo:["pe:Un bombo de los de antes. Sin efectos y sin tonterías.","ma:Da vueltas como yo buscando aparcamiento.","to:Al final, el que más trabaja aquí es el bombo."],
  indy:["da:Eso es salir corriendo con motivo.","di:Con ese sombrero, hasta yo te robo un tesoro.","da:Yo sigo escuchando rodar la piedra esa."],
  jaws:["ma:Yo ahí no meto ni el dedo gordo del pie.","ol:¡Que salga del agua, que salga del agua!|to:La bola, Oli, tranquila, que la que sale es la bola.","ma:Yo, después de lo del tiburón, me ducho con la luz encendida."],
  starwars:["bn:Técnicamente, en el espacio no se oiría nada.|ad:Benicio, no me arruines la película.","pe:Que la papa te acompañe.","pe:Me ha gustado a mí la espada esa de luz. Para la cocina."],
  matrix:["ad:Así veo yo el código a las tres de la mañana.","to:Yo esquivo igual cuando toca fregar.","ad:Sigo viendo letras verdes por todos lados."],
  mario:["bt:¡Yo me he pasado esa pantalla!","ma:Fontanero, y saltando. Al mío hay que esperarlo tres semanas.","bt:Lo del fontanero ha sido lo mejor de la noche."],
  pokemon:["ol:¡Me la pido! ¡Esa me la pido yo!","da:Correr detrás de una bola. Eso es entrenar.","ol:Yo quiero volver a cazar bolas."],
  frozen:["ma:Suéltalo, suéltalo… Pero la puerta me la cierras, que entra frío.","be:Abrigaos, niños, que luego vienen los mocos.","be:Todavía tengo frío de la bola de hielo."],
  titanic:["di:Había sitio en esa tabla para los dos. Lo digo siempre.","pe:Mucho barco y mucho lujo, y ni una sartén.","di:Yo no supero lo de la tabla, ¿eh?"],
  et:["ol:¡Yo quiero una bici que vuele!","ad:Llamar a casa, dice. Con la cobertura que hay aquí.","ol:¿Habrá llegado a su casa el de la bici?"],
  rocky:["da:Esas escaleras las subo yo antes del desayuno.","to:Yo me canso solo de verlo.","da:A mí lo de las escaleras me ha dado ganas de entrenar."],
  papel:["di:Yo sería Buenos Aires, obviamente.","ma:Tanto plan y tanto mono rojo. Con lo fácil que es comprar un cartón.","di:Yo a los del mono rojo los sigo buscando con la mirada."],
  potter:["bt:¡Alohomora! Nada, que mi cartón no se abre.","be:En esa escuela tampoco paran quietos, ya lo veo.","bt:Yo sigo esperando mi carta del colegio de magia."],
  anillos:["pe:Un anillo para gobernarlos a todos. Y una papa para cenar.","di:Tres películas para devolver una joya. Yo la cambio con el tique.","pe:Al del anillo me lo encontré yo una vez en la playa. O se parecía."],
  simpsons:["to:Ese sofá lo conozco yo. Es el mío.","ad:Esto ya lo predijeron ellos, seguro.","to:A mí lo de la familia amarilla me ha dado hambre de rosquillas."],
  leon:["ma:Ay, qué bonito. Yo a Berta la levanté igual, y se me durmió el brazo.","bt:¡Mamá, súbeme como al leoncito!|ma:Con lo grande que estás ya, me tienes que subir tú a mí.","ma:Lo del leoncito me ha llegado al alma."],
  uvas:["be:Una por campanada. Y masticando con la boca cerrada.","pe:Yo hago las doce en cuatro campanadas. Es un don.","be:Acordaos de lo que hemos ensayado con las uvas."],
  iniesta:["to:¡De mi vida! ¡Todavía me pongo de pie!","ad:Muy lindo gol. Yo igual sigo viendo repeticiones de los de Messi.","to:Yo sigo celebrando el gol, que lo sepáis."],
  eurovision:["di:Doce puntos para mi cartón. Bueno, uno.","ma:Eso lo canto yo en la ducha, y mejor.","di:A mí la canción se me quedó pegada, ¿a ustedes no?"],
  feria:["ma:¡Ay, mi feria! Que alguien me sujete el cartón, que me arranco.","to:Donde se ponga un rebujito, que se quite el bombo.","ma:A mí me siguen bailando los pies desde la feria."],
  quijote:["pe:Eso no son molinos, Sancho. Son los precios del aceite.","be:Lectura obligatoria. Luego os pregunto.","be:Del Quijote cae pregunta en el examen, avisados estáis."],
  tomatina:["to:Con esos tomates hacía yo salmorejo para un año.","ma:Y eso, ¿quién lo limpia? Que me lo digan a mí.","to:Sigo pensando en los tomates. Qué desperdicio de salmorejo."],
  torrente:["ma:Ese hombre necesita una lavadora y un disgusto.","pe:Amiguete, dame un cartón, que te lo pago mañana.","ma:Al policía aquel no me lo sentéis a mi lado, por favor."],
  escrutinio:["ad:Con el noventa por ciento escrutado, yo sigo sin línea.","di:Prometo bajar los impuestos y subir los premios.","ad:A mí, de las elecciones, me faltan votos y me faltan números."],
  reyes:["ol:¡Yo he sido muy buena! Casi todo el año.","pe:Y que me dejen un tapón de gasolina, si no es molestia.","ol:¿Los Reyes habrán visto que he compartido las papas?"],
  jurasico:["bt:¡Ese es el tiranosaurio! Tiene los brazos cortos.|to:Pues ese no tacha, Berta.","pe:Con esos compartía yo pupitre.","bt:¿El dinosaurio se ha ido ya, o sigue por aquí?"],
  kingkong:["da:Sube bien, pero le falta técnica de descenso.","di:Tanto edificio por una rubia. A mí ni me traen un café.","da:Al gorila grande le pregunto yo por su entreno."],
  cazafantasmas:["ma:¿A quién vas a llamar? A mi madre, que eso lo quita con vinagre.","bn:Eso es un aspirador con mucha potencia. Me gusta.","ma:Si notáis frío en la nuca, es que se escapó un fantasma."],
  regreso:["bn:Ochenta y ocho millas por hora son ciento cuarenta y dos kilómetros. Multa segura.","pe:Si pilláis ese coche, llevadme a cuando el pan costaba un duro.","pe:Yo sigo pensando a qué año me iría con el coche aquel."],
  forrest:["da:¡Corre, bola, corre! Se me saltan las lágrimas.","ma:La vida es como una caja de bombones: cuando llego yo, solo quedan los de licor.","da:Aquel seguirá corriendo todavía. Qué envidia."],
  mision:["di:Colgada de un cable, y yo no llego ni al estante de arriba.","ad:Este mensaje se autodestruirá. Como mi paciencia.","di:Tu misión, si la aceptas: cantar línea antes que Mariló."],
  pajaros:["ma:En la playa me quitaron así un bocadillo entero.","be:Todos adentro, que estos no vienen a jugar.","ma:Desde lo de los pájaros miro para arriba, por si acaso."],
  poppins:["ol:¡Quiero ese bolso! ¡Cabe todo!|ma:Pues como el mío, y nunca encuentro las llaves.","be:Eso sí que es una maestra con recursos.","be:Con un poco de azúcar, hasta mi cartón pasa mejor."],
  calamar:["to:Yo no me muevo. Ni ahora, ni en todo el domingo.","di:Luz verde, luz roja, y yo siempre en ámbar.","to:El que se mueva, friega. Es lo que he aprendido hoy del calamar."],
  avecina:["ma:Como mi escalera, pero con menos gritos.","di:Quiero vivir en ese edificio. ¡Los chismes que habrá!","ma:En aquel edificio ya habrán llamado al presidente."],
  grandprix:["pe:¡Esa vaquilla la conocía yo!","to:Yo ahí me presentaba, y me sacaban en camilla. Pero feliz.","pe:Ya no hacen veranos como los de la vaquilla."],
  ruleta:["be:Compro vocal: la o. De ¡oh, qué cartón más malo!","ad:A mí siempre me cae en quiebra.","ad:Yo sigo en quiebra desde la ruleta, aviso."],
  pasapalabra:["be:Con la be: persona a la que nunca le sale un número. Bea.","to:Pasapalabra. Pasacartón. Paso de todo.","be:Me he quedado a una letra del bote. Como siempre."],
  masterchef:["pe:Mucho plato grande y muy poca papa.","ma:Está bueno, pero le falta puchero.","pe:A los del concurso de cocina los ponía yo a pelar papas."],
  saber:["bn:Esa me la sabía.|be:Pues haber levantado la mano.","da:Yo saber, sé poco. Pero ganar, tampoco.","bn:Llevo toda la noche pensando la respuesta del concurso aquel."],
  tiempo:["to:En Córdoba, hoy, fresquito: treinta y ocho a la sombra.","ma:Aquí, viento de levante y chubascos de números.","ma:El del tiempo dijo que iban a llover líneas. Yo sigo seca."],
  loteria:["be:¡Mil euros! Qué voces, qué dicción y qué afinación.","ma:Este año lo importante es la salud. Lo digo todos los años.","ma:Si no me tocó la lotería, me tiene que tocar el bingo. Es justicia."],
  sanfermin:["da:Ese ritmo no lo aguanto yo ni en la última cuesta.","pe:Yo corría en San Fermín. Hacia el otro lado.","pe:Del encierro todavía me duele la rodilla, y yo no fui."],
  chiringuito:["to:Una de boquerones, una de sardinas y una línea, por favor.","ma:Eso sí que es un paraíso: sombra, espeto y nadie que te llame.","ma:Yo mentalmente sigo en el chiringuito."],
  taper:["ma:Ese táper vuelve. Vacío, pero vuelve. ¿Estamos?","to:En ese táper cabe la comida de una semana. O de una tarde mía.","ma:Yo todavía estoy esperando que me devuelvan cuatro táperes."],
  atasco:["ol:¿Falta mucho? ¿Y ahora? ¿Y ahora?","pe:Con el Seiscientos ese atasco lo hacíamos cantando.","pe:Los del atasco seguirán allí. Pobre gente, sin papas."],
  ikea:["ad:Sobraron tres tornillos. Eso es que está mejor hecho que el original.","di:Entrás a por una vela y salís con un armario.","ad:Me sigue sobrando un tornillo del mueble aquel. Prefiero no preguntar."],
  natacion:["bn:Buen viraje. Le doy un nueve con ocho.","ma:Yo nado de maravilla, siempre que haga pie.","bn:Yo todavía huelo a cloro de la final de natación."],
  panenka:["da:Hace falta sangre fría. O no tener vecinos.","to:Yo lo tiro así, y se la llevan los pájaros.","to:Qué valor el del penalti. Yo, ni tachando con bolígrafo."]
};

// Lo que pasa con las bolas
const RL_BOLAS={
  seguidos:["bn:Dos números seguidos. La probabilidad era de un dos por ciento, más o menos.","to:Estos dos vienen de la mano, como los niños del cole.","di:¡Vecinos de escalera! Esos dos se conocen."],
  decena:["ma:¡Otra vez la misma familia de números! ¿Es que los demás no trabajan?","ad:Tres casi seguidas de la misma decena. Yo no toqué nada, ¿eh?","be:Esa decena está muy participativa hoy. A ver los demás."],
  bajito:["ol:¡Es un número chiquitito, como yo!","pe:Número corto y contundente. Como debe ser.","ma:Pequeñito, pero matón."],
  doble:["bt:¡Son gemelos!","di:Dos iguales. Uno copió, y yo sé cuál.","to:Repetido, como las lentejas del lunes."],
  final:["be:Termina igual que el anterior. Hace rima.","bn:La misma cifra al final. Aquí hay un patrón.","da:Mismo final que el de antes. Eso es regularidad."],
  mayor:["pe:Ese es de mi quinta.","pe:Los números mayores salimos poco, pero cuando salimos, se nota.","ad:Uno de los altos. Cuidado con la cabeza."]
};

// Después de cada meme o anuncio
const RL_MEMES={
  apagon:["ma:Ha vuelto la luz. Que cada uno revise su cartón y su cartera.","pe:Con lo a gusto que estaba yo a oscuras."],
  ardilla:["be:Esa cara la pongo yo cuando corrijo exámenes."], travolta:["ad:Así entro yo a la cocina: ¿a qué venía?"], frio:["ma:Que alguien le ponga una mantita a ese animal."],
  titanic:["be:Con esa flauta suspendía hasta yo."], homer:["di:Así me voy yo de los grupos de chat."], quico:["pe:Venga, venga, que no se llora por un cartón. Se llora por las papas."],
  error:["ad:Casi me da un infarto. Pensé que era de verdad."], comecocos:["bn:Ha comido bien. Buen rendimiento."], thanos:["da:Me han quitado la mitad de los números. Como siempre, los míos."],
  s2:["ol:¡Otra vez, otra vez!"], s3:["ad:Lo primero que pregunta un técnico: ¿está enchufado?"], s4:["ma:Bien, Paco, bien. Ese es de los míos."], s5:["bt:¡La cabra juega mejor que Tomy!|to:Berta, que te estoy oyendo."],
  rueda:["pe:Buen coche. ¿Lleva tapón?"], edu:["ma:Ay, Edu, hijo, feliz Navidad a ti también."], mano:["da:Con esa carretera me bajaba yo a correr."],
  pull:["ma:¿Han dicho rebajas? ¡Que nadie me guarde el sitio!"], casa:["be:Me ha dado una cosita aquí, en el pecho."], todos:["di:Para todos, dice. Menos para el que copia el cartón."],
  avomix:["to:Más duro que mi cartón, que no se ablanda con nada."], villa:["pe:En Villabajo todavía están fregando."], primo:["to:Yo tengo un primo así. Pero al revés."],
  cna:["bn:¡Ese es mi club! ¡A muerte con ellos!"], phelps:["da:Phelps tendrá medallas, pero no tiene estas papas."], precio:["ma:Verlos nadar no tiene precio. La gasolina para llevarlos, sí."]
};

// Frases con nombre: las dice cada uno a cualquiera de los que juegan
const RL_NOMBRES=[["to","{n}, ¿vas ganando tú o va ganando el cartón?"],["di","{n}, te estoy viendo la cara. A vos te falta uno."],["ad","{n}, el ordenador dice que te falta poquito. Aunque miente bastante."],
  ["pe","{n}, sin prisa, que el bingo es como las papas: a fuego lento."],["be","{n}, enséñame ese cartón, que lo corrijo."],["da","{n}, respira hondo y tacha, que queda la última cuesta."],
  ["bt","{n}, te voy a ganar. Ya lo verás."],["ol","{n}, ¿me dejas pintar una estrella en tu cartón?"],["bn","{n}, he calculado tu probabilidad de ganar. Mejor no te la digo."]];

// Chistes y comentarios sueltos nuevos
const RL_CHISTES=["bt:¿Qué le dice un cartón a otro? ¡No me taches, que me haces cosquillas!","ol:¿Qué hace una abeja en el bingo? ¡Zum-ma puntos!","bn:¿Por qué el libro de matemáticas canta bingo? Porque tiene muchos problemas y quiere celebrar algo.",
  "pe:Doctor, doctor, veo números por todas partes. ¿Y qué ha hecho? Tacharlos.","to:Mi cartón y yo tenemos una relación a distancia: él está en la mesa, y la suerte, en Cuenca.","ma:He puesto el cartón en la nevera, a ver si se me congela la mala suerte.",
  "di:Mi psicóloga me dijo que tache lo que me haga mal. Taché a mi cuñado.","ad:¿Cuántos programadores hacen falta para cantar un bingo? Ninguno: en mi ordenador ya estaba cantado.","be:Le pregunté a un alumno cuánto son siete por ocho, y me dijo: línea.",
  "da:Me apunté a una carrera de cartones. Llegué el último, pero todo tachado.","bt:¿Qué le dice el uno al diez? Para ser como yo, tienes que ser sincero.|to:Berta, ese chiste se lo has copiado al abuelo Pepe.","ol:¿Qué le dice el cero al ocho? ¡Me gusta tu cinturón!",
  "pe:¿Cuál es el santo de los jugadores de bingo? San Tachado.","to:En Córdoba no se suda jugando al bingo. Se marina.","ma:Yo no hago trampas. Yo hago interpretaciones libres del cartón.","di:El bingo es como el amor: esperás a uno toda la noche, y te sale el de al lado.",
  "bn:¿Qué hace un robot en Nochevieja? Se carga las uvas. ¡A la memoria!","da:Mi reloj dice que hoy he dado doscientos pasos. Todos a la nevera.","be:¿Qué nota le pongo al bombo? Notable alto. Da muchas vueltas, pero llega.","ad:Le pregunté a la inteligencia artificial quién iba a ganar, y me contestó: vos, no."];
const RL_SUELTAS=["ma:Yo he venido a jugar, a cenar y a mandar. No necesariamente en ese orden.","ma:Que alguien me sople, que se me ha empañado el cartón de los nervios.","ma:Si gano, me jubilo. Si no gano, el lunes a trabajar, como siempre.","ma:Este bingo está más emocionante que la telenovela.","ma:A mí me tocan los números cuando los canto yo. Dejadme el micrófono.",
  "to:Voy a cambiarme de silla, que esta trae mala suerte.","to:Yo no pierdo. Yo dejo ganar.","to:¿Alguien ha pedido una tapita? Porque yo, sí.","to:Mi estrategia es muy sencilla: esperar y picar algo.",
  "di:Que nadie se levante, que se pone interesante.","di:Yo miro el cartón, el cartón me mira a mí, y no nos entendemos.","di:Alguien dijo que le falta uno. Lo escuché clarito.","di:¡Qué noche, por favor! Y todavía queda lo mejor.",
  "ad:Me falta uno. Llevo media hora faltándome uno.","ad:Si esto se cuelga, disimulen y aplaudan.","ad:Prometo que las bolas salen al azar. Ya me gustaría a mí que no.",
  "pe:¿Ese número ha salido ya? Es que me he despistado con las papas.","pe:Este bombo tiene más marcha que yo, y ya es decir.","pe:Yo cierro un ojo, tacho y que sea lo que tenga que ser.",
  "be:El que haya tachado de más, que venga a mi mesa.","be:Atención al dictado: quiero buena letra y cero trampas.","be:Vamos muy bien. Y al que hable, le quito una bola.",
  "da:Ahora viene el muro del maratón. Aguantad, que se pasa.","da:Yo estoy guardando fuerzas para el esprint final.","da:Hidrataos, que tachar deshidrata mucho.",
  "ol:Mi cartón tiene más colores que números.","ol:¿Podemos quedarnos hasta muy tarde?","ol:He dibujado una bola con patas. ¡Es la mía!",
  "bt:¡Que no me hable nadie, que estoy concentrada!","bt:Si canto bingo, lo canto bailando.","bt:Yo ya me sé mi cartón de memoria.",
  "bn:Estoy haciendo una gráfica con las bolas. Va regular.","bn:Si el bombo tuviera luces, sería perfecto.","bn:Mi cartón va lento, pero es muy eficiente."];

if(typeof conNB!=="undefined"&&NB===90){ const t90=o=>{ for(const k in o) typeof o[k]==="string"?o[k]=conNB(o[k]):o[k]&&typeof o[k]==="object"&&t90(o[k]); }; t90(RL_TRAMAS.bola91); t90(RL_TRAMAS.tapon); }   // con 90 bolas, la bola perdida es la noventa y una
/* ---- lista de audios: [{acc,key,text}] ---- */
const rlDial=(s,k)=>s.split("|").map((l,i)=>({q:l.slice(0,2),t:l.slice(3),k:"rl_"+k+"_"+i}));
const rlSlug=n=>n.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"");
function catalogoRelato(nombres){
  const D=[]; const add=(s,k)=>D.push(...rlDial(s,k));
  for(const [id,T] of Object.entries(RL_TRAMAS)){ add(T.inicio,id+"_ini"); T.caps.forEach((s,i)=>add(s,id+"_c"+i)); add(T.linea,id+"_lin"); add(T.resumen,id+"_res"); add(T.final,id+"_fin");
    for(const c in T.pasa) add(T.pasa[c],id+"_p_"+c); T.meme.forEach((s,i)=>add(s,id+"_m"+i)); }
  for(const id in RL_PELIS) RL_PELIS[id].forEach((s,i)=>add(s,"f_"+id+i));
  for(const id in RL_BOLAS) RL_BOLAS[id].forEach((s,i)=>add(s,"b_"+id+i));
  for(const id in RL_MEMES) RL_MEMES[id].forEach((s,i)=>add(s,"mm_"+id+i));
  RL_CHISTES.forEach((s,i)=>add(s,"ch"+i)); RL_SUELTAS.forEach((s,i)=>add(s,"su"+i));
  const out=D.map(x=>({acc:x.q,key:x.k,text:x.t}));
  for(const [slug,n] of Object.entries(nombres||{})) RL_NOMBRES.forEach(([q,t])=>{ if(RL_QUIEN[q]!==slug) out.push({acc:q,key:"rl_n_"+slug,text:t.replace("{n}",n)}); });
  return out;
}
const RL_QUIEN={ma:"marilo",to:"tomy",di:"diana",ad:"andres",pe:"abuelopepe",be:"bea",da:"david",ol:"oli",bt:"berta",bn:"beni"};
if(typeof module!=="undefined") module.exports={RL_CAT,RL_TRAMAS,RL_PELIS,RL_BOLAS,RL_MEMES,RL_NOMBRES,RL_CHISTES,RL_SUELTAS,RL_QUIEN,rlDial,catalogoRelato};
