const editor = document.querySelector('#codeEditor');
const lineNumbers = document.querySelector('#lineNumbers');
const codeHighlight = document.querySelector('#codeHighlight');
const codeTooltip = document.querySelector('#codeTooltip');
const stage = document.querySelector('#stage');
const timelinePlay = document.querySelector('#timelinePlay');
const timelineReplay = document.querySelector('#timelineReplay');
const timelineSlider = document.querySelector('#timelineSlider');
const timelineTrack = document.querySelector('.timeline-track');
const timelineHoverTime = document.querySelector('#timelineHoverTime');
const timelineTime = document.querySelector('#timelineTime');
const subtitleSidebar = document.querySelector('#subtitleSidebar');
const subtitleSidebarToggle = document.querySelector('#subtitleSidebarToggle');
const subtitleSidebarCollapse = document.querySelector('#subtitleSidebarCollapse');
const subtitleVoice = document.querySelector('#subtitleVoice');
const subtitleVoiceStatus = document.querySelector('#subtitleVoiceStatus');
const subtitleStatus = document.querySelector('#subtitleStatus');
const subtitleCount = document.querySelector('#subtitleCount');
const addSubtitleButton = document.querySelector('#addSubtitle');
const subtitleTimelineTrack = document.querySelector('#subtitleTimelineTrack');
const subtitleTimelineMarkers = document.querySelector('#subtitleTimelineMarkers');
const subtitleTimelinePlayhead = document.querySelector('#subtitleTimelinePlayhead');
const subtitleTimelineDuration = document.querySelector('#subtitleTimelineDuration');
const subtitleList = document.querySelector('#subtitleList');
const subtitlePreview = document.querySelector('#subtitlePreview');
const subtitlePreviewText = document.querySelector('#subtitlePreviewText');
const subtitleLayoutContext = document.createElement('canvas').getContext('2d');
const subtitleBackgroundColorInput = document.querySelector('#subtitleBackgroundColor');
const subtitleFontFamilyInput = document.querySelector('#subtitleFontFamily');
const subtitleFontSizeInput = document.querySelector('#subtitleFontSize');
const subtitleTextColorInput = document.querySelector('#subtitleTextColor');
const status = document.querySelector('#sceneStatus');
const editorView = document.querySelector('#editorView');
const docsView = document.querySelector('#docsView');
const docsTab = document.querySelector('#docsTab');
const examplesView = document.querySelector('#examplesView');
const examplesTab = document.querySelector('#examplesTab');
const examplesBackToEditor = document.querySelector('#examplesBackToEditor');
const loadIntroExample = document.querySelector('#loadIntroExample');
const introExampleCode = document.querySelector('#introExampleCode code');
const homeButton = document.querySelector('#homeButton');
const backToEditor = document.querySelector('#backToEditor');
const syntaxStatus = document.querySelector('#syntaxStatus');
const workspace = document.querySelector('#editorView');
const saveCode = document.querySelector('#saveCode');
const uploadCode = document.querySelector('#uploadCode');
const codeFile = document.querySelector('#codeFile');
const saveProject = document.querySelector('#saveProject');
const uploadProject = document.querySelector('#uploadProject');
const projectFile = document.querySelector('#projectFile');
const sidebarResizer = document.querySelector('#sidebarResizer');
const sceneList = document.querySelector('#sceneList');
const sceneCount = document.querySelector('.scene-count');
const sceneNameEditor = document.querySelector('#sceneNameEditor');
const sceneBreadcrumb = document.querySelector('#sceneBreadcrumb');
const codeCollapse = document.querySelector('#codeCollapse');
const fileMenuButton = document.querySelector('#fileMenuButton');
const fileMenu = document.querySelector('#fileMenu');
const newCode = document.querySelector('#newCode');
const editorPanel = document.querySelector('.editor-panel');
const viewMenuButton = document.querySelector('#viewMenuButton');
const viewMenu = document.querySelector('#viewMenu');
const toggleScenes = document.querySelector('#toggleScenes');
const toggleCode = document.querySelector('#toggleCode');
const toggleWrap = document.querySelector('#toggleWrap');
const stageViewport = document.querySelector('#stageViewport');
const stageScrollContent = document.querySelector('#stageScrollContent');
const stageCanvas = document.querySelector('#stageCanvas');
const coordinateLabel = document.querySelector('#coordinateLabel');
const canvasWidthInput = document.querySelector('#canvasWidth');
const canvasHeightInput = document.querySelector('#canvasHeight');
const previewScaleSelect = document.querySelector('#previewScale');
const flipCanvasButton = document.querySelector('#flipCanvasButton');
const exportButton = document.querySelector('#exportButton');
const exportDialog = document.querySelector('#exportDialog');
const exportForm = document.querySelector('#exportForm');
const exportClose = document.querySelector('#exportClose');
const exportCancel = document.querySelector('#exportCancel');
const exportStart = document.querySelector('#exportStart');
const exportStartTime = document.querySelector('#exportStartTime');
const exportEndTime = document.querySelector('#exportEndTime');
const exportRangeError = document.querySelector('#exportRangeError');
const subtitleExportError = document.querySelector('#subtitleExportError');
const exportResolution = document.querySelector('#exportResolution');
const exportCustomSize = document.querySelector('#exportCustomSize');
const exportWidth = document.querySelector('#exportWidth');
const exportHeight = document.querySelector('#exportHeight');
const exportFps = document.querySelector('#exportFps');
const exportCustomFpsLabel = document.querySelector('#exportCustomFpsLabel');
const exportCustomFps = document.querySelector('#exportCustomFps');
const exportFileName = document.querySelector('#exportFileName');
const exportOutputSize = document.querySelector('#exportOutputSize');
const exportSizeError = document.querySelector('#exportSizeError');
const exportProgress = document.querySelector('#exportProgress');
const exportProgressText = document.querySelector('#exportProgressText');
const exportProgressPercent = document.querySelector('#exportProgressPercent');
const exportProgressBar = document.querySelector('#exportProgressBar');

