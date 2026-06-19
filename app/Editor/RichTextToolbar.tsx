"use client";
import { EditorEvents as TextEditorEvents } from "@tiptap/core";
import { EditorState as TextEditorState } from "@tiptap/pm/state";
import { useEffect, useState } from "react";
import {
  DefaultRichTextToolbar,
  DefaultRichTextToolbarContent,
  useEditor,
  useValue,
} from "@tldraw/tldraw";
import "./RichTextFontExtension.css";

// Grouped with <optgroup> so the dropdown stays readable with this many fonts.
// `value` must exactly match the font-family name declared in globals.css
// and the key used in fonts.ts (extensionFontFamilies).
const fontGroups = [
  {
    group: "System",
    fonts: [
      { label: "Default", value: "DEFAULT" },
      { label: "Inter", value: "Inter" },
      { label: "Comic Sans MS", value: "Comic Sans MS" },
      { label: "Serif", value: "serif" },
      { label: "Monospace", value: "monospace" },
      { label: "Cursive", value: "cursive" },
      { label: "Exo 2", value: "'Exo 2'" },
    ],
  },
  {
    group: "Google Sans",
    fonts: [
      { label: "Google Sans Bold", value: "googleBold" },
      { label: "Google Sans SemiBold", value: "googleSemiBold" },
      { label: "Google Sans Medium", value: "googleMedium" },
      { label: "Google Sans Regular", value: "googleRegular" },
    ],
  },
  {
    group: "Gilroy",
    fonts: [
      { label: "Gilroy Thin", value: "gilThin" },
      { label: "Gilroy UltraLight", value: "gilUltraLight" },
      { label: "Gilroy Light", value: "gilLight" },
      { label: "Gilroy Regular", value: "gilRegular" },
      { label: "Gilroy Medium", value: "gilMedium" },
      { label: "Gilroy SemiBold", value: "gilSemiBold" },
      { label: "Gilroy Bold", value: "gilBold" },
      { label: "Gilroy ExtraBold", value: "gilExtraBold" },
      { label: "Gilroy Black", value: "gilBlack" },
      { label: "Gilroy Heavy", value: "gilHeavy" },
    ],
  },
  {
    group: "Instrument Serif",
    fonts: [
      { label: "Instrument Serif Italic", value: "instrumentSerifItalic" },
      { label: "Instrument Serif Regular", value: "instrumentSerifRegular" },
    ],
  },
  {
    group: "Thunder",
    fonts: [
      { label: "Thunder Black", value: "thunderBlack" },
      { label: "Thunder ExtraBold", value: "thunderExtraBold" },
      { label: "Thunder Bold", value: "thunderBold" },
      { label: "Thunder SemiBold", value: "thunderSemiBold" },
      { label: "Thunder Medium", value: "thunderMed" },
      { label: "Thunder Light", value: "thunderLight" },
    ],
  },
  {
    group: "Clash Grotesk",
    fonts: [
      { label: "Clash Grotesk Bold", value: "clashBold" },
      { label: "Clash Grotesk SemiBold", value: "clashSemiBold" },
      { label: "Clash Grotesk Medium", value: "clashMedium" },
      { label: "Clash Grotesk Regular", value: "clashRegular" },
      { label: "Clash Grotesk Light", value: "clashLight" },
      { label: "Clash Grotesk ExtraLight", value: "clashExtraLight" },
      { label: "Clash Grotesk Variable", value: "clashVariable" },
    ],
  },
  {
    group: "General Sans",
    fonts: [
      { label: "General Sans Bold", value: "generalBold" },
      { label: "General Sans SemiBold", value: "generalSemiBold" },
      { label: "General Sans Medium", value: "generalMedium" },
      { label: "General Sans Regular", value: "generalRegular" },
      { label: "General Sans Light", value: "generalLight" },
      { label: "General Sans ExtraLight", value: "generalExtraLight" },
      { label: "General Sans Variable", value: "generalVariable" },
    ],
  },
  {
    group: "Switzer",
    fonts: [
      { label: "Switzer Black", value: "switzerBlack" },
      { label: "Switzer ExtraBold", value: "switzerExtraBold" },
      { label: "Switzer Bold", value: "switzerBold" },
      { label: "Switzer SemiBold", value: "switzerSemiBold" },
      { label: "Switzer Medium", value: "switzerMedium" },
      { label: "Switzer Regular", value: "switzerRegular" },
      { label: "Switzer Light", value: "switzerLight" },
      { label: "Switzer Thin", value: "switzerThin" },
      { label: "Switzer Variable", value: "switzerVariable" },
    ],
  },
  {
    group: "Mango Grotesque",
    fonts: [
      { label: "Mango Thin", value: "mangoThin" },
      { label: "Mango Light", value: "mangoLight" },
      { label: "Mango Regular", value: "mangoRegular" },
      { label: "Mango Medium", value: "mangoMedium" },
      { label: "Mango SemiBold", value: "mangoSemiBold" },
      { label: "Mango Bold", value: "mangoBold" },
      { label: "Mango ExtraBold", value: "mangoExtraBold" },
    ],
  },
  {
    group: "Neue Machina",
    fonts: [
      { label: "Neue Machina UltraBold", value: "neueUltraBold" },
      { label: "Neue Machina Regular", value: "neueRegular" },
      { label: "Neue Machina Light", value: "neueLight" },
    ],
  },
  {
    group: "Display & Misc",
    fonts: [
      { label: "Relationship of Mélodrame", value: "relationship" },
      { label: "Against", value: "against" },
      { label: "Galter", value: "galter" },
      { label: "Lamoric Rowen", value: "lamoric" },
      { label: "Vogue", value: "vogue" },
      { label: "Revain", value: "revain" },
      { label: "Droid Sans Mono", value: "droidSans" },
    ],
  },
];

