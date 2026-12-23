/* Banco general de práctica (siempre disponible). La respuesta correcta es o[0]. */
window.BANK=[
{k:'m',t:'ar',s:'___ Arzt ist sehr nett.',o:['Der','Die','Das'],w:'<b>der</b> Arzt. Hombre → der Arzt; mujer → die Ärztin.',tr:'El médico es muy amable.'},
{k:'m',t:'ar',s:'___ Wohnung ist klein, aber schön.',o:['Die','Der','Das'],w:'-ung → siempre <b>die</b>.',tr:'El departamento es chico, pero lindo.'},
{k:'m',t:'ar',s:'___ Handy ist kaputt.',o:['Das','Der','Die'],w:'Muchas palabras que vienen del inglés son <b>das</b>: das Handy, das Ticket, das Baby.',tr:'El celular está roto.'},
{k:'m',t:'ar',s:'___ Krankenhaus ist in der Stadt.',o:['Das','Der','Die'],w:'das Haus → das Kranken<b>haus</b>. Manda la última palabra.',tr:'El hospital está en la ciudad.'},
{k:'m',t:'ar',s:'___ Kühlschrank ist leer.',o:['Der','Die','Das'],w:'der Schrank → der Kühl<b>schrank</b>. Manda la última palabra.',tr:'La heladera está vacía.'},
{k:'m',t:'ar',s:'___ Universität ist groß.',o:['Die','Der','Das'],w:'-tät → siempre <b>die</b>.',tr:'La universidad es grande.'},
{k:'m',t:'ar',s:'___ Winter in Deutschland ist lang.',o:['Der','Die','Das'],w:'Las estaciones son <b>der</b>: der Winter, der Sommer.',tr:'El invierno en Alemania es largo.'},
{k:'m',t:'ar',s:'___ Freundlichkeit ist wichtig in der Pflege.',o:['Die','Der','Das'],w:'-keit → siempre <b>die</b>.',tr:'La amabilidad es importante en el cuidado de pacientes.'},
{k:'m',t:'ka',s:'Ich sehe ___ Bus.',o:['den','dem','der'],w:'Lo ves: objeto → Akkusativ. der → <b>den</b>.',tr:'Veo el colectivo.'},
{k:'m',t:'ka',s:'Ich fahre mit ___ Bus.',o:['dem','den','der'],w:'mit + Dativ. der → <b>dem</b>.',tr:'Voy en colectivo.'},
{k:'m',t:'ka',s:'Ich kaufe ___ Kaffee.',o:['einen','ein','eine'],w:'der Kaffee, objeto → <b>einen</b>.',tr:'Compro un café.'},
{k:'m',t:'ka',s:'Das ist ein Geschenk für ___ Mutter.',o:['meine','meiner','meinem'],w:'für + Akkusativ. die no cambia: <b>meine</b> Mutter.',tr:'Es un regalo para mi mamá.'},
{k:'m',t:'ka',s:'Wir gehen heute ___ Kino.',o:['ins','im'],w:'Wohin? Movimiento → in das = <b>ins</b>.',tr:'Hoy vamos al cine.'},
{k:'m',t:'ka',s:'Wir sind gerade ___ Kino.',o:['im','ins'],w:'Wo? Quietos adentro → in dem = <b>im</b>.',tr:'Estamos en el cine ahora.'},
{k:'m',t:'pf',s:'Ich ___ nach Hause gegangen.',o:['bin','habe'],w:'gehen: flecha A → B → <b>sein</b>.',tr:'Me fui a casa.'},
{k:'m',t:'pf',s:'Wir ___ Pizza gegessen.',o:['haben','sind'],w:'Comer no es moverse → <b>haben</b>.',tr:'Comimos pizza.'},
{k:'m',t:'pf',s:'Was hast du gestern ___?',o:['gemacht','machen','gemachen'],w:'machen → <b>ge</b>mach<b>t</b>.',tr:'¿Qué hiciste ayer?'},
{k:'m',t:'pf',s:'Ich habe das Buch ___.',o:['gelesen','geliest','lesen'],w:'lesen es irregular → ge<b>lesen</b>.',tr:'Leí el libro.'},
{k:'m',t:'pf',s:'Er ___ sofort eingeschlafen.',o:['ist','hat'],w:'Dormirse es un cambio de estado (despierto → dormido) → <b>sein</b>.',tr:'Se durmió enseguida.'},
{k:'m',t:'pf',s:'Ich habe dir eine Nachricht ___.',o:['geschrieben','geschreibt','schreiben'],w:'schreiben → ge<b>schrieben</b>.',tr:'Te escribí un mensaje.'},
{k:'m',t:'pf',s:'Wir ___ nach Hamburg geflogen.',o:['sind','haben'],w:'fliegen: flecha A → B → <b>sind</b>.',tr:'Volamos a Hamburgo.'},
{k:'m',t:'pt',s:'Letztes Jahr ___ ich in Argentinien.',o:['war','bin','hatte'],w:'Pasado de sein → <b>war</b>.',tr:'El año pasado estuve en Argentina.'},
{k:'m',t:'pt',s:'Wir ___ keine Zeit.',o:['hatten','waren','hatte'],w:'Zeit <b>haben</b> → wir <b>hatten</b>.',tr:'No teníamos tiempo.'},
{k:'m',t:'pt',s:'Ich ___ gestern lange arbeiten.',o:['musste','muss','gemusst'],w:'Pasado de müssen → <b>musste</b>.',tr:'Ayer tuve que trabajar mucho.'},
{k:'o',t:'wo',s:'Am Wochenende besuche ich meine Freundin.',w:'Regla del 2: «Am Wochenende» es el lugar 1, el verbo va enseguida.',tr:'El fin de semana visito a mi amiga.'},
{k:'o',t:'wo',s:'Morgen habe ich einen Termin beim Arzt.',w:'«habe» en el lugar 2.',tr:'Mañana tengo turno con el médico.'},
{k:'o',t:'wo',s:'Ich weiß nicht, wann der Bus kommt.',w:'«wann» en medio de la oración también manda el verbo al final.',tr:'No sé cuándo viene el colectivo.'},
{k:'m',t:'pr',s:'Das Handy gehört ___.',o:['mir','mich'],w:'gehören → Dativ: <b>mir</b>.',tr:'El celular es mío.'},
{k:'m',t:'pr',s:'Ich liebe ___.',o:['dich','dir'],w:'lieben → Akkusativ: <b>dich</b>. Ich liebe dich.',tr:'Te amo.'},
{k:'m',t:'vo',s:'In der ___ kaufe ich Medikamente.',o:['Apotheke','Bäckerei','Küche'],w:'die <b>Apotheke</b> = la farmacia.',tr:'En la farmacia compro remedios.'},
{k:'l',t:'so',o:['schön','schon'],w:'schön (ö) = lindo · schon (o) = ya.',tr:'lindo / ya'},
{k:'l',t:'so',o:['die Mütter','die Mutter'],w:'Mütter (ü) = las madres · Mutter (u) = la madre. ¡La ü hace el plural!',tr:'las madres / la madre'},
{k:'l',t:'so',o:['vier','für'],w:'vier (i larga) = cuatro · für (ü) = para.',tr:'cuatro / para'},
{k:'l',t:'so',o:['die Miete','die Mitte'],w:'Miete (ie larga) = el alquiler · Mitte (i corta, tt) = el medio.',tr:'el alquiler / el medio'},
{k:'l',t:'so',o:['lesen','lösen'],w:'lesen (e) = leer · lösen (ö) = resolver.',tr:'leer / resolver'},
{k:'l',t:'so',o:['der Ofen','offen'],w:'Ofen (o larga) = el horno · offen (o corta, ff) = abierto.',tr:'el horno / abierto'},
{k:'l',t:'so',o:['die Küche','der Kuchen'],w:'Küche (ü) = la cocina · Kuchen (u) = la torta.',tr:'la cocina / la torta'},
{k:'l',t:'so',o:['zehn','sehen'],w:'zehn (z = ts) = diez · sehen (s suave) = ver.',tr:'diez / ver'}
];

