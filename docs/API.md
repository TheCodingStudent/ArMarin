# API de ArMarin

ArMarin permite crear figuras SVG y animarlas directamente desde el editor del navegador.

## Páginas de la aplicación

La aplicación separa sus vistas en tres páginas estáticas: `index.html` contiene el editor, `documentation.html` la guía visual interactiva y `examples.html` la biblioteca de escenas. Las tres comparten `css/styles.css` y enlazan entre sí; la guía carga `js/ui/docs.js` para construir el catálogo de primitivas. Desde la biblioteca, **Cargar en el editor** transfiere una vez el código de ejemplo mediante `localStorage`; si el almacenamiento está bloqueado, se puede descargar el archivo fuente desde `ejemplos/`.

## Dimensiones del canvas y coordenadas

El canvas inicia en `1920 × 1080` y sus dimensiones se pueden cambiar junto al botón Exportar. Se admiten dimensiones enteras entre `320` y `7680` píxeles por lado. Las coordenadas de las figuras son píxeles del canvas; la vista previa y la exportación conservan su proporción.

```js
const { width, height } = draw.canvas;
const center = draw.dot({
  x: width / 2,
  y: height / 2
});
```

`draw.canvas.width` y `draw.canvas.height` contienen las dimensiones de la escena actual y permiten posicionar elementos respecto al canvas. Al cambiar las dimensiones desde el editor, la escena se vuelve a crear con los nuevos valores.

## Crear figuras

Las primitivas reciben sus propiedades en un objeto literal; por ejemplo, `draw.circle({ x: 300, y: 250, radius: 60 })`. `draw.text(value, props)` y `draw.functionGraph(fn, props)` reciben además el valor o la función como primer argumento.

### Editor visual

El menú **Insertar** abre un editor visual para `circle`, `dot`, `rect`, `line`, `arrow`, `polygon`, `polyline`, `arc`, `path`, `trace`, `axes`, `functionGraph`, `background`, `text` y `tex`. Sus controles actualizan una vista previa; al confirmar, el código generado se inserta en la selección actual del editor o en la posición del cursor.

Las coordenadas de posición no se editan en el diálogo: las figuras que usan `x` y `y` se insertan centradas en el canvas; las líneas y flechas también se centran. Los puntos de polígonos y polilíneas se introducen como desplazamientos respecto al centro y se convierten a coordenadas del canvas en el código generado. La vista previa conserva la proporción de las figuras.

Para una traza, indica el nombre de una figura ya declarada. Para una gráfica, escribe una expresión JavaScript en `x`, como `Math.sin(x)`. Las rutas SVG conservan coordenadas de canvas en su atributo `d`.

Como valores comunes, las figuras usan `fill: "none"`, `border: "none"`, `borderWidth: 0`, `borderStyle: "solid"`, `scale: 1`, `rotation: 0` y `opacity: 1`, salvo que se indique otro valor.

Valores geométricos iniciales que se usan cuando se omiten propiedades:

| Primitiva | Valores iniciales específicos |
| --- | --- |
| `circle` | `x: 0`, `y: 0`, `radius: 20` |
| `dot` | `x: 0`, `y: 0`, `radius: 5`, `fill: "#182321"` |
| `rect` | `x: 0`, `y: 0`, `width: 100`, `height: 80`, esquinas sin redondear |
| `line`, `arrow` | De `(0, 0)` a `(100, 100)`; `arrow` usa borde `"#182321"` de ancho `3` |
| `polygon`, `polyline` | `points: []` |
| `arc` | Centro `(0, 0)`, radio `50`, ángulos `0` a `90`, borde `"#182321"` de ancho `3` |
| `path` (`Path`) | Ruta vacía |
| `trace` | Ruta vacía, sin relleno, borde `"#F07D62"` de ancho `2` |
| `axes` | Centro del canvas; área de `78 % × 72 %`; rangos `[-5, 5]` y `[-3, 3]` |
| `functionGraph` | Centro del canvas; rangos `[-5, 5]` y `[-3, 3]`; área de `78 % × 72 %`; `samples: 160`, borde `"#F07D62"` de ancho `3` |
| `background` | Relleno `"#F7F8F2"` |
| `text` | Posición `(0, 0)`, `fontSize: 20`, `anchor: "start"` |
| `tex` | Posición `(0, 0)`, tamaño `220 × 60` |

