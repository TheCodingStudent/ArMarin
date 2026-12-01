const primitiveDialog = document.querySelector('#primitiveDialog');
const primitiveDialogTitle = document.querySelector('#primitiveDialogTitle');
const primitiveDialogClose = document.querySelector('#primitiveDialogClose');
const primitiveDialogCancel = document.querySelector('#primitiveDialogCancel');
const primitiveFields = document.querySelector('#primitiveFields');
const primitivePreviewSvg = document.querySelector('#primitivePreviewSvg');
const primitivePreviewType = document.querySelector('#primitivePreviewType');
const primitivePreviewStatus = document.querySelector('#primitivePreviewStatus');
const primitiveInsertButton = document.querySelector('#primitiveInsertButton');

const styleFields = (fill = '#F07D62', border = '#182321', borderWidth = 2) => [
  { key: 'fill', label: 'Relleno', type: 'color', default: fill, allowNone: true },
  { key: 'border', label: 'Borde', type: 'color', default: border, allowNone: true },
  { key: 'borderWidth', label: 'Ancho del borde', type: 'number', default: borderWidth, min: 0, step: 1 },
  { key: 'borderStyle', label: 'Estilo del borde', type: 'select', default: 'solid', options: ['solid', 'dashed', 'dotted'] },
  { key: 'scale', label: 'Escala', type: 'number', default: 1, min: 0.01, step: 0.1 },
  { key: 'rotation', label: 'Rotación (°)', type: 'number', default: 0, step: 1 },
  { key: 'opacity', label: 'Opacidad', type: 'number', default: 1, min: 0, max: 1, step: 0.05 },
  { key: 'visible', label: 'Visible', type: 'boolean', default: true }
];

