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
const timelineSubtitleMarkers = document.querySelector('#timelineSubtitleMarkers');
const playbackSpeedSelect = document.querySelector('#playbackSpeed');
const statusBar = document.querySelector('#statusBar');
const statusBarMessage = document.querySelector('#statusBarMessage');
const subtitleSidebar = document.querySelector('#subtitleSidebar');
const subtitleSidebarToggle = document.querySelector('#subtitleSidebarToggle');
const subtitleSidebarCollapse = document.querySelector('#subtitleSidebarCollapse');
const subtitleVoice = document.querySelector('#subtitleVoice');
const subtitleVoiceStatus = document.querySelector('#subtitleVoiceStatus');
const subtitleStatus = document.querySelector('#subtitleStatus');
const subtitleCount = document.querySelector('#subtitleCount');
const addSubtitleButton = document.querySelector('#addSubtitle');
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
const uploadCode = document.querySelector('#uploadCode');
const codeFile = document.querySelector('#codeFile');
const saveProject = document.querySelector('#saveProject');
const uploadProject = document.querySelector('#uploadProject');
const projectFile = document.querySelector('#projectFile');
const sidebarResizer = document.querySelector('#sidebarResizer');
const sceneList = document.querySelector('#sceneList');
const codeCollapse = document.querySelector('#codeCollapse');
const fileMenuButton = document.querySelector('#fileMenuButton');
const fileMenu = document.querySelector('#fileMenu');
const editMenuButton = document.querySelector('#editMenuButton');
const editMenu = document.querySelector('#editMenu');
const insertMenuButton = document.querySelector('#insertMenuButton');
const insertMenu = document.querySelector('#insertMenu');
const newCode = document.querySelector('#newCode');
const editorPanel = document.querySelector('.editor-panel');
const viewMenuButton = document.querySelector('#viewMenuButton');
const viewMenu = document.querySelector('#viewMenu');
const undoCode = document.querySelector('#undoCode');
const redoCode = document.querySelector('#redoCode');
const cutCode = document.querySelector('#cutCode');
const copyCode = document.querySelector('#copyCode');
const pasteCode = document.querySelector('#pasteCode');
const findCode = document.querySelector('#findCode');
const replaceCode = document.querySelector('#replaceCode');
const findReplacePanel = document.querySelector('#findReplacePanel');
const codeFindInput = document.querySelector('#codeFindInput');
const findResultCount = document.querySelector('#findResultCount');
const findPrevious = document.querySelector('#findPrevious');
const findNext = document.querySelector('#findNext');
const findClose = document.querySelector('#findClose');
const replaceRow = document.querySelector('#replaceRow');
const codeReplaceInput = document.querySelector('#codeReplaceInput');
const replaceCurrent = document.querySelector('#replaceCurrent');
const replaceAll = document.querySelector('#replaceAll');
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
let playbackRate = 1;
let nextSceneId = 2;
editor.value = scenes[activeSceneIndex].code;
let activeScene = null;
let syntaxErrorLine = null;

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function searchMatchPositions(value, query) {
  const normalizedQuery = query.toLowerCase();
  if (!normalizedQuery) return [];

  const source = value.toLowerCase();
  const matches = [];
  let index = source.indexOf(normalizedQuery);
  while (index >= 0) {
    matches.push(index);
    index = source.indexOf(normalizedQuery, index + normalizedQuery.length);
  }
  return matches;
}

function highlightSearchText(value, offset, matches, queryLength, activeMatchStart) {
  if (!queryLength || !matches.length) return escapeHtml(value);

  let html = '';
  let cursor = 0;
  let low = 0;
  let high = matches.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (matches[middle] + queryLength <= offset) low = middle + 1;
    else high = middle;
  }
  for (let index = low; index < matches.length; index += 1) {
    const matchStart = matches[index];
    if (matchStart >= offset + value.length) break;
    const start = Math.max(0, matchStart - offset);
    const end = Math.min(value.length, matchStart + queryLength - offset);
    if (end <= cursor || start >= value.length) continue;
    if (start > cursor) html += escapeHtml(value.slice(cursor, start));
    const segmentStart = Math.max(cursor, start);
    const currentClass = matchStart === activeMatchStart ? ' is-current' : '';
    html += `<mark class="search-match${currentClass}">${escapeHtml(value.slice(segmentStart, end))}</mark>`;
    cursor = end;
  }
  return html + escapeHtml(value.slice(cursor));
}