const fontSizeOptions = [
  { label: "Small", value: "12px" },
  { label: "Normal", value: "16px" },
  { label: "Large", value: "20px" },
  { label: "X-Large", value: "24px" },
  { label: "XX-Large", value: "28px" },
  { label: "Huge", value: "32px" },
];

const RichTextToolbar = () => {
  const editor = useEditor();
  const textEditor = useValue("textEditor", () => editor.getRichTextEditor(), [editor]);
  const [, setTextEditorState] = useState<TextEditorState | null>(textEditor?.state ?? null);

  useEffect(() => {
    if (!textEditor) {
      setTextEditorState(null);
      return;
    }
    const handleTransaction = ({ editor: textEditor }: TextEditorEvents["transaction"]) => {
      setTextEditorState(textEditor.state);
    };

    textEditor.on("transaction", handleTransaction);
    return () => {
      textEditor.off("transaction", handleTransaction);
      setTextEditorState(null);
    };
  }, [textEditor]);

  if (!textEditor) return null;

  const currentFontFamily = textEditor.getAttributes("textStyle").fontFamily ?? "DEFAULT";
  const currentFontSize = textEditor.getAttributes("textStyle").fontSize;

  return (
    <DefaultRichTextToolbar>
      <select
        className="rich-text-font-extension-select"
        value={currentFontFamily}
        onPointerDown={editor.markEventAsHandled}
        onChange={(e) => {
          textEditor.chain().focus().setFontFamily(e.target.value).run();
        }}
      >
        {fontGroups.map((group) => (
          <optgroup className="bg-neutral-950" key={group.group} label={group.group}>
            {group.fonts.map((option) => (
              <option
              className="bg-neutral-800"
                key={option.value}
                value={option.value}
                style={{ fontFamily: option.value }}
              >
                {option.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>

      <select
        className="rich-text-font-extension-select"
        value={currentFontSize}
        onPointerDown={editor.markEventAsHandled}
        onChange={(e) => {
          textEditor.chain().focus().setFontSize(e.target.value).run();
        }}
      >
        {fontSizeOptions.map((option) => (
          <option className="bg-neutral-800" key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <DefaultRichTextToolbarContent textEditor={textEditor} />
    </DefaultRichTextToolbar>
  );
};

export default RichTextToolbar;
