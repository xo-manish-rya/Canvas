// ─────────────────────────────────────────────────────────────────────────────
// fonts.ts — Central font registry
//
// HOW TO ADD A NEW FONT:
// 1. Add @font-face in your globals.css (if not already there)
// 2. Add an entry below inside the correct group (or create a new group)
// 3. Done! FontPicker will automatically show it.
//
// FIELDS:
//   name   → display name shown in the UI
//   family → must EXACTLY match the font-family in your @font-face
//   slot   → tldraw slot: "sans" | "serif" | "draw" | "mono"
// ─────────────────────────────────────────────────────────────────────────────

export type FontSlot = "sans" | "serif" | "draw" | "mono";

export interface FontDef {
  name: string;
  family: string;
  slot: FontSlot;
}

export interface FontGroup {
  group: string;
  fonts: FontDef[];
}

export const FONT_REGISTRY: FontGroup[] = [
  // ── Google Sans ────────────────────────────────────────────────────────────
  {
    group: "Google Sans",
    fonts: [
      { name: "Google Sans Regular", family: "googleRegular", slot: "sans" },
      { name: "Google Sans Medium", family: "googleMedium", slot: "sans" },
      { name: "Google Sans SemiBold", family: "googleSemiBold", slot: "sans" },
      { name: "Google Sans Bold", family: "googleBold", slot: "sans" },
    ],
  },

  // ── Gilroy ─────────────────────────────────────────────────────────────────
  {
    group: "Gilroy",
    fonts: [
      { name: "Gilroy Thin", family: "gilThin", slot: "sans" },
      { name: "Gilroy UltraLight", family: "gilUltraLight", slot: "sans" },
      { name: "Gilroy Light", family: "gilLight", slot: "sans" },
      { name: "Gilroy Regular", family: "gilRegular", slot: "sans" },
      { name: "Gilroy Medium", family: "gilMedium", slot: "sans" },
      { name: "Gilroy SemiBold", family: "gilSemiBold", slot: "sans" },
      { name: "Gilroy Bold", family: "gilBold", slot: "sans" },
      { name: "Gilroy ExtraBold", family: "gilExtraBold", slot: "sans" },
      { name: "Gilroy Black", family: "gilBlack", slot: "sans" },
      { name: "Gilroy Heavy", family: "gilHeavy", slot: "sans" },
    ],
  },

  // ── Clash Grotesk ──────────────────────────────────────────────────────────
  {
    group: "Clash Grotesk",
    fonts: [
      { name: "Clash ExtraLight", family: "clashExtraLight", slot: "sans" },
      { name: "Clash Light", family: "clashLight", slot: "sans" },
      { name: "Clash Regular", family: "clashRegular", slot: "sans" },
      { name: "Clash Medium", family: "clashMedium", slot: "sans" },
      { name: "Clash SemiBold", family: "clashSemiBold", slot: "sans" },
      { name: "Clash Bold", family: "clashBold", slot: "sans" },
      { name: "Clash Variable", family: "clashVariable", slot: "sans" },
    ],
  },

  // ── General Sans ───────────────────────────────────────────────────────────
  {
    group: "General Sans",
    fonts: [
      { name: "General ExtraLight", family: "generalExtraLight", slot: "sans" },
      { name: "General Light", family: "generalLight", slot: "sans" },
      { name: "General Regular", family: "generalRegular", slot: "sans" },
      { name: "General Medium", family: "generalMedium", slot: "sans" },
      { name: "General SemiBold", family: "generalSemiBold", slot: "sans" },
      { name: "General Bold", family: "generalBold", slot: "sans" },
      { name: "General Variable", family: "generalVariable", slot: "sans" },
    ],
  },

  // ── Switzer ────────────────────────────────────────────────────────────────
  {
    group: "Switzer",
    fonts: [
      { name: "Switzer Thin", family: "switzerThin", slot: "sans" },
      { name: "Switzer Light", family: "switzerLight", slot: "sans" },
      { name: "Switzer Regular", family: "switzerRegular", slot: "sans" },
      { name: "Switzer Medium", family: "switzerMedium", slot: "sans" },
      { name: "Switzer SemiBold", family: "switzerSemiBold", slot: "sans" },
      { name: "Switzer Bold", family: "switzerBold", slot: "sans" },
      { name: "Switzer ExtraBold", family: "switzerExtraBold", slot: "sans" },
      { name: "Switzer Black", family: "switzerBlack", slot: "sans" },
      { name: "Switzer Variable", family: "switzerVariable", slot: "sans" },
    ],
  },

  // ── Mango Grotesque ────────────────────────────────────────────────────────
  {
    group: "Mango Grotesque",
    fonts: [
      { name: "Mango Thin", family: "mangoThin", slot: "sans" },
      { name: "Mango Light", family: "mangoLight", slot: "sans" },
      { name: "Mango Regular", family: "mangoRegular", slot: "sans" },
      { name: "Mango Medium", family: "mangoMedium", slot: "sans" },
      { name: "Mango SemiBold", family: "mangoSemiBold", slot: "sans" },
      { name: "Mango Bold", family: "mangoBold", slot: "sans" },
      { name: "Mango ExtraBold", family: "mangoExtraBold", slot: "sans" },
    ],
  },

  // ── Thunder ────────────────────────────────────────────────────────────────
  {
    group: "Thunder",
    fonts: [
      { name: "Thunder Light", family: "thunderLight", slot: "draw" },
      { name: "Thunder Medium", family: "thunderMed", slot: "draw" },
      { name: "Thunder SemiBold", family: "thunderSemiBold", slot: "draw" },
      { name: "Thunder Bold", family: "thunderBold", slot: "draw" },
      { name: "Thunder ExtraBold", family: "thunderExtraBold", slot: "draw" },
      { name: "Thunder Black", family: "thunderBlack", slot: "draw" },
    ],
  },

  // ── Instrument Serif ───────────────────────────────────────────────────────
  {
    group: "Instrument Serif",
    fonts: [
      {
        name: "Instrument Serif",
        family: "instrumentSerifRegular",
        slot: "serif",
      },
      {
        name: "Instrument Serif Italic",
        family: "instrumentSerifItalic",
        slot: "serif",
      },
    ],
  },

  // ── Monospace ──────────────────────────────────────────────────────────────
  {
    group: "Monospace",
    fonts: [{ name: "Droid Sans Mono", family: "droidSans", slot: "mono" }],
  },

  // ── Display / Decorative ───────────────────────────────────────────────────
  {
    group: "Display & Decorative",
    fonts: [
      {
        name: "Relationship of Melodrame",
        family: "relationship",
        slot: "draw",
      },
      { name: "Against", family: "against", slot: "draw" },
      { name: "Galter", family: "galter", slot: "draw" },
      { name: "Lamoric", family: "lamoric", slot: "draw" },
      { name: "Vogue", family: "vogue", slot: "draw" },
      { name: "Revain", family: "revain", slot: "draw" },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // ADD NEW FONT GROUPS BELOW THIS LINE
  // Example:
  //
  // {
  //   group: "My New Font",
  //   fonts: [
  //     { name: "My Font Regular", family: "myFontRegular", slot: "sans" },
  //     { name: "My Font Bold",    family: "myFontBold",    slot: "sans" },
  //   ],
  // },
  // ─────────────────────────────────────────────────────────────────────────
];