function getColorTokenForeground(color) {
  const hex = color.slice(1);
  const normalizedHex = hex.length === 3
    ? [...hex].map(channel => channel + channel).join('')
    : hex;
  const channels = [0, 2, 4].map(index => parseInt(normalizedHex.slice(index, index + 2), 16) / 255);
  const luminance = channels
    .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
    .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
  const blackContrast = (luminance + 0.05) / 0.05;
  const whiteContrast = 1.05 / (luminance + 0.05);
  return blackContrast >= whiteContrast ? '#000000' : '#ffffff';
}

function highlightCode(value, query, matches, activeMatchStart) {
  const tokenPattern = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:const|let|var|new|return|if|else|for|while|do|switch|case|break|continue|throw|try|catch|finally|function|class|extends|import|from|export|default|async|await|yield|typeof|instanceof|in|of|delete|void|this|super|true|false|null|undefined|NaN|Infinity)\b|\b(?:draw|circle|dot|rect|line|polygon|polyline|arc|arrow|path|trace|axes|functionGraph|FunctionGraph|background|text|tex|group|animate|Create|AddAt|DrawLine|FillIn|CreateFillIn|WriteTex|Bezier|moveTo|shift|scaleTo|rotate|setColor|addUpdater)\b|\b\d+(?:\.\d+)?\b|\b(?:x|y|x1|y1|x2|y2|radius|borderRadius|width|height|fill|border|borderWidth|borderStyle|gridColor|majorGridColor|minorGridColor|axisColor|axisWidth|majorStep|minorStep|xMajorStep|yMajorStep|xMinorStep|yMinorStep|opacity|scale|rotation|duration|delay|easing|fontSize|anchor|points|startAngle|endAngle|xRange|yRange|samples|d|source|reveal|fillOpacity)\b|(?:===|!==|=>|==|!=|<=|>=|&&|\|\||\?\?|\*\*|\+\+|--|\+=|-=|\*=|\/=|[+\-*\/%=<>!])/g;
  const highlightToken = (token, offset) => {
    const content = highlightSearchText(token, offset, matches, query.length, activeMatchStart);
    if (token.startsWith('//') || token.startsWith('/*')) return `<span class="comment">${content}</span>`;
    if (token.startsWith('"') || token.startsWith("'")) {
      const color = token.match(/#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/)?.[0];
      const foreground = color ? getColorTokenForeground(color) : '';
      return color
        ? `<span class="string color-token" style="--token-color:${color};--token-foreground:${foreground}">${content}</span>`
        : `<span class="string">${content}</span>`;
    }
    if (/^(?:===|!==|=>|==|!=|<=|>=|&&|\|\||\?\?|\*\*|\+\+|--|\+=|-=|\*=|\/=|[+\-*\/%=<>!])$/.test(token)) return `<span class="operator">${content}</span>`;
    if (/^\d/.test(token)) return `<span class="number">${content}</span>`;
    if (/^(true|false|null|undefined|NaN|Infinity)$/.test(token)) return `<span class="literal">${content}</span>`;
    if (/^(const|let|var)$/.test(token)) return `<span class="keyword">${content}</span>`;
    if (/^(new|return|if|else|for|while|do|switch|case|break|continue|throw|try|catch|finally|function|class|extends|import|from|export|default|async|await|yield|typeof|instanceof|in|of|delete|void|this|super)$/.test(token)) return `<span class="keyword-control">${content}</span>`;
    if (/^(draw|circle|dot|rect|line|polygon|polyline|arc|arrow|path|trace|axes|functionGraph|FunctionGraph|background|text|tex|group|animate|Create|AddAt|DrawLine|FillIn|CreateFillIn|WriteTex|Bezier|moveTo|shift|scaleTo|rotate|setColor|addUpdater)$/.test(token)) return `<span class="function">${content}</span>`;
    return `<span class="property">${content}</span>`;
  };
  const highlightLine = (line, offset) => {
    let html = '';
    let cursor = 0;
    tokenPattern.lastIndex = 0;
    let match;
    while ((match = tokenPattern.exec(line))) {
      html += highlightSearchText(line.slice(cursor, match.index), offset + cursor, matches, query.length, activeMatchStart);
      html += highlightToken(match[0], offset + match.index);
      cursor = tokenPattern.lastIndex;
    }
    return html + highlightSearchText(line.slice(cursor), offset + cursor, matches, query.length, activeMatchStart);
  };

  let offset = 0;
  return value.split('\n').map((line, index) => {
    const content = highlightLine(line, offset);
    offset += line.length + 1;
    return `<span class="${index + 1 === syntaxErrorLine ? 'syntax-error-line' : ''}">${content || ' '}</span>`;
  }).join('\n');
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
  const searchQuery = findReplacePanel.hidden ? '' : codeFindInput.value;
  const searchMatches = searchMatchPositions(editor.value, searchQuery);
  const activeMatchStart = searchMatches.includes(editor.selectionStart)
    && editor.selectionEnd === editor.selectionStart + searchQuery.length
    ? editor.selectionStart
    : -1;
  lineNumbers.innerHTML = Array.from({ length: count }, (_, index) => `<span class="${index + 1 === syntaxErrorLine ? 'line-number-error' : ''}">${index + 1}</span>`).join('\n');
  codeHighlight.innerHTML = `${highlightCode(editor.value, searchQuery, searchMatches, activeMatchStart)}\n`;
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
  sceneList.querySelectorAll('.scene-item').forEach((item, index) => {
    const itemScene = scenes[index];
    const select = item.querySelector('.scene-select');
    const deleteButton = item.querySelector('.scene-delete');
    const label = item.querySelector('.scene-name-label');
    if (!itemScene || !select || !deleteButton || !label) return;
    label.textContent = itemScene.name;
    select.title = `${itemScene.name} · doble clic para renombrar`;
    select.setAttribute('aria-label', `Abrir ${itemScene.name}; doble clic para renombrar`);
    item.classList.toggle('is-active', index === activeSceneIndex);
    select.setAttribute('aria-selected', String(index === activeSceneIndex));
    select.setAttribute('aria-current', index === activeSceneIndex ? 'page' : 'false');
    deleteButton.disabled = scenes.length <= 1;
    deleteButton.title = scenes.length <= 1 ? 'No se puede eliminar la única escena' : `Eliminar ${itemScene.name}`;
    deleteButton.setAttribute('aria-label', deleteButton.title);
  });
}

