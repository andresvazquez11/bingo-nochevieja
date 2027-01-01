"use strict";
/* Datos del bingo: números, apodos de bola y frases por acento.
   Lo usan index.html (navegador) y generar-audios.mjs (Node) para que el texto sea siempre el mismo. */
const UNITS=["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho","diecinueve","veinte","veintiuno","veintidós","veintitrés","veinticuatro","veinticinco","veintiséis","veintisiete","veintiocho","veintinueve"];
/* Cuántas bolas tiene el bingo: 80 o 90, según los cartones. Se elige en la pantalla (bolas.js) y se guarda en el navegador; todos los archivos usan NB y FILAS. */
const NB=(()=>{ try{ return localStorage.getItem("bingo.nb")==="90"?90:80; }catch(e){ return typeof process!=="undefined"&&process.env&&process.env.NB==="90"?90:80; } })(), FILAS=NB/10;
const conNB=t=>NB===90?String(t).replace(/ochenta/g,"noventa").replace(/Ochenta/g,"Noventa"):t;   // frases que dicen cuántas bolas hay
const SOLO90=new Set("rl_tapon_c7_0 rl_bola91_ini_0 rl_bola91_ini_1 rl_bola91_c2_0 rl_bola91_lin_0 rl_bola91_res_0 rl_bola91_fin_0 rl_bola91_p_mar_0 rl_bola91_m0_0 mx_end1 mx_hito40 pegen11".split(" ")), claveNB=k=>NB===90&&SOLO90.has(k)?k+"_90":k;   // y su audio: el de 90 acaba en _90
const hitoK=c=>c===NB/2?"m45":c===NB-5?"m85":"m"+c;                                                 // «mitad del bombo» y «quedan cinco» son el mismo audio con 80 y con 90
const TENS={30:"treinta",40:"cuarenta",50:"cincuenta",60:"sesenta",70:"setenta",80:"ochenta",90:"noventa"};
function words(n){ if(n<30) return UNITS[n]; const t=Math.floor(n/10)*10, u=n%10; return u?`${TENS[t]} y ${UNITS[u]}`:TENS[t]; }

// Apodos de bola (cábalas). Se pueden ampliar o cambiar por los vuestros.
const NICK_BASE={1:"el primero",7:"la suerte",11:"las piernas",12:"la docena",13:"la mala suerte",15:"la niña bonita",18:"la mayoría de edad",
  20:"los veinte",21:"el blackjack",22:"los dos patitos",24:"las horas del día",25:"las bodas de plata",31:"la última noche del año",33:"la edad de Cristo",
  42:"el sentido de la vida",45:"la mitad del bingo",50:"el medio siglo",69:"lo que estás pensando",77:"las dos hachas",88:"las dos bolitas",90:"el abuelo"};
const NICK_ACC={
  ar:{13:"la mufa",15:"la quinceañera",22:"los dos cisnes"},
  an:{15:"la niña bonita, illo",22:"los dos patitos, miarma"}
};
NICK_ACC.ma=NICK_ACC.an;   // "ma" = Marilo (voz clonada, mismo texto andaluz)
const nick=(acc,n)=>NICK_ACC[acc][n]||NICK_BASE[n]||"";
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;

function ballText(acc,n){
  const w=words(n), nk=nick(acc,n);
  const d=String(n).split("");
  if(n<10) return nk?`${cap(nk)}, el ${w}.`:`El número ${w}.`;
  return `${nk?cap(nk)+", ":""}el ${words(+d[0])} y el ${words(+d[1])}, ${w}.`;
}

// Andaluz (seseo y algún rasgo). Se aplica a la voz del sistema y también al texto que se manda a la IA.
function andaluz(t){
  return t.replace(/c([eiéí])/gi,(m,v)=>(m[0]==="C"?"S":"s")+v)
          .replace(/z([aouáóú])/gi,(m,v)=>(m[0]==="Z"?"S":"s")+v)
          .replace(/z\b/gi,"s").replace(/ado\b/gi,"ao").replace(/ad\b/gi,"á")
          .replace(/\bpara\b/g,"pa").replace(/\bnada\b/g,"ná").replace(/\btodo\b/g,"to");
}
// Pronunciación: «Marilo» lleva el acento en la O final (Mariló). Solo afecta a lo que se dice, no al texto en pantalla.
const pron=t=>t.replace(/\bMarilo\b/g,"Mariló");
// Rioplatense (Andrés): «yo»→«sho», «ya»→«sha», «ll»→«sh», para que la voz clonada no suene a otro acento.
const rioplatense=t=>t.replace(/\bll/gi,m=>m[0]==="L"?"Sh":"sh").replace(/(?<=\w)ll/g,"sh").replace(/\by(?=[aeiouáéíóú])/gi,m=>m==="Y"?"Sh":"sh");
const spokenText=(acc,t)=>pron(acc==="ad"?rioplatense(t):(acc==="an"||acc==="ma"||acc==="to")?andaluz(t):t);

// Frases (por acento). Las que llevan {n} se sustituyen por el nombre de un jugador (esas no se pregeneran).
const P={
 ar:{
  start:["¡Muy buenas noches, muchachos! ¡Arranca el bingo de fin de año! ¡Cartones listos, che!","¡Bienvenidos al bingo de Nochevieja! ¡Que ruede el bolillero!"],
  chat:["¡Dale que va!","¡Mirá vos, qué bolita!","¡Atentos, che, que se pone bueno!","¡Los cartones, muchachos, los cartones!","¿Quién lo tiene? ¡Que levante la mano!","¡Eso sí que es una bola de campeonato!","¡Uy, qué cerca estamos de gritar bingo!","¡No se me duerman, eh!","¡Ahí va otra, y no me miren así!","¡Qué bárbaro, esta noche hay bolitas de oro!",
    "¡Esto es una fiesta, loco, una fiesta!","¡Y que no se les enfríe el fernet, eh!","¡Dale, campeones, que se viene el bingo!","¡Qué quilombo van a armar cuando alguien cante bingo!","¡Se viene, se viene, se viene!","¡Pibes, a no dormirse, que esto recién empieza!","¡Esto es mejor que el mate con facturas!","¡Ojo con las uvas a medianoche, que acá son doce y hay que tragarlas rápido!","¡Cada bolita que sale me da más ganas de brindar!","¡Atentos al cartón, que la suerte hoy anda suelta!","¡Qué lindo es estar todos juntos para despedir el año!","¡Mirá que si ganás y no te das cuenta, che!"],
  named:["{n}, ¿vos tenés este número o te hacés el distraído?","¡Atenti, {n}, que te la estás perdiendo!","{n}, ¡mirá bien el cartón, che!","¡Ojo con {n}, que está calladito y seguro que va ganando!"],
  milestone:{10:"¡Ya van diez bolas, y recién empezamos!",30:"¡Treinta bolas! ¡Esto se está poniendo picante!",[NB/2]:"¡Mitad del bolillero! ¡Ahora sí, que empiece lo bueno!",60:"¡Sesenta bolas! ¡Alguien está por cantar, lo siento en los huesos!",[NB-5]:"¡Último tramo! ¡Quedan cinco bolas nomás!"},
  pause:["Bueno, hacemos una pausita. ¡Aprovechen para brindar, che!"],
  resume:["¡Vamos de nuevo, que no se enfríe el bolillero!"],
  linea:["¡LÍNEA! ¡Tenemos línea, muchachos! ¡Que alguien la verifique!","¡Línea cantada! ¡Qué manera de jugar, por favor!"],
  bingo:["¡BINGO! ¡BINGOOO! ¡Tenemos ganador, che! ¡Un fuerte aplauso!","¡Bingo, bingo, bingo! ¡Esto es una locura, qué noche!"],
  end:["¡Se acabaron las bolas! ¡Feliz año nuevo, muchachos!"]
 },
 an:{
  start:["¡Mu buenas noches, miarma! ¡Arranca el bingo de Nochevieja! ¡Esos cartones, que nos vamos!","¡Ea, pues a jugar! ¡Que gire el bombo, quillo!"],
  chat:["¡Anda la osa, qué bola más güena!","¡Atentos, que esto se pone mu bonito!","¡Venga, a ver quién canta línea!","¡Ea, otra más pa la saca!","¡Qué arte tiene este bombo, ejcohe!","¡Venga, que no se duerma nadie, hombre!","¡Ay, quillo, qué nerviosa me tienes!","¡Esa bola traía arte, eh!","¡Ni un despiste, que aquí hay mucha trampa!","¡Pa mí que esta noche hay premio gordo!",
    "¡Chiquilla, qué grasia tiene esta bola, por Dió!","¡Illo, que me da un jamacuco con tanta emoción!","¡Mi arma, qué nerviosa me tenéis a to el mundo!","¡Ay, que me quedo sin uñas, quillo!","¡Que no se os olviden las uvas, que son doce y no cabe ni una más!","¡Ojo con el atragantón de las uvas, que luego viene el disgusto!","¡Esto va a acabar en fiesta flamenca, ya lo veréis!","¡Ea, ea, ea, esto se calienta!","¡Venga, ánimo, que la suerte es de quien la busca!","¡Anda que no, miarma, anda que no!","¡Qué arte tenéis todos, de verdad, qué arte!","¡Se va a liar la parda como salga la que yo me sé!","¡Mira tú qué cosa más bonita, otra bolita pa la colección!","¡Tó pa ti, bonita, tó pa ti, a ver si hay suerte!","¡Ay, mi madre, qué agobio más bonito!","¡Esto está más claro que el agua, aquí gana el que menos se lo espera!","¡Ole, ole y ole, qué noche más güena!","¡Que se acaba el año, quillo, y nosotros aquí de fiesta!","¡Hasta el moño estoy de cantar números, pero qué bien me lo paso!","¡Más contentos que unas castañuelas, así estamos!"],
  named:["{n}, ¿tú tienes este número o te has quedao mirando al techo?","¡Ojo con {n}, que está mu callao y seguro que va ganando!","¡{n}, mira bien el cartón, miarma!","¡Atento, {n}, que te la estás perdiendo!"],
  milestone:{10:"¡Ya van diez bolas, y esto acaba de empezar, quillo!",30:"¡Treinta bolas! ¡Esto se está poniendo calentito!",[NB/2]:"¡Mitad del bombo! ¡Ahora viene lo güeno!",60:"¡Sesenta bolas! ¡Aquí alguien va a cantar, lo noto!",[NB-5]:"¡Último tramo! ¡Quedan cinco bolas nada más!"},
  pause:["Venga, una pausita. ¡Aprovechad pa brindar, que es Nochevieja!"],
  resume:["¡Ea, seguimos, que se enfría el bombo!"],
  linea:["¡LÍNEA! ¡Tenemos línea, miarma! ¡Que la comprueben!","¡Línea cantada! ¡Qué arte, por Dió!"],
  bingo:["¡BINGO! ¡BINGOOO! ¡Tenemos ganador, illo! ¡Un aplauso pa esa persona!","¡Bingo, bingo, bingo! ¡Qué locura de noche, quillo!"],
  end:["¡Se acabaron las bolas! ¡Feliz año nuevo, miarma!"]
 }
};