### `draw.circle(props)`

Crea un círculo.

```js
const circle = draw.circle({
  x: 300,
  y: 250,
  radius: 60,
  fill: #F07D62,
  border: #182321,
  borderWidth: 2,
  borderStyle: solid
});
```

Propiedades principales:

- `x`, `y`: centro del círculo.
- `radius`: radio.
- `fill`: color interior.
- `border`: color del borde.
- `borderWidth`: ancho del borde en píxeles.
- `borderStyle`: `solid`, `dashed` o `dotted`.
- `scale`: escala de la figura. Por defecto: `1`.
- `rotation`: rotación en grados. Por defecto: `0`.
- `opacity`: transparencia del objeto, entre `0` y `1`. Por defecto: `1`.

Para crear un círculo hueco:

```js
const ring = draw.circle({
  x: 300,
  y: 250,
  radius: 60,
  fill: none,
  border: #F07D62,
  borderWidth: 3
});
```

### `draw.rect(props)`

Crea un rectángulo centrado.

```js
const rectangle = draw.rect({
  x: 450,
  y: 280,
  width: 150,
  height: 100,
  radius: 12,
  fill: #A8E4C7,
  border: #182321,
  borderWidth: 2
});
```

Propiedades principales:

- `x`, `y`: centro del rectángulo.
- `width`, `height`: dimensiones.
- `borderRadius`: radio de las esquinas; `radius` se acepta como alias.
- `fill`, `border`, `borderWidth`, `borderStyle`.
- `scale`, `rotation`, `opacity`.

### `draw.line(props)`

Crea una línea entre dos puntos.

```js
const line = draw.line({
  x1: 100,
  y1: 400,
  x2: 700,
  y2: 120,
  border: #182321,
  borderWidth: 4
});
```

Propiedades:

- `x1`, `y1`: punto inicial.
- `x2`, `y2`: punto final.
- `border`, `borderWidth`, `borderStyle`.
- `opacity`.

### `draw.polyline(props)`

Conecta una lista de puntos en orden. Es una ruta abierta: no conecta automáticamente el último punto con el primero.

```js
const route = draw.polyline({
  points: [[120, 400], [300, 120], [520, 360]],
  border: "#4D9BC3",
  borderWidth: 4
});
```

### `draw.text(value, props)`

Crea texto.

```js
const title = draw.text("ArMarin", {
  x: 450,
  y: 280,
  fill: #182321,
  fontSize: 28,
  anchor: middle
});
```

Propiedades principales:

- `x`, `y`: posición del texto.
- `fill`: color del texto.
- `fontSize`: tamaño de fuente.
- `anchor`: `start`, `middle` o `end`.
- `opacity`.

`y` indica la línea base del texto.

## Animación

Todas las figuras devuelven un objeto animable mediante `.animate(props)`.

```js
circle.animate({
  x: 730,
  duration: 1100,
  easing: easeInOut
});
```

### Propiedades de `.animate()`

- `duration`: duración en milisegundos. Por defecto: `700`.
- `delay`: espera antes de comenzar, en milisegundos. Por defecto: `0`.
- `easing`: curva de velocidad. Por defecto: `linear`.
- Cualquier propiedad visual de la figura: `x`, `y`, `fill`, `border`, `borderWidth`, `opacity`, `scale`, `rotation`, etc.

`.animate()` interpola los cambios en el tiempo. Para trasladar una figura animándola, usa `shape.animate({ x, y, duration })`. En cambio, `moveTo()` y `shift()` son cambios inmediatos, no animaciones. Las llamadas consecutivas a `.animate()` sobre una figura se encolan en secuencia; `delay` añade una espera antes de cada cambio.

