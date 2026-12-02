function showSceneWarnings(warnings = []) {
  const warning = document.querySelector('#statusBarWarning');
  if (!warning) return;
  warning.hidden = warnings.length === 0;
  warning.textContent = warnings.length ? `⚠ ${warnings.length} advertencia${warnings.length === 1 ? '' : 's'}: ${warnings[0]}` : '';
  warning.title = warnings.join('\n');
  statusBar.classList.toggle('has-scene-warning', warnings.length > 0);
}

function inspectorValue(value, seen = new WeakSet()) {
  if (typeof value === 'function') return '[Función]';
  if (!value || typeof value !== 'object') return value;
  if (value.node && value.scene) return `[Primitiva ${value.type}]`;
  if (seen.has(value)) return '[Referencia circular]';
  seen.add(value);
  if (Array.isArray(value)) return value.map(item => inspectorValue(item, seen));
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, inspectorValue(item, seen)]));
}

let inspectedScene = null;
function refreshPrimitiveDebugger(scene = activeScene) {
  if (!primitiveDebugger || !scene) return;
  const selectedIndex = inspectedScene === scene ? Number(primitiveDebuggerSelect.value) || 0 : 0;
  primitiveDebuggerSummary.textContent = `Objetos: ${scene.shapes.length}`;
  if (inspectedScene !== scene || primitiveDebuggerSelect.options.length !== scene.shapes.length) {
    primitiveDebuggerSelect.replaceChildren(...scene.shapes.map((shape, index) => new Option(`${shape.type} #${index + 1}`, String(index))));
    primitiveDebuggerSelect.value = String(Math.min(selectedIndex, Math.max(0, scene.shapes.length - 1)));
    inspectedScene = scene;
  }
  const shape = scene.shapes[Number(primitiveDebuggerSelect.value) || 0];
  primitiveDebuggerDetails.textContent = shape
    ? JSON.stringify({ type: shape.type, timeMs: Math.round(scene.currentTime), properties: inspectorValue(shape.currentProps || shape.props), ...(shape.mathCoordinates ? { mathCoordinates: inspectorValue(shape.mathCoordinates) } : {}) }, null, 2)
    : 'Esta escena no contiene primitivas.';
}