/* Más andaluz de Málaga (estilo y palabras de los recortes reales: illo, quillo, ocheli, chiquili, compadre, ficha, Casa Aranda, puchero, gotelé…). Se añaden al final para no mover los audios que ya existen. */
P.an.chat.push(
  "¡Illo, qué bola más buena! Le pongo un diez, y no se hable más.",
  "¡Esta bola es un palabrón, miarma! Las cosas como son.",
  "¡Quillo, que no me da ni tiempo a respirar con tanta bola!",
  "¡Ocheli, atento al cartón, que esto sale ahora mismo!",
  "¡Compadre, tacha ese número, que ya lo tienes, no me seas pardillo!",
  "¡Chiquili, a ver si cantas línea de una vez, que me tienes en vilo!",
  "¡Esto es más andaluz que el gotelé de casa de mi abuela!",
  "¡Madre mía de mi vida, qué bolas más salaas hoy, quillo!",
  "¡Ficha, que aquí se viene a jugar, y luego a tomarse un puchero, que lo sepas!",
  "¡Y el que cante bingo, churros en Casa Aranda de mi parte, quillo!",
  "¡Qué barbaridad, miarma, qué barbaridad! ¡Mira, mira, mira esta bola!",
  "¡Esto sin un buen puchero no es Nochevieja, compadre, las cosas como son!");
P.an.linea.push("¡LÍNEA, chiquili! ¡Eso es ser andaluz cerrao!","¡LÍNEA! ¡Illo, aquí hay arte, y el que diga lo contrario que se vaya a Wisconsin!");
P.an.bingo.push("¡BINGO! ¡Qué barbaridad, quillo! ¡Esto es un andaluz cerrao de verdad!","¡BINGO, compadre! ¡Hoy se come puchero con honores!");


// Más bromas con nombre y chistes cortos (los chistes se pregeneran: audio/<acento>/chiste<N>.mp3)
P.ar.named.push(...["{n}, ¿estás tachando o estás soñando despierto?", "¡Epa, {n}! Si no cantás línea pronto, te mandamos a lavar los platos.", "Dicen que {n} tiene la suerte del principiante... ¡pero juega hace años!", "¡{n}, ojo, que te estoy viendo copiar el cartón del de al lado!", "Apuesto un fernet a que {n} está a un número de cantar línea.", "{n}, ¡sacá la lapicera del bolsillo, que esto no se tacha con la mente!"]);
P.an.named.push(...["{n}, ¿estás tachando o estás en la parra, quillo?", "¡Ea, {n}! Como no cantes línea ya, te mandamos a fregar los platos.", "Dicen que {n} tiene la suerte del principiante... ¡y lleva jugando toda la vida, chiquili!", "¡{n}, ojito, que te estoy viendo mirar el cartón del de al lado!", "Me juego unas gambas a que {n} está a un número de cantar línea.", "{n}, saca el boli del bolsillo, miarma, que esto no se tacha con la mente."]);
P.ar.chiste=["¿Qué hace un cartón de bingo en el gimnasio? ¡Tachar ejercicios!", "¿Cuál es el colmo de un jugador de bingo? Que le canten el número y se quede sin voz para gritar bingo.", "Dicen que el fernet con coca cola da suerte en el bingo. ¡Mentira! Pero da mucha más alegría.", "Mi abuela jugaba tan despacio al bingo que cuando cantó línea ya era el año que viene.", "¿Cuál es el animal más ganador del bingo? ¡El pulpo, porque tacha con ocho brazos!", "Un tipo le dice a otro: hoy no gano ni con trampa. Y el otro le dice: ¿con cuántos cartones jugás? Con veinte. ¡Ah, entonces la trampa ya la hiciste!", "Si el bingo fuera una persona, sería mi tío: canta los números, se ríe solo y nadie sabe quién ganó.", "La suerte es muy rara: nunca llega cuando la necesitás, pero llega justo cuando te fuiste al baño.", "El siete siempre sale cuando no lo tenés. Es un número muy bromista.", "¿Por qué el bingo es tan sano? Porque se tacha de a poquito y se celebra con brindis.", "Dicen que comer doce uvas trae suerte. ¡Pero tachar doce números seguidos es un milagro!", "¿Cuál es el número más tranquilo? El cero, porque nunca se apura en salir."];
P.an.chiste=["¿Qué hace un cartón de bingo en el gimnasio? ¡Tachar ejercicios, quillo!", "¿Cuál es el colmo de un jugador de bingo? Que le canten el número y se quede sin voz pa gritar bingo.", "Dicen que el rebujito da suerte en el bingo. ¡Mentira! Pero da mucha más alegría, miarma.", "Mi abuela jugaba tan despacio al bingo que cuando cantó línea ya era el año que viene.", "¿Cuál es el animal más ganador del bingo? ¡El pulpo, porque tacha con ocho brazos, quillo!", "Un tío le dice a otro: hoy no gano ni con trampa. Y el otro: ¿con cuántos cartones juegas? Con veinte. ¡Pues entonces la trampa ya la has hecho!", "Si el bingo fuera una persona, sería mi cuñao: canta los números, se ríe solo y nadie sabe quién ha ganao.", "La suerte es mu rara: nunca llega cuando la necesitas, pero llega justo cuando te has ido al baño.", "El siete siempre sale cuando no lo tienes. ¡Es un número mu gracioso!", "¿Por qué el bingo es tan sano? Porque se tacha poquito a poco y se celebra con una tapita.", "Dicen que comer doce uvas trae suerte. ¡Pero tachar doce números seguidos es un milagro, ejcohe!", "¿Cuál es el número más tranquilo? El cero, porque nunca tiene prisa por salir."];