const primitiveDefinitions = {
  circle: {
    title: 'Círculo',
    variable: 'circle',
    fields: [
      { key: 'radius', label: 'Radio', type: 'number', default: 80, min: 0, step: 1 },
      ...styleFields()
    ]
  },
  dot: {
    title: 'Punto',
    variable: 'dot',
    fields: [
      { key: 'radius', label: 'Radio', type: 'number', default: 8, min: 0, step: 1 },
      ...styleFields('#F07D62', 'none', 0)
    ]
  },
  rect: {
    title: 'Rectángulo',
    variable: 'rectangle',
    method: 'rect',
    fields: [
      { key: 'width', label: 'Ancho', type: 'number', default: 180, min: 0, step: 1 },
      { key: 'height', label: 'Alto', type: 'number', default: 120, min: 0, step: 1 },
      { key: 'radius', label: 'Radio de esquinas', type: 'number', default: 10, min: 0, step: 1, hint: 'Se genera como la propiedad radius de draw.rect().' },
      ...styleFields('#A8E4C7', '#182321', 2)
    ]
  },
  line: {
    title: 'Línea',
    variable: 'line',
    fields: [
      ...styleFields('none', '#182321', 4)
    ]
  },
  arrow: {
    title: 'Flecha',
    variable: 'arrow',
    fields: [
      ...styleFields('none', '#182321', 4)
    ]
  },
  polygon: {
    title: 'Polígono',
    variable: 'polygon',
    fields: [
      { key: 'points', label: 'Puntos (x, y)', type: 'points', default: '[[0, -90], [80, 60], [-80, 60]]', minPoints: 3, wide: true, hint: 'Coordenadas relativas al centro del canvas; usa formato JSON.' },
      ...styleFields('#A8E4C7', '#182321', 2)
    ]
  },
  polyline: {
    title: 'Polilínea',
    variable: 'polyline',
    fields: [
      { key: 'points', label: 'Puntos (x, y)', type: 'points', default: '[[-120, 55], [0, -70], [120, 55]]', minPoints: 2, wide: true, hint: 'Coordenadas relativas al centro del canvas; usa formato JSON.' },
      ...styleFields('none', '#4D9BC3', 4)
    ]
  },
  arc: {
    title: 'Arco',
    variable: 'arc',
    fields: [
      { key: 'radius', label: 'Radio', type: 'number', default: 90, min: 0, step: 1 },
      { key: 'startAngle', label: 'Ángulo inicial (°)', type: 'number', default: 0, step: 1 },
      { key: 'endAngle', label: 'Ángulo final (°)', type: 'number', default: 240, step: 1 },
      ...styleFields('none', '#182321', 3)
    ]
  },
  path: {
    title: 'Ruta SVG',
    variable: 'path',
    fields: [
      { key: 'd', label: 'Datos de ruta (d)', type: 'textarea', default: 'M 0 90 C 70 -70, 190 -70, 260 90', wide: true, hint: 'Usa comandos SVG como M, L, C, Q, A y Z. Las coordenadas se expresan en píxeles del canvas.' },
      ...styleFields('none', '#F07D62', 4)
    ]
  },
  trace: {
    title: 'Traza',
    variable: 'trace',
    fields: [
      { key: 'source', label: 'Figura de origen', type: 'identifier', default: '', optional: true, wide: true, hint: 'Nombre de una figura ya declarada en el código, sin comillas.' },
      ...styleFields('none', '#F07D62', 3)
    ]
  },
  axes: {
    title: 'Ejes',
    variable: 'axes',
    fields: [
      { key: 'width', label: 'Ancho', type: 'number', default: 1498, min: 1, step: 1 },
      { key: 'height', label: 'Alto', type: 'number', default: 778, min: 1, step: 1 },
      { key: 'xRange', label: 'Rango X', type: 'range', default: '-5, 5' },
      { key: 'yRange', label: 'Rango Y', type: 'range', default: '-3, 3' },
      { key: 'xAxisAt', label: 'Cruce del eje vertical (x)', type: 'number', default: 0, step: 0.1 },
      { key: 'yAxisAt', label: 'Cruce del eje horizontal (y)', type: 'number', default: 0, step: 0.1 },
      { key: 'majorStep', label: 'Paso principal general', type: 'number', default: 1, min: 0.0001, step: 0.1 },
      { key: 'minorStep', label: 'Paso secundario general', type: 'number', default: 0.5, min: 0.0001, step: 0.1 },
      { key: 'xMajorStep', label: 'Paso principal X (opcional)', type: 'number', default: '', optional: true, min: 0.0001, step: 0.1 },
      { key: 'xMinorStep', label: 'Paso secundario X (opcional)', type: 'number', default: '', optional: true, min: 0.0001, step: 0.1 },
      { key: 'yMajorStep', label: 'Paso principal Y (opcional)', type: 'number', default: '', optional: true, min: 0.0001, step: 0.1 },
      { key: 'yMinorStep', label: 'Paso secundario Y (opcional)', type: 'number', default: '', optional: true, min: 0.0001, step: 0.1 },
      { key: 'xLabel', label: 'Etiqueta X', type: 'text', default: 'X' },
      { key: 'yLabel', label: 'Etiqueta Y', type: 'text', default: 'Y' },
      { key: 'showTickLabels', label: 'Mostrar etiquetas de divisiones', type: 'boolean', default: true },
      { key: 'labelColor', label: 'Color de etiquetas', type: 'color', default: '#182321' },
      { key: 'labelFontSize', label: 'Tamaño de etiquetas', type: 'number', default: 12, min: 1, step: 1 },
      { key: 'gridColor', label: 'Color general de cuadrícula principal', type: 'color', default: '#DFE7DF', allowNone: true },
      { key: 'majorGridColor', label: 'Anular color principal', type: 'color', default: 'none', allowNone: true, optional: true, hint: 'Si se deja en «Sin color», se usa el color general.' },
      { key: 'majorGridWidth', label: 'Ancho de cuadrícula principal', type: 'number', default: 1, min: 0, step: 0.5 },
      { key: 'minorGridColor', label: 'Color de cuadrícula secundaria', type: 'color', default: '#EDF0E9' },
      { key: 'minorGridWidth', label: 'Ancho de cuadrícula secundaria', type: 'number', default: 1, min: 0, step: 0.5 },
      { key: 'axisColor', label: 'Color de ejes', type: 'color', default: '#182321' },
      { key: 'axisWidth', label: 'Ancho de ejes', type: 'number', default: 2, min: 0, step: 0.5 },
      { key: 'scale', label: 'Escala', type: 'number', default: 1, min: 0.01, step: 0.1 },
      { key: 'rotation', label: 'Rotación (°)', type: 'number', default: 0, step: 1 },
      { key: 'opacity', label: 'Opacidad', type: 'number', default: 1, min: 0, max: 1, step: 0.05 },
      { key: 'visible', label: 'Visible', type: 'boolean', default: true }
    ]
  },
  functionGraph: {
    title: 'Gráfica de función',
    variable: 'graph',
    fields: [
      { key: 'fn', label: 'Expresión en x', type: 'expression', default: 'Math.sin(x)', wide: true, hint: 'Escribe una expresión JavaScript que devuelva y, por ejemplo Math.sin(x) o x * x.' },
      { key: 'axes', label: 'Variable de ejes (opcional)', type: 'identifier', default: '', optional: true, wide: true, hint: 'Si ya declaraste ejes, puedes vincularlos aquí.' },
      { key: 'xRange', label: 'Rango X', type: 'range', default: '-5, 5' },
      { key: 'yRange', label: 'Rango Y', type: 'range', default: '-3, 3' },
      { key: 'width', label: 'Ancho', type: 'number', default: 1498, min: 1, step: 1 },
      { key: 'height', label: 'Alto', type: 'number', default: 778, min: 1, step: 1 },
      { key: 'samples', label: 'Muestras', type: 'number', default: 160, min: 2, step: 1 },
      ...styleFields('none', '#F07D62', 3)
    ]
  },
  background: {
    title: 'Fondo',
    variable: 'background',
    fields: [
      { key: 'fill', label: 'Color de fondo', type: 'color', default: '#F7F8F2' },
      { key: 'opacity', label: 'Opacidad', type: 'number', default: 1, min: 0, max: 1, step: 0.05 },
      { key: 'visible', label: 'Visible', type: 'boolean', default: true }
    ]
  },
  text: {
    title: 'Texto',
    variable: 'text',
    fields: [
      { key: 'text', label: 'Contenido', type: 'textarea', default: 'Texto de ejemplo', wide: true },
      { key: 'fill', label: 'Color de texto', type: 'color', default: '#182321' },
      { key: 'fontSize', label: 'Tamaño de fuente', type: 'number', default: 32, min: 1, step: 1 },
      { key: 'anchor', label: 'Alineación', type: 'select', default: 'middle', options: ['start', 'middle', 'end'] },
      { key: 'scale', label: 'Escala', type: 'number', default: 1, min: 0.01, step: 0.1 },
      { key: 'rotation', label: 'Rotación (°)', type: 'number', default: 0, step: 1 },
      { key: 'opacity', label: 'Opacidad', type: 'number', default: 1, min: 0, max: 1, step: 0.05 },
      { key: 'visible', label: 'Visible', type: 'boolean', default: true }
    ]
  },
  tex: {
    title: 'Expresión LaTeX',
    variable: 'formula',
    fields: [
      { key: 'latex', label: 'LaTeX', type: 'textarea', default: '\\frac{a}{b}', wide: true },
      { key: 'width', label: 'Ancho', type: 'number', default: 320, min: 1, step: 1 },
      { key: 'height', label: 'Alto', type: 'number', default: 90, min: 1, step: 1 },
      { key: 'scale', label: 'Escala', type: 'number', default: 1, min: 0.01, step: 0.1 },
      { key: 'rotation', label: 'Rotación (°)', type: 'number', default: 0, step: 1 },
      { key: 'opacity', label: 'Opacidad', type: 'number', default: 1, min: 0, max: 1, step: 0.05 },
      { key: 'visible', label: 'Visible', type: 'boolean', default: true }
    ]
  }
};