Los valores numéricos se interpolan. Los colores hexadecimales de tres o seis dígitos se mezclan gradualmente; los cambios entre un color y `none` usan opacidad. Otros valores de texto, como nombres de color CSS, cambian al final de la animación.

## Animaciones

Los efectos se ejecutan con `draw.play()`. `duration` indica cuánto tarda el efecto completo, en milisegundos; también puedes especificar `delay` y `easing`.

`draw.play(effect, options)` también acepta un arreglo de efectos para iniciarlos simultáneamente. Las llamadas consecutivas a `draw.play()` se programan en secuencia. `duration` vale `700` ms por defecto y `delay`, `0`; la curva predeterminada es `easeOut`, excepto cuando se incluye `DrawLine`, que usa `linear`.

### `DrawLine(line)`

Traza una línea o polilínea desde el primer punto hasta el último. Con `linear` (la curva predeterminada), la fracción trazada corresponde a la fracción de tiempo transcurrido.

```js
const line = draw.line({
  x1: 180, y1: 540,
  x2: 1740, y2: 540,
  border: #4D9BC3,
  borderWidth: 6
});
draw.play(DrawLine(line), { duration: 2000 });
```

### `Create(shape)`

Dibuja progresivamente el borde de una figura siguiendo su contorno. Requiere que la figura tenga un borde visible.

```js
draw.play(Create(circle), { duration: 1800 });
```

### `FillIn(shape)`

Revela el relleno de un círculo, punto, rectángulo o polígono desde el centro hacia el borde; no es un fundido de opacidad.

```js
draw.play(FillIn(circle), { duration: 1800 });
```

### `CreateFillIn(shape)`

Traza el borde y revela el relleno simultáneamente. Se usa con círculos, puntos, rectángulos y polígonos.

```js
draw.play(CreateFillIn(circle), { duration: 1800 });
```

Para ejecutar varios efectos simultáneamente, pásalos en un arreglo:

```js
draw.play([Create(circle), FillIn(circle)], {
  duration: 1200,
  easing: easeInOut
});
```

Para crear una figura desde el inicio del código pero hacerla aparecer más tarde, usa `AddAt`:

```js
const circle = draw.circle({ x: 450, y: 300, radius: 120 });
AddAt(circle, 2000); // aparece a los 2 segundos
draw.wait(4000);
```

El objeto se oculta desde el inicio de la escena y aparece en el tiempo absoluto indicado, en milisegundos.

Las llamadas consecutivas a `draw.play()` avanzan la línea de tiempo. Los efectos
comparten las opciones `duration`, `delay` y `easing`.

Las llamadas encadenadas se ejecutan en secuencia:

```js
circle
  .animate({
    x: 400,
    duration: 1000
  })
  .animate({
    fill: #A8E4C7,
    duration: 800,
    delay: 300
  })
  .animate({
    rotation: 12,
    duration: 500
  });
```

### Animar hacia `none`

Los cambios entre un color y `none` son progresivos.

```js
circle.animate({
  fill: none,
  border: #182321,
  borderWidth: 1,
  duration: 1000
});
```

El relleno desaparece mediante opacidad y el borde aparece progresivamente desde `borderWidth: 0`.

## Curvas de velocidad

ArMarin incluye estas curvas:

- `linear`: velocidad constante.
- `ease`: entrada y salida suave.
- `easeIn`: comienza lentamente.
- `easeOut`: termina lentamente.
- `easeInOut`: comienza y termina lentamente.
- `bounce`: efecto de rebote.

```js
circle.animate({
  x: 700,
  duration: 1000,
  easing: easeInOut
});
```

También se puede usar la sintaxis CSS con `Bezier(x1, y1, x2, y2)`:

```js
const curve = Bezier(.42, 0, .58, 1);

circle.animate({
  x: 700,
  duration: 1000,
  easing: curve
});
```

Los valores `x1` y `x2` deben estar entre `0` y `1`.

