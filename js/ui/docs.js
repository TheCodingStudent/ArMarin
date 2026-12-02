const primitiveCatalog = document.querySelector('#primitiveCatalog');
const primitiveSearch = document.querySelector('#primitiveSearch');
const primitiveCount = document.querySelector('#primitiveCount');
const primitiveSearchClear = document.querySelector('#primitiveSearchClear');
const sharedPropertyTable = document.querySelector('#sharedPropertyTable');

const sharedProperties = [
  ['x', 'Número', 'Posición horizontal; depende de la primitiva'],
  ['y', 'Número', 'Posición vertical; depende de la primitiva'],
  ['fill', 'Color o "none"', 'Relleno de la figura'],
  ['border', 'Color o "none"', 'Color del contorno'],
  ['borderWidth', 'Número', 'Ancho del contorno en píxeles'],
  ['borderStyle', 'String', '"solid", "dashed" o "dotted"'],
  ['scale', 'Número', 'Escala uniforme; valor inicial: 1'],
  ['rotation', 'Número', 'Rotación en grados; valor inicial: 0'],
  ['opacity', 'Número', 'Transparencia de 0 a 1; valor inicial: 1'],
  ['visible', 'Boolean', 'Oculta o muestra la figura']
];

const primitiveDocumentation = [
  {
    id: 'circle', name: 'Círculo', signature: 'draw.circle(props)',
    use: 'Curvas cerradas, puntos destacados y diagramas.',
    defaults: 'x: 0 · y: 0 · radius: 20',
    attributes: 'radius, x, y, fill, border, borderWidth, borderStyle, scale, rotation, opacity, visible',
    example: 'draw.circle({ x: 300, y: 250, radius: 60, fill: "#F07D62" });'
  },
  {
    id: 'dot', name: 'Punto', signature: 'draw.dot(props)',
    use: 'Marcadores, vértices y objetos que siguen una trayectoria.',
    defaults: 'x: 0 · y: 0 · radius: 5',
    attributes: 'radius, x, y, fill, border, borderWidth, borderStyle, scale, rotation, opacity, visible',
    example: 'draw.dot({ x: 300, y: 250, radius: 12, fill: "#F07D62" });'
  },
  {
    id: 'rect', name: 'Rectángulo', signature: 'draw.rect(props)',
    use: 'Fondos, paneles, tarjetas y áreas rectangulares.',
    defaults: 'x: 0 · y: 0 · width: 100 · height: 80',
    attributes: 'width, height, radius, borderRadius, x, y, fill, border, borderWidth, borderStyle, scale, rotation, opacity, visible',
    example: 'draw.rect({ x: 450, y: 280, width: 150, height: 100, radius: 12, fill: "#A8E4C7" });'
  },
  {
    id: 'line', name: 'Línea', signature: 'draw.line(props)',
    use: 'Segmentos, conexiones y separadores.',
    defaults: 'x1: 0 · y1: 0 · x2: 100 · y2: 100',
    attributes: 'x1, y1, x2, y2, border, borderWidth, borderStyle, scale, rotation, opacity, visible',
    example: 'draw.line({ x1: 100, y1: 400, x2: 700, y2: 120, borderWidth: 4 });'
  },
  {
    id: 'arrow', name: 'Flecha', signature: 'draw.arrow(props)',
    use: 'Direcciones, vectores y relaciones entre elementos.',
    defaults: 'x1: 0 · y1: 0 · x2: 100 · y2: 100',
    attributes: 'x1, y1, x2, y2, headLength, headAngle, border, borderWidth, borderStyle, scale, rotation, opacity, visible',
    example: 'draw.arrow({ x1: 100, y1: 400, x2: 700, y2: 120, border: "#182321" });'
  },
  {
    id: 'polygon', name: 'Polígono', signature: 'draw.polygon(props)',
    use: 'Formas cerradas de varios vértices.',
    defaults: 'points: []',
    attributes: 'points, fill, border, borderWidth, borderStyle, scale, rotation, opacity, visible',
    example: 'draw.polygon({ points: [[200, 150], [350, 100], [320, 260]], fill: "#A8E4C7" });'
  },
  {
    id: 'polyline', name: 'Polilínea', signature: 'draw.polyline(props)',
    use: 'Trayectorias abiertas y segmentos enlazados.',
    defaults: 'points: []',
    attributes: 'points, fill, border, borderWidth, borderStyle, scale, rotation, opacity, visible',
    example: 'draw.polyline({ points: [[100, 300], [300, 180], [500, 320]], borderWidth: 4 });'
  },
  {
    id: 'arc', name: 'Arco', signature: 'draw.arc(props)',
    use: 'Ángulos, sectores circulares y recorridos parciales.',
    defaults: 'centro: 0, 0 · radius: 50 · ángulos: 0 a 90',
    attributes: 'x, y, radius, startAngle, endAngle, fill, border, borderWidth, borderStyle, scale, rotation, opacity, visible',
    example: 'draw.arc({ x: 300, y: 250, radius: 80, startAngle: 0, endAngle: 240, borderWidth: 3 });'
  },
  {
    id: 'path', name: 'Ruta SVG', signature: 'draw.path(props)',
    use: 'Curvas Bézier y formas SVG personalizadas.',
    defaults: 'd vacío',
    attributes: 'd, fill, border, borderWidth, borderStyle, scale, rotation, opacity, visible',
    example: 'draw.path({ d: "M 100 300 C 220 80, 380 80, 500 300", border: "#F07D62" });'
  },
  {
    id: 'trace', name: 'Traza', signature: 'draw.trace(source, props)',
    use: 'Mostrar el recorrido dibujado por otra figura.',
    defaults: 'ruta vacía · borde "#F07D62" · borderWidth: 2',
    attributes: 'source, points, border, borderWidth, borderStyle, opacity, visible',
    example: 'const circle = draw.circle({ radius: 20 });\ndraw.trace(circle, { border: "#F07D62", borderWidth: 2 });'
  },
  {
    id: 'axes', name: 'Ejes', signature: 'draw.axes(props)',
    use: 'Gráficos cartesianos, cuadrículas y funciones.',
    defaults: 'centro: canvas · área: 78 % × 72 % · rangos [-5, 5] y [-3, 3]',
    attributes: 'width, height, xRange, yRange, xAxisAt, yAxisAt, majorStep, minorStep, gridColor, axisColor, labelColor, scale, opacity, visible',
    example: 'draw.axes({ xRange: [-5, 5], yRange: [-3, 3], majorStep: 1 });'
  },
  {
    id: 'functionGraph', name: 'Gráfica de función', signature: 'draw.functionGraph(fn, props)',
    use: 'Representar funciones matemáticas sobre unos ejes.',
    defaults: 'rango X/Y [-5, 5] / [-3, 3] · samples: 160',
    attributes: 'fn, axes, xRange, yRange, width, height, samples, border, borderWidth, borderStyle, scale, opacity, visible',
    example: 'draw.functionGraph(x => Math.sin(x), { xRange: [-5, 5], yRange: [-2, 2] });'
  },
  {
    id: 'background', name: 'Fondo', signature: 'draw.background(props)',
    use: 'Cambiar el color base de la escena.',
    defaults: 'fill: "#F7F8F2"',
    attributes: 'fill, opacity, visible',
    example: 'draw.background({ fill: "#F7F8F2" });'
  },
  {
    id: 'text', name: 'Texto', signature: 'draw.text(value, props)',
    use: 'Títulos, etiquetas y mensajes dentro del canvas.',
    defaults: 'x: 0 · y: 0 · fontSize: 20 · anchor: "start"',
    attributes: 'text, x, y, fill, fontSize, anchor, scale, rotation, opacity, visible',
    example: 'draw.text("ArMarin", { x: 300, y: 250, fontSize: 32, anchor: "middle" });'
  },
  {
    id: 'tex', name: 'LaTeX', signature: 'draw.tex(latex, props)',
    use: 'Fórmulas y expresiones matemáticas.',
    defaults: 'x: 0 · y: 0 · width: 220 · height: 60',
    attributes: 'latex, x, y, width, height, scale, rotation, opacity, visible',
    example: 'draw.tex("\\\\frac{a}{b}", { x: 300, y: 250, width: 220, height: 60 });'
  }
];

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderSharedProperties() {
  if (!sharedPropertyTable) return;
  sharedPropertyTable.innerHTML = `
    <table>
      <thead><tr><th>Atributo</th><th>Tipo</th><th>Uso</th></tr></thead>
      <tbody>${sharedProperties.map(([name, type, use]) =>
        `<tr><td><code>${escapeHtml(name)}</code></td><td>${escapeHtml(type)}</td><td>${escapeHtml(use)}</td></tr>`
      ).join('')}</tbody>
    </table>`;
}