P.ma=P.an;

/* Género de los nombres: las frases que llevan adjetivos (distraído, calladito, atento…) tienen versión femenina.
   Nombres que no están en la lista (o dudosos como Ale y Oli) solo usan las frases sin género. */
/* Recortes reales de andaluces (voces de terceros, solo para uso privado). [id, texto, favorito, tipo] tipo: "lb" = tras línea/bingo, "az" = al azar entre bolas. Los favoritos salen 4 veces más. */
const RECORTES=[
  ["02","Hay variables: hermano, quillo, ficha, cabeza, ocheli, chiquili, compadre. Hay un puñado.",1,"az"],
  ["03","¿Cómo vas a decir «bro» habiéndote comido un puchero en Casa Pepa?",1,"az"],
  ["04","¿Puede haber algo más andaluz que tener una pared de gotelé?",1,"az"],
  ["05","Hermano, escúchame, eres andaluz, que no eres de Wisconsin, que eres andaluz.",1,"az"],
  ["06","Que tu abuela ve «Juan y Medio».",0,"az"],
  ["08","Madre mía, qué palabrón.",0,"lb"],
  ["10","Rodapié es un palabrón. Las cosas como son.",0,"az"],
  ["14","Esta está increíble, ¿vale?",0,"lb"],
  ["15","Hoy los peces se han extinguido.",0,"az"],
  ["16","Anzuelos perdidos, como 20 o 30. Cebos perdidos, como 20 o 30 también. Pescado, pescado. Cero.",0,"az"],
  ["19","Ha picado, ¿eh?",0,"lb"],
  ["25","Porque no hay nada más creativo que una mente con hambre.",1,"az"],
  ["26","Y hacer la primera chumina que se te venga a la cabeza.",1,"az"],
  ["27","Pero a ver, ¿acaso no es un regalo ir paseando y que te dé una bofetá el olor de un sofrito saliendo por una ventana?",1,"az"],
  ["28","Que si huele a sofrito o al ajillo por la ventana, no busques más, porque estamos donde tenemos que estar.",0,"az"],
  ["29","Mira, te compro unas de estas, unas Marías, las de toda la vida, las que usamos pa mojarla en el colacao.",1,"az"],
  ["31","Mira, mira, mira, mira, mira, mira. Qué barbaridad.",1,"lb"],
  ["32","He tenido que venir yo a recordar aquí las cosas, viejo.",0,"az"],
  ["35","Porque en los barrios la vida no se privatiza, sino que se comparte.",0,"az"],
  ["36","Y las cosas como son, un tendedero bien puesto es una cosa preciosa.",1,"az"],
  ["01","Eres andaluz cerrado, illo.",0,"az",0],
  ["07","Dromedario, le pongo un cinco. No me gusta tanto.",0,"az",0],
  ["09","Alcornoque. Tiene toda la cabeza un alcornoque. Esta está increíble.",0,"az",0],
  ["11","Yo la voy a puntuar, ¿eh? Y la que más me guste la anclo.",0,"az",0],
  ["12","Gazpacho. Croqueta. Croqueta, cuidado, ¿eh?",0,"az",0],
  ["13","Pero furgoneta. No, no, no.",0,"az",0],
  ["17","La pesca es paciencia.",0,"az",0],
  ["18","Está viciado, está viciado.",0,"az",0],
  ["20","Me gusta, me gusta, me gusta. Dura bastante más.",0,"az",0],
  ["21","Pues ya se me ha partido. No ha durado lo que yo me esperaba.",0,"az",0],
  ["22","Menos mal que no he ido a pescar con esta caña.",0,"az",0],
  ["23","Mejor que yo no.",0,"az",0],
  ["24","Pero yo tengo una pregunta: ¿cómo se remolunea en una cocina sin cocina?",0,"az",0],
  ["30","¿Tú estás viendo alguna línea existente?",0,"az",0],
  ["33","¿Hay algo más chivato que un tendedero?",0,"az",0],
  ["34","Si hay muchos pijamas, malamente. Y si hay muchos uniformes, un dolor.",0,"az",0],
  ["arg_gabo","Gabo, ¿vos qué querés ser cuando seas grande? Yo quiero ser argentino.",1,"az"],
  ["arg_mate","¿Cómo reconocer a un argentino? Se juntan a no hacer nada, charlar y tomar mate mientras salvan el mundo.",0,"az"],
  ["arg_cenan","¿Cómo reconocer a un argentino? Cenan tardísimo, no se saludan con la mano, se abrazan y se besan.",0,"az"],
  ["arg_humor","¿Cómo reconocer a un argentino? Aman el humor negro, el sarcasmo y la ironía.",0,"az"],
  ["arg_diminutivos","¿Cómo reconocer a un argentino? Usan diminutivos para todo menos para achicar.",0,"az"],
  ["arg_segundito","¿Cómo reconocer a un argentino? Pueden decirte un segundito y una cervecita y puede ser media hora y una caja entera.",0,"az"],
  ["arg_memes","¿Cómo reconocer a un argentino? Se toman el drama con humor, ya puede explotar la Tercera Guerra Mundial que van a hacer memes.",0,"az"],
  ["arg_familia","¿Cómo reconocer a un argentino? El concepto de familia incluye vecinos, amigos y hasta el carnicero del barrio.",0,"az"],
  ["arg_campeon","¿Cómo reconocer a un argentino? Si te gana cualquier cosa, también es argentino: campeón de todo, hasta de natación.",0,"az"]];
const GENERO={f:["diana","marilo","berta","bea","lola","oli"],m:["andres","tomy","beni","abuelopepe","david","ale"]};
// Menores (Ale adolescente, Oli 8, Beni y Berta 11): sin bromas de alcohol en las frases con su nombre
const MENORES=["ale","oli","beni","berta"], NAMED_SOLO_ADULTOS={ar:[8],an:[]};
const NAMED_F={
  ar:{0:"{n}, ¿vos tenés este número o te hacés la distraída?",3:"¡Ojo con {n}, que está calladita y seguro que va ganando!",4:"{n}, ¿estás tachando o estás soñando despierta?"},
  an:{1:"¡Ojo con {n}, que está mu calladita y seguro que va ganando!",3:"¡Atenta, {n}, que te la estás perdiendo!"}
};
const generoDe=slug=>GENERO.f.includes(slug)?"f":GENERO.m.includes(slug)?"m":"n";
const accN=a=>a==="ma"?"an":a;
const namedOk=(acc,i,g,slug)=>!(MENORES.includes(slug)&&(NAMED_SOLO_ADULTOS[accN(acc)]||[]).includes(i))&&(g!=="n"||!(NAMED_F[accN(acc)]||{})[i]);
const namedText=(acc,i,g,nombre)=>((g==="f"&&(NAMED_F[accN(acc)]||{})[i])||P[accN(acc)].named[i]).replace("{n}",nombre);

// Catálogo completo de audios pregenerables: [{key, text}]. La clave es el nombre del MP3 (audio/<acento>/<key>.mp3).
function catalogo(acc){
  const out=[];
  for(let n=1;n<=90;n++) out.push({key:"n"+n,text:ballText(acc,n)});
  for(const pool of ["start","chat","chiste","pause","resume","linea","bingo","end"])
    P[acc][pool].forEach((t,i)=>out.push({key:pool+i,text:t}));
  for(const [c,t] of Object.entries(P[acc].milestone)) out.push({key:hitoK(+c),text:t});
  return out;
}


/* ============ MARILO: intervenciones de comedia (voz clonada, andaluza de Málaga, sarcástica) ============
   cor: corrige el apodo argentino que dijo Tomás (solo con acento «ar»). piques: [lo que dice Tomás, lo que contesta Marilo].
   gen: comentarios sueltos. reales: recortes con su voz real (w = veces que entra en la bolsa; Superman y rebajas, más). */