## Colores y valores sin comillas

En las propiedades admitidas, el editor permite escribir ciertos colores, curvas y estilos sin comillas:

```js
draw.circle({
  fill: #F07D62,
  border: black,
  borderStyle: dashed
});
```

Los colores sin comillas solo son una comodidad del editor para valores de propiedades dentro de un objeto. En concreto, se normalizan en `fill`, `border`, `gridColor`, `majorGridColor`, `minorGridColor` y `axisColor`. No escribas `fill: red` como argumento suelto ni uses esa forma en propiedades no incluidas; por ejemplo, `labelColor` debe escribirse como `labelColor: "#182321"`.

Los valores admitidos sin comillas son `none`, colores hexadecimales CSS válidos de 3, 4, 6 u 8 dígitos y estos nombres: `transparent`, `black`, `silver`, `gray`, `white`, `maroon`, `red`, `purple`, `fuchsia`, `green`, `lime`, `olive`, `yellow`, `navy`, `blue`, `teal`, `aqua`, `orange`, `pink`, `brown`, `cyan` y `magenta`. Para `easing` acepta `linear`, `ease`, `easeIn`, `easeOut`, `easeInOut`, `bounce` y `ease-in`, `ease-out`, `ease-in-out`; para `borderStyle`, `solid`, `dashed` y `dotted`. Esta sintaxis no es JavaScript estándar.

También se acepta la forma convencional con cadenas:

```js
draw.circle({
  fill: "#F07D62",
  border: "black",
  borderStyle: "dashed"
});
```

## Ejemplo completo

```js
const circle = draw.circle({
  x: 170,
  y: 280,
  radius: 58,
  fill: #F07D62
});

circle.animate({
  x: 730,
  duration: 1100,
  easing: easeInOut
});

const rectangle = draw.rect({
  x: 450,
  y: 280,
  width: 150,
  height: 100,
  fill: #A8E4C7,
  border: #182321,
  borderWidth: 2,
  radius: 12
});

rectangle.animate({
  fill: none,
  opacity: 0,
  duration: 900,
  delay: 400,
  easing: easeOut
});
```

## Geometría matemática

### `draw.polygon(props)`

Crea un polígono a partir de puntos `[x, y]`:

```js
const triangle = draw.polygon({
  points: [[120, 160], [180, 80], [240, 160]],
  fill: #A8E4C7,
  border: #182321,
  borderWidth: 2
});
```

### `draw.dot(props)`

Crea un punto pequeño. Acepta las propiedades de un círculo; `radius` vale `5` por defecto.

```js
const point = draw.dot({ x: 300, y: 220, fill: #F07D62 });
```

### `draw.arc(props)`

Crea un arco circular. Los ángulos se expresan en grados; `0` empieza arriba y los ángulos positivos avanzan en sentido horario.

```js
const arc = draw.arc({
  x: 450,
  y: 280,
  radius: 80,
  startAngle: 0,
  endAngle: 240,
  border: #182321,
  borderWidth: 3
});
```

### `draw.arrow(props)`

Crea una flecha entre dos puntos usando `x1`, `y1`, `x2` y `y2`.

```js
const arrow = draw.arrow({
  x1: 120,
  y1: 400,
  x2: 700,
  y2: 120,
  border: #182321,
  borderWidth: 3
});
```

### `draw.path(props)`

Dibuja una ruta SVG personalizada mediante el atributo `d`. Acepta comandos como `M`, `L`, `C`, `Q`, `A` y `Z`, además de las propiedades visuales habituales. `draw.Path(props)` es un alias.

```js
draw.path({
  d: "M 120 400 C 220 80, 620 80, 780 400",
  fill: none,
  border: #F07D62,
  borderWidth: 3
});
```

### `draw.trace(source, props)`

Graba la posición de una figura en cada frame y la dibuja como una trayectoria acumulada. Es equivalente a un `TracedPath` básico.

