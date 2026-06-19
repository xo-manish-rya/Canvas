import { FontFamily } from "@tiptap/extension-font-family";
import { TextStyleKit } from "@tiptap/extension-text-style";
import {
  TLTextOptions,
  defaultAddFontsFromNode,
  tipTapDefaultExtensions,
} from "@tldraw/tldraw";
import { FontSize } from "./FontSizeExtension";
import { extensionFontFamilies } from "./fonts";

export const tldrawTextOptions: Partial<TLTextOptions> = {
  tipTapConfig: {
    extensions: [...tipTapDefaultExtensions, FontFamily, FontSize, TextStyleKit],
  },
  addFontsFromNode(node, state, addFont) {
    state = defaultAddFontsFromNode(node, state, addFont);

    for (const mark of node.marks) {
      if (
        mark.type.name === "textStyle" &&
        mark.attrs.fontFamily &&
        mark.attrs.fontFamily !== "DEFAULT" &&
        mark.attrs.fontFamily !== state.family
      ) {
        state = { ...state, family: mark.attrs.fontFamily };
      }
    }

    const font = extensionFontFamilies[state.family]?.normal?.normal;
    if (font) addFont(font as any);

    return state;
  },
};