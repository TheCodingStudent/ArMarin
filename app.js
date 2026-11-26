const editor = document.querySelector('#codeEditor');
const lineNumbers = document.querySelector('#lineNumbers');
const codeHighlight = document.querySelector('#codeHighlight');
const codeTooltip = document.querySelector('#codeTooltip');
const stage = document.querySelector('#stage');
const playButton = document.querySelector('#playButton');
const timelinePlay = document.querySelector('#timelinePlay');
const timelineSlider = document.querySelector('#timelineSlider');
const timelineTime = document.querySelector('#timelineTime');
const status = document.querySelector('#sceneStatus');
const durationLabel = document.querySelector('#durationLabel');
const editorView = document.querySelector('#editorView');
const docsView = document.querySelector('#docsView');
const docsTab = document.querySelector('#docsTab');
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
const stageFrame = document.querySelector('.stage-frame');
const coordinateIndicator = document.querySelector('#coordinateIndicator');

const example = `// Crea formas y anímalas con una API pequeña.
const circle = draw.circle({
  x: 170, y: 280, radius: 58,
  fill: "#F07D62"
});

circle.animate({
  x: 730,
  duration: 1100,
  easing: "easeInOut"
});

const rectangle = draw.rect({
  x: 450, y: 280, width: 150, height: 100,
  radius: 12, fill: "#A8E4C7",
  opacity: 1
});

rectangle.animate({ opacity: 0, scale: 1.12, duration: 650 });
rectangle.animate({ rotation: 8, duration: 500 });

draw.text("hola, movimiento", {
  x: 450, y: 470, fill: "#182321",
  fontSize: 24, anchor: "middle", opacity: 1
}).animate({ opacity: 0, duration: 700 });`;

const scenes = [{ id: 1, name: 'escena', code: example }];
let activeSceneIndex = 0;
let nextSceneId = 2;
editor.value = scenes[activeSceneIndex].code;
let activeScene = null;
let syntaxErrorLine = null;

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlightCode(value) {
  const tokenPattern = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:const|let|var|new|return|true|false|null|undefined)\b|\b(?:draw|circle|dot|rect|line|polygon|arc|arrow|path|trace|axes|functionGraph|FunctionGraph|background|text|tex|group|animate|Bezier|moveTo|shift|scaleTo|rotate|setColor|addUpdater)\b|\b\d+(?:\.\d+)?\b|\b(?:x|y|x1|y1|x2|y2|radius|width|height|fill|border|borderWidth|borderStyle|gridColor|majorGridColor|minorGridColor|axisColor|axisWidth|majorStep|minorStep|xMajorStep|yMajorStep|xMinorStep|yMinorStep|opacity|scale|rotation|duration|delay|easing|fontSize|anchor|points|startAngle|endAngle|xRange|yRange|samples|d|source)\b/g;
  const highlightLine = line => escapeHtml(line).replace(tokenPattern, token => {
    if (token.startsWith('//') || token.startsWith('/*')) return `<span class="comment">${token}</span>`;
    if (token.startsWith('"') || token.startsWith("'")) {
      const color = token.match(/#[0-9a-fA-F]{3,6}\b/)?.[0];
      return color ? `<span class="string color-token" style="--token-color:${color}">${token}</span>` : `<span class="string">${token}</span>`;
    }
    if (/^\d/.test(token)) return `<span class="number">${token}</span>`;
    if (/^(const|let|var|new|return|true|false|null|undefined)$/.test(token)) return `<span class="keyword">${token}</span>`;
    if (/^(draw|circle|dot|rect|line|polygon|arc|arrow|path|trace|axes|functionGraph|FunctionGraph|background|text|tex|group|animate|Bezier|moveTo|shift|scaleTo|rotate|setColor|addUpdater)$/.test(token)) return `<span class="function">${token}</span>`;
    return `<span class="property">${token}</span>`;
  });
  return value.split('\n').map((line, index) => `<span class="${index + 1 === syntaxErrorLine ? 'syntax-error-line' : ''}">${highlightLine(line) || ' '}</span>`).join('\n');
}

function updateLineNumbers() {
  const count = editor.value.split('\n').length;
  lineNumbers.innerHTML = Array.from({ length: count }, (_, index) => `<span class="${index + 1 === syntaxErrorLine ? 'line-number-error' : ''}">${index + 1}</span>`).join('\n');
  codeHighlight.innerHTML = `${highlightCode(editor.value)}\n`;
}

