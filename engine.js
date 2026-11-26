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

  class Shape {
    constructor(scene, type, props) {
      this.scene = scene; this.type = type; this.props = { ...props }; this.currentProps = { ...props }; this.initialProps = { ...props }; this.queueEnd = 0; this.updaters = [];
      ['x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'radius', 'rotation', 'scale', 'opacity', 'fill', 'border', 'borderWidth'].forEach(key => {
        Object.defineProperty(this, key, { configurable: true, enumerable: true, get: () => this.currentProps[key] });
      });
      const tag = { background: 'rect', circle: 'circle', dot: 'circle', rect: 'rect', line: 'line', arrow: 'line', polygon: 'polygon', arc: 'path', path: 'path', trace: 'path', functionGraph: 'path', axes: 'g', text: 'text', tex: 'foreignObject' }[type] || 'g';
      this.node = svgElement(tag); this.node.setAttribute('vector-effect', 'non-scaling-stroke');
      this.tracePoints = []; this.traceLastTime = null;
      if (type === 'text') this.node.textContent = props.text || '';
      if (type === 'tex') { this.texNode = document.createElement('div'); this.texNode.className = 'armarin-tex'; this.lastTex = null; this.texTypeset = false; this.node.appendChild(this.texNode); }
      this.node.style.transformBox = 'fill-box'; this.node.style.transformOrigin = 'center';
      if (type === 'background') { const defs = scene.svg.querySelector('defs'); scene.svg.insertBefore(this.node, defs ? defs.nextSibling : null); } else scene.svg.appendChild(this.node);
      scene.shapes.push(this); this.render();
    }
    animate(target = {}) {
      const duration = Math.max(1, Number(target.duration || 700)); const delay = Math.max(0, Number(target.delay || 0)); const start = this.queueEnd + delay; const end = start + duration; const from = { ...this.props }; const to = { ...this.props, ...target };
      delete to.duration; delete to.delay; delete to.easing; const selectedEasing = typeof target.easing === 'function' ? target.easing : easing[target.easing] || easing.linear;
      this.scene.animations.push({ shape: this, from, to, start, end, easing: selectedEasing }); this.props = { ...this.props, ...to }; this.queueEnd = end; this.scene.duration = Math.max(this.scene.duration, end); return this;
    }
    setProps(next = {}) { Object.assign(this.props, next); Object.assign(this.currentProps, next); this.render(); return this; }
    moveTo(x, y) { if (this.type === 'line' || this.type === 'arrow') return this.shift(x - this.props.x1, y - this.props.y1); if (this.type === 'polygon') { const first = this.props.points && this.props.points[0] || [0, 0]; return this.shift(x - first[0], y - first[1]); } return this.setProps({ x, y }); }
    shift(dx = 0, dy = 0) { if (this.type === 'line' || this.type === 'arrow') return this.setProps({ x1: this.props.x1 + dx, y1: this.props.y1 + dy, x2: this.props.x2 + dx, y2: this.props.y2 + dy }); if (this.type === 'polygon') return this.setProps({ points: (this.props.points || []).map(([x, y]) => [x + dx, y + dy]) }); return this.setProps({ x: (this.props.x || 0) + dx, y: (this.props.y || 0) + dy }); }
    scaleTo(scale) { return this.setProps({ scale }); }
    rotate(angle) { return this.setProps({ rotation: angle }); }
    setColor(color) { return this.setProps({ [this.type === 'line' || this.type === 'arrow' || this.type === 'arc' || this.type === 'functionGraph' ? 'border' : 'fill']: color }); }
    transformTo(target = {}) { return this.animate(target.props ? target.props : target); }
    become(target) { return this.setProps(target && target.props ? { ...target.props } : { ...target }); }
    replace(target) { return this.become(target); }
    addUpdater(fn) { if (typeof fn === 'function') this.updaters.push(fn); return this; }
    removeUpdater(fn) { this.updaters = this.updaters.filter(updater => updater !== fn); return this; }
    clearUpdaters() { this.updaters = []; return this; }
    render(values = this.props) {
      const p = values;
      if (this.type === 'background') { this.attr('x', 0); this.attr('y', 0); this.attr('width', 900); this.attr('height', 560); }
      if (this.type === 'circle' || this.type === 'dot') { this.attr('cx', p.x); this.attr('cy', p.y); this.attr('r', p.radius); }
      if (this.type === 'rect') { this.attr('x', p.x - p.width / 2); this.attr('y', p.y - p.height / 2); this.attr('width', p.width); this.attr('height', p.height); this.attr('rx', p.radius); this.attr('ry', p.radius); }
      if (this.type === 'line' || this.type === 'arrow') { this.attr('x1', p.x1); this.attr('y1', p.y1); this.attr('x2', p.x2); this.attr('y2', p.y2); }
      if (this.type === 'polygon') this.attr('points', (p.points || []).map(point => point.join(',')).join(' '));
      if (this.type === 'arc') { const start = polar(p.x, p.y, p.radius, p.startAngle); const end = polar(p.x, p.y, p.radius, p.endAngle); const large = Math.abs(p.endAngle - p.startAngle) > 180 ? 1 : 0; this.attr('d', `M ${start.x} ${start.y} A ${p.radius} ${p.radius} 0 ${large} 1 ${end.x} ${end.y}`); }
      if (this.type === 'functionGraph') this.renderFunctionGraph(p);
      if (this.type === 'path' || this.type === 'trace') this.attr('d', p.d || '');
      if (this.type === 'axes') this.renderAxes(p);
      if (this.type === 'text') { this.attr('x', p.x); this.attr('y', p.y); this.attr('font-size', p.fontSize); this.attr('text-anchor', p.anchor); this.node.textContent = p.text || ''; }
      if (this.type === 'tex') { this.node.setAttribute('x', p.x - (p.width || 220) / 2); this.node.setAttribute('y', p.y - (p.height || 60) / 2); this.node.setAttribute('width', p.width || 220); this.node.setAttribute('height', p.height || 60); if (this.lastTex !== p.latex || (window.MathJax && !this.texTypeset)) { this.lastTex = p.latex; this.texTypeset = false; this.texNode.textContent = `\\(${p.latex || ''}\\)`; if (window.MathJax && window.MathJax.typesetPromise) window.MathJax.typesetPromise([this.texNode]).then(() => { this.texTypeset = true; }).catch(() => {}); } }
      if (this.type === 'arrow') this.attr('marker-end', `url(#${this.scene.arrowMarkerId})`);
      if (this.type !== 'axes' && this.type !== 'tex') this.paint(p);
      this.node.style.opacity = clamp(Number(p.opacity === undefined || p.opacity === null ? 1 : p.opacity), 0, 1); this.node.style.transform = `rotate(${p.rotation || 0}deg) scale(${p.scale || 1})`;
    }
    renderFunctionGraph(p) {
      const axes = p.axes; const xRange = p.xRange || (axes && axes.props.xRange) || [-5, 5]; const yRange = p.yRange || (axes && axes.props.yRange) || [-3, 3]; const width = p.width || (axes && axes.props.width) || 700; const height = p.height || (axes && axes.props.height) || 400; const centerX = p.x !== undefined && p.x !== null ? p.x : axes && axes.props.x !== undefined ? axes.props.x : 450; const centerY = p.y !== undefined && p.y !== null ? p.y : axes && axes.props.y !== undefined ? axes.props.y : 280;
      if (axes && axes.clipPathId) this.node.setAttribute('clip-path', `url(#${axes.clipPathId})`);
      const map = axes && axes.toCanvas ? value => axes.toCanvas(value[0], value[1]) : ([x, y]) => ({ x: centerX - width / 2 + ((x - xRange[0]) / (xRange[1] - xRange[0])) * width, y: centerY + height / 2 - ((y - yRange[0]) / (yRange[1] - yRange[0])) * height });
      const points = []; const samples = Math.max(20, Number(p.samples || 160)); for (let i = 0; i <= samples; i += 1) { const x = xRange[0] + (xRange[1] - xRange[0]) * i / samples; const y = Number(p.fn ? p.fn(x) : NaN); if (Number.isFinite(y)) points.push(map([x, y])); }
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
      this.node.replaceChildren(); const xRange = p.xRange || [-5, 5]; const yRange = p.yRange || [-3, 3]; const width = p.width || 700; const height = p.height || 400; const x = p.x === undefined || p.x === null ? 450 : p.x; const y = p.y === undefined || p.y === null ? 280 : p.y; const xToCanvas = value => x - width / 2 + ((value - xRange[0]) / (xRange[1] - xRange[0])) * width; const yToCanvas = value => y + height / 2 - ((value - yRange[0]) / (yRange[1] - yRange[0])) * height;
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
      const majorX = Math.max(0.0001, Number(p.xMajorStep !== undefined ? p.xMajorStep : p.majorStep !== undefined ? p.majorStep : 1)); const majorY = Math.max(0.0001, Number(p.yMajorStep !== undefined ? p.yMajorStep : p.majorStep !== undefined ? p.majorStep : 1)); const minorX = Math.max(0.0001, Number(p.xMinorStep !== undefined ? p.xMinorStep : p.minorStep !== undefined ? p.minorStep : majorX / 2)); const minorY = Math.max(0.0001, Number(p.yMinorStep !== undefined ? p.yMinorStep : p.minorStep !== undefined ? p.minorStep : majorY / 2));
      const addVerticalLines = (group, step, color, strokeWidth) => { group.setAttribute('stroke', color); group.setAttribute('stroke-width', strokeWidth); const first = Math.ceil(xRange[0] / step) * step; for (let value = first, count = 0; value <= xRange[1] + step / 1000 && count < 2000; value += step, count += 1) { const line = svgElement('line'); line.setAttribute('x1', xToCanvas(value)); line.setAttribute('x2', xToCanvas(value)); line.setAttribute('y1', y - height / 2); line.setAttribute('y2', y + height / 2); group.appendChild(line); } };
      const addHorizontalLines = (group, step, color, strokeWidth) => { group.setAttribute('stroke', color); group.setAttribute('stroke-width', strokeWidth); const first = Math.ceil(yRange[0] / step) * step; for (let value = first, count = 0; value <= yRange[1] + step / 1000 && count < 2000; value += step, count += 1) { const line = svgElement('line'); line.setAttribute('x1', x - width / 2); line.setAttribute('x2', x + width / 2); line.setAttribute('y1', yToCanvas(value)); line.setAttribute('y2', yToCanvas(value)); group.appendChild(line); } };
      const minorGrid = svgElement('g'); addVerticalLines(minorGrid, minorX, p.minorGridColor || '#edf0e9', p.minorGridWidth === undefined ? 1 : p.minorGridWidth); addHorizontalLines(minorGrid, minorY, p.minorGridColor || '#edf0e9', p.minorGridWidth === undefined ? 1 : p.minorGridWidth); this.node.appendChild(minorGrid);
      const majorGrid = svgElement('g'); addVerticalLines(majorGrid, majorX, p.majorGridColor || p.gridColor || '#dfe7df', p.majorGridWidth === undefined ? 1 : p.majorGridWidth); addHorizontalLines(majorGrid, majorY, p.majorGridColor || p.gridColor || '#dfe7df', p.majorGridWidth === undefined ? 1 : p.majorGridWidth); this.node.appendChild(majorGrid);
      const axis = svgElement('g'); axis.setAttribute('stroke', p.axisColor || p.border || '#182321'); axis.setAttribute('stroke-width', p.axisWidth === undefined ? (p.borderWidth === undefined ? 2 : p.borderWidth) : p.axisWidth); const horizontal = svgElement('line'); horizontal.setAttribute('x1', x - width / 2); horizontal.setAttribute('x2', x + width / 2); horizontal.setAttribute('y1', yToCanvas(0)); horizontal.setAttribute('y2', yToCanvas(0)); axis.appendChild(horizontal); const vertical = svgElement('line'); vertical.setAttribute('x1', xToCanvas(0)); vertical.setAttribute('x2', xToCanvas(0)); vertical.setAttribute('y1', y - height / 2); vertical.setAttribute('y2', y + height / 2); axis.appendChild(vertical); this.node.appendChild(axis);
    }
    paint(p) { const border = p.border; const borderWidth = p.borderWidth; const fillOpacity = p.fillOpacity === undefined || p.fillOpacity === null ? 1 : p.fillOpacity; const borderOpacity = p.borderOpacity === undefined || p.borderOpacity === null ? 1 : p.borderOpacity; this.attr('fill', p.fill); this.attr('fill-opacity', p.fill === 'none' ? 0 : clamp(Number(fillOpacity), 0, 1)); this.attr('stroke', border); this.attr('stroke-opacity', border === 'none' ? 0 : clamp(Number(borderOpacity), 0, 1)); this.attr('stroke-width', borderWidth); const width = Math.max(1, Number(borderWidth || 1)); if (p.borderStyle === 'dashed') { this.attr('stroke-dasharray', `${width * 4} ${width * 3}`); this.attr('stroke-linecap', 'butt'); } else if (p.borderStyle === 'dotted') { this.attr('stroke-dasharray', `1 ${Math.max(2, width * 3)}`); this.attr('stroke-linecap', 'round'); } else { this.node.removeAttribute('stroke-dasharray'); this.node.removeAttribute('stroke-linecap'); } }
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
    constructor(svg) { this.svg = svg; this.animations = []; this.shapes = []; this.groups = []; this.duration = 0; this.currentTime = 0; this.running = false; this.paused = false; this.rafId = null; this.lastFrame = 0; this.onUpdate = null; this.onDone = null; this.arrowMarkerId = `arrow-${Math.random().toString(36).slice(2)}`; this.createDefs(); }
    createDefs() { const defs = svgElement('defs'); const marker = svgElement('marker'); marker.setAttribute('id', this.arrowMarkerId); marker.setAttribute('markerWidth', 8); marker.setAttribute('markerHeight', 8); marker.setAttribute('refX', 7); marker.setAttribute('refY', 3); marker.setAttribute('orient', 'auto'); const path = svgElement('path'); path.setAttribute('d', 'M0,0 L0,6 L7,3 z'); path.setAttribute('fill', '#182321'); marker.appendChild(path); defs.appendChild(marker); this.svg.appendChild(defs); }
    reset() { if (this.rafId) cancelAnimationFrame(this.rafId); this.svg.replaceChildren(); this.createDefs(); this.animations = []; this.shapes = []; this.groups = []; this.duration = 0; this.currentTime = 0; this.running = false; this.paused = false; }
    add(type, props) { return new Shape(this, type, props); }
    group(members) { return new ShapeGroup(this, members); }
    renderAt(elapsed) {
      const shapes = new Map(); this.shapes.forEach(shape => shapes.set(shape, [])); this.animations.forEach(anim => { if (!shapes.has(anim.shape)) shapes.set(anim.shape, []); shapes.get(anim.shape).push(anim); });
      shapes.forEach((animations, shape) => { if (shape.type === 'trace') return; let values = { ...(shape.initialProps || shape.props) }; for (const anim of animations) { if (elapsed < anim.start) break; if (elapsed >= anim.end) { values = { ...anim.to }; continue; } const progress = clamp((elapsed - anim.start) / (anim.end - anim.start), 0, 1); const t = anim.easing(progress); values = { ...anim.from }; Object.keys(anim.to).forEach(key => { if (typeof anim.to[key] === 'number' && typeof anim.from[key] === 'number') values[key] = anim.from[key] + (anim.to[key] - anim.from[key]) * t; else if (key === 'fill' && (anim.from[key] === 'none' || anim.to[key] === 'none')) { values[key] = anim.from[key] === 'none' ? anim.to[key] : anim.from[key]; values.fillOpacity = anim.from[key] === 'none' ? t : 1 - t; } else if (key === 'border' && (anim.from[key] === 'none' || anim.to[key] === 'none')) { values[key] = anim.from[key] === 'none' ? anim.to[key] : anim.from[key]; values.borderOpacity = anim.from[key] === 'none' ? t : 1 - t; } else if (typeof anim.to[key] === 'string' && typeof anim.from[key] === 'string' && colorToRgb(anim.from[key]) && colorToRgb(anim.to[key])) values[key] = mixColor(anim.from[key], anim.to[key], t); else values[key] = progress < 1 ? anim.from[key] : anim.to[key]; }); break; } shape.currentProps = { ...values }; shape.updaters.forEach(updater => { const next = updater(shape, elapsed / 1000, values); if (next && typeof next === 'object') values = { ...values, ...next }; shape.currentProps = { ...values }; }); shape.render(values); });
      shapes.forEach((animations, shape) => { if (shape.type === 'trace') shape.recordTrace(elapsed); });
      this.groups.forEach(group => group.updaters.forEach(updater => updater(group, elapsed / 1000)));
      this.currentTime = clamp(elapsed, 0, this.duration); if (this.onUpdate) this.onUpdate(this.duration ? this.currentTime / this.duration : 0, this.currentTime, this.duration);
    }
    play(onUpdate, onDone) { if (!this.duration) { if (onDone) onDone(); return; } if (onUpdate) this.onUpdate = onUpdate; if (onDone) this.onDone = onDone; if (this.currentTime >= this.duration) this.seek(0); this.running = true; this.paused = false; this.lastFrame = performance.now(); this.tick(); }
    tick() { if (!this.running) return; const now = performance.now(); this.currentTime += now - this.lastFrame; this.lastFrame = now; this.renderAt(this.currentTime); if (this.currentTime >= this.duration) { this.running = false; this.paused = false; this.renderAt(this.duration); if (this.onDone) this.onDone(); return; } this.rafId = requestAnimationFrame(() => this.tick()); }
    pause() { if (!this.running) return; this.running = false; this.paused = true; if (this.rafId) cancelAnimationFrame(this.rafId); }
    resume() { if (!this.paused || this.currentTime >= this.duration) return this.play(); this.running = true; this.paused = false; this.lastFrame = performance.now(); this.tick(); }
    seek(time) { this.renderAt(Number(time) || 0); if (this.running) this.lastFrame = performance.now(); }
  }

  window.AnimationScene = Scene;
  window.Bezier = cubicBezier;
})();