const MARILO={
  cor:{
    13:"¿La mufa? Eso es la mala suerte, niño, hablad cristiano.",
    15:"Será la niña bonita, quillo. ¿Quinceañera? Qué cursilería.",
    22:"Los dos patitos, illo. Cisnes… tú has visto muchos patitos pero ningún cisne.",
    90:"El abuelo es el que lleva el bingo contigo, no lo insultes.",
    69:"Y encima lo dice con esa cara. Qué poca vergüenza."
  },
  gen:[
    "Anda la osa, qué manera de decir un número. Si es que no se le entiende ni la mitad.",
    "Que sí, Tomás, que sí. Pero dilo despacito, que aquí hay gente con la cabeza en la feria.",
    "Eso en Málaga se dice de otra manera, pero bueno, te perdono.",
    "Venga, repite, que me he distraído mirando el cartón de la de al lado.",
    "Mu bonito el acento, mu bonito. Pero aquí se canta con arte.",
    "Tú sigue, hijo, tú sigue, que yo ya te corrijo luego.",
    "Que no falte de nada, que luego viene la cuesta de enero.",
    "Doce uvas, doce campanadas. Si te atragantas, no me llames a mí."
  ],
  piques:[
    ["Pibes, atentos.","¿Pibes? Chavales, hijo, chavales."],
    ["Qué quilombo.","Jaleo, se dice jaleo. Quilombo suena a otra cosa."],
    ["Un fernet para todos.","Aquí se bebe rebujito o tinto de verano. El fernet déjalo para la nevera de tu abuela."],
    ["Che, mirá.","Che, che, che. Tú cantas bingo, no estás llamando a un perro."],
    ["Un mate y a jugar.","Pa mí un cafelito, que el mate no lo entiendo."],
    ["Bolita.","Bolita, dice. Esto es una bola, miarma."],
    ["¡Vamos, muchachos!","Muchachos, muchachos… yo aquí soy la única mujer con sentido común."],
    ["¡Qué lindo!","Lindo, dice. En Málaga se dice «qué bonito» o «qué arte»."],
    ["Boludo.","No se dice eso delante de la gente, Tomás. Un respeto."],
    ["Ahora sí que se pone bueno.","Qué cosa más rara, si lo llevamos diciendo desde el principio."]
  ],
  hito:{
    10:"Diez bolas y yo ya estoy cansada. Esto va a ser largo.",
    30:"Treinta bolas. Aquí alguien se va a llevar un disgusto y no voy a ser yo.",
    60:"Sesenta, ya queda poco. Preparaos para los gritos."
  },
  pausa:"Una pausa, que me tengo que servir un rebujito.",
  linea:"¡LÍNEA! Madre mía de mi vida, ya era hora, que me estaba durmiendo.",
  bingo:"¡BINGO! Por fin, que ya no sentía las piernas. Un aplauso pa esa persona.",
  nombres:[
    "{n}, ¿tú tienes este número o te has quedao mirando al techo?",
    "{n}, tacha, que no te cuesta nada.",
    "Ojo con {n}, que tiene cara de estar copiando el cartón del de al lado."
  ],
  reales:[
    {k:"real_superman",t:"Yo no estoy pa tirarme en Superman.",w:2},
    {k:"real_rebajas",t:"Por eso nadie lo coge. Por eso está en rebajas.",w:2},
    {k:"real_tonterias",t:"Vamos, a mí que no me digan tonterías.",w:1},
    {k:"real_aleluya",t:"Por favor. Aleluya.",w:1},
    {k:"real_trabajos",t:"Ya yo no voy a hacer más trabajos del colegio. Andrés, te los voy a derivar a ti.",w:1},
    {k:"real_tirolina",t:"Yo tirolina sentá.",w:1},
    {k:"real_traumatizada",t:"Es que estoy aquí traumatizada, vamos.",w:1},
    {k:"real_imserso",t:"Es como de Imserso, como yo le digo.",w:1},
    {k:"real_borreguiles",t:"Yo voy a la nieve, pero yo de Borreguiles no salgo, lo digo.",w:1},
    {k:"real_aparcado",t:"Ahora no sé dónde he aparcado, de lo borracha que salgo del fisio.",w:1},
    {k:"real_robado",t:"O me han robado el coche o no me acuerdo. Tío, mi coche no está.",w:1},
    {k:"real_pistaroja",t:"Vamos cuesta abajo y sin freno, como si fuéramos con los esquís, como por una pista roja.",w:1},
    {k:"real_miedo",t:"Mira que a mí me gusta esquiar, pero me da miedo todo. Me da miedo todo, hasta esquiar.",w:1},
    {k:"real_hueco",t:"Ay, por favor, que he visto un hueco aquí y digo: me han quitado el coche.",w:1},
    {k:"real_quenumero",t:"¿Qué ¡piii, piii! número es ese?",w:1},   // p:1 = lleva palabrota (no sale con «modo peques»)
    {k:"real_mecago",t:"Me ¡piii! en todo.",w:1},
    {k:"real_esenumero",t:"¿Ese número qué es?",w:1},
    {k:"real_gordo",t:"Han estado todo el rato saliendo, o sea, números altos. Y ahora el gordo ya salió.",w:1}
  ],
  berta:[   // Berta es la hija de Mariló (Tomy es la pareja de Mariló, no su padre): lo dice Mariló (ma) o Tomy (to)
    {a:"ma",k:"fam_berta_0",t:"Berta, hija mía, tacha, que tu madre se lo juega todo a este cartón."},
    {a:"ma",k:"fam_berta_1",t:"Berta, si cantas línea, te dejo ver YouTube. Cinco minutitos, que luego se te queda la cara tonta."},
    {a:"to",k:"fam_berta_2",t:"Berta, que llevo toda la noche sin cantar una línea. Échame una mano."},
    {a:"to",k:"fam_berta_3",t:"Berta, a ver si has salido a tu madre y cantas bingo a la primera."},
    {a:"ma",k:"fam_berta_4",t:"Berta, bailarina, tacha con ese arte que tienes, que el bingo también se baila."},
    {a:"to",k:"fam_berta_5",t:"Berta, bailarina, ¡baila un poquito cada vez que salga tu número!"}],
  // Frases según lo que hace cada uno (Beni y Ale nadadores, Oli artista); las dicen los presentadores (a = acento)
  perso:{
    beni:[{a:"ar",k:"fam_beni_ar0",t:"Beni, nadador, ¡a ver si tachás los números tan rápido como nadás los cien metros!"},
          {a:"ar",k:"fam_beni_ar1",t:"Beni, concentrate como en la salida del bloque: ¡preparados, listos, a tachar!"},
          {a:"an",k:"fam_beni_an0",t:"Beni, nadador, a ver si tachas los números tan rápido como nadas los cien metros, miarma."},
          {a:"an",k:"fam_beni_an1",t:"Beni, concéntrate como en la salida del poyete: ¡preparados, listos, a tachar!"}],
    ale:[{a:"ar",k:"fam_ale_ar0",t:"Ale, con esa brazada que tenés, ¡seguro que tachás el cartón entero sin respirar!"},
         {a:"ar",k:"fam_ale_ar1",t:"Ale, ojo, que el bingo no tiene viraje: si te distraés, te pasan por la calle de al lado."},
         {a:"an",k:"fam_ale_an0",t:"Ale, con esa brazada que tienes, seguro que tachas el cartón entero sin respirar."},
         {a:"an",k:"fam_ale_an1",t:"Ale, ojo, que el bingo no tiene viraje: si te despistas, te pasan por la calle de al lado."}],
    oli:[{a:"ar",k:"fam_oli_ar0",t:"Oli, artista, ¡dibujá una carita en cada número que tachés!"},
         {a:"ar",k:"fam_oli_ar1",t:"Oli, ¡qué artista! Cuando termine el bingo quiero ver el cartón firmado y con dibujitos."},
         {a:"an",k:"fam_oli_an0",t:"Oli, artista, dibuja una carita en cada número que tachas."},
         {a:"an",k:"fam_oli_an1",t:"Oli, qué artista eres. Cuando acabe el bingo quiero ver el cartón firmado y con dibujitos."}]},
  nombresAudio:{andres:"Andrés",tomy:"Tomy",diana:"Diana",marilo:"Marilo",beni:"Beni",ale:"Ale",berta:"Berta",bea:"Bea",abuelopepe:"Abuelo Pepe",lola:"Lola",oli:"Oli",david:"David"}
};
// Audios de las intervenciones: [{acc, dir, key, text}] (acc = voz que lo dice; dir = carpeta dentro de audio/<acc>/)
function catalogoMarilo(){
  const out=[], M=MARILO;
  for(const [n,t] of Object.entries(M.cor)) out.push({acc:"ma",key:"cor"+n,text:t});
  M.gen.forEach((t,i)=>out.push({acc:"ma",key:"mgen"+i,text:t}));
  M.piques.forEach(([a,b],i)=>{ out.push({acc:"ar",key:"pq"+i+"t",text:a}); out.push({acc:"ma",key:"pq"+i+"m",text:b}); });
  for(const [n,t] of Object.entries(M.hito)) out.push({acc:"ma",key:"mhito"+n,text:t});
  out.push({acc:"ma",key:"mpausa",text:M.pausa},{acc:"ma",key:"mlinea",text:M.linea},{acc:"ma",key:"mbingo",text:M.bingo});
  M.berta.forEach(b=>out.push({acc:b.a,key:b.k,text:b.t}));
  Object.values(M.perso).flat().forEach(b=>out.push({acc:b.a,key:b.k,text:b.t}));
  for(const [slug,nom] of Object.entries(M.nombresAudio)) M.nombres.forEach((t,i)=>out.push({acc:"ma",key:`nombres/${slug}_${i}`,text:t.replace("{n}",nom)}));
  return out;
}

