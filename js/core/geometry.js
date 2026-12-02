(function () {
  const point = value => {
    const source = Array.isArray(value) && value.length >= 2 ? { x: value[0], y: value[1] } : value?.mathCoordinates || value?.props || value;
    const result = { x: Number(source?.x), y: Number(source?.y) };
    if (!Number.isFinite(result.x) || !Number.isFinite(result.y)) throw new TypeError('La geometría requiere puntos con coordenadas finitas.');
    return result;
  };
  const line = value => value?.mathCoordinates?.from
    ? value.mathCoordinates
    : value?.from && value?.to
      ? { from: point(value.from), to: point(value.to) }
      : { from: point([value?.props?.x1 ?? value?.x1, value?.props?.y1 ?? value?.y1]), to: point([value?.props?.x2 ?? value?.x2, value?.props?.y2 ?? value?.y2]) };
  const points = value => (Array.isArray(value) ? value : value?.props?.points || []).map(point);
  const cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const twiceArea = list => list.reduce((sum, p, i) => { const q = list[(i + 1) % list.length]; return sum + p.x * q.y - q.x * p.y; }, 0);
  const lineIntersection = (first, second) => {
    const a = line(first); const b = line(second);
    const dx1 = a.to.x - a.from.x; const dy1 = a.to.y - a.from.y;
    const dx2 = b.to.x - b.from.x; const dy2 = b.to.y - b.from.y;
    const denominator = dx1 * dy2 - dy1 * dx2;
    if (Math.abs(denominator) < 1e-12) return null;
    const t = ((b.from.x - a.from.x) * dy2 - (b.from.y - a.from.y) * dx2) / denominator;
    return { x: a.from.x + t * dx1, y: a.from.y + t * dy1 };
  };
  const circleLineIntersections = (circle, target) => {
    const center = point(circle); const radius = Number(circle?.props?.radius ?? circle?.radius); const segment = line(target);
    const dx = segment.to.x - segment.from.x; const dy = segment.to.y - segment.from.y;
    const fx = segment.from.x - center.x; const fy = segment.from.y - center.y;
    const a = dx * dx + dy * dy; if (!a || !(radius >= 0)) return [];
    const b = 2 * (fx * dx + fy * dy); const c = fx * fx + fy * fy - radius * radius;
    const discriminant = b * b - 4 * a * c; if (discriminant < 0) return [];
    const roots = discriminant === 0 ? [-b / (2 * a)] : [(-b - Math.sqrt(discriminant)) / (2 * a), (-b + Math.sqrt(discriminant)) / (2 * a)];
    return roots.filter(t => t >= 0 && t <= 1).map(t => ({ x: segment.from.x + t * dx, y: segment.from.y + t * dy }));
  };
  const circleIntersections = (first, second) => {
    const a = point(first); const b = point(second); const r0 = Number(first?.props?.radius ?? first?.radius); const r1 = Number(second?.props?.radius ?? second?.radius);
    const dx = b.x - a.x; const dy = b.y - a.y; const distance = Math.hypot(dx, dy);
    if (!Number.isFinite(distance) || !Number.isFinite(r0) || !Number.isFinite(r1) || r0 < 0 || r1 < 0 || distance < 1e-12 || distance > r0 + r1 || distance < Math.abs(r0 - r1)) return [];
    const along = (r0 * r0 - r1 * r1 + distance * distance) / (2 * distance); const height = Math.sqrt(Math.max(0, r0 * r0 - along * along));
    const x = a.x + along * dx / distance; const y = a.y + along * dy / distance;
    const offsetX = -dy * height / distance; const offsetY = dx * height / distance;
    return height < 1e-12 ? [{ x, y }] : [{ x: x + offsetX, y: y + offsetY }, { x: x - offsetX, y: y - offsetY }];
  };
  const api = {
    point,
    distance: (a, b) => Math.hypot(point(b).x - point(a).x, point(b).y - point(a).y),
    midpoint: (a, b) => ({ x: (point(a).x + point(b).x) / 2, y: (point(a).y + point(b).y) / 2 }),
    angleBetween: (a, b) => { const u = line(a); const v = line(b); const ux = u.to.x - u.from.x; const uy = u.to.y - u.from.y; const vx = v.to.x - v.from.x; const vy = v.to.y - v.from.y; return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy); },
    lineIntersection,
    circleLineIntersections,
    circleIntersections,
    project: (value, target) => { const p = point(value); const l = line(target); const dx = l.to.x - l.from.x; const dy = l.to.y - l.from.y; const lengthSquared = dx * dx + dy * dy; if (!lengthSquared) throw new RangeError('No se puede proyectar sobre una línea de longitud cero.'); const t = ((p.x - l.from.x) * dx + (p.y - l.from.y) * dy) / lengthSquared; return { x: l.from.x + t * dx, y: l.from.y + t * dy }; },
    parallelThrough: (value, target) => { const p = point(value); const l = line(target); return { from: p, to: { x: p.x + l.to.x - l.from.x, y: p.y + l.to.y - l.from.y } }; },
    perpendicularThrough: (value, target) => { const p = point(value); const l = line(target); return { from: p, to: { x: p.x - (l.to.y - l.from.y), y: p.y + (l.to.x - l.from.x) } }; },
    polygonArea: value => twiceArea(points(value)) / 2,
    centroid: value => { const list = points(value); const area2 = twiceArea(list); if (list.length < 3 || Math.abs(area2) < 1e-12) return null; const center = list.reduce((acc, p, i) => { const q = list[(i + 1) % list.length]; const factor = p.x * q.y - q.x * p.y; acc.x += (p.x + q.x) * factor; acc.y += (p.y + q.y) * factor; return acc; }, { x: 0, y: 0 }); return { x: center.x / (3 * area2), y: center.y / (3 * area2) }; },
    polylineLength: value => { const list = points(value); return list.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - list[i].x, p.y - list[i].y), 0); },
    convexHull: value => { const sorted = points(value).sort((a, b) => a.x - b.x || a.y - b.y); if (sorted.length < 3) return sorted; const lower = []; sorted.forEach(p => { while (lower.length > 1 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }); const upper = []; [...sorted].reverse().forEach(p => { while (upper.length > 1 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }); lower.pop(); upper.pop(); return lower.concat(upper); },
    bearing: (a, b) => (Math.atan2(point(b).x - point(a).x, point(b).y - point(a).y) * 180 / Math.PI + 360) % 360,
    azimuth: (a, b) => (Math.atan2(point(b).x - point(a).x, point(b).y - point(a).y) * 180 / Math.PI + 360) % 360,
    polar: (origin, distance, azimuth) => ({ x: point(origin).x + distance * Math.sin(azimuth * Math.PI / 180), y: point(origin).y + distance * Math.cos(azimuth * Math.PI / 180) })
  };
  window.ArMarinGeometry = api;
})();
