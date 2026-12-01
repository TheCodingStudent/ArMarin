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
docsTab.addEventListener('click', showDocs);
examplesTab.addEventListener('click', showExamples);
examplesBackToEditor.addEventListener('click', showEditor);
loadIntroExample.addEventListener('click', () => {
  cancelSpeechPlayback();
  startedSpeechCaptionIds.clear();
  currentPlaybackTimeMs = 0;
  currentScene().subtitles = [];
  renderSubtitleControls();
  editor.value = introExampleCode.textContent;
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  showEditor();
  activeScene = runScene();
  if (activeScene) activeScene.seek(0);
});
backToEditor.addEventListener('click', showEditor);
homeButton.addEventListener('click', showEditor);
setCanvasDimensions(Number(canvasWidthInput.value), Number(canvasHeightInput.value), { renderScene: false });
const stageResizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(resizeStagePreview) : null;
if (stageResizeObserver) stageResizeObserver.observe(stageViewport);
const editorResizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(syncEditorLayers) : null;
if (editorResizeObserver) editorResizeObserver.observe(editor);
else window.addEventListener('resize', syncEditorLayers);
window.addEventListener('resize', resizeStagePreview);
requestAnimationFrame(resizeStagePreview);
renderSceneList();
updateLineNumbers(); activeScene = runScene();