/* Invitados con poco papel: Tomy (cordobés) y Diana (argentina). Voces clonadas «to» y «di». */
const INVITADOS={
  to:{gen:[
    "Amigacho, a ver si cantáis ya una línea, que yo tengo prisa.",
    "Aquí en Córdoba esto lo hacíamos con salmorejo y sin tanto grito.",
    "Yo no digo nada, pero a mí el cartón me ha salido fatal otra vez.",
    "Canta otra, que me estoy durmiendo.",
    "Los cordobeses llegamos tarde, pero llegamos con arte.",
    "Ahora me llego yo a cantar bingo. Tardo tres minutos. Bueno, cinco.",
    "Apunta, apunta, que luego dicen que no lo dije."],
   reales:[]},
  di:{gen:[
    "Che, tengo un chisme buenísimo, pero no lo cuento hasta que alguien cante bingo.",
    "Ojo, que yo vi quién está copiando el cartón y no voy a decir nombres. Bueno, sí.",
    "Dale, dale, que no me aguanto el chisme.",
    "Esto es un recontra bingo, ¿vieron?",
    "Vos tenés que marcar el número, no mirarlo, ¿eh?",
    "Estoy con tiempo, así que sigan jugando tranquilos."],
   reales:[{k:"real_chisme",t:"Les tengo un recontra rechisme, pero chisme placa de crónica, placa roja con la musiquita que diga…"},{k:"real_calentoncito",t:"Dale un calentamiento, un calentoncito, fijate que no se te queme."},{k:"real_eslogan",t:"Tus amigachas de acá, estamos más o menos iguales, pero hay una que instaló el eslogan: la vida es una sola."},{k:"real_limitaciones",t:"Uno sabe las limitaciones físicas que ya estamos teniendo."},{k:"real_nivelgrave",t:"Ay, Mariloli, por favor. Estás en un nivel grave, ¿eh?"},{k:"real_vidaunasola",t:"La vida es solo una, Mariloli. Así que con perimenopausia, con bochorno, con el auto, sin el auto, con José, con lo que sea, hay que… con tirolina, sin tirolina, hay que disfrutarla."}]},
  ad:{gen:[
    "Che, yo armé todo esto y todavía no gano ni una línea. Qué injusticia.",
    "Mariló, más despacito con las correcciones, que el programador soy yo.",
    "Si algo falla, la culpa es del wifi. Siempre es del wifi.",
    "Esto lo armé con mucho cariño y un poquito de ayuda, ¿eh?",
    "¿Escuchan eso? Es el sonido de mi cartón sin ganar, ¿viste?",
    "Ojo, que acá todo se graba y todo se usa en vuestra contra."],
   reales:[
    {k:"real_chanchullos",t:"Lo podés usar para alguno de tus chanchullos."},
    {k:"real_helicoptero",t:"O subí a todo el equipo de fútbol ahí arriba del helicóptero o podés mandar tres o cuatro nenitos que griten en inglés o una cosa de esas."},
    {k:"real_vacaciones",t:"Qué bien le sientan las vacaciones a Tomy, ¿eh? Se lo ve descansado, tiene otra cara, mirá."},
    {k:"real_martillo",t:"Se golpeó con un martillo un dedo y estuvo un mes y medio sin trabajar."}]},
  piques:[   // [quién, qué dice, quién contesta, qué contesta]; Marilo no puede estar si ella es la anfitriona
    ["to","En Córdoba esto se canta mejor.","ma","Sí, con cuarenta y cinco grados y un salmorejo. Aquí en Málaga se canta con brisa y con boquerones."],
    ["ma","El salmorejo es sopa fría, Tomy, que lo sepas.","to","Y el espeto es pescado quemao con arena, Marilo."],
    ["di","Marilo, vos hablás raro, no se te entiende nada.","ma","Mira quién habla, la que dice «vos tenés». Anda ya."],
    ["ma","¿Quién me ha robado el cartón?","ad","Igual eso me imagino que fue alguien que te conocía, ¿no?","real_conocia"],
    ["ma","¿Y el bingo deja dinero?","di","No, tenés que pagar siempre.","real_pagar"],
    ["ar","¿Quién se tira en tirolina?","ma","Yo no estoy pa tirarme en Superman.","real_superman"],
    ["to","¿Y por qué está todo tan barato?","ma","Por eso nadie lo coge. Por eso está en rebajas.","real_rebajas"],
    ["di","Mariló, ¿qué tal el spinning?","ma","Es que estoy aquí traumatizada, vamos.","real_traumatizada"],
    ["ar","Mariló, hay que hacer un trabajo para el colegio de Berta.","ma","Ya yo no voy a hacer más trabajos del colegio. Andrés, te los voy a derivar a ti.","real_trabajos"],
    ["to","¿Y ese gimnasio nuevo?","ma","Es como de Imserso, como yo le digo.","real_imserso"],
    ["di","Mariló, dicen que esto se gana por suerte…","ma","Vamos, a mí que no me digan tonterías.","real_tonterias"],
    ["ma","¿Alguien tiene un chisme?","di","Les tengo un recontra rechisme, pero chisme placa de crónica, placa roja con la musiquita que diga…","real_chisme"],
    ["ma","¿Cómo caliento el puchero?","di","Dale un calentamiento, un calentoncito, fíjate que no se te queme.","real_calentoncito"],
    ["ma","Tomy, ¿dónde estás?","to","Me he venido de bulla a recoger a Berta, tío.","real_bulla"],   // la respuesta es el recorte real
    ["to","Yo con el acento cordobés me entiendo perfectamente.","di","Y yo con el argentino, y nadie nos entiende, así que estamos iguales."]]
};
/* Más voces (11-dic-2026, SOLO LOCAL): Pepe (abuelo), Bea y David con voz clonada; Oli y Berta (menores) SOLO con recortes de su voz real. */
Object.assign(INVITADOS,{
  pe:{gen:[
    "Yo vengo a jugar un ratito, pero llámame un poquito antes, que tengo que echar las papas.",
    "A ver si este bingo va más rápido que las películas del ordenador, que vienen muy flojas.",
    "De internet no entiendo mucho, pero de tachar números, ahí no me gana nadie.",
    "Que no me cuenten cuentos: a mí el cartón me sale siempre el último.",
    "Cuando yo jugaba, el bingo se cantaba sin micrófono y se oía igual de bien.",
    "Avísame cuando salga mi número, que estoy pendiente de las papas.",
    "Esto del bingo está muy bien, pero si no hay papas fritas, no es bingo.",
    "Aquí lo único que falta es un buen solo de guitarra de A-Ce-De-Ce de fondo.",
    "Esto se canta con la energía del rock: ¡a todo volumen y sin vergüenza!",
    "Yo tacho los números al ritmo de A-Ce-De-Ce. Highway to Hell, y que no pare la bola.",
    "Antes se cantaba el bingo con rock and roll de verdad, no con tanta pantalla.",
    conNB("Si sale el ochenta, lo celebro con una guitarra al aire."),
    "Esto en mis tiempos se jugaba con pesetas, y con un duro ya os dabais por contentos.",
    "Qué tiempos aquellos del Un, dos, tres, con Chicho Ibáñez Serrador. Aquello sí que era televisión.",
    "Con el Seiscientos íbamos a todos lados, y cabíamos veinte.",
    "El domingo, Cine de barrio y a merendar. Y ahora todo por internet.",
    "Con Barón Rojo y Leño se cantaba mucho mejor que con tanta tontería de ahora.",
    "Los veranos eran de Verano Azul y de bocadillo de tortilla en la playa.",
    "Antes el bingo se jugaba con garbanzos sobre el cartón y sin tanta tecnología."],
   reales:[{k:"real_peliculas",t:"Para bajar películas y eso, que estoy bajando en el ordenador y algunas vienen muy flojas."},
           {k:"real_papas",t:"Llámame pa echar las papas. Llámame un poquito antes, cuando vayas a salir."}]},
  be:{gen:[
    "Bea al habla: si alguien sabe dónde comprar un tapón de gasolina, que levante la mano.",
    "Yo busco el tapón en Amazon y me sale de todo menos el tapón. Con el bingo me pasa igual.",
    "Tachad rápido, que yo ya voy tarde, ¿eh?",
    "A ver, niños, silencio, que va a salir el siguiente número. Levantad la mano el que lo tenga.",
    "Os pongo un positivo al que tache bien su cartón. Y un negativo al que copie.",
    "Esto es como en clase: el que no atiende, se queda sin recreo.",
    "Muy bien, ¡qué bien lo hacéis! Una estrellita para toda la clase.",
    "Venga, a hacer una fila y a tachar sin empujar.",
    "Si sabéis el número, levantad la mano, no lo gritéis todos a la vez."],
   reales:[{k:"real_tapon",t:"Mira, a mi padre se le ha roto el tapón de la gasolina."},
           {k:"real_dichoso",t:"Yo no sé si tú entiendes de este tema o conoces a alguien que pueda entender dónde podemos buscar ese dichoso tapón."}]},
  da:{gen:[
    "En este bingo, como en las fotos, yo salgo siempre destrozado.",
    "Esto lo digo sin compromiso ninguno: ojo con el número que viene.",
    "David por aquí. Si ganáis, que sea con la foto bien hecha.",
    "Un bingo es como una carrera de montaña: hay que saber guardar fuerzas para la última subida.",
    "Yo corro trail por el monte, pero tachar sin equivocarse es lo que de verdad cansa.",
    "Si el bingo fuera una carrera de trail, yo ya estaría en la cumbre y vosotros todavía atándoos las zapatillas.",
    "Ritmo constante, respiración tranquila y a tachar: así se gana en meta.",
    "Una línea es el kilómetro diez. El bingo es la meta."],
   reales:[{k:"real_foto",t:"La foto es de las pocas que salgo bien. De las poquillas que salgo bien, porque las demás salgo destrozado perdido."},
           {k:"real_compromiso",t:"Que es sin compromiso."}]},
  bn:{gen:[
    "Esto del bingo es como programar: un número mal puesto y se pierde todo.",
    "Yo calculo que la probabilidad de que salga mi número es muy baja, pero no cero.",
    "A ver si este bingo funciona mejor que mi corazón de luces.",
    "Yo digo que el próximo número es el mío."],reales:[{k:"real_arcoiris",t:"Este es de arcoíris, este es el de fuego."},
                     {k:"real_meteoro",t:"Este es de meteoro."},
                     {k:"real_muchos",t:"Y ahí hay muchos más."},
                     {k:"real_mario",t:"Este le va a gustar a Mario, a Marito."},
                     {k:"real_marito",t:"¡Marito!"},
                     {k:"real_luces",t:"Y ahora tiene un montón de luces."},
                     {k:"real_soyben",t:"Hola, soy Benicio."},
                     {k:"real_graduado",t:"Soy un nadador del CNA."},
                     {k:"real_morado",t:"Me gusta el colorcito moradito."},
                     {k:"real_papas_quiero",t:"Me gusta hablar con mis papás, que los quiero mucho."},
                     {k:"real_mate",t:"Me encanta el mate, el mate."},
                     {k:"real_messi",t:"Aguante Messi, aguante Messi."}]},
  ol:{gen:[
    "¡Yo quiero cantar un número!",
    "¿Cuántas bolas quedan? Tengo ganas de que lleguen las uvas.",
    "¡Mi número, mi número! ¡Que salga mi número!",
    "Yo tacho con colores, así queda más bonito."],reales:[{k:"real_oli_papas",t:"Tommy, dice el abuelo que a qué hora vas a estar aquí pa que vaya friendo las papas."},
                     {k:"real_felicidades",t:"Felicidades, Tito Tommy."}]},
  bt:{gen:[
    "Me falta un solo número para la línea. ¡Que salga ya!",
    "¡Yo tacho más rápido que todos vosotros!",
    "¿Lo habéis visto? Casi me sale la línea.",
    "A mí lo que más me gusta del bingo es gritar bingo."],reales:[{k:"real_aranas",t:"Tengo un pánico a las arañas, ¿es falsa o verdadera?"},
                     {k:"real_girl",t:"¿Lo podrías poner que ponga «Berta» en grande y abajo un chiquitito que ponga «niña» en inglés, o sea, «girl»?"},
                     {k:"real_llavero",t:"Benicio, ¿me puedes hacer a mí un llavero que ponga Berta?"}]}
});
// piques nuevos: [quién, qué dice, quién contesta, qué contesta, recorte real de la respuesta, recorte real de quien pregunta]
INVITADOS.piques.push(
  ["ar","Abuelo Pepe, ¿para qué quieres que te llame?","pe","Para bajar películas y eso, que estoy bajando en el ordenador y algunas vienen muy flojas.","real_peliculas"],
  ["ar","Abuelo Pepe, ¿cuándo te aviso para las papas?","pe","Llámame pa echar las papas. Llámame un poquito antes, cuando vayas a salir.","real_papas"],
  ["ol","Tommy, dice el abuelo que a qué hora vas a estar aquí pa que vaya friendo las papas.","pe","Llámame pa echar las papas. Llámame un poquito antes, cuando vayas a salir.","real_papas","real_oli_papas"],
  ["ma","Pepe, ¿y el bingo cuánto lo alargamos?","pe","Hasta que se enfríen las papas, Marilo."],
  ["ma","Bea, ¿qué andas buscando por Amazon?","be","Mira, a mi padre se le ha roto el tapón de la gasolina.","real_tapon"],
  ["ar","David, ¿qué tal salió la foto?","da","La foto es de las pocas que salgo bien. De las poquillas que salgo bien, porque las demás salgo destrozado perdido.","real_foto"],
  ["ma","Berta, ¿tú le tienes miedo a algo?","bt","Tengo un pánico a las arañas, ¿es falsa o verdadera?","real_aranas"],
  ["ar","Berta, ¿qué le pedimos a Benicio?","bt","Benicio, ¿me puedes hacer a mí un llavero que ponga Berta?","real_llavero"],
  ["ma","Benicio, ¿qué le pasó a tu corazón?","bn","Y ahora tiene un montón de luces.","real_luces"],
  ["ar","Benicio, ¿qué efectos tiene tu proyecto?","bn","Este es de arcoíris, este es el de fuego.","real_arcoiris"],
  ["ma","Pepe, ¿qué música ponemos?","pe","Rock, Marilo, rock del bueno. A-Ce-De-Ce a todo volumen."],
  ["ar","Bea, pon orden en la clase, por favor.","be","A ver, niños, silencio, que va a salir el siguiente número."],
  ["ma","David, ¿qué tal el entreno?","da","Hoy tocaba monte: subir, bajar y barro hasta las orejas. Y luego bingo, que es el descanso del guerrero."],
  ["ar","Pepe, ¿tu canción favorita para cantar bingo?","pe","Cualquiera de A-Ce-De-Ce, que con eso se canta hasta la línea."],
  ["ma","Pepe, ¿qué música escuchabas de joven?","pe","Rock, Marilo: Barón Rojo, Leño y los A-Ce-De-Ce de siempre."],
  ["ar","Pepe, ¿cómo se jugaba antes al bingo?","pe","Con pesetas, con garbanzos en el cartón y con el transistor de fondo."]);
{ const ASK=["ad","to","di"]; INVITADOS.piques.forEach((p,i)=>{ if(p[0]==="ar") p[0]=ASK[i%3]; }); }   // quien pregunta ahora es uno de nosotros
const VOCES_NUEVAS=["pe","be","da","ol","bt","bn"];   // solo existen en el Mac (audio/<q>/…)
function catalogoInvitados(){
  const out=[];
  for(const q of ["to","di","ad","pe","be","da","ol","bt","bn"]) INVITADOS[q].gen.forEach((t,i)=>out.push({acc:q,key:q+"gen"+i,text:t}));
  INVITADOS.piques.forEach(([a,ta,b,tb,real,realA],i)=>{ if(!realA) out.push({acc:a,key:"ip"+i+"a",text:ta}); if(!real) out.push({acc:b,key:"ip"+i+"b",text:tb}); });
  return out;
}
/* Cantores invitados: en la «Mezcla», cada número lo puede cantar uno de estos (cada número tiene 2 cantores posibles; cada voz canta 30). */
const CANTORES_TXT={
  to:w=>`¡El ${w}!`, di:w=>`¡El ${w}, che!`, ad:w=>`Número ${w}.`,
  pe:w=>`El ${w}. Apúntalo, apúntalo.`, be:w=>`¡${w[0].toUpperCase()+w.slice(1)}! A ver quién lo tiene.`, da:w=>`El ${w}, sin compromiso.` };
