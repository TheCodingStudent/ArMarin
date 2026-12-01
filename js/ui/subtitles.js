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

let subtitleStyle = { ...DEFAULT_SUBTITLE_STYLE };
let selectedSpeechVoiceURI = '';
let availableSpeechVoices = [];
let currentPlaybackTimeMs = 0;
let nextSubtitleId = 1;
let activeSpeechCaptionId = null;
let activeSpeechStartedAt = null;
let activeSpeechGeneration = 0;
const startedSpeechCaptionIds = new Set();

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

function subtitleTimelineDurationMs(subtitle) {
  if (subtitle.speech && subtitle.measuredDurationMs === null) {
    return subtitle.text.trim() ? estimateSpeechDurationMs(subtitle.text) : null;
  }
  return subtitleDurationMs(subtitle);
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
  const subtitleDuration = currentScene().subtitles.reduce((duration, subtitle) => {
    const visibleDuration = subtitleTimelineDurationMs(subtitle);
    return Math.max(duration, subtitle.startMs + (visibleDuration ?? 0));
  }, 0);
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
  if (!context) return [String(text || '').replace(/\s+/g, ' ').trim()];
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
  if (subtitleLayoutContext) subtitleLayoutContext.font = `600 ${subtitleStyle.fontSize}px ${subtitleStyle.fontFamily}`;
  subtitlePreviewText.textContent = getSubtitlePage(caption, time, subtitleLayoutContext, canvasWidth * 0.86);
}

function updateSubtitlePlayhead(time = currentPlaybackTimeMs, durationOverride = null) {
  const duration = durationOverride === null ? getSubtitleTimelineDuration() : Math.max(1000, durationOverride);
  subtitleTimelinePlayhead.style.left = `${Math.max(0, Math.min(100, time / duration * 100))}%`;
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
    empty.textContent = 'Todavía no hay frases. Añade una desde la línea de tiempo o el cabezal.';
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

    const textField = document.createElement('label');
    textField.className = 'subtitle-text-field';
    textField.append('Texto de la frase');
    const text = document.createElement('textarea');
    text.dataset.field = 'text';
    text.placeholder = 'Escribe el subtítulo';
    text.setAttribute('aria-label', `Texto del subtítulo ${index + 1}`);
    text.value = subtitle.text;
    textField.appendChild(text);

    const speechLabel = document.createElement('label');
    speechLabel.className = 'subtitle-speech-toggle';
    const speech = document.createElement('input');
    speech.type = 'checkbox';
    speech.dataset.field = 'speech';
    speech.checked = subtitle.speech;
    const speechText = document.createElement('span');
    speechText.textContent = 'Leer en voz alta (Speech)';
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
        ? 'La marca muestra una estimación; pulsa «Probar voz» para medirla y habilitar la exportación.'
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
    placement.textContent = `${formatSubtitleTime(subtitle.startMs)} s`;
    actions.append(test, placement);

    card.append(heading, textField, speechLabel, times, durationStatus, actions);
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
    const visibleDuration = subtitleTimelineDurationMs(subtitle);
    marker.style.width = visibleDuration === null
      ? '4px'
      : `${Math.max(1.5, Math.min(100, visibleDuration / duration * 100))}%`;
    const durationHint = visibleDuration === null
      ? ''
      : ` · duración ${formatSubtitleTime(visibleDuration)} s${subtitle.speech && subtitle.measuredDurationMs === null ? ' (aproximada)' : ''}`;
    marker.title = `${index + 1}. ${subtitle.text || 'Subtítulo sin texto'} · ${formatSubtitleTime(subtitle.startMs)} s${durationHint}`;
    marker.setAttribute('aria-label', `Mover inicio del subtítulo ${index + 1}${durationHint}`);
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
  subtitleList.querySelector(`[data-subtitle-id="${subtitle.id}"] textarea`)?.focus();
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
  } else if (moveWholeRange) {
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

function setSubtitleSidebarExpanded(expanded) {
  subtitleSidebar.classList.toggle('is-collapsed', !expanded);
  workspace.classList.toggle('subtitles-expanded', expanded);
  subtitleSidebarToggle.setAttribute('aria-expanded', String(expanded));
  subtitleSidebarToggle.setAttribute('aria-label', expanded ? 'Subtítulos abiertos' : 'Abrir subtítulos');
  subtitleSidebarToggle.title = expanded ? 'Subtítulos abiertos' : 'Abrir subtítulos';
  document.querySelector('#subtitleSidebarContent').setAttribute('aria-hidden', String(!expanded));
}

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
}

function hideTimelineHoverTime() {
  timelineHoverTime.classList.remove('is-visible');
}

subtitleSidebarToggle.addEventListener('click', () => setSubtitleSidebarExpanded(true));
subtitleSidebarCollapse.addEventListener('click', () => setSubtitleSidebarExpanded(false));
addSubtitleButton.addEventListener('click', () => createSubtitle(currentPlaybackTimeMs));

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

timelineSlider.addEventListener('pointermove', updateTimelineHoverTime);
timelineSlider.addEventListener('pointerleave', hideTimelineHoverTime);

if (window.speechSynthesis && typeof window.speechSynthesis.addEventListener === 'function') {
  window.speechSynthesis.addEventListener('voiceschanged', refreshSpeechVoices);
}

renderSubtitleStyleControls();
refreshSpeechVoices();
