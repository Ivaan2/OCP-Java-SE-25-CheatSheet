// Posición del bloque = número de objetivo agrupado en content.js.
// Cada pareja representa [aciertos, evaluadas]. No se conservan respuestas del chat.
const archive = [
  ["09-23","Diagnóstico inicial", {2:[1,1],3:[3,4],4:[0,1],5:[1,2],6:[1,1],8:[1,1]},
   "Primer diagnóstico. Buen resultado en records y patrones. Repasa sobrecarga, finally y copias de colecciones."],
  ["09-25","Diagnóstico II", {1:[0,1],2:[0,1],3:[5,7],4:[0,1],5:[0,1]},
   "Aciertos en interfaces, retornos covariantes y constructores flexibles. Revisa var, inicialización, ámbito de patrones y mutabilidad."],
  ["10-16","Operadores", {1:[5,8]},
   "Prueba de operadores. Traza las expresiones de izquierda a derecha y distingue prefijo, sufijo y resto con operandos negativos."],
  ["10-23","Quiz #12", {3:[1,2],4:[0,1],5:[1,1],6:[0,2],8:[1,4]},
   "PECS y constructores flexibles resueltos. Revisa visibilidad entre hilos, recuperación de futuros y relanzamiento preciso."],
  ["10-30","Quiz #13", {3:[2,2],4:[0,2],5:[0,1],6:[2,2],8:[1,3]},
   "Aciertos en records, tipos sellados y colectores concurrentes. Practica bloqueos y cierre de recursos."],
  ["11-06","Quiz #14", {3:[1,2],4:[1,2],5:[1,1],6:[1,1],8:[0,3]},
   "Se excluye la pregunta 4 porque faltaba la opción Optional.empty. Revisa ReentrantLock, CountDownLatch y CompletableFuture."],
  ["11-13","Quiz #15", {3:[2,2],4:[1,2],5:[1,1],6:[2,2],8:[1,3]},
   "Resultado rectificado a 7/10: la pregunta 3 de Streams también era correcta. Bien en genéricos, constructores y relanzamiento preciso. Persisten dudas en try-with-resources y coordinación de hilos."],
  ["11-20","Quiz #16", {3:[3,3],4:[0,1],5:[1,1],6:[2,2],8:[2,3]},
   "Se aplica la rectificación de la pregunta 3 de Streams. Los dos fallos corresponden al cierre de recursos y a ReentrantLock."],
  ["12-11","Quiz #19", {1:[0,1],3:[1,3],4:[0,1],5:[0,1],6:[0,1],7:[0,1],8:[1,2]},
   "Aciertos en CompletableFuture y patrones de record. Repasa reduce, jerarquías selladas genéricas, módulos y fechas."],
  ["12-18","Quiz #20", {1:[0,1],3:[1,2],4:[0,1],5:[1,1],6:[0,1],7:[1,1],8:[1,2],9:[0,1]},
   "Mejoran PECS, mapas concurrentes y JPMS. Revisa la inicialización parcial de recursos, reduce, fechas, switch con null, whenComplete y Path."],
  ["12-25","Quiz #21", {1:[0,1],3:[2,2],4:[1,2],5:[1,1],6:[1,1],8:[2,2],9:[0,1]},
   "Resultado ajustado 7/10 (estricto 5/10): Q8 y Q9 aceptadas por indicar erróneamente tres opciones correctas cuando había cuatro. Q2 y Q7 también tenían un número de opciones incorrecto en el enunciado, pero no cambian la calificación. Fortalezas: CompletableFuture, atomicidad, PECS, Streams, records y patrones sellados. Repasar: checked exceptions en overriding, promoción numérica y overflow, Path.normalize y Path.resolve. Respuestas: Q1 AC, Q2 ACE, Q3 BCE, Q4 BD, Q5 ABF, Q6 AC, Q7 AE, Q8 ACD, Q9 ABF, Q10 CE. Claves técnicas: AC, ACE, BCE, BD, BDE, AC, ABD, ABCD, ABDF, AC."]
].map(([day,name,stats,note],i)=>({
  id:"base-"+day,date:"2026-"+day,name,stats,note,mode:i<3?"diagnostic":"weekly"
}));
