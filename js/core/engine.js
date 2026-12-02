(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const hexColor = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
  const colorToRgb = color => {
    if (!hexColor.test(color)) return null;
    const value = color.slice(1).length === 3 ? color.slice(1).split('').map(char => char + char).join('') : color.slice(1);
    return { r: parseInt(value.slice(0, 2), 16), g: parseInt(value.slice(2, 4), 16), b: parseInt(value.slice(4, 6), 16) };
  };
  const mixColor = (from, to, progress) => {
    const start = colorToRgb(from); const end = colorToRgb(to);
    if (!start || !end) return progress < 1 ? from : to;
    const channel = key => Math.round(start[key] + (end[key] - start[key]) * progress).toString(16).padStart(2, '0');
    return `#${channel('r')}${channel('g')}${channel('b')}`;
  };
  const cubicBezier = (x1, y1, x2, y2) => {
    const sampleX = t => 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t ** 2 * x2 + t ** 3;
    const sampleY = t => 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t ** 2 * y2 + t ** 3;
    const derivative = t => 3 * (1 - t) ** 2 * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t ** 2 * (1 - x2);
    const solveT = x => { let t = x; for (let i = 0; i < 8; i += 1) { const slope = derivative(t); if (Math.abs(slope) < 1e-6) break; t -= (sampleX(t) - x) / slope; } return clamp(t, 0, 1); };
    return progress => sampleY(solveT(clamp(progress, 0, 1)));
  };
  const easing = {
    linear: t => t, ease: cubicBezier(.25, .1, .25, 1), 'ease-in': cubicBezier(.42, 0, 1, 1), 'ease-out': cubicBezier(0, 0, .58, 1), 'ease-in-out': cubicBezier(.42, 0, .58, 1),
    easeIn: cubicBezier(.42, 0, 1, 1), easeOut: cubicBezier(0, 0, .58, 1), easeInOut: cubicBezier(.42, 0, .58, 1),
    bounce: t => { const n = 7.5625; const d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }
  };
  const svgElement = name => document.createElementNS(SVG_NS, name);
  const polar = (cx, cy, radius, angle) => { const radians = (angle - 90) * Math.PI / 180; return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) }; };

  class ShapePropertyTracker {
    constructor(shape, property) {
      if (typeof property !== 'string' || typeof shape.props[property] !== 'number' || !Number.isFinite(shape.props[property])) {
        throw new Error('track() requiere el nombre de una propiedad numérica de la figura.');
      }
      this.shape = shape;
      this.property = property;
    }
    get value() { return this.shape.currentProps[this.property]; }
    set(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`El valor de «${this.property}» debe ser un número finito.`);
      this.shape.initialProps[this.property] = value;
      this.shape.setProps({ [this.property]: value });
      return this;
    }
    animate(value, options = {}) {
      if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`El valor de «${this.property}» debe ser un número finito.`);
      this.shape.animate({ ...options, [this.property]: value });
      return this;
    }
  }

  class Shape {
    constructor(scene, type, props) {
      this.scene = scene; this.type = type; this.props = { ...props }; this.currentProps = { ...props }; this.initialProps = { ...props }; this.queueEnd = 0; this.updaters = [];
      ['x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'radius', 'rotation', 'scale', 'opacity', 'fill', 'border', 'borderWidth'].forEach(key => {
        Object.defineProperty(this, key, { configurable: true, enumerable: true, get: () => this.currentProps[key] });
      });
      const tag = { background: 'rect', circle: 'circle', dot: 'circle', rect: 'rect', line: 'line', arrow: 'line', polygon: 'polygon', polyline: 'polyline', arc: 'path', path: 'path', trace: 'path', functionGraph: 'path', axes: 'g', text: 'text', tex: 'foreignObject' }[type] || 'g';
      this.node = svgElement(tag); this.node.setAttribute('vector-effect', 'non-scaling-stroke');
      this.fillNode = ['circle', 'dot', 'rect', 'polygon'].includes(type) ? svgElement(tag) : null;
      this.revealNode = ['circle', 'dot', 'rect', 'polygon', 'polyline', 'line'].includes(type) ? svgElement('path') : null;
      if (this.fillNode) {
        this.fillNode.setAttribute('vector-effect', 'non-scaling-stroke');
        this.fillNode.setAttribute('pointer-events', 'none');
      }
      if (this.revealNode) {
        this.revealNode.setAttribute('vector-effect', 'non-scaling-stroke');
        this.revealNode.setAttribute('fill', 'none');
        this.revealNode.setAttribute('pointer-events', 'none');
      }
      this.tracePoints = []; this.traceLastTime = null;
      if (type === 'text') this.node.textContent = props.text || '';
      if (type === 'tex') { this.texNode = document.createElement('div'); this.texNode.className = 'armarin-tex'; this.lastTex = null; this.texTypeset = false; this.node.appendChild(this.texNode); }
      this.node.style.transformBox = 'fill-box'; this.node.style.transformOrigin = 'center';
      if (type === 'background') { const defs = scene.svg.querySelector('defs'); scene.svg.insertBefore(this.node, defs ? defs.nextSibling : null); } else {
        scene.svg.appendChild(this.node);
        if (this.fillNode) scene.svg.insertBefore(this.fillNode, this.node);
        if (this.revealNode) scene.svg.appendChild(this.revealNode);
      }
      scene.shapes.push(this); this.render();
    }
    animate(target = {}) {
      if (Number(target.duration) < 0) this.scene.warn('Una animación tiene duración negativa.');
      const duration = Math.max(1, Number(target.duration || 700)); const delay = Math.max(0, Number(target.delay || 0)); const start = this.queueEnd + delay; const end = start + duration; const from = { ...this.props }; const to = { ...this.props, ...target };
      delete to.duration; delete to.delay; delete to.easing; const selectedEasing = typeof target.easing === 'function' ? target.easing : easing[target.easing] || easing.linear;
      this.scene.animations.push({ shape: this, from, to, start, end, easing: selectedEasing }); this.props = { ...this.props, ...to }; this.queueEnd = end; this.scene.duration = Math.max(this.scene.duration, end); return this;
    }
    setProps(next = {}) { Object.assign(this.props, next); Object.assign(this.currentProps, next); this.mathDependents?.forEach(update => update()); this.render(); return this; }
    moveTo(x, y) { if (this.type === 'line' || this.type === 'arrow') return this.shift(x - this.props.x1, y - this.props.y1); if (this.type === 'polygon' || this.type === 'polyline') { const first = this.props.points && this.props.points[0] || [0, 0]; return this.shift(x - first[0], y - first[1]); } return this.setProps({ x, y }); }
    shift(dx = 0, dy = 0) { if (this.type === 'line' || this.type === 'arrow') return this.setProps({ x1: this.props.x1 + dx, y1: this.props.y1 + dy, x2: this.props.x2 + dx, y2: this.props.y2 + dy }); if (this.type === 'polygon' || this.type === 'polyline') return this.setProps({ points: (this.props.points || []).map(([x, y]) => [x + dx, y + dy]) }); return this.setProps({ x: (this.props.x || 0) + dx, y: (this.props.y || 0) + dy }); }
    scaleTo(scale) { return this.setProps({ scale }); }
    rotate(angle) { return this.setProps({ rotation: angle }); }
    setColor(color) { return this.setProps({ [this.type === 'line' || this.type === 'polyline' || this.type === 'arrow' || this.type === 'arc' || this.type === 'functionGraph' ? 'border' : 'fill']: color }); }
    transformTo(target = {}) { return this.animate(target.props ? target.props : target); }
    become(target) { return this.setProps(target && target.props ? { ...target.props } : { ...target }); }
    replace(target) { return this.become(target); }
    track(property) { return new ShapePropertyTracker(this, property); }
    addUpdater(fn) { if (typeof fn === 'function') this.updaters.push(fn); return this; }
    removeUpdater(fn) { this.updaters = this.updaters.filter(updater => updater !== fn); return this; }
    clearUpdaters() { this.updaters = []; return this; }
    render(values = this.props) {
      const p = values;
      if (this.type === 'background') { this.attr('x', 0); this.attr('y', 0); this.attr('width', this.scene.width); this.attr('height', this.scene.height); }
      if (this.type === 'circle' || this.type === 'dot') { this.attr('cx', p.x); this.attr('cy', p.y); this.attr('r', p.radius); }
      if (this.type === 'rect') { const cornerRadius = Math.max(0, Number(p.borderRadius ?? p.radius) || 0); this.attr('x', p.x - p.width / 2); this.attr('y', p.y - p.height / 2); this.attr('width', p.width); this.attr('height', p.height); this.attr('rx', cornerRadius); this.attr('ry', cornerRadius); }
      if (this.type === 'line' || this.type === 'arrow') { this.attr('x1', p.x1); this.attr('y1', p.y1); this.attr('x2', p.x2); this.attr('y2', p.y2); }
      if (this.type === 'polygon') this.attr('points', (p.points || []).map(point => point.join(',')).join(' '));
      if (this.type === 'polyline') this.attr('points', (p.points || []).map(point => point.join(',')).join(' '));
      if (this.type === 'arc') { const start = polar(p.x, p.y, p.radius, p.startAngle); const end = polar(p.x, p.y, p.radius, p.endAngle); const large = Math.abs(p.endAngle - p.startAngle) > 180 ? 1 : 0; this.attr('d', `M ${start.x} ${start.y} A ${p.radius} ${p.radius} 0 ${large} 1 ${end.x} ${end.y}`); }
      if (this.type === 'functionGraph') this.renderFunctionGraph(p);
      if (this.type === 'path' || this.type === 'trace') this.attr('d', p.d || '');
      if (this.type === 'axes') this.renderAxes(p);
      if (this.type === 'text') { this.attr('x', p.x); this.attr('y', p.y); this.attr('font-size', p.fontSize); this.attr('text-anchor', p.anchor); this.node.textContent = p.text || ''; }
      if (this.type === 'tex') { this.node.setAttribute('x', p.x - (p.width || 220) / 2); this.node.setAttribute('y', p.y - (p.height || 60) / 2); this.node.setAttribute('width', p.width || 220); this.node.setAttribute('height', p.height || 60); if (p.writeProgress === undefined || p.writeProgress === null) this.node.style.removeProperty('clip-path'); else this.node.style.clipPath = `inset(0 ${100 - clamp(Number(p.writeProgress), 0, 1) * 100}% 0 0)`; if (this.lastTex !== p.latex || (window.MathJax && !this.texTypeset)) { this.lastTex = p.latex; this.texTypeset = false; this.texNode.textContent = `\\(${p.latex || ''}\\)`; if (window.MathJax && window.MathJax.typesetPromise) window.MathJax.typesetPromise([this.texNode]).then(() => { this.texTypeset = true; }).catch(() => {}); } }
      if (this.type === 'arrow') this.attr('marker-end', `url(#${this.scene.arrowMarkerId})`);
      if (this.type !== 'axes' && this.type !== 'tex') this.paint(p);
      this.node.style.opacity = clamp(Number(p.opacity === undefined || p.opacity === null ? 1 : p.opacity), 0, 1); this.node.style.transform = `rotate(${p.rotation || 0}deg) scale(${p.scale || 1})`;
      const visibility = p.visible === false ? 'hidden' : 'visible';
      this.node.style.visibility = visibility;
      if (this.fillNode) this.fillNode.style.visibility = visibility;
      if (this.revealNode) this.revealNode.style.visibility = visibility;
    }
    renderFunctionGraph(p) {
      const axes = p.axes; const xRange = p.xRange || (axes && axes.props.xRange) || [-5, 5]; const yRange = p.yRange || (axes && axes.props.yRange) || [-3, 3]; const width = p.width || (axes && axes.props.width) || this.scene.width * .78; const height = p.height || (axes && axes.props.height) || this.scene.height * .72; const centerX = p.x !== undefined && p.x !== null ? p.x : axes && axes.props.x !== undefined ? axes.props.x : this.scene.width / 2; const centerY = p.y !== undefined && p.y !== null ? p.y : axes && axes.props.y !== undefined ? axes.props.y : this.scene.height / 2;
      if (axes && axes.clipPathId) this.node.setAttribute('clip-path', `url(#${axes.clipPathId})`);
      const map = axes && axes.toCanvas ? value => axes.toCanvas(value[0], value[1]) : ([x, y]) => ({ x: centerX - width / 2 + ((x - xRange[0]) / (xRange[1] - xRange[0])) * width, y: centerY + height / 2 - ((y - yRange[0]) / (yRange[1] - yRange[0])) * height });
      const points = []; const samples = Math.max(20, Number(p.samples || 160)); let invalidSample = false; for (let i = 0; i <= samples; i += 1) { const x = xRange[0] + (xRange[1] - xRange[0]) * i / samples; const y = Number(p.fn ? p.fn(x) : NaN); if (Number.isFinite(y)) points.push(map([x, y])); else invalidSample = true; } if (invalidSample) this.scene.warn('Una gráfica produjo NaN o Infinity en algunas muestras.');
      this.attr('d', points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' '));
    }
    recordTrace(elapsed) {
      const source = this.props.source;
      const sourceProps = source && (source.currentProps || source.props);
      if (!sourceProps || sourceProps.x === undefined || sourceProps.y === undefined) return;
      if (this.traceLastTime !== null && elapsed < this.traceLastTime) this.tracePoints = [];
      if (this.traceLastTime !== elapsed) this.tracePoints.push([Number(sourceProps.x), Number(sourceProps.y)]);
      this.traceLastTime = elapsed;
      this.currentProps = { ...this.currentProps, d: this.tracePoints.map((point, index) => `${index ? 'L' : 'M'} ${point[0]} ${point[1]}`).join(' ') };
      this.render(this.currentProps);
    }
    clearTrace() { this.tracePoints = []; this.traceLastTime = null; this.currentProps = { ...this.currentProps, d: '' }; this.render(this.currentProps); return this; }
    renderAxes(p) {
      const xRange = p.xRange || [-5, 5];
      const yRange = p.yRange || [-3, 3];
      const width = p.width || this.scene.width * .78;
      const height = p.height || this.scene.height * .72;
      const x = p.x === undefined || p.x === null ? this.scene.width / 2 : p.x;
      const y = p.y === undefined || p.y === null ? this.scene.height / 2 : p.y;
      const xAxisAt = p.xAxisAt === undefined || p.xAxisAt === null ? 0 : Number(p.xAxisAt);
      const yAxisAt = p.yAxisAt === undefined || p.yAxisAt === null ? 0 : Number(p.yAxisAt);
      const majorX = Math.max(0.0001, Number(p.xMajorStep !== undefined ? p.xMajorStep : p.majorStep !== undefined ? p.majorStep : 1));
      const majorY = Math.max(0.0001, Number(p.yMajorStep !== undefined ? p.yMajorStep : p.majorStep !== undefined ? p.majorStep : 1));
      const minorX = Math.max(0.0001, Number(p.xMinorStep !== undefined ? p.xMinorStep : p.minorStep !== undefined ? p.minorStep : majorX / 2));
      const minorY = Math.max(0.0001, Number(p.yMinorStep !== undefined ? p.yMinorStep : p.minorStep !== undefined ? p.minorStep : majorY / 2));
      const tickLabels = p.showTickLabels !== false;
      const xLabel = p.xLabel === undefined || p.xLabel === null ? 'X' : String(p.xLabel);
      const yLabel = p.yLabel === undefined || p.yLabel === null ? 'Y' : String(p.yLabel);
      const labelColor = p.labelColor || p.axisColor || p.border || '#182321';
      const labelFontSize = Math.max(8, Number(p.labelFontSize) || 12);
      const signature = JSON.stringify([x, y, width, height, xRange, yRange, xAxisAt, yAxisAt, majorX, majorY, minorX, minorY, p.minorGridColor || '#edf0e9', p.minorGridWidth === undefined ? 1 : p.minorGridWidth, p.majorGridColor || p.gridColor || '#dfe7df', p.majorGridWidth === undefined ? 1 : p.majorGridWidth, p.axisColor || p.border || '#182321', p.axisWidth === undefined ? (p.borderWidth === undefined ? 2 : p.borderWidth) : p.axisWidth, tickLabels, xLabel, yLabel, labelColor, labelFontSize]);
      if (this.axesRenderSignature === signature) return;
      this.axesRenderSignature = signature;
      this.node.replaceChildren();
      const xToCanvas = value => x - width / 2 + ((value - xRange[0]) / (xRange[1] - xRange[0])) * width;
      const yToCanvas = value => y + height / 2 - ((value - yRange[0]) / (yRange[1] - yRange[0])) * height;
      if (!this.clipPathId) {
        this.clipPathId = `clip-${Math.random().toString(36).slice(2)}`;
        const defs = this.scene.svg.querySelector('defs');
        this.clipPath = svgElement('clipPath');
        this.clipPath.setAttribute('id', this.clipPathId);
        this.clipRect = svgElement('rect');
        this.clipPath.appendChild(this.clipRect);
        if (defs) defs.appendChild(this.clipPath);
      }
      this.clipRect.setAttribute('x', x - width / 2); this.clipRect.setAttribute('y', y - height / 2); this.clipRect.setAttribute('width', width); this.clipRect.setAttribute('height', height);
      const addVerticalLines = (group, step, color, strokeWidth) => {
        group.setAttribute('stroke', color); group.setAttribute('stroke-width', strokeWidth);
        const first = Math.ceil(xRange[0] / step) * step;
        for (let index = 0; index < 2000; index += 1) {
          const value = first + index * step;
          if (value > xRange[1] + step / 1000) break;
          const line = svgElement('line');
          line.setAttribute('x1', xToCanvas(value)); line.setAttribute('x2', xToCanvas(value));
          line.setAttribute('y1', y - height / 2); line.setAttribute('y2', y + height / 2);
          group.appendChild(line);
        }
      };
      const addHorizontalLines = (group, step, color, strokeWidth) => {
        group.setAttribute('stroke', color); group.setAttribute('stroke-width', strokeWidth);
        const first = Math.ceil(yRange[0] / step) * step;
        for (let index = 0; index < 2000; index += 1) {
          const value = first + index * step;
          if (value > yRange[1] + step / 1000) break;
          const line = svgElement('line');
          line.setAttribute('x1', x - width / 2); line.setAttribute('x2', x + width / 2);
          line.setAttribute('y1', yToCanvas(value)); line.setAttribute('y2', yToCanvas(value));
          group.appendChild(line);
        }
      };
      const minorGrid = svgElement('g');
      addVerticalLines(minorGrid, minorX, p.minorGridColor || '#edf0e9', p.minorGridWidth === undefined ? 1 : p.minorGridWidth);
      addHorizontalLines(minorGrid, minorY, p.minorGridColor || '#edf0e9', p.minorGridWidth === undefined ? 1 : p.minorGridWidth);
      this.node.appendChild(minorGrid);
      const majorGrid = svgElement('g');
      addVerticalLines(majorGrid, majorX, p.majorGridColor || p.gridColor || '#dfe7df', p.majorGridWidth === undefined ? 1 : p.majorGridWidth);
      addHorizontalLines(majorGrid, majorY, p.majorGridColor || p.gridColor || '#dfe7df', p.majorGridWidth === undefined ? 1 : p.majorGridWidth);
      this.node.appendChild(majorGrid);
      const axis = svgElement('g');
      axis.setAttribute('stroke', p.axisColor || p.border || '#182321');
      axis.setAttribute('stroke-width', p.axisWidth === undefined ? (p.borderWidth === undefined ? 2 : p.borderWidth) : p.axisWidth);
      const horizontal = svgElement('line');
      horizontal.setAttribute('x1', x - width / 2); horizontal.setAttribute('x2', x + width / 2);
      horizontal.setAttribute('y1', yToCanvas(yAxisAt)); horizontal.setAttribute('y2', yToCanvas(yAxisAt));
      axis.appendChild(horizontal);
      const vertical = svgElement('line');
      vertical.setAttribute('x1', xToCanvas(xAxisAt)); vertical.setAttribute('x2', xToCanvas(xAxisAt));
      vertical.setAttribute('y1', y - height / 2); vertical.setAttribute('y2', y + height / 2);
      axis.appendChild(vertical);
      this.node.appendChild(axis);

      const labels = svgElement('g');
      labels.setAttribute('fill', labelColor);
      labels.setAttribute('font-family', 'Manrope, sans-serif');
      labels.setAttribute('font-size', labelFontSize);
      labels.setAttribute('pointer-events', 'none');
      const addLabel = (text, labelX, labelY, anchor, title = false) => {
        if (!text) return;
        const label = svgElement('text');
        label.textContent = text;
        label.setAttribute('x', labelX); label.setAttribute('y', labelY);
        label.setAttribute('text-anchor', anchor);
        label.setAttribute('dominant-baseline', 'middle');
        label.setAttribute('font-weight', title ? 700 : 400);
        label.setAttribute('paint-order', 'stroke');
        label.setAttribute('stroke', '#fff');
        label.setAttribute('stroke-width', '3');
        labels.appendChild(label);
      };
      const formatTick = value => {
        const rounded = Number(value.toPrecision(10));
        return Object.is(rounded, -0) ? '0' : String(rounded);
      };
      const isCrossingTick = (value, axisAt, step) => Math.abs(value - axisAt) <= Math.max(step * 1e-9, Number.EPSILON * Math.max(Math.abs(axisAt), 1) * 16);
      if (tickLabels) {
        const horizontalAxisY = yAxisAt >= yRange[0] && yAxisAt <= yRange[1] ? yToCanvas(yAxisAt) : y + height / 2;
        const verticalAxisX = xAxisAt >= xRange[0] && xAxisAt <= xRange[1] ? xToCanvas(xAxisAt) : x - width / 2;
        const belowAxis = horizontalAxisY < y + height / 2 - labelFontSize * 2;
        const leftOfAxis = verticalAxisX > x - width / 2 + labelFontSize * 3;
        const xLabelY = horizontalAxisY + (belowAxis ? labelFontSize * 1.5 : -labelFontSize * 1.5);
        const yLabelX = verticalAxisX + (leftOfAxis ? -labelFontSize : labelFontSize);
        const xAnchor = leftOfAxis ? 'end' : 'start';
        const xInterval = Math.max(1, Math.ceil(44 / (majorX * width / (xRange[1] - xRange[0]))));
        const yInterval = Math.max(1, Math.ceil(24 / (majorY * height / (yRange[1] - yRange[0]))));
        const firstX = Math.ceil(xRange[0] / majorX) * majorX;
        const firstY = Math.ceil(yRange[0] / majorY) * majorY;
        for (let index = 0; index < 2000; index += 1) {
          const value = firstX + index * majorX;
          if (value > xRange[1] + majorX / 1000) break;
          if (index % xInterval === 0 && !isCrossingTick(value, xAxisAt, majorX)) addLabel(formatTick(value), xToCanvas(value), xLabelY, 'middle');
        }
        for (let index = 0; index < 2000; index += 1) {
          const value = firstY + index * majorY;
          if (value > yRange[1] + majorY / 1000) break;
          if (index % yInterval === 0 && !isCrossingTick(value, yAxisAt, majorY)) addLabel(formatTick(value), yLabelX, yToCanvas(value), xAnchor);
        }
      }
      addLabel(xLabel, x + width / 2 + labelFontSize / 2, yToCanvas(yAxisAt), 'start', true);
      addLabel(yLabel, xToCanvas(xAxisAt), y - height / 2 - labelFontSize, 'middle', true);
      this.node.appendChild(labels);
    }
    paint(p) {
      const border = p.border;
      const borderWidth = p.borderWidth;
      const fillOpacity = p.fillOpacity === undefined || p.fillOpacity === null ? 1 : p.fillOpacity;
      const fillReveal = p.fillReveal === undefined || p.fillReveal === null ? 1 : clamp(Number(p.fillReveal), 0, 1);
      const borderOpacity = p.borderOpacity === undefined || p.borderOpacity === null ? 1 : p.borderOpacity;
      this.attr('fill', p.fill);
      this.attr('fill-opacity', p.fill === 'none' || fillReveal < 1 ? 0 : clamp(Number(fillOpacity), 0, 1));
      this.attr('stroke', border);
      this.attr('stroke-opacity', border === 'none' ? 0 : clamp(Number(borderOpacity), 0, 1));
      this.attr('stroke-width', borderWidth);
      if (this.fillNode) {
        ['cx', 'cy', 'r', 'x', 'y', 'width', 'height', 'rx', 'ry', 'points'].forEach(key => {
          const value = this.node.getAttribute(key);
          if (value === null) this.fillNode.removeAttribute(key);
          else this.fillNode.setAttribute(key, value);
        });
        this.fillNode.setAttribute('fill', p.fill || 'none');
        this.fillNode.setAttribute('fill-opacity', p.fill === 'none' ? 0 : clamp(Number(fillOpacity), 0, 1));
        this.fillNode.setAttribute('stroke', 'none');
        if (fillReveal >= 1 || p.fill === 'none') this.fillNode.removeAttribute('clip-path');
        else {
          if (!this.fillClipPath) {
            this.fillClipPath = svgElement('clipPath');
            this.fillClipPathId = `fill-clip-${Math.random().toString(36).slice(2)}`;
            this.fillClipPath.setAttribute('id', this.fillClipPathId);
            const defs = this.scene.svg.querySelector('defs');
            if (defs) defs.appendChild(this.fillClipPath);
          }
          // El radio debe seguir exactamente la curva de la animación: 0 -> r.
          const fillProgress = fillReveal;
          this.fillClipPath.replaceChildren();
          const clipShape = svgElement(this.type === 'circle' || this.type === 'dot' ? 'circle' : this.type === 'rect' ? 'rect' : 'polygon');
          if (this.type === 'circle' || this.type === 'dot') {
            const diameter = 2 * Math.max(0, Number(p.radius) || 0);
            clipShape.setAttribute('cx', p.x); clipShape.setAttribute('cy', p.y); clipShape.setAttribute('r', diameter * fillProgress / 2);
          } else if (this.type === 'rect') {
            clipShape.setAttribute('x', Number(p.x) - Number(p.width) * fillProgress / 2); clipShape.setAttribute('y', Number(p.y) - Number(p.height) * fillProgress / 2);
            clipShape.setAttribute('width', Number(p.width) * fillProgress); clipShape.setAttribute('height', Number(p.height) * fillProgress);
            const cornerRadius = Math.max(0, Number(p.borderRadius ?? p.radius) || 0) * fillProgress;
            clipShape.setAttribute('rx', cornerRadius); clipShape.setAttribute('ry', cornerRadius);
          } else {
            const points = p.points || []; const center = points.reduce((sum, point) => [sum[0] + point[0], sum[1] + point[1]], [0, 0]).map(value => points.length ? value / points.length : 0);
            clipShape.setAttribute('points', points.map(([x, y]) => `${center[0] + (x - center[0]) * fillProgress},${center[1] + (y - center[1]) * fillProgress}`).join(' '));
          }
          this.fillClipPath.appendChild(clipShape);
          this.fillNode.setAttribute('clip-path', `url(#${this.fillClipPathId})`);
        }
      }
      const width = Math.max(1, Number(borderWidth || 1));
      const reveal = p.reveal === undefined || p.reveal === null ? 1 : clamp(Number(p.reveal), 0, 1);
      if (reveal < 1 && border !== 'none' && Number(borderWidth) > 0) {
        if (this.revealNode) {
          let d = '';
          if (this.type === 'circle' || this.type === 'dot') {
            const radius = Math.max(0, Number(p.radius) || 0);
            const angle = reveal * Math.PI * 2;
            const startX = Number(p.x);
            const startY = Number(p.y) - radius;
            const endX = Number(p.x) + radius * Math.sin(angle);
            const endY = Number(p.y) - radius * Math.cos(angle);
            const largeArc = reveal > 0.5 ? 1 : 0;
            if (reveal > 0) d = `M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArc} 1 ${endX} ${endY}`;
          } else {
            const length = this.node.getTotalLength();
            const revealedLength = length * reveal;
            const samples = Math.max(2, Math.ceil(revealedLength / 8));
            const points = [];
            for (let index = 0; index <= samples && revealedLength > 0; index += 1) {
              const point = this.node.getPointAtLength(revealedLength * index / samples);
              points.push(`${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`);
            }
            d = points.join(' ');
          }
          this.revealNode.setAttribute('d', d);
          this.revealNode.setAttribute('stroke', border);
          this.revealNode.setAttribute('stroke-width', borderWidth);
          this.revealNode.setAttribute('stroke-opacity', clamp(Number(p.opacity ?? 1) * Number(borderOpacity), 0, 1));
          this.revealNode.setAttribute('stroke-linecap', p.borderStyle === 'dotted' ? 'round' : 'butt');
          this.revealNode.setAttribute('stroke-linejoin', 'round');
          this.revealNode.setAttribute('stroke-dasharray', p.borderStyle === 'dashed' ? `${width * 4} ${width * 3}` : p.borderStyle === 'dotted' ? `1 ${Math.max(2, width * 3)}` : '');
          this.revealNode.setAttribute('transform', `translate(${p.x || 0} ${p.y || 0}) rotate(${p.rotation || 0}) scale(${p.scale || 1}) translate(${-Number(p.x || 0)} ${-Number(p.y || 0)})`);
          this.attr('stroke-opacity', 0);
          this.node.removeAttribute('stroke-dasharray');
          this.node.removeAttribute('stroke-dashoffset');
          this.node.removeAttribute('pathLength');
          return;
        }
        let length = 0;
        if (this.type === 'circle' || this.type === 'dot') length = 2 * Math.PI * Math.max(0, Number(p.radius) || 0);
        else if (this.type === 'line' || this.type === 'arrow') length = Math.hypot((Number(p.x2) || 0) - (Number(p.x1) || 0), (Number(p.y2) || 0) - (Number(p.y1) || 0));
        else if (this.node.getTotalLength) length = this.node.getTotalLength();
        if (length > 0) {
          this.attr('stroke-dasharray', `${Math.max(0.001, length * reveal)} ${length}`);
          this.attr('stroke-dashoffset', 0);
          this.node.setAttribute('stroke-linecap', 'butt');
          return;
        }
      }
      if (this.revealNode) this.revealNode.setAttribute('d', '');
      this.node.removeAttribute('pathLength');
      this.node.removeAttribute('stroke-dashoffset');
      if (p.borderStyle === 'dashed') { this.attr('stroke-dasharray', `${width * 4} ${width * 3}`); this.attr('stroke-linecap', 'butt'); }
      else if (p.borderStyle === 'dotted') { this.attr('stroke-dasharray', `1 ${Math.max(2, width * 3)}`); this.attr('stroke-linecap', 'round'); }
      else { this.node.removeAttribute('stroke-dasharray'); this.node.removeAttribute('stroke-linecap'); }
    }
    attr(key, value) { if (value !== undefined && value !== null) this.node.setAttribute(key, value); }
  }

  class ShapeGroup {
    constructor(scene, members = []) { this.scene = scene; this.members = [...members]; this.updaters = []; scene.groups.push(this); }
    add(...members) { this.members.push(...members); return this; }
    remove(member) { this.members = this.members.filter(item => item !== member); return this; }
    animate(target) { this.members.forEach(member => member.animate(target)); return this; }
    moveTo(x, y) { const first = this.members[0]; if (!first) return this; return this.shift(x - (first.props.x || 0), y - (first.props.y || 0)); }
    shift(dx = 0, dy = 0) { this.members.forEach(member => member.shift(dx, dy)); return this; }
    scaleTo(value) { this.members.forEach(member => member.scaleTo(value)); return this; }
    rotate(angle) { this.members.forEach(member => member.rotate(angle)); return this; }
    setColor(color) { this.members.forEach(member => member.setColor(color)); return this; }
    addUpdater(fn) { if (typeof fn === 'function') this.updaters.push(fn); return this; }
    removeUpdater(fn) { this.updaters = this.updaters.filter(updater => updater !== fn); return this; }
    clearUpdaters() { this.updaters = []; return this; }
  }

  class Scene {
    constructor(svg) { const viewBox = svg.viewBox.baseVal; this.svg = svg; this.width = viewBox.width; this.height = viewBox.height; this.animations = []; this.shapes = []; this.groups = []; this.duration = 0; this.currentTime = 0; this.playbackRate = 1; this.running = false; this.paused = false; this.rafId = null; this.lastFrame = 0; this.onUpdate = null; this.onDone = null; this.timelineCursor = 0; this.warnings = []; this.warningSet = new Set(); this.onWarning = null; this.arrowMarkerId = `arrow-${Math.random().toString(36).slice(2)}`; this.createDefs(); }
    warn(message) { if (this.warningSet.has(message)) return; this.warningSet.add(message); this.warnings.push(message); if (this.onWarning) this.onWarning(this.warnings); }
    createDefs() { const defs = svgElement('defs'); const marker = svgElement('marker'); marker.setAttribute('id', this.arrowMarkerId); marker.setAttribute('markerWidth', 8); marker.setAttribute('markerHeight', 8); marker.setAttribute('refX', 7); marker.setAttribute('refY', 3); marker.setAttribute('orient', 'auto'); const path = svgElement('path'); path.setAttribute('d', 'M0,0 L0,6 L7,3 z'); path.setAttribute('fill', '#182321'); marker.appendChild(path); defs.appendChild(marker); this.svg.appendChild(defs); }
    reset() { if (this.rafId) cancelAnimationFrame(this.rafId); this.svg.replaceChildren(); this.createDefs(); this.animations = []; this.shapes = []; this.groups = []; this.duration = 0; this.currentTime = 0; this.running = false; this.paused = false; this.timelineCursor = 0; }
    add(type, props) { return new Shape(this, type, props); }
    group(members) { return new ShapeGroup(this, members); }
    addAnimation(shape, from, to, start, duration, selectedEasing) { const end = start + Math.max(1, Number(duration) || 1); this.animations.push({ shape, from: { ...from }, to: { ...to }, start, end, easing: selectedEasing }); this.duration = Math.max(this.duration, end); return end; }
    renderAt(elapsed) {
      const shapes = new Map(); this.shapes.forEach(shape => shapes.set(shape, [])); this.animations.forEach(anim => { if (!shapes.has(anim.shape)) shapes.set(anim.shape, []); shapes.get(anim.shape).push(anim); });
      shapes.forEach((animations, shape) => { if (shape.type === 'trace') return; let values = { ...(shape.initialProps || shape.props) }; for (const anim of animations) { if (elapsed < anim.start) break; if (elapsed >= anim.end) { values = { ...anim.to }; continue; } const progress = clamp((elapsed - anim.start) / (anim.end - anim.start), 0, 1); const t = anim.easing(progress); values = { ...anim.from }; Object.keys(anim.to).forEach(key => { if (typeof anim.to[key] === 'number' && typeof anim.from[key] === 'number') values[key] = anim.from[key] + (anim.to[key] - anim.from[key]) * t; else if (key === 'fill' && (anim.from[key] === 'none' || anim.to[key] === 'none')) { values[key] = anim.from[key] === 'none' ? anim.to[key] : anim.from[key]; values.fillOpacity = anim.from[key] === 'none' ? t : 1 - t; } else if (key === 'border' && (anim.from[key] === 'none' || anim.to[key] === 'none')) { values[key] = anim.from[key] === 'none' ? anim.to[key] : anim.from[key]; values.borderOpacity = anim.from[key] === 'none' ? t : 1 - t; } else if (typeof anim.to[key] === 'string' && typeof anim.from[key] === 'string' && colorToRgb(anim.from[key]) && colorToRgb(anim.to[key])) values[key] = mixColor(anim.from[key], anim.to[key], t); else values[key] = progress < 1 ? anim.from[key] : anim.to[key]; }); break; } shape.currentProps = { ...values }; shape.updaters.forEach(updater => { const next = updater(shape, elapsed / 1000, values); if (next && typeof next === 'object') { if (Object.values(next).some(value => typeof value === 'number' && !Number.isFinite(value))) this.warn('Un updater devolvió un valor NaN o Infinity.'); values = { ...values, ...next }; } shape.currentProps = { ...values }; }); if (shape.visibilityAt !== undefined) values.visible = elapsed >= shape.visibilityAt; shape.currentProps = { ...values }; shape.render(values); });
      shapes.forEach((animations, shape) => { if (shape.type === 'trace') shape.recordTrace(elapsed); });
      this.groups.forEach(group => group.updaters.forEach(updater => updater(group, elapsed / 1000)));
      this.currentTime = clamp(elapsed, 0, this.duration); if (this.onUpdate) this.onUpdate(this.duration ? this.currentTime / this.duration : 0, this.currentTime, this.duration);
    }
    resetTraces() { this.shapes.forEach(shape => { if (shape.type === 'trace') shape.clearTrace(); }); }
    play(onUpdate, onDone) { if (!this.duration) { if (onDone) onDone(); return; } if (onUpdate) this.onUpdate = onUpdate; if (onDone) this.onDone = onDone; if (this.currentTime >= this.duration) this.seek(0); this.running = true; this.paused = false; this.lastFrame = performance.now(); this.tick(); }
    tick() { if (!this.running) return; const now = performance.now(); this.currentTime += (now - this.lastFrame) * this.playbackRate; this.lastFrame = now; this.renderAt(this.currentTime); if (this.currentTime >= this.duration) { this.running = false; this.paused = false; this.renderAt(this.duration); if (this.onDone) this.onDone(); return; } this.rafId = requestAnimationFrame(() => this.tick()); }
    pause() { if (!this.running) return; this.running = false; this.paused = true; if (this.rafId) cancelAnimationFrame(this.rafId); }
    resume() { if (!this.paused || this.currentTime >= this.duration) return this.play(); this.running = true; this.paused = false; this.lastFrame = performance.now(); this.tick(); }
    seek(time) { this.renderAt(Number(time) || 0); if (this.running) this.lastFrame = performance.now(); }
  }

  window.AnimationScene = Scene;
  window.Bezier = cubicBezier;
})();