```js
const dot = draw.dot({ x: 550, y: 280 });
draw.trace(dot, { border: #F07D62, borderWidth: 3 });

dot.addUpdater((shape, time) => ({
  x: 450 + 100 * Math.cos(2 * Math.PI * time / 3),
  y: 280 + 100 * Math.sin(2 * Math.PI * time / 3)
}));

draw.wait(3000);
```

La trayectoria se registra durante la reproducción y se reinicia al mover el tiempo hacia atrás.
Llama `trace.clearTrace()` para borrar manualmente los puntos acumulados.

### `draw.axes(props)`

Crea un sistema de coordenadas matemáticas. `xRange` y `yRange` definen el dominio visible. Si se omiten, su centro coincide con el centro del canvas y su área ocupa aproximadamente el 78 % del ancho y el 72 % del alto.

```js
const { width, height } = draw.canvas;
const axes = draw.axes({
  x: width / 2,
  y: height / 2,
  width: width * 0.78,
  height: height * 0.72,
  xRange: [-Math.PI, Math.PI],
  yRange: [-1.5, 1.5],
  xAxisAt: 0,
  yAxisAt: 0,
  xLabel: "X",
  yLabel: "Y",
  xMajorStep: 1,
  xMinorStep: 0.25,
  yMajorStep: 0.5,
  yMinorStep: 0.1,
  showTickLabels: true,
  labelColor: "#182321",
  labelFontSize: 12,
  majorGridColor: #dfe7df,
  majorGridWidth: 1,
  minorGridColor: #edf0e9,
  minorGridWidth: 1,
  axisColor: #182321,
  axisWidth: 2
});
```

Valores iniciales: centro del canvas; área de `78 %` del ancho y `72 %` del alto; `xRange: [-5, 5]`, `yRange: [-3, 3]`; pasos principales de `1` y secundarios de la mitad del principal; ejes en `0`; etiquetas `X` y `Y`; etiquetas de divisiones activadas; colores `#dfe7df` (cuadrícula principal), `#edf0e9` (secundaria) y `#182321` (ejes/etiquetas).

Propiedades principales:

- `x`, `y`: posición central del sistema en píxeles del canvas.
- `width`, `height`: tamaño del área de coordenadas.
- `xRange`, `yRange`: rangos matemáticos visibles.
- `xAxisAt`: coordenada X donde cruza el eje vertical; por defecto, `0`.
- `yAxisAt`: coordenada Y donde cruza el eje horizontal; por defecto, `0`.
- `xLabel`, `yLabel`: nombres junto a los extremos de los ejes; por defecto, `"X"` y `"Y"`. Usa una cadena vacía para ocultar el nombre.
- `showTickLabels`: muestra los valores de las divisiones principales; por defecto, `true`. Se pueden ocultar con `false`.
- `labelColor`, `labelFontSize`: color y tamaño de los nombres y valores de los ejes.
- `majorStep`, `minorStep`: separación general de líneas mayores y menores.
- `xMajorStep`, `yMajorStep`, `xMinorStep`, `yMinorStep`: pasos independientes por eje.
- `majorGridColor`, `majorGridWidth`: color y ancho de líneas mayores.
- `minorGridColor`, `minorGridWidth`: color y ancho de líneas menores.
- `axisColor`, `axisWidth`: color y ancho de los ejes centrales.
- `gridColor`: atajo para definir el color de la cuadrícula mayor.

Los valores se espacian según los pasos principales y se omiten algunos automáticamente si quedan demasiado juntos. La etiqueta numérica en el punto donde se cruzan los ejes se oculta.
El sistema expone dos conversiones inversas. `toCanvas(x, y)` recibe coordenadas matemáticas y devuelve un objeto `{ x, y }` en píxeles del canvas; `toCoords(px, py)` recibe píxeles y devuelve `{ x, y }` en coordenadas matemáticas. La coordenada Y crece hacia arriba en el plano matemático y hacia abajo en el canvas.

```js
const pixel = axes.toCanvas(2, 3);       // { x: ..., y: ... } en píxeles
const coordinate = axes.toCoords(pixel.x, pixel.y); // { x: 2, y: 3 }
```

