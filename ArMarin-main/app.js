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
const SUBTITLE_FONT_FAMILIES = [
  'system-ui, sans-serif',
  'Arial, sans-serif',
  'Georgia, serif',
  'Verdana, sans-serif',
  'Trebuchet MS, sans-serif',
  'Courier New, monospace'
];
const DEFAULT_SUBTITLE_STYLE = Object.freeze({
  backgroundColor: '#121b18',
  fontFamily: 'system-ui, sans-serif',
  fontSize: 42,
  textColor: '#ffffff'
});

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

const scenes = [{ id: 1, name: 'escena', code: '', subtitles: [] }];
let activeSceneIndex = 0;
let nextSceneId = 2;
editor.value = scenes[activeSceneIndex].code;
let activeScene = null;
let syntaxErrorLine = null;
let nextSubtitleId = 1;
let selectedSpeechVoiceURI = '';
let availableSpeechVoices = [];
let currentPlaybackTimeMs = 0;
let activeSpeechCaptionId = null;
let activeSpeechGeneration = 0;
let activeSpeechStartedAt = null;
let subtitleStyle = { ...DEFAULT_SUBTITLE_STYLE };
const startedSpeechCaptionIds = new Set();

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

function normalizeSubtitleStyle(value) {
  if (value == null) return { ...DEFAULT_SUBTITLE_STYLE };
  if (typeof value !== 'object' || Array.isArray(value)) throw new Error('El estilo de subtítulos del proyecto no es válido');
  const backgroundColor = String(value.backgroundColor ?? DEFAULT_SUBTITLE_STYLE.backgroundColor);
  const fontFamily = String(value.fontFamily ?? DEFAULT_SUBTITLE_STYLE.fontFamily);
  const fontSize = Number(value.fontSize ?? DEFAULT_SUBTITLE_STYLE.fontSize);
  const textColor = String(value.textColor ?? DEFAULT_SUBTITLE_STYLE.textColor);
  if (!/^#[0-9a-f]{6}$/i.test(backgroundColor)
    || !SUBTITLE_FONT_FAMILIES.includes(fontFamily)
    || !Number.isInteger(fontSize) || fontSize < 12 || fontSize > 128
    || !/^#[0-9a-f]{6}$/i.test(textColor)) {
    throw new Error('El estilo de subtítulos del proyecto no es válido');
  }
  return {
    backgroundColor: backgroundColor.toLowerCase(),
    fontFamily,
    fontSize,
    textColor: textColor.toLowerCase()
  };
}

function rgbaFromHex(color, alpha) {
  const channels = color.slice(1).match(/.{2}/g).map(channel => parseInt(channel, 16));
  return `rgba(${channels.join(', ')}, ${alpha})`;
}

function normalizeSubtitles(value) {
  if (value == null) return [];
  if (!Array.isArray(value)) throw new Error('La lista de subtítulos del proyecto no es válida');
  const ids = new Set();
  return value.map((subtitle, index) => {
    if (!subtitle || typeof subtitle !== 'object' || Array.isArray(subtitle)) throw new Error(`El subtítulo ${index + 1} no es válido`);
    const startMs = Number(subtitle.startMs ?? 0);
    const endMs = Number(subtitle.endMs ?? startMs + 2000);
    const speech = subtitle.speech === true;
    const measuredDurationMs = subtitle.measuredDurationMs == null ? null : Number(subtitle.measuredDurationMs);
    if (!Number.isFinite(startMs) || startMs < 0
      || !Number.isFinite(endMs) || endMs < startMs
      || (measuredDurationMs !== null && (!Number.isFinite(measuredDurationMs) || measuredDurationMs <= 0
        || !Number.isFinite(startMs + measuredDurationMs)))) {
      throw new Error(`El subtítulo ${index + 1} tiene tiempos no válidos`);
    }
    const id = String(subtitle.id || `subtitle-${index + 1}`);
    if (ids.has(id)) throw new Error(`El subtítulo ${index + 1} repite un identificador`);
    ids.add(id);
    return {
      id,
      text: String(subtitle.text || ''),
      startMs,
      endMs: Math.max(startMs + 100, endMs),
      speech,
      measuredDurationMs: speech ? measuredDurationMs : null,
      measuredVoiceURI: speech ? String(subtitle.measuredVoiceURI || '') : ''
    };
  });
}

function subtitleDurationMs(subtitle) {
  return subtitle.speech ? subtitle.measuredDurationMs : Math.max(0, subtitle.endMs - subtitle.startMs);
}

function subtitleEndMs(subtitle) {
  const duration = subtitleDurationMs(subtitle);
  return duration === null ? subtitle.startMs : subtitle.startMs + duration;
}

function estimateSpeechDurationMs(text) {
  const wordCount = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1500, 1000 + wordCount * 800);
}

function syncSceneDuration(scene = activeScene, includeSpeechEstimates = Boolean(scene?.running)) {
  if (!scene) return;
  const baseDuration = Number(scene.baseDuration ?? scene.duration) || 0;
  const subtitleDuration = currentScene().subtitles.reduce((duration, subtitle) => {
    if (subtitle.speech && subtitle.measuredDurationMs === null) {
      return Math.max(duration, includeSpeechEstimates ? subtitle.startMs + estimateSpeechDurationMs(subtitle.text) : subtitle.startMs);
    }
    return Math.max(duration, subtitleEndMs(subtitle));
  }, 0);
  scene.duration = Math.max(baseDuration, subtitleDuration);
}

function getSubtitleTimelineDuration(scene = activeScene) {
  const sceneDuration = scene?.duration || 0;
  const subtitleDuration = currentScene().subtitles.reduce((duration, subtitle) => Math.max(duration, subtitleEndMs(subtitle)), 0);
  return Math.max(1000, sceneDuration, subtitleDuration);
}

function formatSubtitleTime(milliseconds) {
  return (Math.max(0, milliseconds) / 1000).toFixed(2);
}

function applySubtitleStylePreview() {
  const canvasWidth = getCanvasDimensions().width;
  const previewScale = canvasWidth > 0 ? stageCanvas.getBoundingClientRect().width / canvasWidth : 0;
  subtitlePreviewText.style.backgroundColor = rgbaFromHex(subtitleStyle.backgroundColor, 0.82);
  subtitlePreviewText.style.color = subtitleStyle.textColor;
  subtitlePreviewText.style.fontFamily = subtitleStyle.fontFamily;
  subtitlePreviewText.style.fontSize = `${subtitleStyle.fontSize * (previewScale || 1)}px`;
}

function renderSubtitleStyleControls() {
  subtitleBackgroundColorInput.value = subtitleStyle.backgroundColor;
  subtitleFontFamilyInput.value = subtitleStyle.fontFamily;
  subtitleFontSizeInput.value = String(subtitleStyle.fontSize);
  subtitleTextColorInput.value = subtitleStyle.textColor;
  applySubtitleStylePreview();
}

function splitSubtitleWord(word, context, maxWidth) {
  const graphemes = typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(word), item => item.segment)
    : Array.from(word);
  const parts = [];
  let part = '';
  graphemes.forEach(grapheme => {
    const candidate = part + grapheme;
    if (part && context.measureText(candidate).width > maxWidth) {
      parts.push(part);
      part = grapheme;
    } else {
      part = candidate;
    }
  });
  if (part) parts.push(part);
  return parts;
}

function getSubtitleLines(text, context, maxWidth) {
  const lines = [];
  String(text || '').split(/\r?\n/).forEach(paragraph => {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return;
    let line = '';
    words.forEach(word => {
      const candidate = line ? `${line} ${word}` : word;
      if (context.measureText(candidate).width <= maxWidth) {
        line = candidate;
        return;
      }
      if (line) lines.push(line);
      const parts = splitSubtitleWord(word, context, maxWidth);
      lines.push(...parts.slice(0, -1));
      line = parts[parts.length - 1] || '';
    });
    if (line) lines.push(line);
  });
  return lines;
}

function getSubtitlePage(subtitle, time, context, maxWidth) {
  const lines = getSubtitleLines(subtitle.text, context, maxWidth);
  if (lines.length <= 1) return lines[0] || '';
  const pages = lines.map(line => ({
    text: line,
    weight: Math.max(1, line.replace(/\s/g, '').length)
  }));
  const duration = subtitleDurationMs(subtitle) ?? estimateSpeechDurationMs(subtitle.text);
  const totalWeight = pages.reduce((total, page) => total + page.weight, 0);
  const elapsed = Math.max(0, time - subtitle.startMs);
  const targetWeight = Math.min(totalWeight - Number.EPSILON, elapsed / Math.max(1, duration) * totalWeight);
  let accumulatedWeight = 0;
  for (const page of pages) {
    accumulatedWeight += page.weight;
    if (targetWeight < accumulatedWeight) return page.text;
  }
  return pages[pages.length - 1].text;
}

function updateSubtitlePreview(time = currentPlaybackTimeMs) {
  applySubtitleStylePreview();
  const subtitles = currentScene().subtitles;
  const activeSpeech = activeSpeechCaptionId
    ? subtitles.find(subtitle => subtitle.id === activeSpeechCaptionId)
    : null;
  const caption = activeSpeech?.text
    ? activeSpeech
    : subtitles
      .filter(subtitle => subtitle.text.trim() && time >= subtitle.startMs && time < subtitleEndMs(subtitle))
      .sort((a, b) => b.startMs - a.startMs)[0];
  subtitlePreview.hidden = !caption;
  if (!caption) {
    subtitlePreviewText.textContent = '';
    return;
  }
  const canvasWidth = getCanvasDimensions().width;
  subtitleLayoutContext.font = `600 ${subtitleStyle.fontSize}px ${subtitleStyle.fontFamily}`;
  subtitlePreviewText.textContent = getSubtitlePage(caption, time, subtitleLayoutContext, canvasWidth * 0.86);
}

function updateSubtitlePlayhead(time = currentPlaybackTimeMs, durationOverride = null) {
  const duration = durationOverride === null ? getSubtitleTimelineDuration() : Math.max(1000, durationOverride);
  subtitleTimelinePlayhead.style.left = `${Math.max(0, Math.min(100, time / duration * 100))}%`;
  subtitleTimelineDuration.textContent = formatTime(duration);
}

function updateSubtitlePlaybackTime(time, duration = null) {
  currentPlaybackTimeMs = Math.max(0, Number(time) || 0);
  updateSubtitlePreview(currentPlaybackTimeMs);
  updateSubtitlePlayhead(currentPlaybackTimeMs, duration);
  if (!activeScene?.running) return;
  const dueCaptions = currentScene().subtitles
    .filter(subtitle => subtitle.speech && subtitle.text.trim() && currentPlaybackTimeMs >= subtitle.startMs
      && !startedSpeechCaptionIds.has(subtitle.id)
      && (subtitle.measuredDurationMs === null || currentPlaybackTimeMs < subtitleEndMs(subtitle)))
    .sort((a, b) => a.startMs - b.startMs);
  if (dueCaptions.length) {
    const caption = dueCaptions[0];
    startedSpeechCaptionIds.add(caption.id);
    playSpeechSubtitle(caption);
  }
}

function normalizeSpeechElapsedDurationMs(elapsedTime, wallDurationMs) {
  const elapsed = Number(elapsedTime);
  const candidates = [elapsed * 1000, elapsed].filter(value => Number.isFinite(value) && value > 0);
  if (!candidates.length) return Number.isFinite(wallDurationMs) && wallDurationMs > 0 ? wallDurationMs : 0;
  if (!Number.isFinite(wallDurationMs) || wallDurationMs <= 0) return candidates[0];
  return candidates.reduce((closest, candidate) =>
    Math.abs(candidate - wallDurationMs) < Math.abs(closest - wallDurationMs) ? candidate : closest
  );
}