function saveEditorView(scene = currentScene()) {
  scene.editorView = {
    selectionStart: editor.selectionStart,
    selectionEnd: editor.selectionEnd,
    scrollTop: editor.scrollTop,
    scrollLeft: editor.scrollLeft
  };
}

function restoreEditorView(scene = currentScene()) {
  const view = scene.editorView || {};
  const selectionStart = Math.min(Number(view.selectionStart) || 0, editor.value.length);
  const savedSelectionEnd = Number(view.selectionEnd);
  const selectionEnd = Math.min(Number.isFinite(savedSelectionEnd) ? savedSelectionEnd : selectionStart, editor.value.length);
  editor.focus({ preventScroll: true });
  editor.setSelectionRange(selectionStart, selectionEnd);
  updateLineNumbers();
  editor.scrollTop = Number(view.scrollTop) || 0;
  editor.scrollLeft = Number(view.scrollLeft) || 0;
  syncEditorLayers();
}

function finishSceneRename(index, input, commit) {
  if (!input.isConnected || input.dataset.editing !== 'true') return;
  input.dataset.editing = 'false';
  if (commit && scenes[index]) scenes[index].name = normalizeSceneName(input.value);
  input.hidden = true;
  const select = input.parentElement.querySelector('.scene-select');
  select.hidden = false;
  updateSceneChrome();
  select.focus({ preventScroll: true });
}

function beginSceneRename(index, item) {
  const input = item.querySelector('.scene-name-input');
  const select = item.querySelector('.scene-select');
  if (!input || !select || !scenes[index]) return;
  input.value = scenes[index].name;
  input.dataset.editing = 'true';
  select.hidden = true;
  input.hidden = false;
  input.focus();
  input.select();
}