const codeHints = {
  circle: ['draw.circle(props)', 'Crea un círculo centrado en x, y.', 'x, y, radius, fill, border, borderWidth, borderStyle'],
  dot: ['draw.dot(props)', 'Crea un punto pequeño.', 'x, y, radius, fill, border, opacity'],
  rect: ['draw.rect(props)', 'Crea un rectángulo centrado; puede tener esquinas redondeadas.', 'x, y, width, height, radius, fill, border, borderWidth, borderStyle'],
  line: ['draw.line(props)', 'Crea una línea entre dos puntos del lienzo.', 'x1, y1, x2, y2, border, borderWidth, borderStyle'],
  polygon: ['draw.polygon(props)', 'Crea un polígono a partir de puntos [x, y].', 'points, fill, border, borderWidth, borderStyle'],
  arc: ['draw.arc(props)', 'Crea un arco circular.', 'x, y, radius, startAngle, endAngle, border'],
  arrow: ['draw.arrow(props)', 'Crea una flecha entre dos puntos.', 'x1, y1, x2, y2, border, borderWidth'],
  path: ['draw.path(props)', 'Dibuja una trayectoria SVG personalizada.', 'd, fill, border, borderWidth, borderStyle'],
  trace: ['draw.trace(source, props)', 'Graba la posición de una figura y dibuja su trayectoria.', 'source, border, borderWidth, fill'],
  axes: ['draw.axes(props)', 'Crea un sistema de coordenadas matemáticas configurable.', 'x, y, width, height, xRange, yRange, majorStep, minorStep, xMajorStep, yMajorStep, xMinorStep, yMinorStep, majorGridColor, majorGridWidth, minorGridColor, minorGridWidth, axisColor, axisWidth'],
  functionGraph: ['draw.functionGraph(fn, props)', 'Dibuja una función matemática.', 'fn, axes, xRange, yRange, samples'],
  FunctionGraph: ['draw.FunctionGraph(fn, props)', 'Dibuja una función matemática.', 'fn, axes, xRange, yRange, samples'],
  background: ['draw.background(props)', 'Crea el fondo de la escena detrás de las figuras.', 'fill y opacity; también acepta animate'],
  text: ['draw.text(value, props)', 'Crea texto en una posición del lienzo.', 'x, y, fill, fontSize, anchor, opacity'],
  tex: ['draw.tex(latex, props)', 'Renderiza una expresión LaTeX con MathJax.', 'latex, x, y, width, height'],
  group: ['draw.group(members)', 'Agrupa figuras para moverlas y animarlas juntas.', 'add, remove, animate, shift, setColor'],
  wait: ['draw.wait(milliseconds)', 'Mantiene viva la escena para reproducir updaters.', 'Duración en milisegundos'],
  animate: ['shape.animate(props)', 'Anima cambios de propiedades en secuencia.', 'duration, delay, easing y propiedades de la figura'],
  Bezier: ['Bezier(x1, y1, x2, y2)', 'Crea una curva cúbica con la misma forma que CSS.', 'x1 y x2 entre 0 y 1; se usa en easing'],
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
  if (activeScene?.running) activeScene.pause();
  activeScene = null;
  activeSceneIndex = index;
  editor.value = currentScene().code;
  syntaxErrorLine = null;
  renderSceneList();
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
    const shape = scene.add('axes', { x: 450, y: 280, width: 700, height: 400, xRange: [-5, 5], yRange: [-3, 3], ...base, border: '#182321', borderWidth: 2, ...props });
    shape.toCanvas = (x, y) => ({ x: shape.props.x - shape.props.width / 2 + ((x - shape.props.xRange[0]) / (shape.props.xRange[1] - shape.props.xRange[0])) * shape.props.width, y: shape.props.y + shape.props.height / 2 - ((y - shape.props.yRange[0]) / (shape.props.yRange[1] - shape.props.yRange[0])) * shape.props.height });
    return shape;
  };
  return {
    circle: (props = {}) => scene.add('circle', shapeProps('circle', { x: 0, y: 0, radius: 20, ...base }, props)),
    dot: (props = {}) => scene.add('dot', shapeProps('dot', { x: 0, y: 0, radius: 5, ...base, fill: '#182321' }, props)),
    rect: (props = {}) => scene.add('rect', shapeProps('rect', { x: 0, y: 0, width: 100, height: 80, radius: 0, ...base }, props)),
    line: (props = {}) => scene.add('line', shapeProps('line', { x1: 0, y1: 0, x2: 100, y2: 100, ...base }, props)),
    arrow: (props = {}) => scene.add('arrow', shapeProps('arrow', { x1: 0, y1: 0, x2: 100, y2: 100, ...base, border: '#182321', borderWidth: 3 }, props)),
    polygon: (props = {}) => scene.add('polygon', shapeProps('polygon', { points: [], ...base }, props)),
    arc: (props = {}) => scene.add('arc', shapeProps('arc', { x: 0, y: 0, radius: 50, startAngle: 0, endAngle: 90, ...base, border: '#182321', borderWidth: 3 }, props)),
    path: (props = {}) => scene.add('path', { d: '', ...base, ...props }),
    Path: (props = {}) => scene.add('path', { d: '', ...base, ...props }),
    trace: (source, props = {}) => scene.add('trace', { source, d: '', ...base, fill: 'none', border: '#F07D62', borderWidth: 2, ...props }),
    axes,
    functionGraph: (fn, props = {}) => scene.add('functionGraph', shapeProps('functionGraph', { fn, samples: 160, ...base, border: '#F07D62', borderWidth: 3 }, props)),
    FunctionGraph: (fn, props = {}) => scene.add('functionGraph', shapeProps('functionGraph', { fn, samples: 160, ...base, border: '#F07D62', borderWidth: 3 }, props)),
    background: (props = {}) => scene.add('background', { fill: '#F7F8F2', border: 'none', borderWidth: 0, borderStyle: 'solid', opacity: 1, ...props }),
    group: members => scene.group(members),
    wait: (duration = 1000) => { scene.duration = Math.max(scene.duration, Math.max(1, Number(duration))); return scene; },
    text: (value, props = {}) => scene.add('text', { text: value, x: 0, y: 0, fill: 'none', fontSize: 20, anchor: 'start', opacity: 1, ...props }),
    tex: (latex, props = {}) => scene.add('tex', { latex, x: 0, y: 0, width: 220, height: 60, opacity: 1, ...props })
  };
}