function playSpeechSubtitle(subtitle) {
  const synthesis = window.speechSynthesis;
  if (!synthesis || typeof SpeechSynthesisUtterance !== 'function') {
    subtitleStatus.textContent = 'Este navegador no admite SpeechSynthesis.';
    return;
  }
  const voice = availableSpeechVoices.find(item => speechVoiceKey(item) === subtitleVoice.value);
  if (!voice) {
    subtitleStatus.textContent = 'Selecciona una voz disponible antes de reproducir Speech.';
    return;
  }
  if (synthesis.speaking || synthesis.pending) {
    subtitleStatus.textContent = 'Las voces se solapan; mueve la marca para separarlas.';
    return;
  }

  const utterance = new SpeechSynthesisUtterance(subtitle.text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  const generation = ++activeSpeechGeneration;
  activeSpeechCaptionId = subtitle.id;
  activeSpeechStartedAt = null;
  utterance.onstart = () => {
    if (generation !== activeSpeechGeneration) return;
    activeSpeechStartedAt = performance.now();
    updateSubtitlePreview(currentPlaybackTimeMs);
  };
  utterance.onend = event => {
    if (generation !== activeSpeechGeneration) return;
    const wallDuration = activeSpeechStartedAt === null ? 0 : performance.now() - activeSpeechStartedAt;
    const measuredDuration = normalizeSpeechElapsedDurationMs(event.elapsedTime, wallDuration);
    activeSpeechCaptionId = null;
    activeSpeechStartedAt = null;
    if (measuredDuration > 0) {
      subtitle.measuredDurationMs = measuredDuration;
      subtitle.endMs = subtitle.startMs + measuredDuration;
      subtitle.measuredVoiceURI = speechVoiceKey(voice);
      syncSceneDuration();
      renderSubtitleEditor();
      renderSubtitleTimeline();
      updateSubtitlePreview(currentPlaybackTimeMs);
      updateSubtitlePlayhead();
      subtitleStatus.textContent = `Duración medida: ${formatSubtitleTime(measuredDuration)} s.`;
    }
    updateSubtitlePreview(currentPlaybackTimeMs);
  };
  utterance.onerror = event => {
    if (generation !== activeSpeechGeneration || event.error === 'canceled' || event.error === 'interrupted') return;
    activeSpeechCaptionId = null;
    activeSpeechStartedAt = null;
    subtitleStatus.textContent = `No se pudo reproducir la voz: ${event.error || 'error del sintetizador'}.`;
    renderSubtitleEditor();
    updateSubtitlePreview(currentPlaybackTimeMs);
  };

  try {
    synthesis.speak(utterance);
    updateSubtitlePreview(currentPlaybackTimeMs);
  } catch (error) {
    activeSpeechCaptionId = null;
    activeSpeechStartedAt = null;
    subtitleStatus.textContent = `No se pudo iniciar Speech: ${error.message}`;
  }
}

function cancelSpeechPlayback() {
  const hadActiveSpeech = activeSpeechCaptionId !== null;
  activeSpeechGeneration += 1;
  activeSpeechCaptionId = null;
  activeSpeechStartedAt = null;
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  if (hadActiveSpeech) renderSubtitleEditor();
  updateSubtitlePreview(currentPlaybackTimeMs);
}

function renderSubtitleEditor() {
  const subtitles = currentScene().subtitles;
  subtitleCount.textContent = String(subtitles.length);
  subtitleList.replaceChildren();
  if (!subtitles.length) {
    const empty = document.createElement('p');
    empty.className = 'subtitle-empty';
    empty.textContent = 'Aún no hay subtítulos. Añade uno en el cabezal o haz clic en la línea de tiempo.';
    subtitleList.appendChild(empty);
    return;
  }

  subtitles.forEach((subtitle, index) => {
    const card = document.createElement('article');
    card.className = `subtitle-card${activeSpeechCaptionId === subtitle.id || (currentPlaybackTimeMs >= subtitle.startMs && currentPlaybackTimeMs < subtitleEndMs(subtitle)) ? ' is-active' : ''}`;
    card.dataset.subtitleId = subtitle.id;

    const heading = document.createElement('div');
    heading.className = 'subtitle-card-head';
    const number = document.createElement('span');
    number.textContent = `Subtítulo ${index + 1}`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.dataset.action = 'remove';
    remove.textContent = 'Eliminar';
    remove.setAttribute('aria-label', `Eliminar subtítulo ${index + 1}`);
    heading.append(number, remove);

    const text = document.createElement('textarea');
    text.dataset.field = 'text';
    text.placeholder = 'Escribe el subtítulo';
    text.setAttribute('aria-label', `Texto del subtítulo ${index + 1}`);
    text.value = subtitle.text;

    const speechLabel = document.createElement('label');
    speechLabel.className = 'subtitle-speech-toggle';
    const speech = document.createElement('input');
    speech.type = 'checkbox';
    speech.dataset.field = 'speech';
    speech.checked = subtitle.speech;
    const speechText = document.createElement('span');
    speechText.textContent = 'Speech';
    speechLabel.append(speech, speechText);

    const times = document.createElement('div');
    times.className = 'subtitle-time-fields';
    const startLabel = document.createElement('label');
    startLabel.textContent = 'Inicio (s)';
    const start = document.createElement('input');
    start.type = 'number';
    start.min = '0';
    start.step = '0.01';
    start.dataset.field = 'start';
    start.value = formatSubtitleTime(subtitle.startMs);
    startLabel.appendChild(start);
    times.appendChild(startLabel);

    if (!subtitle.speech) {
      const endLabel = document.createElement('label');
      endLabel.textContent = 'Fin (s)';
      const end = document.createElement('input');
      end.type = 'number';
      end.min = formatSubtitleTime(subtitle.startMs + 100);
      end.step = '0.01';
      end.dataset.field = 'end';
      end.value = formatSubtitleTime(subtitle.endMs);
      endLabel.appendChild(end);
      times.appendChild(endLabel);
    }

    const durationStatus = document.createElement('p');
    durationStatus.className = 'subtitle-duration-status';
    if (subtitle.speech) {
      durationStatus.textContent = subtitle.measuredDurationMs === null
        ? 'Duración sin medir; escucha la frase para habilitar la exportación.'
        : `Duración hablada: ${formatSubtitleTime(subtitle.measuredDurationMs)} s`;
    } else {
      durationStatus.textContent = 'Arrastra la marca para mover este tramo.';
    }

    const actions = document.createElement('div');
    actions.className = 'subtitle-card-actions';
    const test = document.createElement('button');
    test.type = 'button';
    test.dataset.action = 'preview';
    test.textContent = '▶ Probar voz';
    test.disabled = !subtitle.speech || !availableSpeechVoices.length || !subtitle.text.trim();
    const placement = document.createElement('span');
    placement.textContent = formatSubtitleTime(subtitle.startMs) + ' s';
    actions.append(test, placement);

    card.append(heading, text, speechLabel, times, durationStatus, actions);
    subtitleList.appendChild(card);
  });
}

function renderSubtitleTimeline(scene = activeScene) {
  const subtitles = currentScene().subtitles;
  const duration = getSubtitleTimelineDuration(scene);
  subtitleTimelineMarkers.replaceChildren();
  subtitleTimelineDuration.textContent = formatTime(duration);
  subtitles.forEach((subtitle, index) => {
    const marker = document.createElement('button');
    marker.type = 'button';
    marker.className = `subtitle-marker${subtitle.speech ? ' has-speech' : ''}${subtitle.speech && subtitle.measuredDurationMs === null ? ' is-unmeasured' : ''}`;
    marker.dataset.subtitleId = subtitle.id;
    marker.style.left = `${Math.max(0, Math.min(99, subtitle.startMs / duration * 100))}%`;
    const visibleDuration = subtitleDurationMs(subtitle) || (subtitle.speech ? 0 : 100);
    marker.style.width = subtitle.speech && subtitle.measuredDurationMs === null
      ? '4px'
      : `${Math.max(1.5, Math.min(100, visibleDuration / duration * 100))}%`;
    marker.title = `${index + 1}. ${subtitle.text || 'Subtítulo sin texto'} · ${formatSubtitleTime(subtitle.startMs)} s`;
    marker.setAttribute('aria-label', `Mover inicio del subtítulo ${index + 1}`);
    subtitleTimelineMarkers.appendChild(marker);
  });
  updateSubtitlePlayhead(currentPlaybackTimeMs, duration);
}

function renderSubtitleControls(scene = activeScene) {
  renderSubtitleEditor();
  renderSubtitleTimeline(scene);
  updateSubtitlePreview();
}

function speechVoiceKey(voice) {
  return voice.voiceURI || `${voice.name}-${voice.lang}`;
}

function refreshSpeechVoices() {
  const synthesis = window.speechSynthesis;
  availableSpeechVoices = synthesis && typeof synthesis.getVoices === 'function' ? synthesis.getVoices() : [];
  subtitleVoice.replaceChildren();
  if (!synthesis || typeof SpeechSynthesisUtterance !== 'function') {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'SpeechSynthesis no disponible';
    subtitleVoice.appendChild(option);
    subtitleVoice.disabled = true;
    subtitleVoiceStatus.textContent = 'Este navegador no admite voces SpeechSynthesis.';
    renderSubtitleEditor();
    return;
  }
  if (!availableSpeechVoices.length) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'No hay voces disponibles';
    subtitleVoice.appendChild(option);
    subtitleVoice.disabled = true;
    subtitleVoiceStatus.textContent = 'El navegador todavía no ofrece voces disponibles.';
    renderSubtitleEditor();
    return;
  }

  availableSpeechVoices.forEach(voice => {
    const option = document.createElement('option');
    option.value = speechVoiceKey(voice);
    option.textContent = `${voice.name} (${voice.lang})${voice.default ? ' · predeterminada' : ''}`;
    subtitleVoice.appendChild(option);
  });
  const preferred = availableSpeechVoices.find(voice => speechVoiceKey(voice) === selectedSpeechVoiceURI);
  const defaultVoice = availableSpeechVoices.find(voice => voice.default) || availableSpeechVoices[0];
  if (!preferred) selectedSpeechVoiceURI = speechVoiceKey(defaultVoice);
  subtitleVoice.value = selectedSpeechVoiceURI;
  subtitleVoice.disabled = false;
  subtitleVoiceStatus.textContent = `${availableSpeechVoices.length} voz${availableSpeechVoices.length === 1 ? '' : 'es'} disponible${availableSpeechVoices.length === 1 ? '' : 's'} en este dispositivo.`;
  renderSubtitleEditor();
}

function createSubtitle(startMs = currentPlaybackTimeMs) {
  const parsedStart = Number(startMs);
  const start = Number.isFinite(parsedStart) ? Math.max(0, parsedStart) : Math.max(0, currentPlaybackTimeMs);
  const subtitle = {
    id: `subtitle-${nextSubtitleId++}`,
    text: '',
    startMs: start,
    endMs: start + 2000,
    speech: false,
    measuredDurationMs: null,
    measuredVoiceURI: ''
  };
  currentScene().subtitles.push(subtitle);
  syncSceneDuration();
  renderSubtitleControls();
  const textInput = subtitleList.querySelector(`[data-subtitle-id="${subtitle.id}"] textarea`);
  if (textInput) textInput.focus();
}