let primitiveEditorSelection = null;

function createPrimitiveField(field) {
  const isColorField = field.type === 'color';
  const label = document.createElement(isColorField ? 'div' : 'label');
  label.className = `primitive-field${field.wide ? ' primitive-field--wide' : ''}`;
  const caption = document.createElement(isColorField ? 'label' : 'span');
  caption.textContent = field.label;
  if (isColorField) caption.htmlFor = `primitive-field-${field.key}`;
  label.appendChild(caption);

  if (field.type === 'color') {
    const control = document.createElement('div');
    control.className = 'primitive-color-control';
    const input = document.createElement('input');
    input.type = 'color';
    input.id = `primitive-field-${field.key}`;
    input.value = field.default === 'none' ? '#182321' : field.default;
    input.dataset.field = field.key;
    input.dataset.kind = 'color';
    control.appendChild(input);
    if (field.allowNone) {
      const noneLabel = document.createElement('span');
      noneLabel.className = 'primitive-color-none';
      const noneInput = document.createElement('input');
      noneInput.type = 'checkbox';
      noneInput.id = `primitive-field-${field.key}-none`;
      noneInput.dataset.field = field.key;
      noneInput.dataset.kind = 'color-none';
      noneInput.checked = field.default === 'none';
      noneLabel.htmlFor = noneInput.id;
      noneLabel.append(noneInput, document.createTextNode('Sin color'));
      control.appendChild(noneLabel);
      input.disabled = noneInput.checked;
    }
    label.appendChild(control);
  } else if (field.type === 'boolean') {
    const control = document.createElement('span');
    control.className = 'primitive-boolean-control';
    const input = document.createElement('input');
    const state = document.createElement('span');
    input.type = 'checkbox';
    input.checked = field.default;
    input.dataset.field = field.key;
    input.dataset.kind = 'boolean';
    state.textContent = field.default ? 'Activado' : 'Desactivado';
    input.addEventListener('change', () => {
      state.textContent = input.checked ? 'Activado' : 'Desactivado';
    });
    control.append(input, state);
    label.appendChild(control);
  } else if (field.type === 'select') {
    const input = document.createElement('select');
    input.dataset.field = field.key;
    input.dataset.kind = field.type;
    field.options.forEach(option => {
      const item = document.createElement('option');
      item.value = option;
      item.textContent = option;
      input.appendChild(item);
    });
    input.value = field.default;
    label.appendChild(input);
  } else if (field.type === 'textarea' || field.type === 'points') {
    const input = document.createElement('textarea');
    input.value = field.default;
    input.dataset.field = field.key;
    input.dataset.kind = field.type;
    label.appendChild(input);
  } else {
    const input = document.createElement('input');
    input.type = field.type === 'number' ? 'number' : 'text';
    if (field.type === 'number') {
      input.step = String(field.step ?? 'any');
      if (field.min !== undefined) input.min = String(field.min);
      if (field.max !== undefined) input.max = String(field.max);
    }
    input.value = String(field.default);
    input.dataset.field = field.key;
    input.dataset.kind = field.type;
    label.appendChild(input);
  }

  if (field.hint) {
    const hint = document.createElement('small');
    hint.className = 'primitive-field-hint';
    hint.textContent = field.hint;
    label.appendChild(hint);
  }
  return label;
}