const DEFAULT_CANVAS_WIDTH = 1920;
const DEFAULT_CANVAS_HEIGHT = 1080;
const MIN_CANVAS_DIMENSION = 320;
const MAX_CANVAS_DIMENSION = 7680;

const example = `// Curva de Lissajous — ratio 7/9
const { width: canvasWidth, height: canvasHeight } = draw.canvas;
const centerX = canvasWidth / 2;
const centerY = canvasHeight / 2;
const radiusX = canvasWidth * 0.36;
const radiusY = canvasHeight * 0.28;
const frequencyX = 7;
const frequencyY = 9;

draw.background({ fill: "#F7F8F2" });

const title = draw.text("LISSAJOUS  ·  7 / 9", {
  x: centerX,
  y: canvasHeight * 0.12,
  fill: "#182321",
  fontSize: 30,
  anchor: "middle",
  opacity: 0
});

title.animate({
  opacity: 1,
  y: canvasHeight * 0.11,
  duration: 1200,
  easing: "easeOut"
});

const movingPoint = draw.dot({
  x: centerX,
  y: centerY,
  radius: 12,
  fill: "#F07D62",
  border: "#182321",
  borderWidth: 3,
  opacity: 0
});

movingPoint.addUpdater((shape, time) => {
  const t = time * Math.PI * 0.7;
  return {
    x: centerX + radiusX * Math.sin(frequencyX * t),
    y: centerY + radiusY * Math.sin(frequencyY * t)
  };
});

draw.trace(movingPoint, {
  border: "#4D9BC3",
  borderWidth: 4,
  opacity: 0.9
});

const subtitle = draw.text("x = sen(7t)   ·   y = sen(9t)", {
  x: centerX,
  y: canvasHeight * 0.86,
  fill: "#182321",
  fontSize: 20,
  anchor: "middle",
  opacity: 0
});

subtitle.animate({
  opacity: 1,
  duration: 900,
  delay: 1800,
  easing: "easeOut"
});

draw.wait(20000);`;