function validateSyntax() {
  try {
    new Function('draw', 'Bezier', normalizeCode(editor.value));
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
    new Function('draw', 'Bezier', normalizeCode(editor.value))(draw, Bezier);
    updateTimeline(0, 0, scene.duration);
    durationLabel.textContent = scene.duration ? `duración ${Math.ceil(scene.duration / 100) / 10}s` : 'sin animaciones';
    status.textContent = scene.duration ? 'Escena lista' : 'Añade una animación';
    return scene;
  } catch (error) {
    status.textContent = `Error: ${error.message}`;
    durationLabel.textContent = 'revisa el código';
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
}

function setPlaybackUI(isPlaying) {
  playButton.classList.toggle('is-playing', isPlaying);
  playButton.querySelector('span:first-child').textContent = isPlaying ? '❚❚' : '▶';
  playButton.querySelector('span:last-child').textContent = isPlaying ? 'Pausar' : 'Reproducir';
  timelinePlay.textContent = isPlaying ? '❚❚' : '▶';
  timelinePlay.setAttribute('aria-label', isPlaying ? 'Pausar animación' : 'Reproducir animación');
  timelinePlay.setAttribute('title', isPlaying ? 'Pausar' : 'Reproducir');
  timelinePlay.classList.toggle('is-playing', isPlaying);
}

function finishPlayback(scene) {
  setPlaybackUI(false);
  status.textContent = 'Lista para reproducir';
  durationLabel.textContent = scene.duration ? `duración ${Math.ceil(scene.duration / 100) / 10}s` : 'sin animaciones';
}

function play() {
  if (!activeScene) activeScene = runScene();
  if (!activeScene) return;
  if (activeScene.running) { activeScene.pause(); setPlaybackUI(false); status.textContent = 'Pausada'; return; }
  if (activeScene.paused) { activeScene.resume(); setPlaybackUI(true); status.textContent = 'La escena está en movimiento'; return; }
  setPlaybackUI(true); status.textContent = 'La escena está en movimiento';
  activeScene.play((progress, current, duration) => { updateTimeline(progress, current, duration); }, () => finishPlayback(activeScene));
}

editor.addEventListener('input', () => {
  currentScene().code = editor.value;
  if (activeScene?.running) activeScene.pause();
  activeScene = null;
  const valid = validateSyntax();
  updateLineNumbers();
  status.textContent = valid ? 'Cambios sin reproducir' : 'Corrige el código para reproducir';
});
editor.addEventListener('mousemove', updateCodeTooltip);
editor.addEventListener('mouseleave', hideCodeTooltip);

function updateCoordinateIndicator(event) {
  if (!stageFrame || !coordinateIndicator || !stage) return;
  const frameRect = stageFrame.getBoundingClientRect();
  const stageRect = stage.getBoundingClientRect();
  const matrix = stage.getScreenCTM?.();
  let x = (event.clientX - stageRect.left) * 900 / stageRect.width;
  let y = (event.clientY - stageRect.top) * 560 / stageRect.height;
  if (matrix && window.DOMPoint) {
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    x = point.x;
    y = point.y;
  }
  x = Math.max(0, Math.min(900, Math.round(x)));
  y = Math.max(0, Math.min(560, Math.round(y)));
  coordinateIndicator.textContent = `x: ${x} · y: ${y}`;
  coordinateIndicator.style.left = `${event.clientX - frameRect.left}px`;
  coordinateIndicator.style.top = `${event.clientY - frameRect.top}px`;
  coordinateIndicator.classList.add('is-visible');
}

function hideCoordinateIndicator() {
  coordinateIndicator?.classList.remove('is-visible');
}

stage?.addEventListener('pointermove', updateCoordinateIndicator);
stage?.addEventListener('pointerleave', hideCoordinateIndicator);
stage?.addEventListener('pointercancel', hideCoordinateIndicator);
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
editor.addEventListener('scroll', () => { lineNumbers.scrollTop = editor.scrollTop; codeHighlight.scrollTop = editor.scrollTop; codeHighlight.scrollLeft = editor.scrollLeft; });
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
  docsView.setAttribute('aria-hidden', 'true');
  docsTab.setAttribute('aria-selected', 'false');
  docsTab.classList.remove('is-active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showDocs() {
  editorView.classList.add('is-hidden');
  docsView.classList.remove('is-hidden');
  docsView.setAttribute('aria-hidden', 'false');
  docsTab.setAttribute('aria-selected', 'true');
  docsTab.classList.add('is-active');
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
  scenes.push({ id: nextSceneId, name: `escena-${nextSceneId}`, code: '' });
  nextSceneId += 1;
  activeSceneIndex = scenes.length - 1;
  activeScene = null;
  editor.value = '';
  renderSceneList();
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
    scenes: scenes.map(scene => ({ id: scene.id, name: scene.name, code: scene.code }))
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
      const loadedScenes = project.scenes.map((scene, index) => ({
        id: Number(scene.id) || index + 1,
        name: normalizeSceneName(scene.name || `escena-${index + 1}`),
        code: String(scene.code || '')
      }));
      scenes.splice(0, scenes.length, ...loadedScenes);
      const loadedIndex = scenes.findIndex(scene => scene.id === project.activeSceneId);
      activeSceneIndex = loadedIndex >= 0 ? loadedIndex : 0;
      nextSceneId = Math.max(...scenes.map(scene => scene.id)) + 1;
      if (activeScene?.running) activeScene.pause();
      activeScene = null;
      editor.value = currentScene().code;
      renderSceneList();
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
  const maximum = Math.max(minimum, Math.min(900, bounds.width - 420));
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
toggleWrap.addEventListener('change', () => workspace.classList.toggle('wrap-text', toggleWrap.checked));

playButton.addEventListener('click', play);
timelinePlay.addEventListener('click', play);
timelineSlider.addEventListener('input', () => {
  if (!activeScene) activeScene = runScene();
  if (!activeScene) return;
  activeScene.seek((Number(timelineSlider.value) / 1000) * activeScene.duration);
  status.textContent = activeScene.running ? 'La escena está en movimiento' : 'Pausada';
});
docsTab.addEventListener('click', showDocs);
backToEditor.addEventListener('click', showEditor);
homeButton.addEventListener('click', showEditor);
renderSceneList();
updateLineNumbers(); activeScene = runScene();