Las conversiones usan el centro, tamaño y rangos actuales de los ejes. Las dos coordenadas de entrada deben ser números finitos; los rangos deben ser pares crecientes y `width`/`height`, positivos. Los puntos fuera del rectángulo visible se extrapolan y no se recortan. `axes.point`, `axes.line` y `axes.vector` guardan sus coordenadas matemáticas y actualizan su posición en píxeles cuando los ejes cambian o se animan.

```js
const A = axes.point(2, 3, { label: "A", showCoordinates: true });
const segment = axes.line(-2, 1, 4, 3, { border: "#182321" });
const vector = axes.vector([0, 0], [3, 2]);
axes.horizontalLine(2);
axes.verticalLine(-1);
axes.line({ slope: 0.5, intercept: 2 });
```

`axes.point(x, y, options)` también se llama como `axes.dot`; `showCoordinates: true` añade las coordenadas junto a la etiqueta. En `axes.line`, el formato numérico recibe `x1, y1, x2, y2, options`. El formato `{ slope, intercept }` dibuja la recta sobre el rango X actual. `axes.parallelThrough(point, line, options)` y `axes.perpendicularThrough(...)` crean rectas pasando por el punto indicado.

El punto devuelto por `axes.point()` tiene `setMathPosition(x, y)`, que mueve el punto en coordenadas matemáticas y actualiza su etiqueta si existe. El vector recibe dos pares `[x, y]` y se dibuja como flecha.

`axes.lineBySlope(slope, intercept, options)` ofrece la misma recta por pendiente e intercepto de forma explícita. `axes.intersection(lineA, lineB)` devuelve el punto de cruce o `null` cuando son paralelas. Las rectas paralelas y perpendiculares creadas con los ejes se recortan al rectángulo matemático visible; si la recta no lo cruza, se genera un error.

### Utilidades geométricas

`draw.geometry` ofrece operaciones con puntos `[x, y]`, objetos `{ x, y }` o figuras. Para figuras vinculadas a ejes usa sus coordenadas matemáticas; para figuras comunes usa las coordenadas del canvas.

```js
draw.geometry.distance(A, B);
draw.geometry.midpoint(A, B);
draw.geometry.angleBetween(lineA, lineB); // radianes con signo
draw.geometry.lineIntersection(lineA, lineB);
draw.geometry.circleLineIntersections(circle, segment);
draw.geometry.circleIntersections(circleA, circleB);
draw.intersection(lineA, lineB);          // null si son paralelas
circle.intersections(line);               // lista de 0, 1 o 2 puntos
polygon.area();
polygon.centroid();                       // null si es degenerado
polyline.length();
draw.geometry.polygonArea(points);        // área con signo
draw.geometry.centroid(points);
draw.geometry.polylineLength(points);
draw.geometry.convexHull(points);
draw.geometry.project(point, line);
draw.geometry.bearing(A, B);              // grados desde el norte, sentido horario
draw.geometry.azimuth(A, B);              // alias de bearing
draw.geometry.polar(origin, distance, azimuth);
```

`draw.geometry.point(value)` normaliza un punto a `{ x, y }` y genera `TypeError` si no contiene coordenadas finitas. `angleBetween()` devuelve radianes con signo. Las intersecciones de rectas paralelas y las intersecciones inexistentes devuelven `null` o una lista vacía según el método; las intersecciones de segmento con círculo solo incluyen puntos que caen dentro del segmento.

`draw.intersection()` también acepta dos círculos y devuelve la primera intersección o `null`; `circle.intersections()` devuelve todas las intersecciones con otro círculo o con un segmento. `polygon.area()` conserva el signo según el orden de sus vértices. `parallelThrough` y `perpendicularThrough` devuelven extremos matemáticos cuando se usan desde `draw.geometry`; los métodos de `axes` los convierten en primitivas dibujadas.

### `draw.functionGraph(fn, props)`