const CANTORES_NINOS={ ol:w=>`¡El ${w}!`, bt:w=>`¡${w[0].toUpperCase()+w.slice(1)}! ¡A tachar!`, bn:w=>`Dale, el ${w}.` };
function cantoresDe(n){   // 2 adultos + Mariló (audio n<N> de siempre) + 1 niño (reparto n%3)
  const L=Object.keys(CANTORES_TXT), a=(n*5+Math.floor(n/6))%6, b=(a+1+(n*7)%5)%6, kq=["ol","bt","bn"][n%3];
  return [...[L[a],L[b]].map(q=>q==="di"&&typeof window!=="undefined"&&window.NOCHE&&NOCHE.cantaT?{a:q,k:NOCHE.cantaK(q,n),t:NOCHE.cantaT(q,n).replace("{w}",words(n))}:{a:q,k:"c"+n,t:CANTORES_TXT[q](words(n))}), {a:"ma",k:"n"+n,t:ballText("ma",n)}, {a:kq,k:"c"+n,t:CANTORES_NINOS[kq](words(n))}];
}
function catalogoCantores(){ const out=[]; for(let n=1;n<=90;n++) for(const c of cantoresDe(n)) if(c.a!=="ma") out.push({acc:c.a,key:c.k,text:c.t}); return out; }