const scenes = [{ id: 1, name: 'escena', code: example, subtitles: [] }];
let activeSceneIndex = 0;
let nextSceneId = 2;
editor.value = scenes[activeSceneIndex].code;
let activeScene = null;
let syntaxErrorLine = null;

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlightCode(value) {
  const tokenPattern = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:const|let|var|new|return|true|false|null|undefined)\b|\b(?:draw|circle|dot|rect|line|polygon|polyline|arc|arrow|path|trace|axes|functionGraph|FunctionGraph|background|text|tex|group|animate|Create|AddAt|DrawLine|FillIn|CreateFillIn|WriteTex|Bezier|moveTo|shift|scaleTo|rotate|setColor|addUpdater)\b|\b\d+(?:\.\d+)?\b|\b(?:x|y|x1|y1|x2|y2|radius|borderRadius|width|height|fill|border|borderWidth|borderStyle|gridColor|majorGridColor|minorGridColor|axisColor|axisWidth|majorStep|minorStep|xMajorStep|yMajorStep|xMinorStep|yMinorStep|opacity|scale|rotation|duration|delay|easing|fontSize|anchor|points|startAngle|endAngle|xRange|yRange|samples|d|source|reveal|fillOpacity)\b/g;
  const highlightLine = line => escapeHtml(line).replace(tokenPattern, token => {
    if (token.startsWith('//') || token.startsWith('/*')) return `<span class="comment">${token}</span>`;
    if (token.startsWith('"') || token.startsWith("'")) {
      const color = token.match(/#[0-9a-fA-F]{3,6}\b/)?.[0];
      return color ? `<span class="string color-token" style="--token-color:${color}">${token}</span>` : `<span class="string">${token}</span>`;
    }
    if (/^\d/.test(token)) return `<span class="number">${token}</span>`;
    if (/^(const|let|var|new|return|true|false|null|undefined)$/.test(token)) return `<span class="keyword">${token}</span>`;
    if (/^(draw|circle|dot|rect|line|polygon|polyline|arc|arrow|path|trace|axes|functionGraph|FunctionGraph|background|text|tex|group|animate|Create|AddAt|DrawLine|FillIn|CreateFillIn|WriteTex|Bezier|moveTo|shift|scaleTo|rotate|setColor|addUpdater)$/.test(token)) return `<span class="function">${token}</span>`;
    return `<span class="property">${token}</span>`;
  });
  return value.split('\n').map((line, index) => `<span class="${index + 1 === syntaxErrorLine ? 'syntax-error-line' : ''}">${highlightLine(line) || ' '}</span>`).join('\n');
}

function syncEditorLayers() {
  codeHighlight.style.width = `${editor.clientWidth}px`;
  codeHighlight.style.height = `${editor.clientHeight}px`;
  lineNumbers.style.height = `${editor.clientHeight}px`;
  lineNumbers.scrollTop = editor.scrollTop;
  codeHighlight.scrollTop = editor.scrollTop;
  codeHighlight.scrollLeft = editor.scrollLeft;
}

function updateLineNumbers() {
  const count = editor.value.split('\n').length;
  lineNumbers.innerHTML = Array.from({ length: count }, (_, index) => `<span class="${index + 1 === syntaxErrorLine ? 'line-number-error' : ''}">${index + 1}</span>`).join('\n');
  codeHighlight.innerHTML = `${highlightCode(editor.value)}\n`;
  syncEditorLayers();
}