function setSubtitleStart(subtitle, startMs, moveWholeRange = true) {
  const parsedStart = Number(startMs);
  if (!Number.isFinite(parsedStart)) return;
  const nextStart = Math.max(0, parsedStart);
  const delta = nextStart - subtitle.startMs;
  subtitle.startMs = nextStart;
  if (subtitle.speech && subtitle.measuredDurationMs !== null) {
    subtitle.endMs = subtitle.startMs + subtitle.measuredDurationMs;
  } else if (subtitle.speech) {
    subtitle.endMs = subtitle.startMs + 2000;
  } else if (!subtitle.speech && moveWholeRange) {
    subtitle.endMs = Math.max(subtitle.startMs + 100, subtitle.endMs + delta);
  }
  syncSceneDuration();
  renderSubtitleTimeline();
  updateSubtitlePreview();
  const card = subtitleList.querySelector(`[data-subtitle-id="${subtitle.id}"]`);
  if (card) {
    const startInput = card.querySelector('[data-field="start"]');
    const endInput = card.querySelector('[data-field="end"]');
    const placement = card.querySelector('.subtitle-card-actions span');
    if (startInput) startInput.value = formatSubtitleTime(subtitle.startMs);
    if (endInput) {
      endInput.min = formatSubtitleTime(subtitle.startMs + 0.1);
      endInput.value = formatSubtitleTime(subtitle.endMs);
    }
    if (placement) placement.textContent = `${formatSubtitleTime(subtitle.startMs)} s`;
  }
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

function makeDraw(scene) {
  const shapeProps = (type, defaults, props = {}) => {
    return { ...defaults, ...props };
  };
  const base = { fill: 'none', border: 'none', borderWidth: 0, borderStyle: 'solid', scale: 1, rotation: 0, opacity: 1 };
  const axes = (props = {}) => {
    const shape = scene.add('axes', { x: scene.width / 2, y: scene.height / 2, width: scene.width * .78, height: scene.height * .72, xRange: [-5, 5], yRange: [-3, 3], ...base, border: '#182321', borderWidth: 2, ...props });
    shape.toCanvas = (x, y) => ({ x: shape.props.x - shape.props.width / 2 + ((x - shape.props.xRange[0]) / (shape.props.xRange[1] - shape.props.xRange[0])) * shape.props.width, y: shape.props.y + shape.props.height / 2 - ((y - shape.props.yRange[0]) / (shape.props.yRange[1] - shape.props.yRange[0])) * shape.props.height });
    return shape;
  };
  return {
    canvas: Object.freeze({ width: scene.width, height: scene.height }),
    circle: (props = {}) => scene.add('circle', shapeProps('circle', { x: 0, y: 0, radius: 20, ...base }, props)),
    dot: (props = {}) => scene.add('dot', shapeProps('dot', { x: 0, y: 0, radius: 5, ...base, fill: '#182321' }, props)),
    rect: (props = {}) => scene.add('rect', shapeProps('rect', { x: 0, y: 0, width: 100, height: 80, radius: 0, ...base }, props)),
    line: (props = {}) => scene.add('line', shapeProps('line', { x1: 0, y1: 0, x2: 100, y2: 100, ...base }, props)),
    arrow: (props = {}) => scene.add('arrow', shapeProps('arrow', { x1: 0, y1: 0, x2: 100, y2: 100, ...base, border: '#182321', borderWidth: 3 }, props)),
    polygon: (props = {}) => scene.add('polygon', shapeProps('polygon', { points: [], ...base }, props)),
    polyline: (props = {}) => scene.add('polyline', shapeProps('polyline', { points: [], ...base }, props)),
    arc: (props = {}) => scene.add('arc', shapeProps('arc', { x: 0, y: 0, radius: 50, startAngle: 0, endAngle: 90, ...base, border: '#182321', borderWidth: 3 }, props)),
    path: (props = {}) => scene.add('path', { d: '', ...base, ...props }),
    Path: (props = {}) => scene.add('path', { d: '', ...base, ...props }),
    trace: (source, props = {}) => scene.add('trace', { source, d: '', ...base, fill: 'none', border: '#F07D62', borderWidth: 2, ...props }),
    axes,
    functionGraph: (fn, props = {}) => scene.add('functionGraph', shapeProps('functionGraph', { fn, samples: 160, ...base, border: '#F07D62', borderWidth: 3 }, props)),
    FunctionGraph: (fn, props = {}) => scene.add('functionGraph', shapeProps('functionGraph', { fn, samples: 160, ...base, border: '#F07D62', borderWidth: 3 }, props)),
    background: (props = {}) => scene.add('background', { fill: '#F7F8F2', border: 'none', borderWidth: 0, borderStyle: 'solid', opacity: 1, ...props }),
    group: members => scene.group(members),
    play: (effects, options = {}) => playEffects(scene, effects, options),
    wait: (duration = 1000) => { scene.duration = Math.max(scene.duration, Math.max(1, Number(duration))); return scene; },
    text: (value, props = {}) => scene.add('text', { text: value, x: 0, y: 0, fill: 'none', fontSize: 20, anchor: 'start', opacity: 1, ...props }),
    tex: (latex, props = {}) => scene.add('tex', { latex, x: 0, y: 0, width: 220, height: 60, opacity: 1, ...props })
  };
}

function Create(shape) {
  return { type: 'create', shape };
}

function AddAt(shape, time) {
  if (!shape?.scene || !shape.initialProps) throw new Error('AddAt requiere una figura creada con draw.');
  const at = Number(time);
  if (!Number.isFinite(at) || at < 0) throw new Error('El tiempo de AddAt debe ser un número no negativo en milisegundos.');
  shape.visibilityAt = at;
  shape.initialProps = { ...shape.initialProps, visible: false };
  shape.currentProps = { ...shape.currentProps, visible: at === 0 };
  shape.props = { ...shape.props, visible: true };
  shape.scene.duration = Math.max(shape.scene.duration, at);
  shape.render(shape.currentProps);
  return shape;
}

function DrawLine(shape) {
  if (shape?.type !== 'line' && shape?.type !== 'polyline') throw new Error('DrawLine requiere una línea creada con draw.line() o draw.polyline().');
  return { type: 'drawLine', shape };
}

function FillIn(shape) {
  return { type: 'fillIn', shape };
}

function CreateFillIn(shape) {
  return { type: 'createFillIn', shape };
}

function WriteTex(shape) {
  if (shape?.type !== 'tex') throw new Error('WriteTex requiere una expresión creada con draw.tex().');
  return { type: 'writeTex', shape };
}

function prepareEffectShape(shape, initialChanges) {
  const initialProps = { ...shape.props, ...initialChanges };
  shape.props = { ...shape.props, ...initialChanges };
  shape.initialProps = { ...shape.initialProps, ...initialChanges };
  shape.currentProps = { ...shape.currentProps, ...initialChanges };
  shape.render(shape.currentProps);
  return initialProps;
}

function scheduleEffect(scene, effect, start, duration, easing) {
  const shape = effect.shape;
  if (!shape?.scene || shape.scene !== scene) throw new Error('El efecto debe recibir una figura de la escena actual.');
  const base = { ...shape.props };
  if (effect.type === 'create' || effect.type === 'drawLine') {
    const from = prepareEffectShape(shape, { reveal: 0, fillOpacity: 0 });
    const to = { ...from, reveal: 1 };
    shape.props = { ...to };
    return scene.addAnimation(shape, from, to, start, duration, easing);
  }
  if (effect.type === 'fillIn') {
    const from = prepareEffectShape(shape, { fillReveal: 0, fillOpacity: 1 });
    const to = { ...from, fillReveal: 1 };
    shape.props = { ...to };
    return scene.addAnimation(shape, from, to, start, duration, easing);
  }
  if (effect.type === 'createFillIn') {
    const from = prepareEffectShape(shape, { reveal: 0, fillReveal: 0, fillOpacity: 1 });
    const to = { ...from, reveal: 1, fillReveal: 1 };
    shape.props = { ...to };
    return scene.addAnimation(shape, from, to, start, duration, easing);
  }
  if (effect.type === 'writeTex') {
    const from = prepareEffectShape(shape, { writeProgress: 0 });
    const to = { ...from, writeProgress: 1 };
    shape.props = { ...to };
    return scene.addAnimation(shape, from, to, start, duration, easing);
  }
  shape.props = { ...base };
  return start;
}

function scheduleSimultaneousEffects(scene, effects, start, duration, easing) {
  const byShape = new Map();
  effects.forEach(effect => {
    if (!effect?.shape) return;
    const group = byShape.get(effect.shape) || [];
    group.push(effect);
    byShape.set(effect.shape, group);
  });
  let end = start;
  byShape.forEach((group, shape) => {
    const types = new Set(group.map(effect => effect.type));
    if (types.has('createFillIn') || types.has('writeTex') || types.size < 2) {
      group.forEach(effect => { end = Math.max(end, scheduleEffect(scene, effect, start, duration, easing)); });
      return;
    }
    const from = prepareEffectShape(shape, {
      ...(types.has('create') ? { reveal: 0 } : {}),
      ...(types.has('fillIn') ? { fillReveal: 0, fillOpacity: 1 } : {})
    });
    const to = {
      ...from,
      ...(types.has('create') ? { reveal: 1 } : {}),
      ...(types.has('fillIn') ? { fillReveal: 1 } : {})
    };
    shape.props = { ...to };
    end = Math.max(end, scene.addAnimation(shape, from, to, start, duration, easing));
  });
  return end;
}

function playEffects(scene, effects, options = {}) {
  const list = Array.isArray(effects) ? effects : [effects];
  const duration = Math.max(1, Number(options.duration || 700));
  const delay = Math.max(0, Number(options.delay || 0));
  const easingNames = {
    linear: t => t,
    ease: Bezier(.25, .1, .25, 1),
    easeIn: Bezier(.42, 0, 1, 1),
    easeOut: Bezier(0, 0, .58, 1),
    easeInOut: Bezier(.42, 0, .58, 1)
  };
  const defaultEasing = list.some(effect => effect?.type === 'drawLine') ? easingNames.linear : easingNames.easeOut;
  const easing = typeof options.easing === 'function' ? options.easing : easingNames[options.easing] || defaultEasing;
  const start = scene.timelineCursor + delay;
  const end = scheduleSimultaneousEffects(scene, list, start, duration, easing);
  scene.timelineCursor = Math.max(scene.timelineCursor, end);
  return scene;
}

function validateSyntax() {
  try {
    new Function('draw', 'Bezier', 'Create', 'AddAt', 'DrawLine', 'FillIn', 'CreateFillIn', 'WriteTex', normalizeCode(editor.value));
    syntaxErrorLine = null;
    syntaxStatus.textContent = 'Sin errores';
    syntaxStatus.classList.remove('has-error');
    return true;
  } catch (error) {
    const lineMatch = String(error.stack || '').match(/<anonymous>:(\d+):\d+/);
    const tokenMatch = String(error.message || '').match(/Unexpected (?:identifier|token|number|string) ['"]([^'"]+)['"]/);
    const tokenIndex = tokenMatch ? editor.value.indexOf(tokenMatch[1]) : -1;
    const line = error.lineNumber || (lineMatch ? lineMatch[1] : tokenIndex >= 0 ? editor.value.slice(0, tokenIndex).split('\n').length : /end of input/i.test(error.message) ? editor.value.split('\n').length : 1);
    syntaxErrorLine = Number(line);
    syntaxStatus.textContent = line ? `Línea ${line}: ${error.message}` : error.message;
    syntaxStatus.classList.add('has-error');
    return false;
  }
}

function runScene() {
  const scene = new AnimationScene(stage);
  const draw = makeDraw(scene);
  scene.reset();
  try {
    if (!validateSyntax()) { updateLineNumbers(); return null; }
    new Function('draw', 'Bezier', 'Create', 'AddAt', 'DrawLine', 'FillIn', 'CreateFillIn', 'WriteTex', normalizeCode(editor.value))(draw, Bezier, Create, AddAt, DrawLine, FillIn, CreateFillIn, WriteTex);
    scene.baseDuration = scene.duration;
    syncSceneDuration(scene);
    renderSubtitleTimeline(scene);
    updateTimeline(0, 0, scene.duration);
    status.textContent = scene.duration ? 'Escena lista' : 'Añade una animación';
    return scene;
  } catch (error) {
    status.textContent = `Error: ${error.message}`;
    return null;
  }
}

function formatTime(milliseconds) {
  const seconds = Math.max(0, milliseconds) / 1000;
  return `0:${seconds.toFixed(1).padStart(4, '0')}`;
}

function updateTimeline(progress, current, duration) {
  timelineSlider.value = Math.round(progress * 1000);
  timelineTime.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
  updateSubtitlePlaybackTime(current, duration);
}

function updateTimelineHoverTime(event) {
  const sliderBounds = timelineSlider.getBoundingClientRect();
  const trackBounds = timelineTrack.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (event.clientX - sliderBounds.left) / sliderBounds.width));
  const duration = Math.max(activeScene?.duration || 0, getSubtitleTimelineDuration());
  const hoverTime = ratio * duration;
  const tooltipWidth = timelineHoverTime.offsetWidth;
  const left = Math.max(tooltipWidth / 2, Math.min(trackBounds.width - tooltipWidth / 2, event.clientX - trackBounds.left));
  timelineHoverTime.textContent = `${formatSubtitleTime(hoverTime)} s`;
  timelineHoverTime.style.left = `${left}px`;
  timelineHoverTime.classList.add('is-visible');
  timelineHoverTime.setAttribute('aria-hidden', 'false');
}