function renderPrimitiveCatalog() {
  if (!primitiveCatalog) return;
  primitiveCatalog.innerHTML = primitiveDocumentation.map((primitive) => `
    <article class="primitive-card" id="primitive-${escapeHtml(primitive.id)}" data-search="${escapeHtml(`${primitive.name} ${primitive.signature} ${primitive.use} ${primitive.attributes}`.toLocaleLowerCase('es'))}">
      <header class="primitive-card-heading">
        <div>
          <span class="primitive-card-kicker">PRIMITIVA</span>
          <h4>${escapeHtml(primitive.name)}</h4>
        </div>
        <code>${escapeHtml(primitive.signature)}</code>
      </header>
      <p>${escapeHtml(primitive.use)}</p>
      <dl class="primitive-card-properties">
        <div><dt>Iniciales</dt><dd>${escapeHtml(primitive.defaults)}</dd></div>
        <div><dt>Atributos</dt><dd>${escapeHtml(primitive.attributes)}</dd></div>
      </dl>
      <pre class="primitive-card-example"><code>${escapeHtml(primitive.example)}</code></pre>
    </article>
  `).join('');
  primitiveCount.textContent = `${primitiveDocumentation.length} primitivas`;
}

function filterPrimitiveCatalog() {
  if (!primitiveCatalog || !primitiveSearch || !primitiveCount) return;
  const query = primitiveSearch.value.trim().toLocaleLowerCase('es');
  const cards = Array.from(primitiveCatalog.querySelectorAll('.primitive-card'));
  let visible = 0;

  cards.forEach((card) => {
    const matches = !query || card.dataset.search.includes(query);
    card.hidden = !matches;
    if (matches) visible += 1;
  });

  primitiveCount.textContent = query
    ? `${visible} ${visible === 1 ? 'resultado' : 'resultados'} para «${primitiveSearch.value.trim()}»`
    : `${primitiveDocumentation.length} primitivas`;
}

renderSharedProperties();
renderPrimitiveCatalog();

if (primitiveSearch) primitiveSearch.addEventListener('input', filterPrimitiveCatalog);
if (primitiveSearchClear) {
  primitiveSearchClear.addEventListener('click', () => {
    primitiveSearch.value = '';
    primitiveSearch.focus();
    filterPrimitiveCatalog();
  });
}
