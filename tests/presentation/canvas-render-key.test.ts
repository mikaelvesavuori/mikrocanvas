import { Board, DiagramCommandService } from "../../src/domain/index.js";
import type { DiagramBoard } from "../../src/interfaces/index.js";
import { boardLayerRenderKey } from "../../src/presentation/canvasRenderKey.js";
import type { Interaction } from "../../src/presentation/interaction.js";

const commandService = new DiagramCommandService();

function boardWithElement(): DiagramBoard {
  return {
    ...Board.create("Render key test", "2026-01-01T00:00:00.000Z"),
    elements: [commandService.createElement("rectangle", { x: 40, y: 40 }, { id: "shape" })],
  };
}

describe("canvas render key", () => {
  it("ignores viewport-only board changes", () => {
    const board = boardWithElement();
    const movedViewport = {
      ...board,
      updatedAt: "2026-01-01T00:00:01.000Z",
      viewport: { x: 120, y: -80, zoom: 1.6 },
    };

    expect(boardLayerRenderKey(board, null, {})).toBe(boardLayerRenderKey(movedViewport, null, {}));
  });

  it("changes when selection or inline editing state changes", () => {
    const board = boardWithElement();

    expect(boardLayerRenderKey(board, null, {})).not.toBe(
      boardLayerRenderKey(board, null, {
        editingElementId: "shape",
        selectedIds: new Set(["shape"]),
      }),
    );
  });

  it("changes when element geometry changes within the same update timestamp", () => {
    const board = boardWithElement();
    const element = board.elements[0];
    if (!element) {
      throw new Error("Expected fixture element");
    }

    const movedElement = {
      ...element,
      x: element.x + 12,
      updatedAt: element.updatedAt,
    };
    const movedBoard = {
      ...board,
      elements: [movedElement],
    };

    expect(boardLayerRenderKey(board, null, {})).not.toBe(
      boardLayerRenderKey(movedBoard, null, {}),
    );
  });

  it("changes for draft interactions that render outside stored elements", () => {
    const board = boardWithElement();
    const draft = commandService.createElement("arrow", { x: 0, y: 0 }, { id: "draft" });
    if (draft.type !== "arrow") {
      throw new Error("Expected arrow");
    }

    const interaction = {
      kind: "createArrow",
      pointerId: 1,
      startWorld: { x: 0, y: 0 },
      currentWorld: { x: 120, y: 80 },
      draft,
      tool: "arrow",
    } satisfies Extract<Interaction, { kind: "createArrow" }>;

    expect(boardLayerRenderKey(board, null, {})).not.toBe(
      boardLayerRenderKey(board, interaction, {}),
    );
  });
});
