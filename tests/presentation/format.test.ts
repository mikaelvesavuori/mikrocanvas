import {
  colorInputValue,
  cssJustifyContent,
  cssTextAlign,
  escapeAttr,
  escapeHtml,
  filenameBase,
  shouldPaint,
} from "../../src/presentation/format.js";

describe("presentation formatting", () => {
  it("creates stable local export filenames", () => {
    expect(filenameBase(" Product Sketch! ")).toBe("product-sketch");
    expect(filenameBase("")).toBe("mikrocanvas");
  });

  it("normalizes color values for controls and paint checks", () => {
    expect(colorInputValue("#fde68a")).toBe("#fde68a");
    expect(colorInputValue("transparent")).toBe("#ffffff");
    expect(shouldPaint("#fde68a")).toBe(true);
    expect(shouldPaint("transparent")).toBe(false);
    expect(shouldPaint("none")).toBe(false);
  });

  it("maps text alignment to SVG and canvas layout values", () => {
    const style = {
      fill: "transparent",
      stroke: "transparent",
      text: "#111827",
      strokeWidth: 1,
      strokeStyle: "solid",
      fontSize: 16,
      fontWeight: "normal",
      fontStyle: "normal",
      textAlign: "right",
    } as const;

    expect(cssTextAlign(style)).toBe("right");
    expect(cssJustifyContent(style)).toBe("flex-end");
  });

  it("escapes HTML text and attributes", () => {
    expect(escapeHtml("<b>Tea & code</b>")).toBe("&lt;b&gt;Tea &amp; code&lt;/b&gt;");
    expect(escapeAttr('"quoted"')).toBe("&quot;quoted&quot;");
  });
});
