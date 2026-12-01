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

