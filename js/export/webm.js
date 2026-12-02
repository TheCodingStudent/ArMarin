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
  const endTime = endSeconds * 1000;
  const excludedAnimations = activeScene.animations.filter(animation => animation.start < startTime || animation.end > endTime);
  const lateShapes = activeScene.shapes.filter(shape => shape.visibilityAt !== undefined && shape.visibilityAt > endTime);
  if (excludedAnimations.length || lateShapes.length) {
    activeScene.warn(`${excludedAnimations.length + lateShapes.length} animación(es) o aparición(es) quedan parcial o totalmente fuera del intervalo exportado.`);
  }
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