const codeHints = {
  canvas: ['draw.canvas', 'Dimensiones actuales del canvas en píxeles.', 'width, height'],
  circle: ['draw.circle(props)', 'Crea un círculo centrado en x, y.', 'x, y, radius, fill, border, borderWidth, borderStyle'],
  dot: ['draw.dot(props)', 'Crea un punto pequeño.', 'x, y, radius, fill, border, opacity'],
  rect: ['draw.rect(props)', 'Crea un rectángulo centrado. borderRadius controla las esquinas redondeadas (0 por defecto); radius sigue disponible como alias.', 'x, y, width, height, borderRadius, fill, border, borderWidth, borderStyle'],
  line: ['draw.line(props)', 'Crea una línea entre dos puntos del lienzo.', 'x1, y1, x2, y2, border, borderWidth, borderStyle'],
  polygon: ['draw.polygon(props)', 'Crea un polígono a partir de puntos [x, y].', 'points, fill, border, borderWidth, borderStyle'],
  polyline: ['draw.polyline(props)', 'Crea una línea abierta que conecta los puntos [x, y] en orden, sin cerrar el último con el primero.', 'points, border, borderWidth, borderStyle'],
  arc: ['draw.arc(props)', 'Crea un arco circular.', 'x, y, radius, startAngle, endAngle, border'],
  arrow: ['draw.arrow(props)', 'Crea una flecha entre dos puntos.', 'x1, y1, x2, y2, border, borderWidth'],
  path: ['draw.path(props)', 'Dibuja una trayectoria SVG personalizada.', 'd, fill, border, borderWidth, borderStyle'],
  trace: ['draw.trace(source, props)', 'Graba la posición de una figura y dibuja su trayectoria.', 'source, border, borderWidth, fill'],
  axes: ['draw.axes(props)', 'Crea un sistema de coordenadas matemáticas configurable.', 'x, y, width, height, xRange, yRange, xAxisAt, yAxisAt, xLabel, yLabel, showTickLabels, labelColor, labelFontSize, majorStep, minorStep, xMajorStep, yMajorStep, xMinorStep, yMinorStep, majorGridColor, majorGridWidth, minorGridColor, minorGridWidth, axisColor, axisWidth'],
  functionGraph: ['draw.functionGraph(fn, props)', 'Dibuja una función matemática.', 'fn, axes, xRange, yRange, samples'],
  FunctionGraph: ['draw.FunctionGraph(fn, props)', 'Dibuja una función matemática.', 'fn, axes, xRange, yRange, samples'],
  background: ['draw.background(props)', 'Crea el fondo de la escena detrás de las figuras.', 'fill y opacity; también acepta animate'],
  text: ['draw.text(value, props)', 'Crea texto en una posición del lienzo.', 'x, y, fill, fontSize, anchor, opacity'],
  tex: ['draw.tex(latex, props)', 'Renderiza una expresión LaTeX con MathJax.', 'latex, x, y, width, height'],
  group: ['draw.group(members)', 'Agrupa figuras para moverlas y animarlas juntas.', 'add, remove, animate, shift, setColor'],
  wait: ['draw.wait(milliseconds)', 'Mantiene viva la escena para reproducir updaters.', 'Duración en milisegundos'],
  animate: ['shape.animate(props)', 'Anima cambios de propiedades en secuencia.', 'duration, delay, easing y propiedades de la figura'],
  play: ['draw.play(effects, options)', 'Ejecuta efectos en paralelo y avanza la línea de tiempo.', 'duration, delay, easing'],
  Create: ['Create(shape)', 'Dibuja progresivamente el borde de una figura.', 'shape'],
  DrawLine: ['DrawLine(line)', 'Dibuja una línea o polilínea desde su primer punto hasta el último a velocidad constante por defecto. Úsalo con draw.play y duration.', 'line, polyline, duration, easing'],
  FillIn: ['FillIn(shape)', 'Revela progresivamente el relleno de una figura.', 'shape'],
  CreateFillIn: ['CreateFillIn(shape)', 'Dibuja el borde y revela el relleno simultáneamente.', 'shape'],
  AddAt: ['AddAt(shape, time)', 'Hace visible una figura a partir del tiempo indicado, en milisegundos.', 'shape, time'],
  WriteTex: ['WriteTex(formula)', 'Revela progresivamente una fórmula LaTeX de izquierda a derecha.', 'tex, duration, delay, easing'],
  Bezier: ['Bezier(x1, y1, x2, y2)', 'Crea una curva cúbica con la misma forma que CSS.', 'x1 y x2 entre 0 y 1; se usa en easing'],
  moveTo: ['shape.moveTo(x, y)', 'Mueve la figura inmediatamente a la posición indicada. En líneas y polilíneas, coloca allí el primer punto.', 'x, y'],
  shift: ['shape.shift(dx, dy)', 'Desplaza la figura inmediatamente desde su posición actual.', 'dx, dy'],
  scaleTo: ['shape.scaleTo(scale)', 'Cambia la escala de la figura inmediatamente.', '1 conserva el tamaño; 2 lo duplica; 0.5 lo reduce a la mitad'],
  rotate: ['shape.rotate(angle)', 'Gira la figura inmediatamente alrededor de su centro.', 'Ángulo en grados'],
  fill: ['fill', 'Color interior de la figura. Usa none para dejarla hueca.', 'Por defecto: none'],
  border: ['border', 'Color del borde de la figura.', 'Por defecto: none'],
  borderWidth: ['borderWidth', 'Ancho del borde en píxeles.', 'Por defecto: 0'],
  borderStyle: ['borderStyle', 'Estilo del borde.', 'solid, dashed o dotted'],
  opacity: ['opacity', 'Transparencia del objeto.', '1 es opaco; 0 es transparente'],
  duration: ['duration', 'Duración de la animación en milisegundos.', 'Por defecto: 700'],
  delay: ['delay', 'Espera antes de comenzar la animación.', 'Milisegundos'],
  easing: ['easing', 'Curva de velocidad de la animación.', 'linear, ease, easeIn, easeOut, easeInOut, bounce o Bezier(...)']
};