/* Sonidos: comparación con el español */
window.SOUNDS=[
{s:'ü',t:'La ü: una i con boca de beso',b:'Decí «i» y, sin mover la lengua, redondeá los labios como para dar un beso. Eso es la ü. No es «u»: si decís «u», la palabra cambia.',ex:['für','müde','die Tür','die Übergabe']},
{s:'ö',t:'La ö: una e con boca de o',b:'Decí «e» y poné los labios en forma de «o». La lengua se queda donde estaba para la e.',ex:['schön','hören','möchte','Köln']},
{s:'ä',t:'La ä: una e bien abierta',b:'Es casi nuestra «e», pero con la boca un poco más abierta. Esta es fácil para vos.',ex:['der Käse','die Ärztin','das Mädchen']},
{s:'ch',t:'ch después de a, o, u: ¡nuestra j!',b:'Después de a, o, u y au, la ch suena exactamente como la «j» de «jamón». Ya la sabés hacer.',ex:['auch','das Buch','machen','die Woche']},
{s:'ich',t:'ch después de i, e, ü, ö: el gato que bufa',b:'Acá la ch es suave y va bien adelante. Sonreí, decí «i» y soplá aire por los costados de la lengua, como un gato que bufa: «jjj» suavecito. Ni j fuerte, ni «sh».',ex:['ich','nicht','die Küche','möchte']},
{s:'r',t:'La r: gárgaras, no erre',b:'No es la r argentina. Al principio de la palabra suena en la garganta, como una j suavecita de gárgaras. Al final de la palabra casi desaparece y suena como una «a»: Mutter ≈ «Mutta».',ex:['rot','das Brot','der Arzt','die Mutter','das Wasser']},
{s:'z',t:'La z: siempre «ts»',b:'La z alemana nunca es «s». Siempre suena «ts», como en «pizza» dicho por un italiano.',ex:['die Zeit','zehn','das Zimmer','die Schmerzen']},
{s:'w v',t:'w = v inglesa, v = f',b:'La w se dice con los dientes de arriba tocando el labio de abajo, como la v de «very» en inglés. Y la v alemana casi siempre suena como «f».',ex:['das Wasser','die Wohnung','der Vater','viel','vier']},
{s:'sch',t:'s, sch, sp, st',b:'s antes de vocal zumba como una abeja: «zzz». sch es el «shhh» de pedir silencio. Y al principio de la palabra, sp y st suenan «shp» y «sht».',ex:['die Sonne','die Schule','sprechen','die Stadt']},
{s:'ei ie',t:'ei e ie: leé la segunda letra',b:'Truco: pronunciá la segunda letra como su nombre en inglés. ei → la «i» en inglés suena «ai»: Zeit = «tsait». ie → la «e» en inglés suena «i»: Miete = «miite».',ex:['die Zeit','drei','die Arbeit','die Miete','der Brief']},
{s:'eu',t:'eu y äu suenan «oi»',b:'Como «oi» en «hoy». heute = «hoite», Deutsch = «doich».',ex:['heute','Deutsch','der Freund','die Häuser']},
{s:'aa',t:'Vocales largas y cortas',b:'Doble consonante después de la vocal → la vocal es corta y rápida (Mitte, offen). Vocal doble o con h → larga, estirada (Tee, Staat, Uhr). ¡Cambia el significado! Miete (alquiler) no es Mitte (medio).',ex:['die Mitte','die Miete','offen','der Ofen']},
{s:'h',t:'La h se escucha',b:'Al principio de palabra la h suena: es aire, como cuando empañás un vidrio. Hallo = «jalo» suavecito. Pero después de una vocal no suena, solo la alarga: sehr, Uhr.',ex:['Hallo','das Haus','heute','sehr']},
{s:'-d',t:'Al final: b, d, g suenan p, t, k',b:'Al final de la palabra, b se vuelve p, d se vuelve t, g se vuelve k. Tag = «tak», und = «unt», halb = «halp».',ex:['der Tag','und','halb','das Kind']}
];