/* MEZCLA sin presentadores: cada frase de estas la dice uno de los participantes (acc = quién). Audios: audio/<acc>/mx_<grupo><i>.mp3 */
const MIXP={
  start:[["pe","Muy buenas a todos. Que empiece el bingo, y que gane el que tenga más suerte."],["be","Niños, a sentarse y con el cartón en la mano. ¡Empezamos el bingo de Nochevieja!"],["ol","¡Empieza el bingo! ¡Que salgan las bolas!"],["di","Bueno, ¡arrancamos! Que nadie se distraiga con el chisme."],["da","Preparados, listos, ya. ¡Sale la primera bola!"]],
  pause:[["ad","Hacemos una pausa, que se calienta el micrófono."],["to","Pausa, que me voy a por algo de picar."],["bt","¡Pausa! Que quiero ir al baño."]],
  resume:[["ma","Venga, seguimos, que esto no se juega solo."],["bn","Vamos de nuevo, ¡que salga la siguiente!"],["pe","Vuelvo, vuelvo. ¿Por dónde íbamos?"]],
  linea:[["bt","¡Línea! ¡Alguien ha cantado línea!"],["ol","¡Han cantado línea, han cantado línea!"],["bn","¡Línea! Ahora vamos por el bingo."],["da","¡Línea! Primer tramo hecho, ahora la meta."],["di","¡Línea, che! Qué emoción."]],
  bingo:[["ol","¡Bingo, bingo, han cantado bingo!"],["bt","¡BINGO! ¡Felicidades, campeón!"],["bn","¡Bingo! ¡Qué suerte!"],["pe","¡Bingo! Esto hay que celebrarlo con unas papas."],["be","¡Bingo! Un aplauso para el ganador, y todos con una estrellita."],["to","¡Bingo! Y ya me puedo ir a por el salmorejo."]],
  end:[["ad","Se acabaron las bolas, no queda ninguna. Gracias por jugar."],["ma",""+conNB("Ya están las ochenta")+". ¡Feliz Nochevieja a todos!"],["be","Fin del bingo. ¡Todos aprobados!"]],
  milestone:{20:["to","Veinte bolas ya. Esto va viento en popa."],40:["bn",NB===90?"¡Cuarenta bolas! Ya casi vamos por la mitad.":"¡Cuarenta bolas! Justo la mitad."],50:["be","Cincuenta bolas. Más de la mitad, ¡ánimo!"],70:["da","Setenta bolas: ya se ve la meta."],80:["pe","Ochenta bolas ya. Esto se acaba, y las papas se enfrían."]},
  chiste:[["be","¿Qué hace un cartón de bingo en el gimnasio? ¡Tachar ejercicios!"],["pe","¿Cuál es el colmo de un jugador de bingo? Que le canten el número y se quede sin voz para gritar bingo."],["to","Dicen que el rebujito da suerte en el bingo. Mentira, pero da mucha más alegría."],["ad","Mi abuela jugaba tan despacio al bingo que cuando cantó línea ya era el año que viene."],["ol","¿Cuál es el animal más ganador del bingo? ¡El pulpo, porque tacha con ocho brazos!"],["da","Un tío le dice a otro: hoy no gano ni con trampa. Y el otro: ¿con cuántos cartones juegas? Con veinte. ¡Pues entonces la trampa ya la has hecho!"],["di","Si el bingo fuera una persona, sería mi cuñado: canta los números, se ríe solo y nadie sabe quién ha ganado."],["ma","La suerte es muy rara: nunca llega cuando la necesitas, pero llega justo cuando te has ido al baño."],["bt","El siete siempre sale cuando no lo tienes. Es un número muy gracioso."],["be","¿Por qué el bingo es tan sano? Porque se tacha poquito a poco y se celebra con una tapita."],["bn","Dicen que comer doce uvas trae suerte. Pero tachar doce números seguidos es un milagro."],["pe","¿Cuál es el número más tranquilo? El cero, porque nunca tiene prisa por salir."]]
};
function catalogoMixP(){ const out=[];
  for(const g of ["start","pause","resume","linea","bingo","end","chiste"]) MIXP[g].forEach(([q,t],i)=>out.push({acc:q,key:"mx_"+g+i,text:t}));
  for(const [c,[q,t]] of Object.entries(MIXP.milestone)) out.push({acc:q,key:"mx_hito"+c,text:t});
  return out; }

