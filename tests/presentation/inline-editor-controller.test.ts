import { Board, DiagramCommandService } from "../../src/domain/index.js";
import type { DiagramBoard } from "../../src/interfaces/index.js";

type InlineEditorControllerConstructor =
  typeof import("../../src/presentation/inlineEditorController.js").InlineEditorController;

class FakeClassList {
  private readonly classes = new Set<string>();

  add(...classes: string[]) {
    for (const className of classes) {
      this.classes.add(className);
    }
  }

  remove(...classes: string[]) {
    for (const className of classes) {
      this.classes.delete(className);
    }
  }

  contains(className: string) {
    return this.classes.has(className);
  }
}

class FakeElement {
  classList = new FakeClassList();
  dataset: Record<string, string> = {};
  hidden = false;
  isConnected = true;
  style: Record<string, string> = {};
  textContent = "";

  get clientHeight() {
    return Number.parseFloat(this.style.height ?? "0");
  }

  get clientWidth() {
    return Number.parseFloat(this.style.width ?? "0");
  }

  append() {}

  focus() {}

  getBoundingClientRect() {
    return {
      height: Math.max(20, this.textContent.split("\n").length * 22),
      left: 10,
      top: 20,
      width: this.clientWidth,
    };
  }

  querySelector() {
    return null;
  }

  setSelectionRange() {}

  select() {}
}

class FakeTextArea extends FakeElement {
  value = "";
}

const commandService = new DiagramCommandService();

let InlineEditorController: InlineEditorControllerConstructor;
let canvasStage: FakeElement;
let inlineEditor: FakeTextArea;

function installDomFakes() {
  canvasStage = new FakeElement();
  inlineEditor = new FakeTextArea();
  const fallback = new FakeElement();
  const queryMap = new Map<string, FakeElement>([
    ["#canvas-stage", canvasStage],
    ["#inline-editor", inlineEditor],
  ]);

  Object.assign(globalThis, {
    document: {
      body: {
        append: vi.fn(),
      },
      createElement: () => new FakeElement(),
      documentElement: {
        dataset: {},
      },
      querySelector: (selector: string) => queryMap.get(selector) ?? fallback,
    },
    window: {
      getComputedStyle: () => ({
        font: "normal 650 22px system-ui",
        fontSize: "22px",
        fontStyle: "normal",
        fontWeight: "650",
        lineHeight: "27.5px",
      }),
      requestAnimationFrame: (callback: FrameRequestCallback) => {
        callback(0);
        return 0;
      },
    },
  });
}

describe("inline editor controller", () => {
  beforeEach(async () => {
    vi.resetModules();
    installDomFakes();
    InlineEditorController = (await import("../../src/presentation/inlineEditorController.js"))
      .InlineEditorController;
  });

  it("stays pinned to edited text while the viewport changes", () => {
    const text = commandService.createElement("text", { x: 100, y: 80 }, { id: "text" });
    let board: DiagramBoard = {
      ...Board.create("Inline editor sync", "2026-01-01T00:00:00.000Z"),
      elements: [text],
    };
    const controller = new InlineEditorController({
      endpointForArrow: vi.fn(),
      getBoard: () => board,
      getElementBounds: (element) => commandService.getElementBounds(element),
      render: vi.fn(),
      selectOnly: vi.fn(),
      updateText: vi.fn(),
    });

    controller.open("text");
    inlineEditor.value = "Draft value";
    board = {
      ...board,
      viewport: { x: 40, y: -25, zoom: 1.5 },
    };

    controller.sync();

    expect(inlineEditor.value).toBe("Draft value");
    expect(inlineEditor.style.left).toBe("200px");
    expect(inlineEditor.style.top).toBe("115px");
    expect(inlineEditor.style.width).toBe("330px");
    expect(inlineEditor.style.height).toBe("102px");
    expect(inlineEditor.style.fontSize).toBe("32px");
    expect(inlineEditor.classList.contains("is-open")).toBe(true);
  });
});