function contextualizeRuntimeError(error) {
  const match = String(error.stack || '').match(/<anonymous>:(\d+):(\d+)/);
  const line = match ? Number(match[1]) : null;
  const message = String(error.message || error);
  const suggestion = /is not defined|no está definido/i.test(message)
    ? 'Comprueba el nombre y declara la variable antes de usarla.'
    : /is not a function|no es una función/i.test(message)
      ? 'Comprueba que el objeto tenga ese método y que la figura se haya creado correctamente.'
      : /Cannot read properties|undefined/i.test(message)
        ? 'Comprueba que el objeto exista y que la propiedad esté disponible para esta primitiva.'
        : 'Revisa las propiedades y argumentos de la llamada indicada.';
  const code = line ? editor.value.split('\n')[line - 1]?.trim() : '';
  syntaxErrorLine = line;
  syntaxStatus.textContent = `${line ? `Línea ${line}: ` : ''}${message} ${suggestion}`;
  syntaxStatus.classList.add('has-error');
  updateLineNumbers();
  return `Error${line ? ` en línea ${line}` : ''}: ${message}. ${suggestion}${code ? ` Código: ${code}` : ''}`;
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
  scene.playbackRate = playbackRate;
  const draw = makeDraw(scene);
  scene.reset();
  try {
    if (!validateSyntax()) { updateLineNumbers(); return null; }
    new Function('draw', 'Bezier', 'Create', 'AddAt', 'DrawLine', 'FillIn', 'CreateFillIn', 'WriteTex', normalizeCode(editor.value))(draw, Bezier, Create, AddAt, DrawLine, FillIn, CreateFillIn, WriteTex);
    scene.onWarning = showSceneWarnings;
    validateScene(scene);
    showSceneWarnings(scene.warnings);
    refreshPrimitiveDebugger(scene);
    scene.baseDuration = scene.duration;
    syncSceneDuration(scene);
    renderSubtitleTimeline(scene);
    updateTimeline(0, 0, scene.duration);
    refreshPrimitiveDebugger(scene);
    status.textContent = scene.duration ? 'Escena lista' : 'Añade una animación';
    return scene;
  } catch (error) {
    status.textContent = contextualizeRuntimeError(error);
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
  updateSubtitlePlaybackTime(current);
  if (primitiveDebugger?.open) refreshPrimitiveDebugger();
}

primitiveDebuggerSelect?.addEventListener('change', () => refreshPrimitiveDebugger());

function setPlaybackUI(isPlaying) {
  timelinePlay.textContent = isPlaying ? '❚❚' : '▶';
  timelinePlay.setAttribute('aria-label', isPlaying ? 'Pausar animación' : 'Reproducir animación');
  timelinePlay.setAttribute('title', isPlaying ? 'Pausar' : 'Reproducir');
  timelinePlay.classList.toggle('is-playing', isPlaying);
}

function finishPlayback(scene) {
  setPlaybackUI(false);
  cancelSpeechPlayback();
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
    if (playbackRate !== 1) cancelSpeechPlayback();
    syncSceneDuration(activeScene, true);
    renderSubtitleTimeline();
    activeScene.play((progress, current, duration) => { updateTimeline(progress, current, duration); }, () => finishPlayback(activeScene));
    if (window.speechSynthesis && playbackRate === 1) window.speechSynthesis.resume();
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
  play();
}

editor.addEventListener('input', () => {
  currentScene().code = editor.value;
  if (activeScene?.running) activeScene.pause();
  cancelSpeechPlayback();
  startedSpeechCaptionIds.clear();
  activeScene = null;
  const valid = validateSyntax();
  updateLineNumbers();
  status.textContent = valid ? 'Cambios sin reproducir' : 'Corrige el código para reproducir';
  if (!findReplacePanel.hidden) updateFindResultCount();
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
editor.addEventListener('scroll', () => {
  syncEditorLayers();
});
editor.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && !event.altKey) {
    const key = event.key.toLowerCase();
    const command = key === 'z' ? (event.shiftKey ? 'redo' : 'undo') : key === 'y' ? 'redo' : null;
    if (command && runFallbackEditorHistory(command)) {
      event.preventDefault();
      return;
    }
  }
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
function toggleFileMenu(force) {
  const open = typeof force === 'boolean' ? force : fileMenu.hasAttribute('hidden');
  if (open) { toggleEditMenu(false); toggleInsertMenu(false); toggleViewMenu(false); }
  fileMenu.toggleAttribute('hidden', !open);
  fileMenuButton.setAttribute('aria-expanded', String(open));
}

function toggleEditMenu(force) {
  const open = typeof force === 'boolean' ? force : editMenu.hasAttribute('hidden');
  if (open) { toggleFileMenu(false); toggleInsertMenu(false); toggleViewMenu(false); }
  editMenu.toggleAttribute('hidden', !open);
  editMenuButton.setAttribute('aria-expanded', String(open));
  if (open) updateEditCommands();
}

function toggleInsertMenu(force) {
  const open = typeof force === 'boolean' ? force : insertMenu.hasAttribute('hidden');
  if (open) { toggleFileMenu(false); toggleEditMenu(false); toggleViewMenu(false); }
  insertMenu.toggleAttribute('hidden', !open);
  insertMenuButton.setAttribute('aria-expanded', String(open));
}

function toggleViewMenu(force) {
  const open = typeof force === 'boolean' ? force : viewMenu.hasAttribute('hidden');
  if (open) { toggleFileMenu(false); toggleEditMenu(false); toggleInsertMenu(false); }
  viewMenu.toggleAttribute('hidden', !open);
  viewMenuButton.setAttribute('aria-expanded', String(open));
}

function closeMenus() {
  toggleFileMenu(false);
  toggleEditMenu(false);
  toggleInsertMenu(false);
  toggleViewMenu(false);
}

function updateEditCommands() {
  const hasSelection = editor.selectionStart !== editor.selectionEnd;
  cutCode.disabled = !hasSelection;
  copyCode.disabled = !hasSelection;
}

function focusCodeEditor() {
  if (workspace.classList.contains('hide-code')) {
    workspace.classList.remove('hide-code');
    toggleCode.checked = true;
  }
  if (workspace.classList.contains('code-collapsed')) setCodeCollapsed(false);
  editor.focus();
}

function runHistoryCommand(command) {
  toggleEditMenu(false);
  focusCodeEditor();
  const previousValue = editor.value;
  const succeeded = document.execCommand(command);
  if (succeeded && editor.value !== previousValue) return;
  if (runFallbackEditorHistory(command)) return;
  if (!succeeded) status.textContent = command === 'undo' ? 'No hay cambios para deshacer' : 'No hay cambios para rehacer';
}

const fallbackEditorHistory = [];
let fallbackEditorHistoryIndex = 0;

function runFallbackEditorHistory(command) {
  const scene = currentScene();
  const entry = command === 'undo'
    ? fallbackEditorHistory[fallbackEditorHistoryIndex - 1]
    : fallbackEditorHistory[fallbackEditorHistoryIndex];
  if (!entry || entry.scene !== scene) return false;
  const expectedValue = command === 'undo' ? entry.after : entry.before;
  if (editor.value !== expectedValue) return false;
  editor.value = command === 'undo' ? entry.before : entry.after;
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  const selectionStart = command === 'undo' ? entry.beforeSelectionStart : entry.afterSelectionStart;
  const selectionEnd = command === 'undo' ? entry.beforeSelectionEnd : entry.afterSelectionEnd;
  editor.setSelectionRange(selectionStart, selectionEnd);
  fallbackEditorHistoryIndex += command === 'undo' ? -1 : 1;
  return true;
}

function replaceEditorSelection(start, end, text) {
  focusCodeEditor();
  editor.setSelectionRange(start, end);
  const command = text ? 'insertText' : 'delete';
  const succeeded = command === 'insertText'
    ? document.execCommand(command, false, text)
    : document.execCommand(command);
  if (!succeeded && typeof editor.setRangeText === 'function') {
    const before = editor.value;
    const beforeSelectionStart = editor.selectionStart;
    const beforeSelectionEnd = editor.selectionEnd;
    editor.setRangeText(text, start, end, 'end');
    const after = editor.value;
    if (before !== after) {
      fallbackEditorHistory.splice(fallbackEditorHistoryIndex);
      fallbackEditorHistory.push({
        scene: currentScene(),
        before,
        after,
        beforeSelectionStart,
        beforeSelectionEnd,
        afterSelectionStart: editor.selectionStart,
        afterSelectionEnd: editor.selectionEnd
      });
      fallbackEditorHistoryIndex = fallbackEditorHistory.length;
    }
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }
  if (!succeeded) {
    const message = 'El navegador no pudo aplicar el cambio al código.';
    status.textContent = message;
    console.error(message);
  }
  return succeeded;
}

function reportClipboardError(action, error) {
  const message = `No se pudo ${action} en el portapapeles. Revisa los permisos del navegador.`;
  status.textContent = message;
  console.error(message, error);
}

async function writeCodeClipboard(cut) {
  const start = editor.selectionStart;
  const end = editor.selectionEnd;
  if (start === end) {
    status.textContent = `Selecciona texto para ${cut ? 'cortar' : 'copiar'}`;
    return;
  }

  const originalValue = editor.value;
  const selectedText = originalValue.slice(start, end);
  if (!navigator.clipboard?.writeText) {
    reportClipboardError(cut ? 'cortar' : 'copiar', new Error('Clipboard API no disponible'));
    return;
  }

  let writePromise;
  try {
    writePromise = navigator.clipboard.writeText(selectedText);
  } catch (error) {
    reportClipboardError(cut ? 'cortar' : 'copiar', error);
    return;
  }
  toggleEditMenu(false);

  try {
    await writePromise;
  } catch (error) {
    reportClipboardError(cut ? 'cortar' : 'copiar', error);
    return;
  }

  if (cut && editor.value !== originalValue) {
    status.textContent = 'El código cambió antes de cortar; el texto copiado se conservó.';
    return;
  }

  if (cut) {
    if (!replaceEditorSelection(start, end, '')) return;
    status.textContent = 'Texto cortado';
  } else {
    focusCodeEditor();
    editor.setSelectionRange(start, end);
    status.textContent = 'Texto copiado';
  }
}

async function pasteCodeFromClipboard() {
  const start = editor.selectionStart;
  const end = editor.selectionEnd;
  const originalValue = editor.value;
  if (!navigator.clipboard?.readText) {
    reportClipboardError('pegar', new Error('Clipboard API no disponible'));
    return;
  }

  let readPromise;
  try {
    readPromise = navigator.clipboard.readText();
  } catch (error) {
    reportClipboardError('pegar', error);
    return;
  }
  toggleEditMenu(false);

  let text;
  try {
    text = await readPromise;
  } catch (error) {
    reportClipboardError('pegar', error);
    return;
  }

  if (editor.value !== originalValue) {
    status.textContent = 'El código cambió antes de pegar; no se modificó.';
    return;
  }

  if (!replaceEditorSelection(start, end, text)) return;
  status.textContent = 'Texto pegado';
}

function findMatchPositions() {
  return searchMatchPositions(editor.value, codeFindInput.value);
}

function updateFindResultCount() {
  const query = codeFindInput.value;
  const matches = findMatchPositions();
  if (!query) {
    findResultCount.textContent = '0 resultados';
  } else if (!matches.length) {
    findResultCount.textContent = 'Sin resultados';
  } else {
    const activeIndex = matches.findIndex(index =>
      index === editor.selectionStart && editor.selectionEnd === index + query.length
    );
    findResultCount.textContent = activeIndex >= 0
      ? `${activeIndex + 1} de ${matches.length}`
      : `${matches.length} resultados`;
  }
  return matches;
}

function findNextMatch(direction = 1) {
  const matches = updateFindResultCount();
  if (!codeFindInput.value || !matches.length) {
    updateLineNumbers();
    return false;
  }

  const cursor = direction > 0 ? editor.selectionEnd : editor.selectionStart;
  let matchIndex = direction > 0
    ? matches.findIndex(index => index >= cursor)
    : -1;
  if (direction < 0) {
    for (let index = matches.length - 1; index >= 0; index -= 1) {
      if (matches[index] < cursor) {
        matchIndex = index;
        break;
      }
    }
  }
  if (matchIndex < 0) matchIndex = direction > 0 ? 0 : matches.length - 1;

  const start = matches[matchIndex];
  editor.setSelectionRange(start, start + codeFindInput.value.length);
  updateFindResultCount();
  updateLineNumbers();
  return true;
}

function openFindReplace(showReplace) {
  closeMenus();
  if (workspace.classList.contains('hide-code')) {
    workspace.classList.remove('hide-code');
    toggleCode.checked = true;
  }
  if (workspace.classList.contains('code-collapsed')) setCodeCollapsed(false);

  const selection = editor.value.slice(editor.selectionStart, editor.selectionEnd);
  if (selection && !/[\r\n]/.test(selection)) codeFindInput.value = selection;
  findReplacePanel.hidden = false;
  replaceRow.hidden = !showReplace;
  codeFindInput.focus();
  codeFindInput.select();
  updateFindResultCount();
  if (codeFindInput.value) findNextMatch(1);
  else updateLineNumbers();
}

function closeFindReplace() {
  findReplacePanel.hidden = true;
  updateLineNumbers();
  editor.focus();
}

function replaceCurrentMatch() {
  const query = codeFindInput.value;
  if (!query) {
    findResultCount.textContent = 'Escribe texto para buscar';
    return;
  }

  if (editor.value.slice(editor.selectionStart, editor.selectionEnd).toLowerCase() !== query.toLowerCase()) {
    if (!findNextMatch(1)) return;
  }
  const start = editor.selectionStart;
  const end = editor.selectionEnd;
  if (!replaceEditorSelection(start, end, codeReplaceInput.value)) return;
  findNextMatch(1);
}

function replaceAllMatches() {
  const query = codeFindInput.value;
  if (!query) {
    findResultCount.textContent = 'Escribe texto para buscar';
    return;
  }

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const expression = new RegExp(escapedQuery, 'gi');
  const matches = editor.value.match(expression);
  if (!matches) {
    findResultCount.textContent = 'Sin resultados';
    return;
  }

  const updatedValue = editor.value.replace(expression, () => codeReplaceInput.value);
  if (updatedValue !== editor.value && !replaceEditorSelection(0, editor.value.length, updatedValue)) return;
  findResultCount.textContent = `${matches.length} reemplazos`;
}

fileMenuButton.addEventListener('click', event => { event.stopPropagation(); toggleFileMenu(); });
editMenuButton.addEventListener('click', event => { event.stopPropagation(); toggleEditMenu(); });
viewMenuButton.addEventListener('click', event => { event.stopPropagation(); toggleViewMenu(); });
document.addEventListener('click', event => {
  if (!event.target.closest('.menu-group')) closeMenus();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeMenus();
    if (!findReplacePanel.hidden) closeFindReplace();
    return;
  }
  if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
  const key = event.key.toLowerCase();
  if (key === 'f' || key === 'h') {
    event.preventDefault();
    openFindReplace(key === 'h');
  }
});

undoCode.addEventListener('click', () => runHistoryCommand('undo'));
redoCode.addEventListener('click', () => runHistoryCommand('redo'));
cutCode.addEventListener('click', () => writeCodeClipboard(true));
copyCode.addEventListener('click', () => writeCodeClipboard(false));
pasteCode.addEventListener('click', pasteCodeFromClipboard);
findCode.addEventListener('click', () => openFindReplace(false));
replaceCode.addEventListener('click', () => openFindReplace(true));
findPrevious.addEventListener('click', () => findNextMatch(-1));
findNext.addEventListener('click', () => findNextMatch(1));
findClose.addEventListener('click', closeFindReplace);
replaceCurrent.addEventListener('click', replaceCurrentMatch);
replaceAll.addEventListener('click', replaceAllMatches);
codeFindInput.addEventListener('input', () => findNextMatch(1));
codeFindInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    findNextMatch(event.shiftKey ? -1 : 1);
  }
});
codeReplaceInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    replaceCurrentMatch();
  }
});
editor.addEventListener('select', updateEditCommands);
editor.addEventListener('keyup', updateEditCommands);
editor.addEventListener('mouseup', updateEditCommands);