/* ===== Invitados que se dan de alta desde la página (viaje, amigos…). Frases neutras: sirven para cualquiera. gusto = afición (opcional). ===== */
function frasesInvitado(x){
  const n=x.n, g=(x.gusto||"").replace(/[.!?]+$/,"");
  const gen=x.nino?[
    `¡Hola, aquí ${n}, y hoy gano yo!`,"¡Casi! Tenía el de al lado.","¿Cuánto falta para que alguien cante bingo?","Me faltan poquitos, pero no digo cuántos.",
    "Mamá, papá, dejad de hablar y tachad.","¡Que salga el mío, que salga el mío!","Si gano, elijo yo el postre.","Yo no hago trampas. Bueno, hoy no."
  ]:[
    `Buenas, aquí ${n}. Vengo a pasarlo bien, pero sobre todo a ganar.`,"¿Quién mezcla estas bolas? Porque a mí no me toca ni una.","Me falta uno. Bueno, uno y cinco más.",
    "Que nadie cante bingo todavía, que estoy remontando.","Yo ese número lo tenía en el cartón de la partida anterior.","Una consulta: ¿se puede cambiar de cartón a mitad de partida?",
    "Si canto línea, invito yo. Si no, invitáis vosotros.","Menos hablar y más bolas, que se nos hace de día."
  ];
  if(g) gen.push(x.nino?`A mí lo que más me gusta es ${g}. Y ganar al bingo.`:`Yo de ${g} sé un rato. De bingo, lo justo para dar guerra.`);
  return { gen, linea:x.nino?"¡Línea! ¡Han cantado línea!":"¡Línea! Atentos, que esto se pone serio.", bingo:x.nino?"¡Bingo, bingo, bingo!":"¡Bingo! Un aplauso, y que conste que me alegro. Un poco." };
}
const cantaInvitado=(x,n)=>x.nino?`¡El ${words(n)}!`:(n%2?`El ${words(n)}.`:`Y ahora, el ${words(n)}.`);

/* ===== Memes con su momento: pasa algo en la partida, uno de nosotros dice la frase y el meme le contesta (publi.js).
   m = memes posibles (número de publi/meme<N>_…), f = [quién, frase]. Audios: audio/<quién>/mm_<clave><i>.mp3 (generar-audios.mjs marilo --si) ===== */
const MEMEX={
  // momentos de la partida
  inicio:{t:"Empieza la partida",m:[12],f:[["be","Silencio, que empieza la película."],["to","Luces, cámara… ¡y bingo!"]]},
  pausa:{t:"Pausa: Mr. Bean y los días que pasan",m:[29],f:[["bn","¿Y ahora qué hacemos?"],["pe","Pues nada, aquí a esperar."]]},
  vuelta:{t:"Seguir tras una pausa larga",m:[20],f:[["ma","¿Dónde nos habíamos quedado?"],["ad","A ver, ¿por dónde íbamos?"]]},
  anular:{t:"Anular una bola: hasta luego",m:[17,9],f:[["da","Esa bola no vale. ¡Hasta luego!"],["ma","Esa bola, fuera. ¡Adiós!"]]},
  canto:{t:"Las palomitas (alguien canta desde el móvil)",m:[19],f:[["di","A ver, a ver ese cartón…"],["be","Un momento, que lo compruebo."]]},
  noes:{t:"El cartón no era: todos se parten de risa",m:[16,7],f:[["ol","¡Que no, que no era!"],["to","¡Casi, casi! Pero no."]]},
  linea:{t:"Línea",m:[26],f:[["pe","¡Línea! Esto merece un brindis."],["to","¡Línea! ¿Y con qué brindamos?"]]},
  bingo:{t:"Bingo: el brindis",m:[22],f:[["ad","¡Bingo! ¡Copas arriba!"],["di","¡Bingo! ¡Un brindis por el ganador!"]]},
  mitad:{t:"Mitad del bingo: el tablero que no termina",m:[6],f:[["ad","¿Todavía vamos por la mitad?"],["di","¿Cuántas bolas quedan todavía?"]]},
  sinlinea:{t:"Sin línea: todo interrogantes",m:[18],f:[["bt","¿Alguien va a cantar línea?"],["be","¿Y la línea, para cuándo?"]]},
  porfa:{t:"Los ojitos (bola 60 sin bingo)",m:[21],f:[["ol","Por favor, por favor, que salga el mío."],["bn","Porfa, que salga mi número."]]},
  nervios:{t:"Terremoto (bola 70 sin bingo)",m:[23,24],f:[["ma","¡No aguanto más!"],["da","¡Que alguien cante bingo ya!"]]},
  apagon:{t:"El apagón (una vez por partida)",m:[30],f:[["bn","¡Que vuelva la luz!"],["ma","¡Que alguien encienda la luz, por favor!"]]},
  ardilla:{t:"La ardilla y el foco",m:[11],f:[["bt","¡Ese número lo tenía yo!"],["da","¿Cómo que ha salido ese número?"]]},
  travolta:{t:"Los números desaparecen",m:[20],f:[["di","¿Dónde están los números?"],["be","¿Quién se ha llevado los números?"]]},
  frio:{t:"El frío",m:[15],f:[["bn","Me falta uno. ¡Qué nervios!"],["ol","¡Qué frío! ¡Estoy temblando!"]]},
  peli:{t:"Final de película (cartón que no era)",m:[12],f:[["to","¡Corten! Ese cartón no valía."],["ma","¡Corten, corten! Ese cartón no era."]]},
  titanic:{t:"El Titanic se hunde",m:[33],f:[["di","¡Que salgan mis números, que nos hundimos!"],["pe","¡Los cartones y los niños primero!"]]},
  homer:{t:"Homer y el arbusto",m:[10],f:[["to","He tachado uno que no era. Yo no he sido."],["bt","Yo no he copiado. Yo ya me iba."]]},
  quico:{t:"Las lágrimas de Quico",m:[32],f:[["bn","¡Nunca me toca a mí!"],["da","No me ha salido ni un número."]]},
  error:{t:"Se rompe el ordenador (broma)",m:[],f:[["be","¡Ay, que se ha roto el bingo!"],["ol","¡Yo no he tocado nada!"]]},
  comecocos:{t:"El comecocos",m:[],f:[["bt","¡Que se come los números!"],["ma","¡Eh, deja los números tranquilos!"]]},
  thanos:{t:"El chasquido de Thanos",m:[31],f:[["ad","¡Tenemos la mitad de los números de más!"],["to","Demasiados números. Esto lo arreglo yo."]]},
  // sueltos: de vez en cuando, también con su frase
  s1:{s:1,m:[1],f:[["pe","¡Esto hay que animarlo un poquito!"]]},
  s2:{t:"La bola contra el cristal («mi hijo»)",m:[2],f:[["da","Cuidado, que voy lanzado."]]},
  s3:{t:"La bola avión («no lo he enchufado»)",m:[3],f:[["ad","¿Esto está enchufado?"]]},
  s4:{t:"La ola («bien, Paco, bien»)",m:[4],f:[["to","¡Que ya casi es Año Nuevo!"]]},
  s5:{t:"La cabra embiste el tablero",m:[5],f:[["ol","¿Cómo hace la cabra?"]]},
  s9:{s:1,m:[9],f:[["be","Yo me voy a por otro cartón."]]},
  s13:{s:1,m:[13],f:[["di","¿Alguien entiende cómo va este juego?"]]},
  s14:{s:1,m:[14],f:[["ma","Que nadie me toque el cartón."]]},
  s25:{s:1,m:[25],f:[["di","¡Me hacen reír y no escucho los números!"]]}
};
function catalogoMemes(){ return Object.entries(MEMEX).flatMap(([c,x])=>x.f.map(([q,t],i)=>({acc:q,key:"mm_"+c+i,text:t}))); }

// Repaso del tablero (control.js), con audio/<quién>/rep_<n>.mp3
const REPASO=["be:A ver, a ver… Repasemos juntos todos los números, que no se nos escape ninguno.","pe:Parad un momento, que me he perdido. Vamos a mirarlos todos.","di:Esperen, esperen. Miren bien los números, que después vienen los disgustos.","da:Revisión de cartones, sin compromiso. Fila por fila.","ma:Un momento, por favor. Mirad el tablero, que alguno se ha despistado.","ad:Control de calidad. Comparen su cartón con la pantalla, sin apuro.","bt:Alto ahí. Seguro que a alguien se le ha escapado uno.","lo:Hijos, mirad bien el cartón, que luego pasa lo que pasa."];
if(typeof module!=="undefined") module.exports={REPASO,NB,conNB,claveNB,hitoK,MEMEX,catalogoMemes,frasesInvitado,cantaInvitado,words,cantoresDe,catalogoCantores,catalogoMixP,MIXP,VOCES_NUEVAS,CANTORES_TXT,nick,ballText,andaluz,spokenText,P,catalogo,MARILO,catalogoMarilo,INVITADOS,catalogoInvitados,GENERO,RECORTES,NAMED_F,generoDe,namedOk,namedText};
