import type { ArrowBinding, DiagramBoard, DiagramElement, Point } from "../interfaces/index.js";
import type { ConnectionTarget, Interaction } from "./interaction.js";
import type { SvgRenderContext } from "./svgRenderer.js";

export function boardLayerRenderKey(
  board: DiagramBoard,
  interaction: Interaction | null,
  context: Pick<SvgRenderContext, "editingElementId" | "selectedIds" | "textTargetId">,
) {
  return [
    board.id,
    board.elements.length,
    board.elements.map(elementRenderKey).join(","),
    setRenderKey(context.selectedIds),
    context.textTargetId ?? "",
    context.editingElementId ?? "",
    interactionRenderKey(interaction),
  ].join("|");
}

function elementRenderKey(element: DiagramElement) {
  const base = [
    element.id,
    element.type,
    element.updatedAt,
    element.locked ? "1" : "0",
    element.x,
    element.y,
    element.width,
    element.height,
    element.rotation,
    styleKey(element.style),
    "text" in element ? element.text : "",
  ];

  if (element.type === "arrow") {
    return [
      ...base,
      pointKey(element.start),
      pointKey(element.end),
      element.route ?? "",
      element.arrowHead ?? "",
      element.bend ? pointKey(element.bend) : "",
      element.labelPosition ?? "",
      element.labelOffset ? pointKey(element.labelOffset) : "",
      bindingKey(element.startBinding),
      bindingKey(element.endBinding),
    ].join(":");
  }

  if (element.type === "draw") {
    const lastPoint = element.points.at(-1);
    return [
      ...base,
      element.points.length,
      element.points[0] ? pointKey(element.points[0]) : "",
      lastPoint ? pointKey(lastPoint) : "",
    ].join(":");
  }

  return base.join(":");
}

function bindingKey(binding: ArrowBinding | undefined) {
  return binding ? `${binding.elementId}:${binding.anchor}` : "";
}

function styleKey(style: DiagramElement["style"]) {
  return [
    style.fill,
    style.stroke,
    style.text,
    style.strokeWidth,
    style.strokeStyle,
    style.fontSize,
    style.fontWeight,
    style.fontStyle,
    style.textAlign,
  ].join("/");
}

function setRenderKey(ids: ReadonlySet<string> | undefined) {
  return ids ? [...ids].sort().join(",") : "";
}

function interactionRenderKey(interaction: Interaction | null) {
  if (!interaction) {
    return "";
  }

  if (interaction.kind === "marquee") {
    return pointRenderKey("marquee", interaction.startWorld, interaction.currentWorld);
  }

  if (interaction.kind === "createArrow") {
    return [
      "createArrow",
      interaction.tool,
      interaction.draft.id,
      pointRenderKey("start", interaction.startWorld),
      pointRenderKey("current", interaction.currentWorld),
      connectionTargetRenderKey(interaction.snapTarget),
    ].join(":");
  }

  if (interaction.kind === "draw") {
    // Points only ever grow during a stroke, so length + the latest point are
    // enough to invalidate the render key without O(n²) string building.
    const last = interaction.points.at(-1);
    return `draw:${interaction.points.length}:${last ? `${Math.round(last.x)},${Math.round(last.y)}` : "none"}`;
  }

  if (interaction.kind === "arrowHandle") {
    return [
      "arrowHandle",
      interaction.id,
      interaction.handle,
      connectionTargetRenderKey(interaction.snapTarget),
    ].join(":");
  }

  return interaction.kind;
}

function connectionTargetRenderKey(target: ConnectionTarget | undefined) {
  return target ? `${target.elementId}:${target.anchor}:${target.point.x},${target.point.y}` : "";
}

function pointKey(point: Point) {
  return `${point.x},${point.y}`;
}

function pointRenderKey(label: string, ...points: Point[]) {
  return `${label}:${points.map((point) => `${point.x},${point.y}`).join(";")}`;
}