function getEditorTokenAt(event) {
  const rect = editor.getBoundingClientRect();
  const style = getComputedStyle(editor);
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = `${style.fontSize} ${style.fontFamily}`;
  const charWidth = measure.measureText('M').width || 7.2;
  const lineHeight = parseFloat(style.lineHeight) || 21.6;
  const paddingTop = parseFloat(style.paddingTop) || 0;
  const line = Math.floor((event.clientY - rect.top + editor.scrollTop - paddingTop) / lineHeight);
  const column = Math.floor((event.clientX - rect.left + editor.scrollLeft) / charWidth);
  const sourceLine = editor.value.split('\n')[line] || '';
  const tokenPattern = /#[0-9a-fA-F]{3,8}\b|[A-Za-z_][\w-]*/g;
  let match;
  while ((match = tokenPattern.exec(sourceLine))) {
    if (column >= match.index && column <= match.index + match[0].length) return match[0];
  }
  return null;
}

function hideCodeTooltip() { codeTooltip.hidden = true; }
function updateCodeTooltip(event) {
  const token = getEditorTokenAt(event);
  const hint = codeHints[token];
  if (!hint) return hideCodeTooltip();
  codeTooltip.innerHTML = `<strong>${hint[0]}</strong><p>${hint[1]}</p><small>${hint[2]}</small>`;
  const wrapRect = editor.parentElement.getBoundingClientRect();
  const left = Math.min(event.clientX - wrapRect.left + 14, wrapRect.width - codeTooltip.offsetWidth - 12);
  const top = Math.min(event.clientY - wrapRect.top + 18, wrapRect.height - codeTooltip.offsetHeight - 12);
  codeTooltip.style.left = `${Math.max(12, left)}px`;
  codeTooltip.style.top = `${Math.max(12, top)}px`;
  codeTooltip.hidden = false;
}

function normalizeCode(value) {
  const colorNames = 'transparent|black|silver|gray|white|maroon|red|purple|fuchsia|green|lime|olive|yellow|navy|blue|teal|aqua|orange|pink|brown|cyan|magenta';
  const colorValue = new RegExp(`(\\b(?:fill|border|gridColor|majorGridColor|minorGridColor|axisColor)\\s*:\\s*)(#[0-9a-fA-F]{3,8}|${colorNames}|none)(?![\\w-])`, 'gi');
  const curveValue = /((?:\beasing|\bborderStyle)\s*:\s*)(ease-in-out|ease-in|ease-out|linear|easeInOut|easeIn|easeOut|ease|bounce|solid|dashed|dotted)(?![\w-])/g;
  return value.replace(colorValue, '$1"$2"').replace(curveValue, '$1"$2"');
}

function currentScene() {
  return scenes[activeSceneIndex];
}

function getCanvasDimensions() {
  const viewBox = stage.viewBox.baseVal;
  return {
    width: viewBox.width || DEFAULT_CANVAS_WIDTH,
    height: viewBox.height || DEFAULT_CANVAS_HEIGHT
  };
}

function isValidCanvasDimensions(width, height) {
  return Number.isInteger(width) && Number.isInteger(height)
    && width >= MIN_CANVAS_DIMENSION && width <= MAX_CANVAS_DIMENSION
    && height >= MIN_CANVAS_DIMENSION && height <= MAX_CANVAS_DIMENSION;
}