Dibuja una función matemática. Puede recibir un sistema de ejes mediante `axes`.
Cuando recibe `axes`, la curva se recorta automáticamente al rectángulo definido por sus `width` y `height`.

```js
const graph = draw.functionGraph(x => Math.sin(x), {
  axes,
  border: #F07D62,
  borderWidth: 3,
  samples: 160
});
```

También está disponible como `draw.FunctionGraph(...)`.

### `draw.tex(latex, props)`

Crea una expresión LaTeX mediante MathJax cuando está disponible. Si MathJax no carga, se mantiene visible la expresión original como fallback.

```js
draw.tex(String.raw`\frac{1}{2}\pi`, {
  x: 450,
  y: 100
});
```

Para revelar una expresión progresivamente de izquierda a derecha, usa `WriteTex` con `draw.play()`:

```js
const formula = draw.tex(String.raw`\zeta(s)=\sum_{n=1}^{\infty}\frac{1}{n^s}`, {
  x: 450,
  y: 100,
  width: 520,
  height: 100
});

draw.play(WriteTex(formula), { duration: 1800 });
```

`WriteTex(formula)` requiere una figura creada con `draw.tex()` y comparte las opciones `duration`, `delay` y `easing` de `draw.play()`. La revelación recorre la fórmula de izquierda a derecha; no traza individualmente el contorno de cada glifo.

## Escena y visibilidad

Las figuras se crean visibles por defecto. Usa `AddAt(shape, time)` para definir una figura desde el inicio del código y hacerla visible en un instante absoluto, expresado en milisegundos:

```js
const circle = draw.circle({ x: 450, y: 300, radius: 120 });
AddAt(circle, 2000);
draw.wait(4000);
```

## Fondo de la escena

El fondo se crea como una figura especial detrás del resto de objetos. Al ser animable, puede cambiar de color durante la escena:

```js
const background = draw.background({
  fill: #F7F8F2
});

background.animate({
  fill: #182321,
  duration: 1200
});
```

`draw.background()` cubre las dimensiones actuales de `draw.canvas` y acepta `fill`, `opacity` y `.animate()`.

## Métodos de las figuras

Todas las figuras tienen estos métodos:

- `moveTo(x, y)`: coloca la figura inmediatamente en esas coordenadas; no la anima. En líneas y polilíneas, coloca allí el primer punto.
- `shift(dx, dy)`: desplaza la figura inmediatamente.
- `scaleTo(value)`: cambia su escala; `1` conserva el tamaño, `2` lo duplica y `0.5` lo reduce a la mitad.
- `rotate(angle)`: establece la rotación inmediatamente, en grados.
- `setColor(color)`: cambia el color visual (relleno o borde según la primitiva).
- `transformTo(props)`: anima hacia las propiedades indicadas.
- `become(other)`: adopta las propiedades de otra figura u objeto.
- `replace(other)`: alias de `become`.
- `track(property)`: crea un rastreador para una propiedad numérica de la figura. Lee su valor actual con `.value`, lo cambia inmediatamente con `.set(value)` o lo anima con `.animate(value, options)`.
- `addUpdater(fn)`: ejecuta una función en cada frame.
- `removeUpdater(fn)`: elimina un updater concreto.
- `clearUpdaters()`: elimina todos los updaters.

Un rastreador permite vincular otras figuras a una propiedad animada. El objeto devuelto no es un número: usa `.value` para leer el valor del frame actual.

```js
const circle = draw.circle({ x: 250, y: 300, radius: 30 });
const x = circle.track('x');
x.animate(900, { duration: 2000, easing: 'easeInOut' });

const follower = draw.dot({ x: x.value, y: 300, radius: 8 });
follower.addUpdater(() => ({ x: x.value }));
draw.wait(2000);
```

`track()` solo admite propiedades numéricas que existan en la figura; por ejemplo, `x`, `y`, `radius`, `rotation` u `opacity`.

Ejemplo:

```js
const dot = draw.dot({ x: 200, y: 250, fill: #F07D62 });
dot.shift(80, 0).rotate(15);
dot.animate({ x: 700, duration: 1200 });
```