/* Frases para motivarte */
window.MOTIV=[
['Jeder Fehler ist ein Schritt nach vorne.','Cada error es un paso hacia adelante.'],
['Du musst nicht perfekt sein. Du musst nur weitermachen.','No tenés que ser perfecta. Solo tenés que seguir.'],
['Heute ein bisschen, morgen ein bisschen mehr.','Hoy un poquito, mañana un poquito más.'],
['Ich schaffe das!','¡Yo puedo!'],
['Übung macht den Meister.','La práctica hace al maestro.'],
['Fehler sind erlaubt. Aufgeben nicht.','Los errores están permitidos. Rendirse, no.'],
['Schritt für Schritt kommst du ans Ziel.','Paso a paso llegás a la meta.'],
['Du sprichst schon mehr, als du denkst.','Ya hablás más de lo que pensás.'],
['Aller Anfang ist schwer.','Todo comienzo es difícil.'],
['Dein Deutsch wird jeden Tag besser.','Tu alemán mejora cada día.'],
['Mut ist, es trotzdem zu versuchen.','Valentía es intentarlo igual.'],
['Sei stolz auf jeden kleinen Fortschritt.','Sentite orgullosa de cada pequeño avance.'],
['Langsam ist auch ein Tempo.','Despacio también es una velocidad.'],
['Wer jeden Tag übt, wird jeden Tag stärker.','Quien practica todos los días, se hace más fuerte todos los días.']
];

