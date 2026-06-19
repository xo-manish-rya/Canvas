import {Extension} from "@tiptap/core"
import "@tiptap/extension-text-style"

export interface FontSizeOptions {

    /**
	 * A list of node names where the font size can be applied.
	 * @default ['textStyle']
	 * @example ['heading', 'paragraph']
	 */

    types: string[];
}

declare module "@tiptap/core" {
    interface Commands<ReturnType> {
        fontSize: {
            setFontSize: (size: string) => ReturnType;
            unsetFontSize: () => ReturnType
        }
    }
}

export const FontSize = Extension.create<FontSizeOptions>({
    name: "fontSize",

    addOptions() {
        return {
            types: ["textStyle"],
        }
    },
    addGlobalAttributes() {
        return [
            {
                types: this.options.types,
                attributes: {
                    FontSize: {
                        default: null,
                        parseHTML: (element) => element.style.fontSize || null,
                        renderHTML: (attributes) => {
                            if(!attributes.fontSize) return{};
                            return {
                                style: `font-size: ${attributes.fontSize}`
                            };
                        },
                    },
                },
            },
        ];
    },
    addCommands() {
        return {
            setFontSize:
                (fontSize: string) => ({chain}) => {
                    return chain().setMark("textStyle", {fontSize}).run()
                },
            unsetFontSize:
            () =>
            ({chain}) => {
                return chain()
                    .setMark("textStyle", {fontSize: null})
                    .removeEmptyTextStyle()
                    .run();
            },
        };
    },
    
})