## Grupos

`draw.group()` permite tratar varias figuras como una unidad:

```js
const group = draw.group([circle, arrow, label]);

group.shift(50, 20);
group.setColor(#A8E4C7);
group.animate({ opacity: 0, duration: 700 });
```

Los grupos soportan `add`, `remove`, `moveTo`, `shift`, `scaleTo`, `rotate`, `setColor`, `animate` y los métodos de updater.

## Updaters

Un updater recibe la figura, el tiempo transcurrido en segundos y sus valores actuales (`props`). Puede devolver propiedades nuevas para ese frame; el valor devuelto se combina con las propiedades actuales. Por ejemplo, una vuelta completa en tres segundos usa `time / 3` (no `time / 3000`):

Las figuras exponen sus propiedades actuales directamente (`shape.x`, `shape.y`, `shape.width`, etc.), por lo que un updater puede leer la posición actualizada de otra figura creada previamente.

```js
const dot = draw.dot({ x: 300, y: 250, fill: #F07D62 });

dot.addUpdater((shape, time) => ({
  y: 250 + Math.sin(time * 3) * 40
}));
```

Para reproducir una escena que solo tiene updaters, añade una espera:

```js
draw.wait(3000);
```

Para movimiento circular:

```js
const dot = draw.dot({ x: 550, y: 280 });
dot.addUpdater((shape, time) => ({
  x: 450 + 100 * Math.cos(2 * Math.PI * time / 3),
  y: 280 + 100 * Math.sin(2 * Math.PI * time / 3)
}));

draw.wait(3000);
```

Los updaters se ejecutan durante la reproducción y también al mover el timeline.
Durante la exportación se evalúan en tiempos de escena exactos (`índice / FPS`), desde el inicio. Para que cada frame sea reproducible, calcula los valores a partir de `time` y evita depender de relojes o contadores externos.

## Advertencias de la escena

ArMarin muestra advertencias en la barra de estado y permite continuar la escena. Señala propiedades desconocidas para una primitiva, colores CSS no válidos, comandos o números de ruta SVG inválidos, rangos de ejes incorrectos, duraciones negativas, `Create()` sin borde visible, `FillIn()` sin relleno, gráficas con muestras `NaN`/`Infinity`, updaters que devuelven valores numéricos no finitos y animaciones fuera del intervalo que se exporta. Pasa el cursor sobre el aviso para consultar todos los mensajes de la escena. Las advertencias no sustituyen la validación de sintaxis ni garantizan detectar cualquier atributo SVG mal formado.

El inspector **Objetos** en la barra inferior lista las primitivas y permite consultar sus propiedades actuales durante la reproducción. Los errores de ejecución muestran la línea del editor cuando el navegador puede identificarla y una sugerencia de diagnóstico.

## Espera y exportación

`draw.wait(milliseconds)` fija una duración mínima para la escena sin añadir animación; su valor predeterminado es `1000` ms. Se usa, por ejemplo, para que los updaters sigan activos.

El botón **Exportar** genera un archivo WebM del intervalo seleccionado; su duración se ajusta al frame más cercano según los FPS. La salida ofrece resoluciones HD, Full HD y 4K (definidas por el lado más largo), o una resolución personalizada que conserva la proporción del canvas. Las dimensiones personalizadas deben ser pares, de al menos `2` píxeles y no mayores que `7680 × 4320`. El FPS puede ser `24`, `30`, `60` o un valor personalizado entre `1` y `120`. El nombre del archivo incluye la resolución y los FPS.

La exportación requiere un navegador con WebCodecs (`VideoEncoder` y `VideoFrame`) y codificador VP9 o VP8 compatible con la resolución y los FPS elegidos. Si el navegador no ofrece soporte, se muestra un error en lugar de generar un archivo incompleto. La escena se muestrea por frames desde el tiempo de inicio seleccionado; los updaters deterministas producen resultados reproducibles.
