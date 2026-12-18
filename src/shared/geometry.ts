import type { ArrowAnchor, ArrowHead, Point, Rect } from "../interfaces/index.js";

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function normalizeRect(start: Point, end: Point): Rect {
  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);

  return {
    x,
    y,
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
  };
}

export function rectsIntersect(a: Rect, b: Rect) {
  return (
    a.x <= b.x + b.width && a.x + a.width >= b.x && a.y <= b.y + b.height && a.y + a.height >= b.y
  );
}

export function pointInRect(point: Point, rect: Rect) {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

export function rectFromPoints(points: Point[]): Rect {
  if (points.length === 0) {
    return { x: 0, y: 0, width: 1, height: 1 };
  }

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const point of points) {
    if (point.x < minX) minX = point.x;
    if (point.y < minY) minY = point.y;
    if (point.x > maxX) maxX = point.x;
    if (point.y > maxY) maxY = point.y;
  }

  return {
    x: minX,
    y: minY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
  };
}

export function expandRect(rect: Rect, amount: number): Rect {
  return {
    x: rect.x - amount,
    y: rect.y - amount,
    width: rect.width + amount * 2,
    height: rect.height + amount * 2,
  };
}

export function polylineLength(points: Point[]): number {
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    if (previous && current) {
      total += distance(previous, current);
    }
  }
  return total;
}

export function projectPointToSegment(
  point: Point,
  start: Point,
  end: Point,
): { point: Point; t: number } {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const t =
    lengthSquared === 0
      ? 0
      : clamp(((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared, 0, 1);
  return {
    point: {
      x: start.x + dx * t,
      y: start.y + dy * t,
    },
    t,
  };
}

export function distanceToSegment(point: Point, start: Point, end: Point): number {
  return distance(point, projectPointToSegment(point, start, end).point);
}

export function directionForAnchor(anchor: ArrowAnchor): Point {
  if (anchor === "top") {
    return { x: 0, y: -1 };
  }

  if (anchor === "right") {
    return { x: 1, y: 0 };
  }

  if (anchor === "bottom") {
    return { x: 0, y: 1 };
  }

  return { x: -1, y: 0 };
}

export function nextDistinctPoint(points: Point[], start: Point): Point | null {
  for (let index = 1; index < points.length; index += 1) {
    const point = points[index];
    if (point && distance(point, start) > 0.5) {
      return point;
    }
  }

  return null;
}

export function previousDistinctPoint(points: Point[], end: Point): Point | null {
  for (let index = points.length - 2; index >= 0; index -= 1) {
    const point = points[index];
    if (point && distance(point, end) > 0.5) {
      return point;
    }
  }

  return null;
}

export function hasArrowHead(arrowHead: ArrowHead | undefined, endpoint: "start" | "end"): boolean {
  return arrowHead === "both" || arrowHead === endpoint;
}