function hideTimelineHoverTime() {
  timelineHoverTime.classList.remove('is-visible');
  timelineHoverTime.setAttribute('aria-hidden', 'true');
}

function setPlaybackUI(isPlaying) {
  timelinePlay.textContent = isPlaying ? '❚❚' : '▶';
  timelinePlay.setAttribute('aria-label', isPlaying ? 'Pausar animación' : 'Reproducir animación');
  timelinePlay.setAttribute('title', isPlaying ? 'Pausar' : 'Reproducir');
  timelinePlay.classList.toggle('is-playing', isPlaying);
}

function finishPlayback(scene) {
  setPlaybackUI(false);
  status.textContent = 'Lista para reproducir';
}

function play() {
  if (!activeScene) activeScene = runScene();
  if (!activeScene) return;
  if (activeScene.running) {
    activeScene.pause();
    if (window.speechSynthesis) window.speechSynthesis.pause();
    setPlaybackUI(false);
    status.textContent = 'Pausada';
    return;
  }
  if (activeScene.paused) {
    syncSceneDuration(activeScene, true);
    renderSubtitleTimeline();
    activeScene.play((progress, current, duration) => { updateTimeline(progress, current, duration); }, () => finishPlayback(activeScene));
    if (window.speechSynthesis) window.speechSynthesis.resume();
    setPlaybackUI(true);
    status.textContent = 'La escena está en movimiento';
    return;
  }
  cancelSpeechPlayback();
  startedSpeechCaptionIds.clear();
  syncSceneDuration(activeScene, true);
  renderSubtitleTimeline();
  setPlaybackUI(true); status.textContent = 'La escena está en movimiento';
  activeScene.play((progress, current, duration) => { updateTimeline(progress, current, duration); }, () => finishPlayback(activeScene));
}

function replay() {
  if (activeScene?.running) activeScene.pause();
  cancelSpeechPlayback();
  startedSpeechCaptionIds.clear();
  activeScene = runScene();
  if (!activeScene) {
    setPlaybackUI(false);
    return;
  }
  syncSceneDuration(activeScene, true);
  renderSubtitleTimeline();
  activeScene.seek(0);
  updateTimeline(0, 0, activeScene.duration);
  activeScene.paused = activeScene.duration > 0;
  setPlaybackUI(false);
  status.textContent = 'Pausada';
}

editor.addEventListener('input', () => {
  currentScene().code = editor.value;
  cancelSpeechPlayback();
  startedSpeechCaptionIds.clear();
  if (activeScene?.running) activeScene.pause();
  setPlaybackUI(false);
  activeScene = null;
  const valid = validateSyntax();
  updateLineNumbers();
  status.textContent = valid ? 'Cambios sin reproducir' : 'Corrige el código para reproducir';
});
editor.addEventListener('mousemove', updateCodeTooltip);
editor.addEventListener('mouseleave', hideCodeTooltip);

function updateCoordinateLabel(event) {
  if (!coordinateLabel || !stage) return;
  const stageRect = stage.getBoundingClientRect();
  const { width, height } = getCanvasDimensions();
  const matrix = stage.getScreenCTM?.();
  let x = (event.clientX - stageRect.left) * width / stageRect.width;
  let y = (event.clientY - stageRect.top) * height / stageRect.height;
  if (matrix && window.DOMPoint) {
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    x = point.x;
    y = point.y;
  }
  x = Math.max(0, Math.min(width, Math.round(x)));
  y = Math.max(0, Math.min(height, Math.round(y)));
  coordinateLabel.textContent = `x: ${x} · y: ${y}`;
}

function resetCoordinateLabel() {
  if (coordinateLabel) coordinateLabel.textContent = 'x: — · y: —';
}

stage?.addEventListener('pointermove', updateCoordinateLabel);
previewScaleSelect?.addEventListener('change', () => {
  resizeStagePreview();
  if (previewScaleSelect.value === 'fit') { stageViewport.scrollLeft = 0; stageViewport.scrollTop = 0; }
});
stage?.addEventListener('pointerleave', resetCoordinateLabel);
stage?.addEventListener('pointercancel', resetCoordinateLabel);
editor.addEventListener('scroll', hideCodeTooltip);
sceneNameEditor.addEventListener('input', () => {
  const scene = currentScene();
  scene.name = normalizeSceneName(sceneNameEditor.value);
  sceneBreadcrumb.textContent = scene.name;
  const item = sceneList.querySelector(`.scene-item[data-scene-index="${activeSceneIndex}"]`);
  item?.querySelector('.scene-name-label')?.replaceChildren(document.createTextNode(scene.name));
  const select = item?.querySelector('.scene-select');
  if (select) {
    select.title = scene.name;
    select.setAttribute('aria-label', `Abrir ${scene.name}`);
  }
});
sceneNameEditor.addEventListener('blur', () => { sceneNameEditor.value = currentScene().name; });
editor.addEventListener('scroll', () => {
  syncEditorLayers();
});
editor.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); play(); return; }
  if (event.key === 'Tab') { event.preventDefault(); const start = editor.selectionStart; editor.setRangeText('  ', start, editor.selectionEnd, 'end'); updateLineNumbers(); return; }

  const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
  const closing = new Set(Object.values(pairs));
  const start = editor.selectionStart;
  const end = editor.selectionEnd;
  const value = editor.value;

  if (event.key === 'Backspace' && start === end && start > 0 && pairs[value[start - 1]] === value[start]) {
    event.preventDefault();
    editor.setSelectionRange(start - 1, start + 1);
    editor.setRangeText('', start - 1, start + 1, 'start');
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }

  if (closing.has(event.key) && start === end && value[start] === event.key) {
    event.preventDefault();
    editor.setSelectionRange(start + 1, start + 1);
    return;
  }

  if (pairs[event.key]) {
    event.preventDefault();
    const selected = value.slice(start, end);
    const insertion = event.key + selected + pairs[event.key];
    editor.setRangeText(insertion, start, end, 'start');
    editor.setSelectionRange(start + 1, start + 1 + selected.length);
    editor.dispatchEvent(new Event('input', { bubbles: true }));
  }
});
function showEditor() {
  editorView.classList.remove('is-hidden');
  docsView.classList.add('is-hidden');
  examplesView.classList.add('is-hidden');
  docsView.setAttribute('aria-hidden', 'true');
  examplesView.setAttribute('aria-hidden', 'true');
  docsTab.setAttribute('aria-selected', 'false');
  examplesTab.setAttribute('aria-selected', 'false');
  docsTab.classList.remove('is-active');
  examplesTab.classList.remove('is-active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showDocs() {
  editorView.classList.add('is-hidden');
  examplesView.classList.add('is-hidden');
  docsView.classList.remove('is-hidden');
  docsView.setAttribute('aria-hidden', 'false');
  examplesView.setAttribute('aria-hidden', 'true');
  docsTab.setAttribute('aria-selected', 'true');
  examplesTab.setAttribute('aria-selected', 'false');
  docsTab.classList.add('is-active');
  examplesTab.classList.remove('is-active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showExamples() {
  editorView.classList.add('is-hidden');
  docsView.classList.add('is-hidden');
  examplesView.classList.remove('is-hidden');
  docsView.setAttribute('aria-hidden', 'true');
  examplesView.setAttribute('aria-hidden', 'false');
  docsTab.setAttribute('aria-selected', 'false');
  examplesTab.setAttribute('aria-selected', 'true');
  docsTab.classList.remove('is-active');
  examplesTab.classList.add('is-active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleFileMenu(force) {
  const open = typeof force === 'boolean' ? force : fileMenu.hasAttribute('hidden');
  fileMenu.toggleAttribute('hidden', !open);
  fileMenuButton.setAttribute('aria-expanded', String(open));
}

function toggleViewMenu(force) {
  const open = typeof force === 'boolean' ? force : viewMenu.hasAttribute('hidden');
  viewMenu.toggleAttribute('hidden', !open);
  viewMenuButton.setAttribute('aria-expanded', String(open));
}

fileMenuButton.addEventListener('click', event => { event.stopPropagation(); toggleFileMenu(); });
viewMenuButton.addEventListener('click', event => { event.stopPropagation(); toggleViewMenu(); });
document.addEventListener('click', event => {
  if (!event.target.closest('.menu-group')) { toggleFileMenu(false); toggleViewMenu(false); }
});
document.addEventListener('keydown', event => { if (event.key === 'Escape') { toggleFileMenu(false); toggleViewMenu(false); } });

newCode.addEventListener('click', () => {
  scenes[activeSceneIndex].code = editor.value;
  cancelSpeechPlayback();
  startedSpeechCaptionIds.clear();
  if (activeScene?.running) activeScene.pause();
  setPlaybackUI(false);
  scenes.push({ id: nextSceneId, name: `escena-${nextSceneId}`, code: '', subtitles: [] });
  nextSceneId += 1;
  activeSceneIndex = scenes.length - 1;
  activeScene = null;
  currentPlaybackTimeMs = 0;
  editor.value = '';
  renderSceneList();
  renderSubtitleControls();
  updateLineNumbers();
  validateSyntax();
  activeScene = runScene();
  status.textContent = 'Escena nueva';
  toggleFileMenu(false);
  editor.focus();
});

function saveCodeToFile() {
  const blob = new Blob([editor.value], { type: 'text/javascript;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeFileName(currentScene().name)}.js`;
  link.click();
  URL.revokeObjectURL(url);
}

saveCode.addEventListener('click', saveCodeToFile);
uploadCode.addEventListener('click', () => codeFile.click());
codeFile.addEventListener('change', event => {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    currentScene().name = normalizeSceneName(file.name);
    editor.value = String(reader.result ?? '');
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    renderSceneList();
    editor.focus();
  };
  reader.readAsText(file);
  event.target.value = '';
});

function saveProjectToFile() {
  scenes[activeSceneIndex].code = editor.value;
  const project = {
    format: 'armarin-project',
    version: 1,
    activeSceneId: currentScene().id,
    speechVoiceURI: subtitleVoice.value,
    subtitleStyle: { ...subtitleStyle },
    canvas: getCanvasDimensions(),
    scenes: scenes.map(scene => ({ id: scene.id, name: scene.name, code: scene.code, subtitles: scene.subtitles }))
  };
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'proyecto.armarin.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

saveProject.addEventListener('click', saveProjectToFile);
saveProject.addEventListener('click', () => toggleFileMenu(false));
uploadProject.addEventListener('click', () => { toggleFileMenu(false); projectFile.click(); });
projectFile.addEventListener('change', event => {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const project = JSON.parse(String(reader.result ?? ''));
      if (project.format !== 'armarin-project' || !Array.isArray(project.scenes) || !project.scenes.length) throw new Error('Formato de proyecto no válido');
      const savedCanvas = project.canvas || { width: DEFAULT_CANVAS_WIDTH, height: DEFAULT_CANVAS_HEIGHT };
      const canvasWidth = Number(savedCanvas.width);
      const canvasHeight = Number(savedCanvas.height);
      if (!isValidCanvasDimensions(canvasWidth, canvasHeight)) throw new Error('Dimensiones del canvas no válidas');
      const loadedSubtitleStyle = normalizeSubtitleStyle(project.subtitleStyle);
      const loadedScenes = project.scenes.map((scene, index) => ({
        id: Number(scene.id) || index + 1,
        name: normalizeSceneName(scene.name || `escena-${index + 1}`),
        code: String(scene.code || ''),
        subtitles: normalizeSubtitles(scene.subtitles)
      }));
      setCanvasDimensions(canvasWidth, canvasHeight, { renderScene: false });
      cancelSpeechPlayback();
      startedSpeechCaptionIds.clear();
      scenes.splice(0, scenes.length, ...loadedScenes);
      subtitleStyle = loadedSubtitleStyle;
      renderSubtitleStyleControls();
      const loadedIndex = scenes.findIndex(scene => scene.id === project.activeSceneId);
      activeSceneIndex = loadedIndex >= 0 ? loadedIndex : 0;
      nextSceneId = Math.max(...scenes.map(scene => scene.id)) + 1;
      nextSubtitleId = scenes.reduce((highest, scene) => scene.subtitles.reduce((max, subtitle) => {
        const match = subtitle.id.match(/^subtitle-(\d+)$/);
        return match ? Math.max(max, Number(match[1])) : max;
      }, highest), 0) + 1;
      selectedSpeechVoiceURI = String(project.speechVoiceURI || '');
      refreshSpeechVoices();
      currentPlaybackTimeMs = 0;
      if (activeScene?.running) activeScene.pause();
      activeScene = null;
      editor.value = currentScene().code;
      renderSceneList();
      renderSubtitleControls();
      updateLineNumbers();
      activeScene = runScene();
    } catch (error) {
      status.textContent = `Proyecto inválido: ${error.message}`;
    }
    editor.focus();
  };
  reader.readAsText(file);
  event.target.value = '';
});

function resizeSidebar(event) {
  const bounds = workspace.getBoundingClientRect();
  const codeStart = editorPanel.getBoundingClientRect().left;
  const minimum = 320;
  const subtitleWidth = parseFloat(getComputedStyle(workspace).getPropertyValue('--subtitle-column')) || 50;
  const maximum = Math.max(minimum, Math.min(900, bounds.width - 172 - 16 - subtitleWidth - 232));
  const width = Math.max(minimum, Math.min(maximum, event.clientX - codeStart));
  workspace.style.setProperty('--code-column', `${width}px`);
}

sidebarResizer.addEventListener('pointerdown', event => {
  event.preventDefault();
  sidebarResizer.setPointerCapture?.(event.pointerId);
  document.body.classList.add('is-resizing');
  const move = moveEvent => resizeSidebar(moveEvent);
  const stop = () => {
    document.body.classList.remove('is-resizing');
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
    window.removeEventListener('pointercancel', stop);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop, { once: true });
  window.addEventListener('pointercancel', stop, { once: true });
});

function setBarsCollapsed(collapsed) {
  workspace.classList.toggle('bars-collapsed', collapsed);
  codeCollapse.textContent = collapsed ? '›' : '‹';
  codeCollapse.setAttribute('aria-label', collapsed ? 'Expandir barras de escenas y código' : 'Colapsar barras de escenas y código');
}
codeCollapse.addEventListener('click', () => setBarsCollapsed(!workspace.classList.contains('bars-collapsed')));
toggleScenes.addEventListener('change', () => workspace.classList.toggle('hide-scenes', !toggleScenes.checked));
toggleCode.addEventListener('change', () => workspace.classList.toggle('hide-code', !toggleCode.checked));
toggleWrap.addEventListener('change', () => {
  workspace.classList.toggle('wrap-text', toggleWrap.checked);
  syncEditorLayers();
});

let exportCancelled = false;
let exporting = false;

function roundToEvenDimension(value) {
  return Math.max(2, Math.round(value / 2) * 2);
}

function getScaledExportDimensions(longEdge) {
  const { width, height } = getCanvasDimensions();
  const scale = longEdge / Math.max(width, height);
  return {
    width: roundToEvenDimension(width * scale),
    height: roundToEvenDimension(height * scale)
  };
}

function syncCustomExportDimensions(longEdge = Math.max(Number(exportWidth.value) || 0, Number(exportHeight.value) || 0)) {
  const { width, height } = getCanvasDimensions();
  const targetLongEdge = longEdge >= 2 ? longEdge : Math.max(width, height);
  const scale = targetLongEdge / Math.max(width, height);
  exportWidth.value = String(roundToEvenDimension(width * scale));
  exportHeight.value = String(roundToEvenDimension(height * scale));
}

function updateCustomExportDimensions(changedInput) {
  const { width, height } = getCanvasDimensions();
  const value = Number(changedInput.value);
  if (!Number.isFinite(value) || value <= 0) return;
  if (changedInput === exportWidth) {
    exportHeight.value = String(roundToEvenDimension(value * height / width));
  } else {
    exportWidth.value = String(roundToEvenDimension(value * width / height));
  }
  exportSizeError.hidden = true;
}

function getExportDimensions() {
  if (exportResolution.value === 'custom') {
    return {
      width: Number(exportWidth.value),
      height: Number(exportHeight.value)
    };
  }
  return getScaledExportDimensions(Number(exportResolution.value));
}

function updateExportOutputSize() {
  if (exportResolution.value === 'custom' && (!exportWidth.checkValidity() || !exportHeight.checkValidity())) {
    exportOutputSize.textContent = 'Salida personalizada';
    return;
  }
  const { width, height } = getExportDimensions();
  exportOutputSize.textContent = `Salida: ${width} × ${height} px`;
}

function getExportFps() {
  const fps = exportFps.value === 'custom'
    ? Number(exportCustomFps.value)
    : Number(exportFps.value);
  return Math.max(1, Math.min(120, fps || 30));
}

async function svgToImage(svgElement, width, height) {
  const clone = svgElement.cloneNode(true);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  clone.setAttribute('viewBox', stage.getAttribute('viewBox'));
  clone.setAttribute('preserveAspectRatio', 'xMidYMid meet');

  const serialized = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const loadImageElement = () => {
    const url = URL.createObjectURL(blob);
    const image = new Image();

    return new Promise((resolve, reject) => {
      image.onload = () => {
        URL.revokeObjectURL(url);
        resolve(image);
      };
      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('No se pudo preparar un frame SVG'));
      };
      image.src = url;
    });
  };

  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(blob);
    } catch {
      return loadImageElement();
    }
  }
  return loadImageElement();
}

