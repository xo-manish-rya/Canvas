import { Editor } from "@tldraw/tldraw";
import { rejects } from "assert";
import { resolve } from "path";

const generateThumbnail = async (editor: Editor): Promise<string> => {
  try {
    const shapeIds = Array.from(editor.getCurrentPageShapeIds());

    if (shapeIds.length === 0) return "";

    const {blob} = await editor.toImage(shapeIds, {
      format: "png",
      scale: 0.25,
      background: true
    })

    // const blob = await Editor.exportToBlob({
    //   shapeIds,
    //   format: "png",
    //   opts: { scale: 0.25, background: true },
    // });

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (svgError) {
    console.error("SVG fallback failed", svgError)
  }
  return "";
};

export default generateThumbnail;