/* Diccionario corto de palabras chiquitas (para Traducir sin conexión) */
window.GLOSS={
'ich':'yo','du':'vos','er':'él','sie':'ella / ellos / usted (Sie)','es':'eso, lo (neutro)','wir':'nosotros','ihr':'ustedes / (a) ella','mich':'me (Akkusativ)','mir':'me, a mí (Dativ)','dich':'te (Akkusativ)','dir':'te, a vos (Dativ)','ihn':'lo, a él (Akkusativ)','ihm':'le, a él (Dativ)','uns':'nos','ihnen':'les, a usted (Dativ)',
'und':'y','aber':'pero','oder':'o','nicht':'no','kein':'ningún, no … (das/der)','keine':'ninguna, no … (die/plural)','ja':'sí','nein':'no','auch':'también','noch':'todavía, además','schon':'ya','sehr':'muy','gut':'bien, bueno','bitte':'por favor','danke':'gracias','gern':'con gusto','jetzt':'ahora','heute':'hoy','morgen':'mañana','gestern':'ayer','immer':'siempre','oft':'seguido','wieder':'otra vez','dann':'entonces','sofort':'enseguida','gleich':'ya mismo, enseguida','hier':'acá','da':'ahí','alles':'todo','etwas':'algo','viel':'mucho','ein bisschen':'un poquito',
'der':'el (der) / la (die, en Dativ)','die':'la / los, las (plural)','das':'el, lo (neutro)','den':'el (Akkusativ) / los (Dativ plural)','dem':'al, el (Dativ)','ein':'un (das/der)','eine':'una','einen':'un (der, Akkusativ)','einem':'un (Dativ)','einer':'una (Dativ)',
'mit':'con (+ Dativ)','bei':'en lo de, en (+ Dativ)','von':'de, desde (+ Dativ)','zu':'a (+ Dativ)','nach':'después de / hacia (+ Dativ)','aus':'de (origen) (+ Dativ)','seit':'desde, hace (+ Dativ)','für':'para (+ Akkusativ)','ohne':'sin (+ Akkusativ)','in':'en / a (Wo? Dativ · Wohin? Akkusativ)','auf':'sobre, arriba de','an':'en, junto a','neben':'al lado de','über':'arriba de, sobre','unter':'debajo de','vor':'delante de, antes de','zum':'al (zu dem)','zur':'a la (zu der)','beim':'en el (bei dem)','im':'en el (in dem)','ins':'al (in das)','am':'en el (an dem)',
'ist':'es / está (sein)','bin':'soy / estoy (sein)','bist':'sos / estás (sein)','sind':'somos / son (sein)','war':'era, estaba, fue (sein)','habe':'tengo / he (haben)','hast':'tenés (haben)','hat':'tiene / ha (haben)','haben':'tener / haber','hatte':'tenía, tuvo (haben)','kann':'puedo, puede (können)','muss':'tengo que, tiene que (müssen)','darf':'puedo, puede, tengo permiso (dürfen)','möchte':'quisiera (möchten)',
'weil':'porque (verbo al final)','dass':'que (verbo al final)','wenn':'cuando, si (verbo al final)','obwohl':'aunque (verbo al final)','wann':'¿cuándo?','wo':'¿dónde? (quieto)','wohin':'¿a dónde? (movimiento)','was':'¿qué?','wie':'¿cómo?','wer':'¿quién?',
'guten morgen':'buen día','guten tag':'buenas tardes, buen día','hallo':'hola','tschüss':'chau','entschuldigung':'perdón','alles klar':'perfecto, entendido','kein problem':'no hay problema','das tut mir leid':'lo siento','gute besserung':'¡que te mejores!','bis morgen':'hasta mañana','vielen dank':'muchas gracias'
};