function resizeStagePreview() {
  const { width, height } = getCanvasDimensions();
  const selectedScale = previewScaleSelect?.value || 'fit';
  const scale = selectedScale === 'fit'
    ? Math.min(stageViewport.clientWidth / width, stageViewport.clientHeight / height)
    : Number(selectedScale);
  if (!Number.isFinite(scale) || scale <= 0) return;
  stageCanvas.style.width = `${width * scale}px`;
  stageCanvas.style.height = `${height * scale}px`;
  stageScrollContent.style.width = `${Math.max(stageViewport.clientWidth, width * scale)}px`;
  stageScrollContent.style.height = `${Math.max(stageViewport.clientHeight, height * scale)}px`;
  if (selectedScale === 'fit') { stageViewport.scrollLeft = 0; stageViewport.scrollTop = 0; }
  updateSubtitlePreview();
}

function setCanvasDimensions(width, height, { renderScene = true } = {}) {
  if (!isValidCanvasDimensions(width, height)) throw new Error('Las dimensiones del canvas deben ser números enteros entre 320 y 7680.');
  canvasWidthInput.value = String(width);
  canvasHeightInput.value = String(height);
  stage.setAttribute('viewBox', `0 0 ${width} ${height}`);
  resizeStagePreview();
  resetCoordinateLabel();
  if (exportResolution.value === 'custom') syncCustomExportDimensions();
  updateExportOutputSize();
  if (renderScene) {
    cancelSpeechPlayback();
    startedSpeechCaptionIds.clear();
    if (activeScene?.running) activeScene.pause();
    setPlaybackUI(false);
    activeScene = null;
    activeScene = runScene();
  }
}

function normalizeSceneName(name) {
  return String(name || 'escena').replace(/\.(?:js|txt)$/i, '') || 'escena';
}

function safeFileName(name) {
  return normalizeSceneName(name).replace(/[\\/:*?"<>|]/g, '-');
}

function updateSceneChrome() {
  const scene = currentScene();
  sceneCount.textContent = scenes.length;
  sceneNameEditor.value = scene.name;
  sceneBreadcrumb.textContent = scene.name;
  sceneList.querySelectorAll('.scene-item').forEach((item, index) => {
    const itemScene = scenes[index];
    const select = item.querySelector('.scene-select');
    const label = item.querySelector('.scene-name-label');
    if (!itemScene || !select || !label) return;
    label.textContent = itemScene.name;
    select.title = itemScene.name;
    select.setAttribute('aria-label', `Abrir ${itemScene.name}`);
  });
}

function renderSceneList() {
  sceneList.innerHTML = scenes.map((scene, index) => `
    <div class="scene-item ${index === activeSceneIndex ? 'is-active' : ''}" data-scene-index="${index}">
      <button class="scene-select" type="button" title="${escapeHtml(scene.name).replace(/"/g, '&quot;')}" aria-label="Abrir ${escapeHtml(scene.name).replace(/"/g, '&quot;')}" aria-current="${index === activeSceneIndex ? 'page' : 'false'}">
        <span class="scene-icon">◇</span>
      </button>
      <span class="scene-name-label">${escapeHtml(scene.name)}</span>
    </div>`).join('');

  sceneList.querySelectorAll('.scene-item').forEach(item => {
    item.addEventListener('click', () => selectScene(Number(item.dataset.sceneIndex)));
  });
  updateSceneChrome();
}

function selectScene(index) {
  if (!scenes[index] || index === activeSceneIndex) return;
  scenes[activeSceneIndex].code = editor.value;
  cancelSpeechPlayback();
  startedSpeechCaptionIds.clear();
  if (activeScene?.running) activeScene.pause();
  setPlaybackUI(false);
  activeScene = null;
  activeSceneIndex = index;
  currentPlaybackTimeMs = 0;
  editor.value = currentScene().code;
  syntaxErrorLine = null;
  renderSceneList();
  renderSubtitleControls();
  updateLineNumbers();
  validateSyntax();
  activeScene = runScene();
  editor.focus();
}