function drawExportShape(context, shape, pixelScale, scene) {
  const props = shape.currentProps || shape.props;
  if (props.visible === false) return;
  const scale = Number(props.scale) || 1;
  let centerX = Number(props.x);
  let centerY = Number(props.y);

  if (!Number.isFinite(centerX) && Number.isFinite(Number(props.x1)) && Number.isFinite(Number(props.x2))) {
    centerX = (Number(props.x1) + Number(props.x2)) / 2;
  }
  if (!Number.isFinite(centerY) && Number.isFinite(Number(props.y1)) && Number.isFinite(Number(props.y2))) {
    centerY = (Number(props.y1) + Number(props.y2)) / 2;
  }
  if ((shape.type === 'polygon' || shape.type === 'polyline') && props.points?.length) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    props.points.forEach(([x, y]) => {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    });
    centerX = (minX + maxX) / 2;
    centerY = (minY + maxY) / 2;
  }
  if (!Number.isFinite(centerX)) centerX = scene.width / 2;
  if (!Number.isFinite(centerY)) centerY = scene.height / 2;

  context.save();
  context.globalAlpha = Math.max(0, Math.min(1, Number(props.opacity ?? 1)));
  context.translate(centerX, centerY);
  context.rotate((Number(props.rotation) || 0) * Math.PI / 180);
  context.scale(scale, scale);
  context.translate(-centerX, -centerY);

  const fill = props.fill && props.fill !== 'none';
  const border = props.border && props.border !== 'none' && Number(props.borderWidth) > 0;
  const lineWidth = Number(props.borderWidth || 1) / (pixelScale * scale);
  const dash = props.borderStyle === 'dashed'
    ? [lineWidth * 4, lineWidth * 3]
    : props.borderStyle === 'dotted' ? [1 / (pixelScale * scale), Math.max(2, lineWidth * 3)] : [];
  context.setLineDash(dash);
  const reveal = props.reveal === undefined || props.reveal === null ? 1 : Math.max(0, Math.min(1, Number(props.reveal)));
  let revealLength = 0;
  if (reveal < 1 && border) {
    if (shape.type === 'circle' || shape.type === 'dot') revealLength = 2 * Math.PI * Math.max(0, Number(props.radius) || 0);
    else if (shape.type === 'line' || shape.type === 'arrow') revealLength = Math.hypot((Number(props.x2) || 0) - (Number(props.x1) || 0), (Number(props.y2) || 0) - (Number(props.y1) || 0));
  }
  if (revealLength > 0) {
    context.setLineDash([revealLength * reveal, revealLength]);
    context.lineDashOffset = 0;
  }
  context.lineCap = props.borderStyle === 'dotted' ? 'round' : 'butt';
  context.lineWidth = lineWidth;

  const paint = (path, fillRule) => {
    if (fill && path) {
      context.globalAlpha = Math.max(0, Math.min(1, Number(props.opacity ?? 1) * Number(props.fillOpacity ?? 1)));
      context.fillStyle = props.fill;
      context.fill(path, fillRule);
    }
    if (border && path) {
      context.globalAlpha = Math.max(0, Math.min(1, Number(props.opacity ?? 1) * Number(props.borderOpacity ?? 1)));
      context.strokeStyle = props.border;
      context.stroke(path);
    }
  };

  if (shape.type === 'background') {
    if (fill) {
      context.globalAlpha = Math.max(0, Math.min(1, Number(props.opacity ?? 1)));
      context.fillStyle = props.fill;
      context.fillRect(0, 0, scene.width, scene.height);
    }
  } else if (shape.type === 'circle' || shape.type === 'dot') {
    const path = new Path2D();
    path.arc(Number(props.x) || 0, Number(props.y) || 0, Math.max(0, Number(props.radius) || 0), 0, Math.PI * 2);
    paint(path);
  } else if (shape.type === 'rect') {
    const path = new Path2D();
    const x = (Number(props.x) || 0) - (Number(props.width) || 0) / 2;
    const y = (Number(props.y) || 0) - (Number(props.height) || 0) / 2;
    const width = Number(props.width) || 0;
    const height = Number(props.height) || 0;
    const radius = Math.max(0, Math.min(Number(props.borderRadius ?? props.radius) || 0, width / 2, height / 2));
    if (radius && typeof path.roundRect === 'function') path.roundRect(x, y, width, height, radius);
    else path.rect(x, y, width, height);
    if (reveal < 1 && border) {
      if (fill) {
        context.globalAlpha = Math.max(0, Math.min(1, Number(props.opacity ?? 1) * Number(props.fillOpacity ?? 1)));
        context.fillStyle = props.fill;
        context.fill(path);
      }
      const totalLength = shape.node.getTotalLength();
      const revealedLength = totalLength * reveal;
      const samples = Math.max(2, Math.ceil(revealedLength / 8));
      context.beginPath();
      for (let index = 0; index <= samples && revealedLength > 0; index += 1) {
        const point = shape.node.getPointAtLength(revealedLength * index / samples);
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      }
      context.globalAlpha = Math.max(0, Math.min(1, Number(props.opacity ?? 1) * Number(props.borderOpacity ?? 1)));
      context.strokeStyle = props.border;
      context.stroke();
    } else paint(path);
  } else if (shape.type === 'line' || shape.type === 'arrow') {
    const x1 = Number(props.x1) || 0;
    const y1 = Number(props.y1) || 0;
    const x2 = Number(props.x2) || 0;
    const y2 = Number(props.y2) || 0;
    const path = new Path2D();
    path.moveTo(x1, y1);
    path.lineTo(x2, y2);
    paint(path, 'nonzero');
    if (shape.type === 'arrow' && border) {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const head = new Path2D();
      head.moveTo(x2, y2);
      head.lineTo(x2 - 7 * Math.cos(angle) + 3 * Math.sin(angle), y2 - 7 * Math.sin(angle) - 3 * Math.cos(angle));
      head.lineTo(x2 - 7 * Math.cos(angle) - 3 * Math.sin(angle), y2 - 7 * Math.sin(angle) + 3 * Math.cos(angle));
      head.closePath();
      context.globalAlpha = Number(props.opacity ?? 1);
      context.fillStyle = '#182321';
      context.fill(head);
    }
  } else if (shape.type === 'polyline') {
    const path = new Path2D();
    (props.points || []).forEach(([x, y], index) => {
      if (index === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    });
    if (reveal < 1 && border) {
      const totalLength = shape.node.getTotalLength();
      const revealedLength = totalLength * reveal;
      const samples = Math.max(2, Math.ceil(revealedLength / 8));
      context.beginPath();
      for (let index = 0; index <= samples && revealedLength > 0; index += 1) {
        const point = shape.node.getPointAtLength(revealedLength * index / samples);
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      }
      context.globalAlpha = Math.max(0, Math.min(1, Number(props.opacity ?? 1) * Number(props.borderOpacity ?? 1)));
      context.strokeStyle = props.border;
      context.stroke();
    } else paint(path);
  } else if (shape.type === 'polygon') {
    const path = new Path2D();
    (props.points || []).forEach(([x, y], index) => {
      if (index === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    });
    path.closePath();
    if (reveal < 1 && border) {
      // Keep the fill unchanged; reveal only the actual polygon perimeter.
      if (fill) {
        context.globalAlpha = Math.max(0, Math.min(1, Number(props.opacity ?? 1) * Number(props.fillOpacity ?? 1)));
        context.fillStyle = props.fill;
        context.fill(path);
      }
      const totalLength = shape.node.getTotalLength();
      const revealedLength = totalLength * reveal;
      const samples = Math.max(2, Math.ceil(revealedLength / 8));
      context.beginPath();
      for (let index = 0; index <= samples && revealedLength > 0; index += 1) {
        const point = shape.node.getPointAtLength(revealedLength * index / samples);
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      }
      context.globalAlpha = Math.max(0, Math.min(1, Number(props.opacity ?? 1) * Number(props.borderOpacity ?? 1)));
      context.strokeStyle = props.border;
      context.stroke();
    } else paint(path);
  } else if (shape.type === 'axes') {
    const xRange = props.xRange || [-5, 5];
    const yRange = props.yRange || [-3, 3];
    const width = Number(props.width) || 700;
    const height = Number(props.height) || 400;
    const x = Number(props.x ?? scene.width / 2);
    const y = Number(props.y ?? scene.height / 2);
    const xToCanvas = value => x - width / 2 + ((value - xRange[0]) / (xRange[1] - xRange[0])) * width;
    const yToCanvas = value => y + height / 2 - ((value - yRange[0]) / (yRange[1] - yRange[0])) * height;
    const majorX = Math.max(0.0001, Number(props.xMajorStep ?? props.majorStep ?? 1));
    const majorY = Math.max(0.0001, Number(props.yMajorStep ?? props.majorStep ?? 1));
    const minorX = Math.max(0.0001, Number(props.xMinorStep ?? props.minorStep ?? majorX / 2));
    const minorY = Math.max(0.0001, Number(props.yMinorStep ?? props.minorStep ?? majorY / 2));
    const drawGrid = (stepX, stepY, color, strokeWidth) => {
      context.beginPath();
      const firstX = Math.ceil(xRange[0] / stepX) * stepX;
      for (let value = firstX, count = 0; value <= xRange[1] + stepX / 1000 && count < 2000; value += stepX, count += 1) {
        context.moveTo(xToCanvas(value), y - height / 2);
        context.lineTo(xToCanvas(value), y + height / 2);
      }
      const firstY = Math.ceil(yRange[0] / stepY) * stepY;
      for (let value = firstY, count = 0; value <= yRange[1] + stepY / 1000 && count < 2000; value += stepY, count += 1) {
        context.moveTo(x - width / 2, yToCanvas(value));
        context.lineTo(x + width / 2, yToCanvas(value));
      }
      context.globalAlpha = Number(props.opacity ?? 1);
      context.strokeStyle = color;
      context.lineWidth = Number(strokeWidth) / (pixelScale * scale);
      context.stroke();
    };
    drawGrid(minorX, minorY, props.minorGridColor || '#edf0e9', props.minorGridWidth ?? 1);
    drawGrid(majorX, majorY, props.majorGridColor || props.gridColor || '#dfe7df', props.majorGridWidth ?? 1);
    context.beginPath();
    context.moveTo(x - width / 2, yToCanvas(0));
    context.lineTo(x + width / 2, yToCanvas(0));
    context.moveTo(xToCanvas(0), y - height / 2);
    context.lineTo(xToCanvas(0), y + height / 2);
    context.globalAlpha = Number(props.opacity ?? 1);
    context.strokeStyle = props.axisColor || props.border || '#182321';
    context.lineWidth = Number(props.axisWidth ?? props.borderWidth ?? 2) / (pixelScale * scale);
    context.stroke();
  } else if (shape.type === 'text') {
    if (fill) {
      if (!shape.exportTextStyle) {
        const style = getComputedStyle(shape.node);
        shape.exportTextStyle = { family: style.fontFamily, weight: style.fontWeight, style: style.fontStyle };
      }
      context.globalAlpha = Math.max(0, Math.min(1, Number(props.opacity ?? 1) * Number(props.fillOpacity ?? 1)));
      context.fillStyle = props.fill;
      context.font = `${shape.exportTextStyle.style} ${shape.exportTextStyle.weight} ${Number(props.fontSize) || 20}px ${shape.exportTextStyle.family}`;
      context.textAlign = props.anchor === 'middle' ? 'center' : props.anchor === 'end' ? 'right' : 'left';
      context.textBaseline = 'alphabetic';
      context.fillText(props.text || '', Number(props.x) || 0, Number(props.y) || 0);
    }
  } else {
    const data = shape.node.getAttribute('d') || props.d || '';
    if (data) {
      if (shape.exportPathData !== data) {
        shape.exportPathData = data;
        shape.exportPath = new Path2D(data);
      }
      if (shape.type === 'functionGraph' && props.axes) {
        const axes = props.axes.currentProps || props.axes.props;
        context.beginPath();
        context.rect(axes.x - axes.width / 2, axes.y - axes.height / 2, axes.width, axes.height);
        context.clip();
      }
      paint(shape.exportPath);
    }
  }

  context.restore();
}

function drawExportFrame(context, scene, width, height) {
  const pixelScale = Math.min(width / scene.width, height / scene.height);
  const offsetX = (width - scene.width * pixelScale) / 2;
  const offsetY = (height - scene.height * pixelScale) / 2;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.fillStyle = '#F7F8F2';
  context.fillRect(0, 0, width, height);
  context.setTransform(pixelScale, 0, 0, pixelScale, offsetX, offsetY);

  const shapesByNode = new Map(scene.shapes.map(shape => [shape.node, shape]));
  Array.from(stage.children).forEach(node => {
    const shape = shapesByNode.get(node);
    if (shape) drawExportShape(context, shape, pixelScale, scene);
  });
  context.setTransform(1, 0, 0, 1, 0, 0);
}

function drawSubtitleExportFrame(context, subtitles, time, sceneWidth, sceneHeight) {
  const subtitle = subtitles
    .filter(item => item.text.trim() && time >= item.startMs && time < subtitleEndMs(item))
    .sort((a, b) => b.startMs - a.startMs)[0];
  if (!subtitle) return;

  const scale = Math.min(context.canvas.width / sceneWidth, context.canvas.height / sceneHeight);
  const offsetX = (context.canvas.width - sceneWidth * scale) / 2;
  const offsetY = (context.canvas.height - sceneHeight * scale) / 2;
  context.save();
  context.setTransform(scale, 0, 0, scale, offsetX, offsetY);

  const fontSize = subtitleStyle.fontSize;
  const paddingX = fontSize * 0.55;
  const paddingY = fontSize * 0.35;
  const maxTextWidth = sceneWidth * 0.86;
  context.font = `600 ${fontSize}px ${subtitleStyle.fontFamily}`;
  const page = getSubtitlePage(subtitle, time, context, maxTextWidth);
  const lines = page.split('\n');
  context.textAlign = 'center';
  context.textBaseline = 'middle';

  const lineHeight = fontSize * 1.24;
  const boxHeight = lines.length * lineHeight + paddingY * 2;
  const textWidth = lines.reduce((widest, line) => Math.max(widest, context.measureText(line).width), fontSize);
  const boxWidth = Math.min(maxTextWidth + paddingX * 2, textWidth + paddingX * 2);
  const x = (sceneWidth - boxWidth) / 2;
  const y = sceneHeight - sceneHeight * 0.055 - boxHeight;
  context.fillStyle = rgbaFromHex(subtitleStyle.backgroundColor, 0.82);
  context.fillRect(x, y, boxWidth, boxHeight);
  context.fillStyle = subtitleStyle.textColor;
  lines.forEach((line, index) => {
    context.fillText(line, sceneWidth / 2, y + paddingY + lineHeight * (index + 0.5), maxTextWidth);
  });
  context.restore();
}

function joinBytes(parts) {
  const length = parts.reduce((total, part) => total + part.length, 0);
  const result = new Uint8Array(length);
  let offset = 0;
  parts.forEach(part => {
    result.set(part, offset);
    offset += part.length;
  });
  return result;
}

function ebmlId(hex) {
  return Uint8Array.from(hex.match(/.{2}/g), byte => parseInt(byte, 16));
}

function ebmlSize(size) {
  const value = BigInt(size);
  for (let length = 1; length <= 8; length += 1) {
    const maxValue = (1n << BigInt(length * 7)) - 1n;
    if (value >= maxValue) continue;
    let markedValue = value | (1n << BigInt(length * 7));
    const bytes = new Uint8Array(length);
    for (let index = length - 1; index >= 0; index -= 1) {
      bytes[index] = Number(markedValue & 0xffn);
      markedValue >>= 8n;
    }
    return bytes;
  }
  throw new Error('El archivo WebM excede el tamaño permitido');
}

function ebmlElement(id, payload) {
  return joinBytes([ebmlId(id), ebmlSize(payload.length), payload]);
}

function ebmlUint(value) {
  let remaining = BigInt(value);
  let length = 1;
  while (remaining >= (1n << BigInt(length * 8))) length += 1;
  const bytes = new Uint8Array(length);
  for (let index = length - 1; index >= 0; index -= 1) {
    bytes[index] = Number(remaining & 0xffn);
    remaining >>= 8n;
  }
  return bytes;
}

function ebmlFloat(value) {
  const bytes = new Uint8Array(8);
  new DataView(bytes.buffer).setFloat64(0, value, false);
  return bytes;
}

function ebmlString(value) {
  return new TextEncoder().encode(value);
}

function muxWebM(chunks, width, height, fps, codecId, durationUs) {
  const element = (id, payload) => ebmlElement(id, payload);
  const uint = (id, value) => element(id, ebmlUint(value));
  const string = (id, value) => element(id, ebmlString(value));
  const float = (id, value) => element(id, ebmlFloat(value));
  const header = element('1a45dfa3', joinBytes([
    uint('4286', 1),
    uint('42f7', 1),
    uint('42f2', 4),
    uint('42f3', 8),
    string('4282', 'webm'),
    uint('4287', 4),
    uint('4285', 2)
  ]));
  const info = element('1549a966', joinBytes([
    uint('2ad7b1', 1_000_000),
    string('4d80', 'ArMarin'),
    string('5741', 'ArMarin'),
    float('4489', durationUs / 1000)
  ]));
  const track = element('ae', joinBytes([
    uint('d7', 1),
    uint('73c5', 1),
    uint('83', 1),
    uint('9c', 0),
    string('86', codecId),
    uint('23e383', Math.round(1_000_000_000 / fps)),
    float('2383e3', fps),
    element('e0', joinBytes([
      uint('b0', width),
      uint('ba', height)
    ]))
  ]));
  const tracks = element('1654ae6b', track);
  const clusters = [];
  let cluster = null;

  chunks.forEach(chunk => {
    const timecode = Math.round(chunk.timestamp / 1000);
    if (!cluster || (chunk.type === 'key' && timecode - cluster.timecode >= 2000)) {
      cluster = { timecode, blocks: [] };
      clusters.push(cluster);
    }
    const relativeTimecode = timecode - cluster.timecode;
    if (relativeTimecode < -32768 || relativeTimecode > 32767) {
      throw new Error('El intervalo entre frames WebM es demasiado grande');
    }
    const block = new Uint8Array(4 + chunk.data.length);
    block[0] = 0x81;
    new DataView(block.buffer).setInt16(1, relativeTimecode, false);
    block[3] = chunk.type === 'key' ? 0x80 : 0;
    block.set(chunk.data, 4);
    cluster.blocks.push(element('a3', block));
  });

  let clusterOffset = info.length + tracks.length;
  const clusterElements = clusters.map(item => {
    const result = element('1f43b675', joinBytes([
      uint('e7', item.timecode),
      ...item.blocks
    ]));
    item.offset = clusterOffset;
    clusterOffset += result.length;
    return result;
  });
  const cues = element('1c53bb6b', joinBytes(clusters.map(item => element('bb', joinBytes([
    uint('b3', item.timecode),
    element('b7', joinBytes([
      uint('f7', 1),
      uint('f1', item.offset)
    ]))
  ])))));
  const segment = element('18538067', joinBytes([info, tracks, ...clusterElements, cues]));
  return new Blob([header, segment], { type: 'video/webm' });
}

async function getWebMEncoderConfig(width, height, fps) {
  if (typeof VideoEncoder !== 'function' || typeof VideoFrame !== 'function') {
    throw new Error('Este navegador no permite la exportación determinista WebM');
  }
  const candidates = [
    { codec: 'vp09.00.10.08', codecId: 'V_VP9' },
    { codec: 'vp8', codecId: 'V_VP8' }
  ];
  for (const candidate of candidates) {
    const config = {
      codec: candidate.codec,
      width,
      height,
      bitrate: 12_000_000,
      framerate: fps
    };
    const support = await VideoEncoder.isConfigSupported(config);
    if (support.supported) return { config: support.config, codecId: candidate.codecId };
  }
  throw new Error('No hay un codificador VP8 o VP9 disponible para esta resolución y FPS');
}

function getSubtitleExportError() {
  const speechSubtitles = currentScene().subtitles.filter(subtitle => subtitle.speech);
  const unmeasured = speechSubtitles.find(subtitle => !subtitle.text.trim()
    || subtitle.measuredDurationMs === null
    || subtitle.measuredVoiceURI !== subtitleVoice.value);
  if (unmeasured) {
    return `Previsualiza la frase «${unmeasured.text.trim() || 'sin texto'}» con la voz seleccionada para medir su duración antes de exportar.`;
  }
  const ordered = speechSubtitles.slice().sort((a, b) => a.startMs - b.startMs);
  for (let index = 1; index < ordered.length; index += 1) {
    if (ordered[index].startMs < subtitleEndMs(ordered[index - 1])) {
      return 'Hay frases habladas que se solapan. Mueve sus marcas para evitar el solapamiento antes de exportar.';
    }
  }
  return '';
}

async function exportScene() {
  const subtitleIssue = getSubtitleExportError();
  if (subtitleIssue) {
    subtitleExportError.textContent = subtitleIssue;
    subtitleExportError.hidden = false;
    return;
  }
  subtitleExportError.hidden = true;
  subtitleExportError.textContent = '';
  if (!activeScene) activeScene = runScene();
  if (!activeScene || !activeScene.duration) {
    status.textContent = 'Añade una animación para exportar';
    return;
  }

  const startSeconds = Number(exportStartTime.value);
  const endSeconds = Number(exportEndTime.value);
  const sceneDurationSeconds = activeScene.duration / 1000;
  if (!Number.isFinite(startSeconds) || !Number.isFinite(endSeconds)
    || startSeconds < 0 || endSeconds <= startSeconds || endSeconds > sceneDurationSeconds) {
    exportRangeError.textContent = `El rango debe estar entre 0 y ${sceneDurationSeconds} segundos, y el final debe ser posterior al inicio.`;
    exportRangeError.hidden = false;
    return;
  }

  exportRangeError.hidden = true;
  exportRangeError.textContent = '';
  exportSizeError.hidden = true;
  if (exportResolution.value === 'custom' && (!exportWidth.checkValidity() || !exportHeight.checkValidity())) {
    exportSizeError.textContent = 'Las dimensiones personalizadas deben estar dentro de los límites permitidos.';
    exportSizeError.hidden = false;
    if (!exportWidth.checkValidity()) exportWidth.reportValidity();
    else exportHeight.reportValidity();
    return;
  }
  const { width, height } = getExportDimensions();
  const startTime = startSeconds * 1000;
  const rangeDuration = (endSeconds - startSeconds) * 1000;
  const canvasShapeTypes = new Set(['background', 'circle', 'dot', 'rect', 'line', 'arrow', 'polygon', 'polyline', 'arc', 'path', 'trace', 'functionGraph', 'axes', 'text']);
  const canRenderCanvas = typeof Path2D === 'function'
    && activeScene.shapes.every(shape => canvasShapeTypes.has(shape.type));
  const wasRunning = activeScene.running;
  if (wasRunning) activeScene.pause();
  cancelSpeechPlayback();
  setPlaybackUI(false);
  status.textContent = 'Exportando animación';

  const fps = getExportFps();
  const duration = activeScene.duration;
  const frameCount = Math.max(1, Math.round(rangeDuration * fps / 1000));
  const durationUs = Math.round(frameCount * 1_000_000 / fps);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { alpha: false });
  exportCancelled = false;
  exporting = true;
  exportStart.disabled = true;
  exportCancel.textContent = 'Cancelar exportación';
  exportProgress.hidden = false;
  exportProgressBar.value = 0;
  exportProgressPercent.textContent = '0%';
  exportProgressText.textContent = 'Preparando codificador';

  let encoder = null;
  let encoderError = null;
  let exportError = null;
  let blob = null;
  const encodedChunks = [];

  try {
    if (!context) throw new Error('No se pudo crear el canvas de exportación');
    const { config, codecId } = await getWebMEncoderConfig(width, height, fps);
    encoder = new VideoEncoder({
      output(chunk) {
        const data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        encodedChunks.push({ timestamp: chunk.timestamp, type: chunk.type, data });
      },
      error(error) {
        encoderError = error;
      }
    });
    encoder.configure(config);

    activeScene.seek(0);
    activeScene.resetTraces();
    activeScene.seek(0);
    context.fillStyle = '#F7F8F2';
    context.fillRect(0, 0, width, height);
    const keyFrameInterval = Math.max(1, Math.round(fps * 2));
    const batchSize = Math.max(1, Math.min(20, Math.round(fps / 3)));

    for (let frameIndex = 0; frameIndex < frameCount && !exportCancelled; frameIndex += 1) {
      const elapsed = startTime + frameIndex * 1000 / fps;
      activeScene.seek(elapsed);

      if (canRenderCanvas) {
        drawExportFrame(context, activeScene, width, height);
      } else {
        const image = await svgToImage(stage, width, height);
        try {
          context.setTransform(1, 0, 0, 1, 0, 0);
          context.fillStyle = '#F7F8F2';
          context.fillRect(0, 0, width, height);
          context.drawImage(image, 0, 0, width, height);
        } finally {
          if (typeof image.close === 'function') image.close();
        }
      }
      drawSubtitleExportFrame(context, currentScene().subtitles, elapsed, activeScene.width, activeScene.height);

      const timestamp = Math.round(frameIndex * 1_000_000 / fps);
      const nextTimestamp = Math.round((frameIndex + 1) * 1_000_000 / fps);
      const frame = new VideoFrame(canvas, {
        timestamp,
        duration: nextTimestamp - timestamp
      });
      try {
        encoder.encode(frame, { keyFrame: frameIndex % keyFrameInterval === 0 });
      } finally {
        frame.close();
      }

      if (encoderError) throw encoderError;
      if ((frameIndex + 1) % batchSize === 0 || frameIndex + 1 === frameCount) {
        await encoder.flush();
        if (encoderError) throw encoderError;
        const completedFrames = frameIndex + 1;
        const percent = Math.min(99, Math.round((completedFrames / frameCount) * 100));
        const elapsedProgress = Math.min(rangeDuration, completedFrames * 1000 / fps);
        exportProgressBar.value = percent;
        exportProgressPercent.textContent = `${percent}%`;
        exportProgressText.textContent = `Renderizando ${formatTime(elapsedProgress)} / ${formatTime(rangeDuration)}`;
        updateTimeline((startTime + elapsedProgress) / duration, startTime + elapsedProgress, duration);
        await new Promise(resolve => window.setTimeout(resolve, 0));
      }
    }

    if (!exportCancelled) {
      await encoder.flush();
      if (encoderError) throw encoderError;
      if (!encodedChunks.length) throw new Error('El codificador no produjo frames');
      encoder.close();
      encoder = null;
      blob = muxWebM(encodedChunks, width, height, fps, codecId, durationUs);
    }
  } catch (error) {
    exportError = error;
  } finally {
    if (encoder && encoder.state !== 'closed') encoder.close();
    exporting = false;
    exportStart.disabled = false;
    exportCancel.textContent = 'Cerrar';
    activeScene.seek(0);
    updateTimeline(0, 0, activeScene.duration);
  }

  if (exportError) {
    status.textContent = `Error al exportar: ${exportError.message}`;
    exportProgressText.textContent = 'Falló la exportación';
  } else if (!exportCancelled && blob) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const baseName = safeFileName(exportFileName.value || currentScene().name);
    link.href = url;
    link.download = `${baseName}-${width}x${height}-${fps}fps.webm`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    exportProgressBar.value = 100;
    exportProgressPercent.textContent = '100%';
    exportProgressText.textContent = 'Exportación completada';
    status.textContent = 'WebM exportado';
  } else if (!exportCancelled) {
    status.textContent = 'No se pudo generar el vídeo';
  } else {
    status.textContent = 'Exportación cancelada';
  }
}

