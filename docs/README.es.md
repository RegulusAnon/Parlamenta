# Parlamenta — Creador de wikiboxes parlamentarias ficticias

[Português](../README.md) · [English](README.en.md) · [Русский](README.ru.md) · [Français](README.fr.md) · **Español**

![Vista previa del editor](screenshot.png)

**Editor estático, independiente y multilingüe** para representar parlamentos, asambleas y consejos ficticios. Estilo inspirado en las infoboxes de Wikipedia, sin afiliación con Wikipedia ni con la Fundación Wikimedia.

## Nuevo en v3: un punto por escaño parlamentario

El hemiciclo muestra **exactamente un círculo de color por escaño**, el total en el centro, un resumen opcional con los subtotales de las agrupaciones principales y una leyenda. Selecciona **Diagrama → Hemiciclo** (o **Ambos**) y personaliza filas (0 = automático), radio de los puntos, orden de colores y visibilidad del total, la estructura y la leyenda en **Proyección del hemiciclo**.

El botón **Ejemplo de 594 escaños** carga el Congreso ficticio de Lyria: **81 escaños en el Senado** y **513 en la Cámara Federal**, con **594 puntos individuales**. Usa **Descargar PNG** para la ficha completa o **PNG solo del hemiciclo** para el gráfico y su leyenda. Ambos se generan **sin conexión** a resolución **3×**. También puedes importar `examples/lyria-594.json`.

La proyección SVG es local, sin servicios externos, y soporta **hasta 20.000 escaños individuales**. Por encima de ese número se muestra una barra proporcional para evitar problemas de rendimiento. Aumenta el ancho de la ficha para asambleas grandes. La configuración se guarda en el JSON y en el navegador.

## Uso local

1. Descarga o clona este repositorio.
2. Abre `index.html` con Chrome, Firefox, Edge o Safari.
3. Edita partidos, grupos, colores, siglas, escaños y alineaciones. La vista previa se actualiza al instante.

**No requiere servidor, Node, npm, Python, instalación ni conexión a Internet.** La interfaz está disponible en portugués, inglés, ruso, francés y español.

## Publicar en GitHub Pages

1. Crea un repositorio GitHub, por ejemplo `parlamenta-fictional-wikibox`.
2. Sube los archivos **descomprimidos**: `index.html` y `assets/` deben estar en la raíz (**Add file → Upload files**), o usa Git:
   ```bash
   git clone https://github.com/YOUR_USERNAME/parlamenta-fictional-wikibox.git
   cd parlamenta-fictional-wikibox
   # Copia aquí los archivos del proyecto si es necesario
   git add .
   git commit -m "Add fictional parliament editor"
   git push -u origin main
   ```
3. Ve a **Settings → Pages** en el repositorio.
4. En **Build and deployment → Source**, elige **Deploy from a branch**.
5. Selecciona **main**, **/(root)** y pulsa **Save**.
6. La web aparecerá en `https://YOUR_USERNAME.github.io/parlamenta-fictional-wikibox/` cuando termine la publicación.

No hacen falta APIs, backend ni GitHub Actions. Se incluye `.nojekyll`.

## Funciones

- Partidos, federaciones, coaliciones, bloques parlamentarios e independientes con varios niveles anidados y sin un límite fijo de entidades.
- Nombre, sigla, selector de color y HEX, escaños, tipo, alineación y grupo superior; añadir, eliminar, reordenar y contraer grupos.
- Gobierno, oposición, independientes, otros o alineación heredada.
- Cuatro vistas: jerarquía, partidos, grupos principales y bloques políticos.
- Barra proporcional, hemiciclo con escaños individuales (hasta 20.000), o ambos. La barra funciona con todos los tamaños.
- Agregación sin doble cómputo: un grupo con hijos suma automáticamente sus escaños; un grupo vacío puede tener escaños propios. Total oficial opcional para mostrar vacantes.
- Guardado local automático, importar/exportar JSON, HTML/CSS autónomo, PNG 3× sin conexión (con límites del navegador), tabla MediaWiki y copia HTML.
- Adaptable a móviles, cinco idiomas, licencia MIT.

## Ejemplos ficticios

**Asamblea de la Federación de Aurora** (predeterminada): Pacto de Aurora con 130 escaños, Frente de Renovación con 94, Bancada Libre con 16, total 240. Ejemplo de bloque → coalición → federación → partido.

**Consejo de la República de Nereida:** importa `examples/nereida.json` con **Importar JSON**.

Los escaños de grupos con hijos se calculan automáticamente. Añadir el primer hijo pone a cero los escaños directos del grupo para evitar duplicaciones. No es posible establecer relaciones de parentesco circulares.

## Exportación y compatibilidad con Wikipedia

**JSON** recupera todos los datos, idioma y modo de visualización. **HTML** crea una página independiente con CSS incorporado. **PNG** se dibuja localmente con Canvas. El **wikitexto** crea una tabla `wikitable` editable, **no una plantilla oficial de Wikipedia**. No se puede pegar HTML/CSS/JavaScript arbitrario en artículos de Wikipedia; comprueba las normas de cada wiki. Para muchas filas, utiliza HTML en lugar de PNG.

## Desarrollo y privacidad

Código fuente: `assets/core.js`, `assets/app.js`, `assets/export.js`, `assets/i18n.js`, `assets/style.css`. No hay dependencias externas. Pruebas opcionales: `node tests/core.test.js` (Node no es necesario para usar la aplicación). Los datos se guardan en el `localStorage` del navegador y no se envían a servidores.

Licencia **MIT**. Úsalo exclusivamente para escenarios hipotéticos o ficticios.

**Estilo clásico:** fondo `#f8f9fa`, borde `#a2a9b1`, fondo de barra `#cccccc`, contorno `#aaa` y ancho de caja de unos `22em`. Se pueden cambiar el color del encabezado y el ancho de las barras individuales (100 px por defecto). El PNG se genera localmente a 3× desde el mismo HTML/CSS que la vista previa, con SVG/Canvas y un método Canvas alternativo. No requiere conexión a Internet.


**Powered by Patheon Team**
