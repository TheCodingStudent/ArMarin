# API de ArMarin

ArMarin permite crear figuras SVG y animarlas directamente desde el editor del navegador.

## Dimensiones del canvas y coordenadas

El canvas inicia en `1080 × 1920` y sus dimensiones se pueden cambiar junto al botón Exportar. Las coordenadas de las figuras son píxeles del canvas; la vista previa y la exportación conservan su proporción.

```js
const { width, height } = draw.canvas;
const center = draw.dot({
  x: width / 2,
  y: height / 2
});
```

`draw.canvas.width` y `draw.canvas.height` contienen las dimensiones actuales y permiten posicionar elementos respecto al canvas.

## Crear figuras

Todas las funciones reciben propiedades mediante un objeto. Las propiedades `fill` y `border` tienen por defecto el valor `none`. `borderWidth` comienza en `0` y `borderStyle` en `solid`.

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
- `radius`: radio de las esquinas.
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
- `easing`: curva de velocidad.
- Cualquier propiedad visual de la figura: `x`, `y`, `fill`, `border`, `borderWidth`, `opacity`, `scale`, `rotation`, etc.

## Animaciones

Los efectos se ejecutan con `draw.play()`. `duration` indica cuánto tarda el efecto completo, en milisegundos; también puedes especificar `delay` y `easing`.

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

Dibuja progresivamente el contorno de una figura cerrada, siguiendo su perímetro.

```js
draw.play(Create(circle), { duration: 1800 });
```

### `FillIn(shape)`

Revela el relleno de una figura cerrada desde el centro hacia el borde; no es un fundido de opacidad.

```js
draw.play(FillIn(circle), { duration: 1800 });
```

### `CreateFillIn(shape)`

Traza el contorno y revela el relleno simultáneamente, completando ambos en la duración indicada.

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

El editor permite escribir colores hexadecimales, colores CSS comunes, `none`, curvas y estilos conocidos sin comillas:

```js
draw.circle({
  fill: #F07D62,
  border: black,
  borderStyle: dashed
});
```

También se acepta la forma tradicional con comillas:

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

Crea un arco circular. Los ángulos se expresan en grados.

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

Dibuja una ruta SVG personalizada mediante el atributo `d`. Acepta comandos como `M`, `L`, `C`, `Q`, `A` y `Z`, además de las propiedades visuales habituales.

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
  labelColor: #182321,
  labelFontSize: 12,
  majorGridColor: #dfe7df,
  majorGridWidth: 1,
  minorGridColor: #edf0e9,
  minorGridWidth: 1,
  axisColor: #182321,
  axisWidth: 2
});
```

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
El sistema expone `axes.toCanvas(x, y)` para convertir coordenadas matemáticas a píxeles.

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
- `addUpdater(fn)`: ejecuta una función en cada frame.
- `removeUpdater(fn)`: elimina un updater concreto.
- `clearUpdaters()`: elimina todos los updaters.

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

Un updater recibe la figura, el tiempo transcurrido en segundos y sus valores actuales. Puede devolver propiedades nuevas para ese frame. Por ejemplo, una vuelta completa en tres segundos usa `time / 3` (no `time / 3000`):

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