exportButton.addEventListener('click', () => {
  if (!activeScene) activeScene = runScene();
  const durationSeconds = activeScene?.duration ? activeScene.duration / 1000 : 0;
  exportStartTime.min = '0';
  exportEndTime.min = '0';
  exportStartTime.max = String(durationSeconds);
  exportEndTime.max = String(durationSeconds);
  exportStartTime.value = '0';
  exportEndTime.value = String(durationSeconds);
  exportStartTime.disabled = !durationSeconds;
  exportEndTime.disabled = !durationSeconds;
  exportRangeError.hidden = true;
  exportRangeError.textContent = '';
  subtitleExportError.hidden = true;
  subtitleExportError.textContent = '';
  exportSizeError.hidden = true;
  exportFileName.value = safeFileName(currentScene().name);
  exportProgress.hidden = true;
  exportProgressBar.value = 0;
  exportCancel.textContent = 'Cancelar';
  updateExportOutputSize();
  if (typeof exportDialog.showModal === 'function') exportDialog.showModal();
  else exportDialog.setAttribute('open', '');
});

let lastExportResolutionValue = exportResolution.value;
exportResolution.addEventListener('change', () => {
  if (exportResolution.value === 'custom') {
    const dimensions = lastExportResolutionValue === 'custom'
      ? getCanvasDimensions()
      : getScaledExportDimensions(Number(lastExportResolutionValue));
    exportWidth.value = String(dimensions.width);
    exportHeight.value = String(dimensions.height);
  } else {
    exportSizeError.hidden = true;
  }
  exportCustomSize.hidden = exportResolution.value !== 'custom';
  lastExportResolutionValue = exportResolution.value;
  updateExportOutputSize();
});