function renderPrimitiveFields(definition) {
  primitiveFields.replaceChildren(...definition.fields.map(createPrimitiveField));
}

function openPrimitiveEditor(type) {
  const definition = primitiveDefinitions[type];
  if (!definition) return;
  primitiveEditorSelection = { start: editor.selectionStart, end: editor.selectionEnd };
  primitiveDialogTitle.textContent = `Insertar ${definition.title.toLocaleLowerCase('es')}`;
  primitivePreviewType.textContent = type;
  renderPrimitiveFields(definition);
  toggleInsertMenu(false);
  if (!primitiveDialog.open) primitiveDialog.showModal();
  updatePrimitivePreview(definition);
}

function parsePrimitiveValue(field, input) {
  if (!input) throw new Error(`No se encontró el campo «${field.label}».`);
  if (field.type === 'color') {
    const noColor = primitiveFields.querySelector(`[data-kind="color-none"][data-field="${field.key}"]`);
    const value = noColor?.checked ? 'none' : input.value;
    return field.optional && value === 'none' ? undefined : value;
  }
  if (field.type === 'boolean') return input.checked;
  if (field.type === 'number') {
    if (field.optional && input.value.trim() === '') return undefined;
    const value = Number(input.value);
    if (input.value.trim() === '' || !Number.isFinite(value)) throw new Error(`«${field.label}» debe ser un número válido.`);
    if (field.min !== undefined && value < field.min) throw new Error(`«${field.label}» debe ser al menos ${field.min}.`);
    if (field.max !== undefined && value > field.max) throw new Error(`«${field.label}» no puede superar ${field.max}.`);
    return value;
  }
  if (field.type === 'range') {
    const parts = input.value.split(',').map(part => Number(part.trim()));
    if (parts.length !== 2 || parts.some(value => !Number.isFinite(value)) || parts[0] >= parts[1]) {
      throw new Error(`«${field.label}» requiere dos números separados por coma, en orden ascendente.`);
    }
    return parts;
  }
  if (field.type === 'points') {
    let points;
    try {
      points = JSON.parse(input.value);
    } catch {
      throw new Error(`«${field.label}» debe ser una lista JSON de pares [x, y].`);
    }
    if (!Array.isArray(points) || points.length < field.minPoints || points.some(point =>
      !Array.isArray(point) || point.length !== 2 || point.some(value => typeof value !== 'number' || !Number.isFinite(value)))) {
      throw new Error(`«${field.label}» requiere al menos ${field.minPoints} pares de coordenadas numéricas.`);
    }
    return points;
  }
  const value = input.value.trim();
  if (field.type === 'identifier') {
    if (!value && field.optional) return '';
    if (!/^[A-Za-z_$][\w$]*$/.test(value)) throw new Error(`«${field.label}» debe ser un nombre de variable válido.`);
    return value;
  }
  if (field.type === 'expression') {
    if (!value) throw new Error(`«${field.label}» no puede quedar vacío.`);
    const fn = new Function('x', `"use strict"; return (${value});`);
    if (typeof fn(0) !== 'number') throw new Error(`«${field.label}» debe devolver un número.`);
    return value;
  }
  if (field.required && !value) throw new Error(`«${field.label}» no puede quedar vacío.`);
  return input.value;
}