newCode.addEventListener('click', () => {
  scenes[activeSceneIndex].code = editor.value;
  saveEditorView(scenes[activeSceneIndex]);
  cancelSpeechPlayback();
  startedSpeechCaptionIds.clear();
  if (activeScene?.running) activeScene.pause();
  setPlaybackUI(false);
  currentPlaybackTimeMs = 0;
  scenes.push({ id: nextSceneId, name: `escena-${nextSceneId}`, code: '', subtitles: [] });
  nextSceneId += 1;
  activeSceneIndex = scenes.length - 1;
  activeScene = null;
  editor.value = '';
  renderSubtitleControls();
  renderSceneList();
  updateLineNumbers();
  validateSyntax();
  activeScene = runScene();
  restoreEditorView();
  status.textContent = 'Escena nueva';
  toggleFileMenu(false);
});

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
  const subtitleWidth = workspace.classList.contains('subtitles-expanded')
    ? document.querySelector('#subtitleSidebar').getBoundingClientRect().width
    : parseFloat(getComputedStyle(workspace).getPropertyValue('--subtitle-column')) || 54;
  const maximum = Math.max(minimum, Math.min(900, bounds.width - 38 - subtitleWidth - 320));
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

function setCodeCollapsed(collapsed) {
  workspace.classList.toggle('code-collapsed', collapsed);
  codeCollapse.textContent = collapsed ? '›' : '‹';
  const label = collapsed ? 'Expandir editor de código' : 'Colapsar editor de código';
  codeCollapse.setAttribute('aria-label', label);
  codeCollapse.title = label;
}
codeCollapse.addEventListener('click', () => setCodeCollapsed(!workspace.classList.contains('code-collapsed')));
toggleCode.addEventListener('change', () => workspace.classList.toggle('hide-code', !toggleCode.checked));
toggleWrap.addEventListener('change', () => {
  workspace.classList.toggle('wrap-text', toggleWrap.checked);
  syncEditorLayers();
});