function commitCanvasDimensions() {
  const width = Number(canvasWidthInput.value);
  const height = Number(canvasHeightInput.value);
  if (!isValidCanvasDimensions(width, height)) {
    const invalidInput = !canvasWidthInput.checkValidity() ? canvasWidthInput : canvasHeightInput;
    invalidInput.reportValidity();
    const current = getCanvasDimensions();
    canvasWidthInput.value = String(current.width);
    canvasHeightInput.value = String(current.height);
    return;
  }
  const current = getCanvasDimensions();
  if (width !== current.width || height !== current.height) setCanvasDimensions(width, height);
}

[canvasWidthInput, canvasHeightInput].forEach(input => input.addEventListener('change', commitCanvasDimensions));
flipCanvasButton.addEventListener('click', () => {
  const { width, height } = getCanvasDimensions();
  setCanvasDimensions(height, width);
});
[exportWidth, exportHeight].forEach(input => input.addEventListener('input', () => {
  updateCustomExportDimensions(input);
  updateExportOutputSize();
}));

exportFps.addEventListener('change', () => {
  exportCustomFpsLabel.hidden = exportFps.value !== 'custom';
});

[exportStartTime, exportEndTime].forEach(input => {
  input.addEventListener('input', () => {
    exportRangeError.hidden = true;
  });
});