function readPrimitiveValues(definition) {
  const values = {};
  definition.fields.forEach(field => {
    const input = primitiveFields.querySelector(`[data-field="${field.key}"]:not([data-kind="color-none"])`);
    values[field.key] = parsePrimitiveValue(field, input);
  });
  return values;
}

function primitiveProps(definition, values, scene) {
  const props = {};
  definition.fields.forEach(field => {
    if (!['identifier', 'expression'].includes(field.type) && !['text', 'latex', 'source'].includes(field.key)) {
      if (values[field.key] !== undefined) props[field.key] = values[field.key];
    }
  });

  if (definition.variable === 'circle' || definition.variable === 'dot' || definition.variable === 'rectangle' || definition.variable === 'arc') {
    props.x = scene.width / 2;
    props.y = scene.height / 2;
  } else if (definition.variable === 'line' || definition.variable === 'arrow') {
    props.x1 = scene.width / 2 - 110;
    props.y1 = scene.height / 2 + 65;
    props.x2 = scene.width / 2 + 110;
    props.y2 = scene.height / 2 - 65;
  } else if (definition.variable === 'polygon' || definition.variable === 'polyline') {
    props.points = values.points.map(([x, y]) => [x + scene.width / 2, y + scene.height / 2]);
  } else if (definition.variable === 'text' || definition.variable === 'formula') {
    props.x = scene.width / 2;
    props.y = scene.height / 2;
  }
  if (definition.variable === 'text') props.text = values.text;
  if (definition.variable === 'formula') props.latex = values.latex;
  if (definition.variable === 'graph') props.fn = new Function('x', `"use strict"; return (${values.fn});`);
  return props;
}

