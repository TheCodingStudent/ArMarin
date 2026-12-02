function makeDraw(scene) {
  const geometry = window.ArMarinGeometry;
  const shapeProps = (type, defaults, props = {}) => {
    return { ...defaults, ...props };
  };
  const base = { fill: 'none', border: 'none', borderWidth: 0, borderStyle: 'solid', scale: 1, rotation: 0, opacity: 1 };
  const axes = (props = {}) => {
    const shape = scene.add('axes', { x: scene.width / 2, y: scene.height / 2, width: scene.width * .78, height: scene.height * .72, xRange: [-5, 5], yRange: [-3, 3], ...base, border: '#182321', borderWidth: 2, ...props });
    const values = () => shape.currentProps || shape.props;
    shape.mathDependents = [];
    const check = () => {
      const p = values();
      if (!Array.isArray(p.xRange) || !Array.isArray(p.yRange) || p.xRange.length !== 2 || p.yRange.length !== 2 || !(p.width > 0 && p.height > 0) || ![p.x, p.y, p.width, p.height, ...p.xRange, ...p.yRange].every(Number.isFinite) || p.xRange[1] <= p.xRange[0] || p.yRange[1] <= p.yRange[0]) throw new RangeError('Los ejes requieren posición y dimensiones finitas, width/height positivos y rangos crecientes.');
    };
    shape.toCanvas = (x, y) => { check(); if (![x, y].every(Number.isFinite)) throw new TypeError('toCanvas(x, y) requiere coordenadas numéricas finitas.'); const p = values(); return { x: p.x - p.width / 2 + ((x - p.xRange[0]) / (p.xRange[1] - p.xRange[0])) * p.width, y: p.y + p.height / 2 - ((y - p.yRange[0]) / (p.yRange[1] - p.yRange[0])) * p.height }; };
    shape.toCoords = (px, py) => { check(); if (![px, py].every(Number.isFinite)) throw new TypeError('toCoords(px, py) requiere píxeles numéricos finitos.'); const p = values(); return { x: p.xRange[0] + ((px - (p.x - p.width / 2)) / p.width) * (p.xRange[1] - p.xRange[0]), y: p.yRange[0] + ((p.y + p.height / 2 - py) / p.height) * (p.yRange[1] - p.yRange[0]) }; };
    shape.point = (x, y, options = {}) => {
      const { label, showCoordinates = false, ...style } = options;
      const pixel = shape.toCanvas(x, y); const dot = scene.add('dot', { ...pixel, radius: 5, fill: '#182321', ...style });
      dot.mathCoordinates = { x, y }; const updatePoint = () => { const pos = shape.toCanvas(dot.mathCoordinates.x, dot.mathCoordinates.y); dot.setProps(pos); return pos; }; shape.mathDependents.push(updatePoint); dot.addUpdater(() => updatePoint());
      let updateLabel = () => {};
      dot.setMathPosition = (nextX, nextY) => { dot.mathCoordinates = { x: nextX, y: nextY }; updatePoint(); updateLabel(); return dot; };
      if (label || showCoordinates) { const text = scene.add('text', { x: pixel.x + 12, y: pixel.y - 12, text: label || '', fill: style.fill || '#182321', fontSize: 16 });
        updateLabel = () => { const pos = shape.toCanvas(dot.mathCoordinates.x, dot.mathCoordinates.y); const next = { x: pos.x + 12, y: pos.y - 12, text: showCoordinates ? `${label ? `${label} ` : ''}(${dot.mathCoordinates.x}, ${dot.mathCoordinates.y})` : label }; text.setProps(next); return next; }; shape.mathDependents.push(updateLabel); text.addUpdater(() => updateLabel()); dot.labelShape = text; }
      return dot;
    };
    shape.dot = shape.point;
    const getLineBounds = (point, direction) => {
      const p = geometry.point(point); const { xRange, yRange } = values(); const candidates = [];
      if (direction.x !== 0) for (const x of xRange) { const t = (x - p.x) / direction.x; const y = p.y + t * direction.y; if (y >= yRange[0] && y <= yRange[1]) candidates.push({ t, x, y }); }
      if (direction.y !== 0) for (const y of yRange) { const t = (y - p.y) / direction.y; const x = p.x + t * direction.x; if (x >= xRange[0] && x <= xRange[1]) candidates.push({ t, x, y }); }
      candidates.sort((a, b) => a.t - b.t); if (candidates.length < 2) throw new RangeError('La recta no cruza el área visible de los ejes.');
      return { from: candidates[0], to: candidates[candidates.length - 1] };
    };
    shape.line = (x1, y1, x2, y2, style = {}) => {
      if (x1 && typeof x1 === 'object' && Number.isFinite(x1.slope) && Number.isFinite(x1.intercept)) return shape.lineBySlope(x1.slope, x1.intercept, y1 || {});
      const a = shape.toCanvas(x1, y1); const b = shape.toCanvas(x2, y2); const line = scene.add('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, border: '#182321', borderWidth: 2, ...style });
      line.mathCoordinates = { from: { x: x1, y: y1 }, to: { x: x2, y: y2 } }; const updateLine = () => { const p = values(); const from = line.mathCoordinates.from; const to = line.mathCoordinates.to; if (line.mathHorizontalY !== undefined) { from.x = p.xRange[0]; to.x = p.xRange[1]; from.y = to.y = line.mathHorizontalY; } if (line.mathVerticalX !== undefined) { from.y = p.yRange[0]; to.y = p.yRange[1]; from.x = to.x = line.mathVerticalX; } if (line.mathSlope !== undefined) { from.x = p.xRange[0]; to.x = p.xRange[1]; from.y = line.mathSlope * from.x + line.mathIntercept; to.y = line.mathSlope * to.x + line.mathIntercept; } if (line.mathAcross) { const bounds = getLineBounds(line.mathAcross.point, line.mathAcross.direction); Object.assign(from, { x: bounds.from.x, y: bounds.from.y }); Object.assign(to, { x: bounds.to.x, y: bounds.to.y }); } const start = shape.toCanvas(from.x, from.y); const end = shape.toCanvas(to.x, to.y); const next = { x1: start.x, y1: start.y, x2: end.x, y2: end.y }; line.setProps(next); return next; }; line.updateMathCoordinates = updateLine; shape.mathDependents.push(updateLine); line.addUpdater(() => updateLine()); return line;
    };
    shape.vector = (from, to, style = {}) => { const line = shape.line(from[0], from[1], to[0], to[1], style); line.type = 'arrow'; line.render(); return line; };
    shape.horizontalLine = (y, style = {}) => { const line = shape.line(values().xRange[0], y, values().xRange[1], y, style); line.mathHorizontalY = y; line.updateMathCoordinates(); return line; };
    shape.verticalLine = (x, style = {}) => { const line = shape.line(x, values().yRange[0], x, values().yRange[1], style); line.mathVerticalX = x; line.updateMathCoordinates(); return line; };
    shape.lineBySlope = (slope, intercept, style = {}) => { const line = shape.line(values().xRange[0], slope * values().xRange[0] + intercept, values().xRange[1], slope * values().xRange[1] + intercept, style); line.mathSlope = slope; line.mathIntercept = intercept; line.updateMathCoordinates(); return line; };
    shape.intersection = geometry.lineIntersection;
    const lineAcross = (point, direction, style) => { const bounds = getLineBounds(point, direction); const line = shape.line(bounds.from.x, bounds.from.y, bounds.to.x, bounds.to.y, style); line.mathAcross = { point: geometry.point(point), direction }; line.updateMathCoordinates(); return line; };
    shape.parallelThrough = (point, line, style = {}) => { const result = geometry.parallelThrough(point, line); return lineAcross(point, { x: result.to.x - result.from.x, y: result.to.y - result.from.y }, style); };
    shape.perpendicularThrough = (point, line, style = {}) => { const result = geometry.perpendicularThrough(point, line); return lineAcross(point, { x: result.to.x - result.from.x, y: result.to.y - result.from.y }, style); };
    return shape;
  };
  return {
    canvas: Object.freeze({ width: scene.width, height: scene.height }),
    circle: (props = {}) => { const shape = scene.add('circle', shapeProps('circle', { x: 0, y: 0, radius: 20, ...base }, props)); shape.intersections = other => other?.type === 'circle' ? geometry.circleIntersections(shape, other) : geometry.circleLineIntersections(shape, other); return shape; },
    dot: (props = {}) => scene.add('dot', shapeProps('dot', { x: 0, y: 0, radius: 5, ...base, fill: '#182321' }, props)),
    rect: (props = {}) => scene.add('rect', shapeProps('rect', { x: 0, y: 0, width: 100, height: 80, radius: 0, ...base }, props)),
    line: (props = {}) => scene.add('line', shapeProps('line', { x1: 0, y1: 0, x2: 100, y2: 100, ...base }, props)),
    arrow: (props = {}) => scene.add('arrow', shapeProps('arrow', { x1: 0, y1: 0, x2: 100, y2: 100, ...base, border: '#182321', borderWidth: 3 }, props)),
    polygon: (props = {}) => { const shape = scene.add('polygon', shapeProps('polygon', { points: [], ...base }, props)); shape.area = () => geometry.polygonArea(shape); shape.centroid = () => geometry.centroid(shape); return shape; },
    polyline: (props = {}) => { const shape = scene.add('polyline', shapeProps('polyline', { points: [], ...base }, props)); shape.length = () => geometry.polylineLength(shape); return shape; },
    arc: (props = {}) => scene.add('arc', shapeProps('arc', { x: 0, y: 0, radius: 50, startAngle: 0, endAngle: 90, ...base, border: '#182321', borderWidth: 3 }, props)),
    path: (props = {}) => scene.add('path', { d: '', ...base, ...props }),
    Path: (props = {}) => scene.add('path', { d: '', ...base, ...props }),
    trace: (source, props = {}) => scene.add('trace', { source, d: '', ...base, fill: 'none', border: '#F07D62', borderWidth: 2, ...props }),
    axes,
    geometry,
    intersection: (first, second) => first?.type === 'circle' ? first.intersections(second)[0] || null : second?.type === 'circle' ? second.intersections(first)[0] || null : geometry.lineIntersection(first, second),
    functionGraph: (fn, props = {}) => scene.add('functionGraph', shapeProps('functionGraph', { fn, samples: 160, ...base, border: '#F07D62', borderWidth: 3 }, props)),
    FunctionGraph: (fn, props = {}) => scene.add('functionGraph', shapeProps('functionGraph', { fn, samples: 160, ...base, border: '#F07D62', borderWidth: 3 }, props)),
    background: (props = {}) => scene.add('background', { fill: '#F7F8F2', border: 'none', borderWidth: 0, borderStyle: 'solid', opacity: 1, ...props }),
    group: members => scene.group(members),
    play: (effects, options = {}) => playEffects(scene, effects, options),
    wait: (duration = 1000) => { if (Number(duration) < 0) scene.warn('La duración de draw.wait() es negativa.'); scene.duration = Math.max(scene.duration, Math.max(1, Number(duration))); return scene; },
    text: (value, props = {}) => scene.add('text', { text: value, x: 0, y: 0, fill: 'none', fontSize: 20, anchor: 'start', opacity: 1, ...props }),
    tex: (latex, props = {}) => scene.add('tex', { latex, x: 0, y: 0, width: 220, height: 60, opacity: 1, ...props })
  };
}

function Create(shape) {
  if (shape?.props && (shape.props.border === 'none' || !(Number(shape.props.borderWidth) > 0))) shape.scene?.warn(`Create() se usa con una figura sin borde visible (border: ${JSON.stringify(shape.props.border)}, borderWidth: ${shape.props.borderWidth}).`);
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
  if (shape?.props && (shape.props.fill === 'none' || !shape.props.fill)) shape.scene?.warn('FillIn() se usa con una figura sin relleno visible (fill: "none").');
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
  if (Number(options.duration) < 0) scene.warn('La duración de draw.play() es negativa.');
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

function validateScene(scene) {
  const allowed = {
    circle: 'x y radius fill border borderWidth borderStyle scale rotation opacity', dot: 'x y radius fill border borderWidth borderStyle scale rotation opacity',
    rect: 'x y width height radius borderRadius fill border borderWidth borderStyle scale rotation opacity',
    line: 'x1 y1 x2 y2 border borderWidth borderStyle opacity', arrow: 'x1 y1 x2 y2 border borderWidth borderStyle opacity',
    polygon: 'points fill border borderWidth borderStyle scale rotation opacity', polyline: 'points border borderWidth borderStyle opacity',
    arc: 'x y radius startAngle endAngle fill border borderWidth borderStyle scale rotation opacity', path: 'd fill border borderWidth borderStyle scale rotation opacity',
    trace: 'source d fill border borderWidth borderStyle scale rotation opacity', axes: 'x y width height xRange yRange xAxisAt yAxisAt xLabel yLabel showTickLabels labelColor labelFontSize majorStep minorStep xMajorStep yMajorStep xMinorStep yMinorStep majorGridColor majorGridWidth minorGridColor minorGridWidth axisColor axisWidth gridColor fill border borderWidth borderStyle scale rotation opacity',
    functionGraph: 'fn axes x y width height xRange yRange samples fill border borderWidth borderStyle scale rotation opacity',
    background: 'fill border borderWidth borderStyle opacity', text: 'text x y fill fontSize anchor opacity', tex: 'latex x y width height opacity'
  };
  const checkColor = (shape, key) => {
    const color = shape.props[key];
    if (typeof color === 'string' && color !== 'none' && typeof CSS !== 'undefined' && CSS.supports && !CSS.supports('color', color)) scene.warn(`Color no válido en ${shape.type}.${key}: ${color}.`);
  };
  scene.shapes.forEach(shape => {
    const keys = allowed[shape.type] || '';
    Object.keys(shape.props).forEach(key => { if (!keys.split(' ').includes(key) && !['reveal', 'fillOpacity', 'fillReveal', 'borderOpacity', 'writeProgress', 'visible'].includes(key)) scene.warn(`La propiedad «${key}» no existe para ${shape.type}.`); });
    checkColor(shape, 'fill'); checkColor(shape, 'border');
    if (shape.type === 'path' && shape.props.d && (!/^\s*[Mm]/.test(shape.props.d) || /[^MmLlHhVvCcSsQqTtAaZz0-9eE+.,\-\s]/.test(shape.props.d))) scene.warn('Una ruta tiene un atributo d inválido: revisa sus comandos y números SVG.');
    if (shape.type === 'axes') {
      const p = shape.props;
      if (!(p.width > 0 && p.height > 0) || !Array.isArray(p.xRange) || !Array.isArray(p.yRange) || ![...(p.xRange || []), ...(p.yRange || [])].every(Number.isFinite) || p.xRange?.[1] <= p.xRange?.[0] || p.yRange?.[1] <= p.yRange?.[0]) scene.warn('Los ejes requieren width/height positivos y rangos finitos crecientes.');
    }
  });
}

window.validateScene = validateScene;