exportClose.addEventListener('click', () => {
  if (exporting) exportCancelled = true;
  exportDialog.close();
});

exportCancel.addEventListener('click', () => {
  if (exporting) exportCancelled = true;
  else exportDialog.close();
});

exportForm.addEventListener('submit', event => {
  event.preventDefault();
  exportScene();
});

timelinePlay.addEventListener('click', play);
timelineReplay.addEventListener('click', replay);
timelineSlider.addEventListener('pointermove', updateTimelineHoverTime);
timelineSlider.addEventListener('pointerleave', hideTimelineHoverTime);
timelineSlider.addEventListener('input', () => {
  if (!activeScene) activeScene = runScene();
  if (!activeScene) return;
  cancelSpeechPlayback();
  startedSpeechCaptionIds.clear();
  const time = (Number(timelineSlider.value) / 1000) * activeScene.duration;
  activeScene.seek(time);
  updateTimeline(activeScene.duration ? time / activeScene.duration : 0, time, activeScene.duration);
  status.textContent = activeScene.running ? 'La escena está en movimiento' : 'Pausada';
});

function setSubtitleSidebarExpanded(expanded) {
  subtitleSidebar.classList.toggle('is-collapsed', !expanded);
  workspace.classList.toggle('subtitles-expanded', expanded);
  subtitleSidebarToggle.setAttribute('aria-expanded', String(expanded));
  subtitleSidebarToggle.setAttribute('aria-label', expanded ? 'Subtítulos abiertos' : 'Abrir subtítulos');
  subtitleSidebarToggle.title = expanded ? 'Subtítulos abiertos' : 'Abrir subtítulos';
  document.querySelector('#subtitleSidebarContent').setAttribute('aria-hidden', String(!expanded));
}

subtitleSidebarToggle.addEventListener('click', () => setSubtitleSidebarExpanded(true));
subtitleSidebarCollapse.addEventListener('click', () => setSubtitleSidebarExpanded(false));
addSubtitleButton.addEventListener('click', () => createSubtitle(currentPlaybackTimeMs));

function updateSubtitleStyleFromControls() {
  const fontSize = Number(subtitleFontSizeInput.value);
  if (!Number.isInteger(fontSize) || !subtitleFontSizeInput.checkValidity()) {
    subtitleFontSizeInput.reportValidity();
    subtitleFontSizeInput.value = String(subtitleStyle.fontSize);
    return;
  }
  subtitleStyle = normalizeSubtitleStyle({
    backgroundColor: subtitleBackgroundColorInput.value,
    fontFamily: subtitleFontFamilyInput.value,
    fontSize,
    textColor: subtitleTextColorInput.value
  });
  updateSubtitlePreview(currentPlaybackTimeMs);
}

[subtitleBackgroundColorInput, subtitleFontFamilyInput, subtitleTextColorInput, subtitleFontSizeInput]
  .forEach(input => input.addEventListener('change', updateSubtitleStyleFromControls));

subtitleVoice.addEventListener('change', () => {
  selectedSpeechVoiceURI = subtitleVoice.value;
  cancelSpeechPlayback();
  if (activeScene?.running) activeScene.pause();
  setPlaybackUI(false);
  startedSpeechCaptionIds.clear();
  scenes.forEach(scene => scene.subtitles.forEach(subtitle => {
    if (!subtitle.speech) return;
    subtitle.measuredDurationMs = null;
    subtitle.measuredVoiceURI = '';
  }));
  syncSceneDuration(activeScene, true);
  renderSubtitleControls();
  subtitleStatus.textContent = 'Cambió la voz. Previsualiza cada frase hablada para medir su duración.';
});

subtitleList.addEventListener('input', event => {
  const target = event.target;
  const card = target.closest('.subtitle-card');
  if (!card) return;
  const subtitle = currentScene().subtitles.find(item => item.id === card.dataset.subtitleId);
  if (!subtitle) return;
  if (target.dataset.field === 'text') {
    if (subtitle.text === target.value) return;
    if (activeSpeechCaptionId === subtitle.id) cancelSpeechPlayback();
    subtitle.text = target.value;
    subtitle.measuredDurationMs = null;
    subtitle.measuredVoiceURI = '';
    syncSceneDuration();
    renderSubtitleTimeline();
    updateSubtitlePreview();
    const durationStatus = card.querySelector('.subtitle-duration-status');
    const testButton = card.querySelector('[data-action="preview"]');
    if (subtitle.speech && durationStatus) durationStatus.textContent = 'Duración sin medir; escucha la frase para habilitar la exportación.';
    if (testButton) testButton.disabled = !subtitle.speech || !availableSpeechVoices.length || !subtitle.text.trim();
  }
});

subtitleList.addEventListener('change', event => {
  const target = event.target;
  const card = target.closest('.subtitle-card');
  if (!card) return;
  const subtitle = currentScene().subtitles.find(item => item.id === card.dataset.subtitleId);
  if (!subtitle) return;

  if (target.dataset.field === 'speech') {
    if (target.checked && !availableSpeechVoices.length) {
      target.checked = false;
      subtitleStatus.textContent = 'No hay voces disponibles para activar Speech.';
      return;
    }
    if (activeSpeechCaptionId === subtitle.id) cancelSpeechPlayback();
    subtitle.speech = target.checked;
    subtitle.measuredDurationMs = null;
    subtitle.measuredVoiceURI = '';
  } else if (target.dataset.field === 'start' || target.dataset.field === 'end') {
    const seconds = Number(target.value);
    if (!Number.isFinite(seconds) || !Number.isFinite(seconds * 1000) || seconds < 0 || !target.checkValidity()) {
      subtitleStatus.textContent = 'Introduce tiempos válidos para el subtítulo.';
      target.value = formatSubtitleTime(target.dataset.field === 'start' ? subtitle.startMs : subtitle.endMs);
      return;
    }
    if (target.dataset.field === 'start') setSubtitleStart(subtitle, seconds * 1000);
    else subtitle.endMs = Math.max(subtitle.startMs + 100, seconds * 1000);
  }
  syncSceneDuration();
  renderSubtitleControls();
});

subtitleList.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  const card = button?.closest('.subtitle-card');
  if (!button || !card) return;
  const subtitle = currentScene().subtitles.find(item => item.id === card.dataset.subtitleId);
  if (!subtitle) return;
  if (button.dataset.action === 'remove') {
    if (activeSpeechCaptionId === subtitle.id) cancelSpeechPlayback();
    startedSpeechCaptionIds.delete(subtitle.id);
    currentScene().subtitles = currentScene().subtitles.filter(item => item.id !== subtitle.id);
    syncSceneDuration();
    renderSubtitleControls();
  } else if (button.dataset.action === 'preview') {
    if (!subtitle.text.trim()) {
      subtitleStatus.textContent = 'Escribe el texto antes de probar la voz.';
      return;
    }
    cancelSpeechPlayback();
    playSpeechSubtitle(subtitle);
  }
});

subtitleTimelineTrack.addEventListener('pointerdown', event => {
  const marker = event.target.closest('.subtitle-marker');
  const rect = subtitleTimelineTrack.getBoundingClientRect();
  const duration = getSubtitleTimelineDuration();
  if (!marker) {
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const time = ratio * duration;
    createSubtitle(time);
    if (activeScene) {
      activeScene.seek(time);
      updateTimeline(activeScene.duration ? time / activeScene.duration : 0, time, activeScene.duration);
    }
    return;
  }
  const subtitle = currentScene().subtitles.find(item => item.id === marker.dataset.subtitleId);
  if (!subtitle) return;
  event.preventDefault();
  const initialX = event.clientX;
  const initialStart = subtitle.startMs;
  let moved = false;
  const move = moveEvent => {
    const delta = (moveEvent.clientX - initialX) / rect.width * duration;
    if (Math.abs(delta) > 1) moved = true;
    if (moved) setSubtitleStart(subtitle, initialStart + delta);
  };
  const stop = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
    window.removeEventListener('pointercancel', stop);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop, { once: true });
  window.addEventListener('pointercancel', stop, { once: true });
});

if (window.speechSynthesis && typeof window.speechSynthesis.addEventListener === 'function') {
  window.speechSynthesis.addEventListener('voiceschanged', refreshSpeechVoices);
}
docsTab.addEventListener('click', showDocs);
examplesTab.addEventListener('click', showExamples);
examplesBackToEditor.addEventListener('click', showEditor);
loadIntroExample.addEventListener('click', () => {
  editor.value = introExampleCode.textContent;
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  currentScene().subtitles = [];
  renderSubtitleControls();
  showEditor();
  activeScene = runScene();
  if (activeScene) activeScene.seek(0);
});
backToEditor.addEventListener('click', showEditor);
homeButton.addEventListener('click', showEditor);
renderSubtitleStyleControls();
setCanvasDimensions(Number(canvasWidthInput.value), Number(canvasHeightInput.value), { renderScene: false });
const stageResizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(resizeStagePreview) : null;
if (stageResizeObserver) stageResizeObserver.observe(stageViewport);
const editorResizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(syncEditorLayers) : null;
if (editorResizeObserver) editorResizeObserver.observe(editor);
else window.addEventListener('resize', syncEditorLayers);
window.addEventListener('resize', resizeStagePreview);
requestAnimationFrame(resizeStagePreview);
renderSceneList();
updateLineNumbers();
activeScene = runScene();
refreshSpeechVoices();
renderSubtitleControls();