function fitPrimitivePreview() {
  const svg = primitivePreviewSvg;
  const layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  Array.from(svg.children).filter(child => child.tagName.toLowerCase() !== 'defs').forEach(child => layer.appendChild(child));
  svg.appendChild(layer);
  const bounds = layer.getBBox();
  if (![bounds.x, bounds.y, bounds.width, bounds.height].every(Number.isFinite) || bounds.width <= 0 || bounds.height <= 0) {
    throw new Error('La primitiva no tiene una geometría visible para mostrar.');
  }
  const padding = Math.max(12, Math.max(bounds.width, bounds.height) * 0.08);
  svg.setAttribute('viewBox', `${bounds.x - padding} ${bounds.y - padding} ${bounds.width + padding * 2} ${bounds.height + padding * 2}`);
}

function renderPrimitivePreview(definition, values) {
  primitivePreviewSvg.replaceChildren();
  primitivePreviewSvg.setAttribute('viewBox', '0 0 640 360');
  const scene = new AnimationScene(primitivePreviewSvg);
  scene.reset();
  const draw = makeDraw(scene);
  const props = primitiveProps(definition, values, scene);
  if (definition.variable === 'trace') {
    const source = draw.dot({ x: scene.width / 2, y: scene.height / 2, radius: 4, fill: '#F07D62' });
    source.node.setAttribute('data-primitive-preview-source', 'true');
    source.addUpdater((_, time) => ({
      x: scene.width / 2 + Math.cos(time * 2) * 70,
      y: scene.height / 2 + Math.sin(time * 2) * 45
    }));
    draw.trace(source, props);
    for (let time = 0; time <= 1000; time += 50) scene.renderAt(time);
  } else if (definition.variable === 'graph') {
    draw.functionGraph(props.fn, props);
    scene.renderAt(0);
  } else if (definition.variable === 'text') {
    draw.text(values.text, props);
  } else if (definition.variable === 'formula') {
    draw.tex(values.latex, props);
  } else {
    draw[definition.method || definition.variable](props);
  }
  fitPrimitivePreview();
}

function setPrimitivePreviewStatus(message, isError = false) {
  primitivePreviewStatus.textContent = message;
  primitivePreviewStatus.classList.toggle('is-error', isError);
}

function updatePrimitivePreview(definition) {
  try {
    const values = readPrimitiveValues(definition);
    renderPrimitivePreview(definition, values);
    const needsSource = definition.variable === 'trace' && !values.source;
    primitiveInsertButton.disabled = needsSource;
    if (needsSource) {
      setPrimitivePreviewStatus('Escribe el nombre de una figura ya declarada para poder insertar la traza.');
      return;
    }
    setPrimitivePreviewStatus('La vista previa conserva la proporción de la figura.');
  } catch (error) {
    primitiveInsertButton.disabled = true;
    setPrimitivePreviewStatus(error instanceof Error ? error.message : String(error), true);
  }
}