function renderSceneList() {
  sceneList.innerHTML = scenes.map((scene, index) => `
    <div class="scene-item ${index === activeSceneIndex ? 'is-active' : ''}" data-scene-index="${index}">
      <button class="scene-select" type="button" role="tab" title="${escapeHtml(scene.name).replace(/"/g, '&quot;')}" aria-label="Abrir ${escapeHtml(scene.name).replace(/"/g, '&quot;')}" aria-selected="${index === activeSceneIndex}" aria-current="${index === activeSceneIndex ? 'page' : 'false'}">
        <span class="scene-icon">◇</span>
        <span class="scene-name-label">${escapeHtml(scene.name)}</span>
      </button>
      <input class="scene-name-input" type="text" aria-label="Renombrar escena" hidden />
      <button class="scene-delete" type="button" aria-label="Eliminar escena">×</button>
    </div>`).join('');

  sceneList.querySelectorAll('.scene-item').forEach(item => {
    const index = Number(item.dataset.sceneIndex);
    const select = item.querySelector('.scene-select');
    const renameInput = item.querySelector('.scene-name-input');
    select.addEventListener('click', () => selectScene(index));
    select.addEventListener('dblclick', event => {
      event.preventDefault();
      beginSceneRename(index, item);
    });
    select.addEventListener('keydown', event => {
      if (event.key === 'F2') {
        event.preventDefault();
        beginSceneRename(index, item);
      }
    });
    renameInput.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        finishSceneRename(index, renameInput, true);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        finishSceneRename(index, renameInput, false);
      }
    });
    renameInput.addEventListener('blur', () => finishSceneRename(index, renameInput, true));
    item.querySelector('.scene-delete').addEventListener('click', () => deleteScene(index));
  });
  sceneList.querySelectorAll('.scene-name-input').forEach((input, index) => {
    input.value = scenes[index].name;
  });
  updateSceneChrome();
  sceneList.querySelector('.scene-item.is-active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function selectScene(index) {
  if (!scenes[index] || index === activeSceneIndex) return;
  scenes[activeSceneIndex].code = editor.value;
  saveEditorView(scenes[activeSceneIndex]);
  cancelSpeechPlayback();
  startedSpeechCaptionIds.clear();
  if (activeScene?.running) activeScene.pause();
  setPlaybackUI(false);
  activeScene = null;
  activeSceneIndex = index;
  currentPlaybackTimeMs = 0;
  editor.value = currentScene().code;
  syntaxErrorLine = null;
  updateSceneChrome();
  renderSubtitleControls();
  updateLineNumbers();
  validateSyntax();
  activeScene = runScene();
  restoreEditorView();
}

function deleteScene(index) {
  if (scenes.length <= 1 || !scenes[index]) return;

  scenes[activeSceneIndex].code = editor.value;
  saveEditorView(scenes[activeSceneIndex]);
  const deletingActiveScene = index === activeSceneIndex;
  if (deletingActiveScene) {
    cancelSpeechPlayback();
    startedSpeechCaptionIds.clear();
    if (activeScene?.running) activeScene.pause();
    setPlaybackUI(false);
    activeScene = null;
  }

  scenes.splice(index, 1);
  if (index < activeSceneIndex) activeSceneIndex -= 1;
  else if (deletingActiveScene) activeSceneIndex = Math.min(index, scenes.length - 1);

  renderSceneList();
  if (deletingActiveScene) {
    currentPlaybackTimeMs = 0;
    editor.value = currentScene().code;
    syntaxErrorLine = null;
    renderSubtitleControls();
    updateLineNumbers();
    validateSyntax();
    activeScene = runScene();
    restoreEditorView();
  }
  status.textContent = 'Escena eliminada';
}

sceneList.addEventListener('wheel', event => {
  const maxScroll = sceneList.scrollWidth - sceneList.clientWidth;
  if (maxScroll <= 0) return;
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (!delta) return;
  const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? sceneList.clientWidth : 1;
  const nextScrollLeft = Math.max(0, Math.min(maxScroll, sceneList.scrollLeft + delta * multiplier));
  if (nextScrollLeft === sceneList.scrollLeft) return;
  event.preventDefault();
  sceneList.scrollLeft = nextScrollLeft;
}, { passive: false });

