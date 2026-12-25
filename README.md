# OCP Java 25 Academy

[Academia publicada](https://ivaan2.github.io/OCP-Java-SE-25-CheatSheet/) · [Temario](https://ivaan2.github.io/OCP-Java-SE-25-CheatSheet/#temario) · [Práctica](https://ivaan2.github.io/OCP-Java-SE-25-CheatSheet/#practica)

Aplicación estática en español para estudiar Java SE 25 en móvil y portátil. Material original de preparación independiente. Las preguntas y los umbrales de estudio no son oficiales.

## Uso

- En **Resumen**, cambia la modalidad y el número de puntos de la gráfica. Abre un punto para ver la sesión. La línea conecta intentos consecutivos, aunque varíe el número de días entre ellos.
- En **Temario**, abre un bloque para ver su evolución, guía rápida, fichas, ejemplos y documentación.
- En **Práctica**, elige aprendizaje con comprobación inmediata o examen con 90 segundos por pregunta. El tiempo de examen sigue corriendo fuera de la pestaña. Una práctica mixta de diez preguntas recorre los diez bloques. Se priorizan las preguntas menos recientes.
- En **Historial**, abre las respuestas y sus justificaciones. Usa **Registrar quiz** para añadir la fecha, el número y los totales por bloque de un nuevo cuestionario del chat. El registro queda en este navegador y se puede editar desde su detalle. Los intentos propios que contienen fallos alimentan la lista de repaso hasta acertar cada ejercicio.

## Qué miden los datos

El histórico recuperado hasta el 25 de diciembre de 2026 contiene tres diagnósticos (17/29) y ocho quizzes (40/79). La suma es 57/108, un 52,8 % (53 % redondeado). El Quiz #15 se ha rectificado a 7/10 y el Quiz #21 se registra con calificación ajustada de 7/10, frente a 5/10 estrictos. Para el Quiz #21, Q8 y Q9 se aceptaron por errores en el número de opciones correctas indicado por el enunciado. En la tabla y los gráficos se utiliza el resultado ajustado, sin confundirlo con el estricto. Se asignó un solo tema principal a cada pregunta para evitar contar dos veces los ejercicios mixtos. La clasificación es editorial. Las pruebas tienen exigencias distintas y no permiten predecir la nota de la certificación.

| Prueba | Fecha de 2026 | Resultado | Observación |
| --- | --- | --- | --- |
| Diagnóstico inicial | 23 sep | 7/10 | Prueba general |
| Diagnóstico II | 25 sep | 5/11 | Prueba general |
| Operadores | 16 oct | 5/8 | Prueba temática |
| #12 | 23 oct | 3/10 | Selección múltiple |
| #13 | 30 oct | 5/10 | Selección múltiple |
| #14 | 6 nov | 4/9 | Q4 anulada |
| #15 | 13 nov | 7/10 | Q3 de Streams rectificada |
| #16 | 20 nov | 8/10 | Q3 rectificada |
| #19 | 11 dic | 2/10 | Selección múltiple |
| #20 | 18 dic | 4/10 | Selección múltiple |
| #21 | 25 dic | 7/10 | Resultado ajustado; 5/10 estricto, Q8 y Q9 aceptadas |

Quedan fuera las tandas sin corrección confirmada, incluidas #17 y #18. Una sesión ausente no equivale a cero. Las gráficas muestran porcentajes redondeados. El acierto global se calcula sobre preguntas válidas. Las respuestas parciales y en blanco cuentan como fallos. Las fichas no cambian la puntuación.

Con tres o más observaciones por tema, el panel distingue fortaleza (≥70 %), progreso (50–69 %) y refuerzo (<50 %). La sugerencia de repaso ordena por fallos multiplicados por el porcentaje de error. Esta regla intenta destacar errores repetidos, incluso en temas con un número desigual de preguntas.

## Privacidad y mantenimiento

El código, las soluciones, los resultados iniciales agregados y los comentarios de estudio son públicos. No hay cuentas ni servidor de aplicación. La sesión activa y las respuestas nuevas viven en localStorage. Borrar los datos del navegador borra los intentos locales. En **Datos y copias** se pueden exportar e importar las sesiones finalizadas de esta versión. Los intentos se deduplican por instante de finalización y los quizzes por número. Si hay un duplicado, se conserva el registro local. No se leen conversaciones nuevas ni se sincronizan dispositivos automáticamente.

- `content.js` contiene temas, guías, preguntas y claves. Mantén estables los identificadores. Si cambia el significado de una pregunta, usa un identificador nuevo y conserva la anterior para el historial.
- `history.js` almacena pares [aciertos, evaluadas] por bloque para cada sesión recuperada. Para incorporar nuevas sesiones externas, verifica primero la corrección, la fecha y los totales.
- `app.js` gestiona navegación por fragmentos, métricas, prácticas y copias.
- `style.css`, `icons.js`, `study.svg` y `cap.svg` componen la interfaz. Inter se distribuye con su [licencia OFL](fonts/OFL.txt).

## Ejecución y despliegue

No requiere compilación. Se puede servir en local con `python3 -m http.server 8000`. Ejecuta `node tests/data.cjs` para comprobar los datos. Para la prueba de navegador, instala Playwright, instala su navegador con `npx playwright install chromium` y ejecuta `node tests/browser.cjs`. También admite la variable CHROME_PATH para usar un Chrome ya instalado.

El código se mantiene en main. Después de verificar los cambios, publica desde main con `git push origin main:gh-pages`. GitHub Pages sirve la raíz de gh-pages. Usa actualizaciones de avance rápido para conservar el histórico.

## Referencias

- [Ficha de Oracle para 1Z0-831](https://mylearn.oracle.com/ou/exam/java-se-25-developer-professional-1z0-831/105037/161532/270890)
- [Documentación Java SE 25](https://docs.oracle.com/en/java/javase/25/)
- [Java Language Specification, edición 25](https://docs.oracle.com/javase/specs/jls/se25/html/index.html)
- [Mapa independiente de los objetivos](https://proofofprep.com/exams/oracle/1z0-831/exam-blueprint/)