function codeValue(value) {
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(codeValue).join(', ')}]`;
  return String(value);
}

function codePoints(points) {
  const centerX = 'draw.canvas.width / 2';
  const centerY = 'draw.canvas.height / 2';
  return `[\n${points.map(([x, y]) => `    [${centerX} + (${x}), ${centerY} + (${y})]`).join(',\n')}\n  ]`;
}

function uniquePrimitiveName(base) {
  const declared = new Set(Array.from(editor.value.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g), match => match[1]));
  if (!declared.has(base)) return base;
  let suffix = 2;
  while (declared.has(`${base}${suffix}`)) suffix += 1;
  return `${base}${suffix}`;
}

function generatePrimitiveCode(definition, values) {
  const variable = uniquePrimitiveName(definition.variable);
  const props = [];
  const add = (key, value) => props.push(`  ${key}: ${value}`);
  if (['circle', 'dot', 'rectangle', 'arc', 'text', 'formula'].includes(definition.variable)) {
    add('x', 'draw.canvas.width / 2');
    add('y', 'draw.canvas.height / 2');
  } else if (definition.variable === 'line' || definition.variable === 'arrow') {
    add('x1', 'draw.canvas.width / 2 - 110');
    add('y1', 'draw.canvas.height / 2 + 65');
    add('x2', 'draw.canvas.width / 2 + 110');
    add('y2', 'draw.canvas.height / 2 - 65');
  }

  definition.fields.forEach(field => {
    if (field.key === 'source' || field.key === 'fn' || field.key === 'text' || field.key === 'latex') return;
    if (values[field.key] === undefined) return;
    if (field.key === 'axes') {
      if (values.axes) add('axes', values.axes);
      return;
    }
    if (field.key === 'points') {
      add('points', codePoints(values.points));
      return;
    }
    add(field.key, codeValue(values[field.key]));
  });

  const object = props.length ? `{\n${props.join(',\n')}\n}` : '{}';
  if (definition.variable === 'graph') return `const ${variable} = draw.functionGraph(x => (${values.fn}), ${object});`;
  if (definition.variable === 'trace') return `const ${variable} = draw.trace(${values.source}, ${object});`;
  if (definition.variable === 'text') return `const ${variable} = draw.text(${codeValue(values.text)}, ${object});`;
  if (definition.variable === 'formula') return `const ${variable} = draw.tex(${codeValue(values.latex)}, ${object});`;
  return `const ${variable} = draw.${definition.method || definition.variable}(${object});`;
}

function insertPrimitiveCode() {
  const type = primitivePreviewType.textContent;
  const definition = primitiveDefinitions[type];
  if (!definition || !primitiveEditorSelection) return;
  try {
    const values = readPrimitiveValues(definition);
    if (definition.variable === 'trace' && !values.source) throw new Error('Indica la variable de una figura ya declarada para insertar la traza.');
    const code = generatePrimitiveCode(definition, values);
    if (!replaceEditorSelection(primitiveEditorSelection.start, primitiveEditorSelection.end, code)) return;
    primitiveDialog.close();
    focusCodeEditor();
    primitiveEditorSelection = null;
  } catch (error) {
    setPrimitivePreviewStatus(error instanceof Error ? error.message : String(error), true);
  }
}

insertMenuButton.addEventListener('click', () => toggleInsertMenu());
insertMenu.addEventListener('click', event => {
  const button = event.target.closest('[data-primitive]');
  if (button) openPrimitiveEditor(button.dataset.primitive);
});
primitiveFields.addEventListener('input', event => {
  const input = event.target;
  if (input.matches('[data-kind="color-none"]')) {
    const colorInput = primitiveFields.querySelector(`[data-kind="color"][data-field="${input.dataset.field}"]`);
    colorInput.disabled = input.checked;
  }
  const definition = primitiveDefinitions[primitivePreviewType.textContent];
  if (definition) updatePrimitivePreview(definition);
});
primitiveFields.addEventListener('change', event => {
  const input = event.target;
  if (input.matches('[data-kind="color-none"]')) {
    const colorInput = primitiveFields.querySelector(`[data-kind="color"][data-field="${input.dataset.field}"]`);
    colorInput.disabled = input.checked;
  }
  const definition = primitiveDefinitions[primitivePreviewType.textContent];
  if (definition) updatePrimitivePreview(definition);
});
primitiveInsertButton.addEventListener('click', insertPrimitiveCode);
primitiveDialogClose.addEventListener('click', () => primitiveDialog.close());
primitiveDialogCancel.addEventListener('click', () => primitiveDialog.close());
primitiveDialog.addEventListener('click', event => {
  if (event.target === primitiveDialog) primitiveDialog.close();
});
primitiveDialog.addEventListener('close', () => {
  primitiveEditorSelection = null;
});
