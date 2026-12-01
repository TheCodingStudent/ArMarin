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

