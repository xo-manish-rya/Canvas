type FontVariant = {
    src: {url: string};
}

type FontStyleMap = {
    normal: {normal: FontVariant; bold?: FontVariant};
    italic?: {normal: FontVariant; bold?: FontVariant}
}

export const extensionFontFamilies: Record<string, FontStyleMap> = {
    Inter: {
        normal: {
            normal: {
                src: {
                    url: "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMa1ZL7.ttf"
                },
            },
            bold: {
                src: {
                    url: "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMa2JL7.ttf"
                },
            },
        },
    },
    "'Exo 2'": {
        normal: {
            normal: {
                src: {
                    url: "https://fonts.gstatic.com/s/exo2/v23/7cH1v4okm5zmbvwkAx_sfcEuiD8jvvKsExSi.ttf"
                },
            },
        },
    },
    // ── Google Sans ─────────────────────────────────────────────────────────
    googleBold: { normal: { normal: { src: { url: "/font/GoogleSans_17pt-Bold.ttf" } } } },
    googleSemiBold: { normal: { normal: { src: { url: "/font/GoogleSans_17pt-SemiBold.ttf" } } } },
    googleMedium: { normal: { normal: { src: { url: "/font/GoogleSans_17pt-Medium.ttf" } } } },
    googleRegular: { normal: { normal: { src: { url: "/font/GoogleSans_17pt-Regular.ttf" } } } },

    // ── Gilroy ──────────────────────────────────────────────────────────────
    gilThin: { normal: { normal: { src: { url: "/font/Gilroy-Thin.woff2" } } } },
    gilUltraLight: { normal: { normal: { src: { url: "/font/Gilroy-UltraLight.woff2" } } } },
    gilLight: { normal: { normal: { src: { url: "/font/Gilroy-Light.woff2" } } } },
    gilRegular: { normal: { normal: { src: { url: "/font/Gilroy-Regular.woff2" } } } },
    gilMedium: { normal: { normal: { src: { url: "/font/Gilroy-Medium.woff2" } } } },
    gilSemiBold: { normal: { normal: { src: { url: "/font/Gilroy-SemiBold.woff2" } } } },
    gilBold: { normal: { normal: { src: { url: "/font/Gilroy-Bold.woff" } } } },
    gilExtraBold: { normal: { normal: { src: { url: "/font/Gilroy-ExtraBold.woff" } } } },
    gilBlack: { normal: { normal: { src: { url: "/font/Gilroy-Black.woff" } } } },
    gilHeavy: { normal: { normal: { src: { url: "/font/Gilroy-Heavy.woff" } } } },
    
    // ── Instrument Serif ────────────────────────────────────────────────────
    instrumentSerifItalic: { normal: { normal: { src: { url: "/font/InstrumentSerif-Italic.ttf" } } } },
    instrumentSerifRegular: { normal: { normal: { src: { url: "/font/InstrumentSerif-Regular.ttf" } } } },

    // ── Display / decorative ────────────────────────────────────────────────
    relationship: { normal: { normal: { src: { url: "/font/Relationship of mélodrame.ttf" } } } },

     // ── Thunder ─────────────────────────────────────────────────────────────
    thunderBlack: { normal: { normal: { src: { url: "/font/Thunder-BlackLC.ttf" } } } },
    thunderExtraBold: { normal: { normal: { src: { url: "/font/Thunder-ExtraBoldLC.ttf" } } } },
    thunderBold: { normal: { normal: { src: { url: "/font/Thunder-BoldLC.ttf" } } } },
    thunderSemiBold: { normal: { normal: { src: { url: "/font/Thunder-SemiBoldLC.ttf" } } } },
    thunderMed: { normal: { normal: { src: { url: "/font/Thunder-MediumLC.ttf" } } } },
    thunderLight: { normal: { normal: { src: { url: "/font/Thunder-LightLC.ttf" } } } },

    
    // ── Clash Grotesk ───────────────────────────────────────────────────────
    clashBold: { normal: { normal: { src: { url: "/font/ClashGrotesk-Bold.woff2" } } } },
    clashSemiBold: { normal: { normal: { src: { url: "/font/ClashGrotesk-Semibold.woff2" } } } },
    clashMedium: { normal: { normal: { src: { url: "/font/ClashGrotesk-Medium.woff2" } } } },
    clashRegular: { normal: { normal: { src: { url: "/font/ClashGrotesk-Regular.woff2" } } } },
    clashLight: { normal: { normal: { src: { url: "/font/ClashGrotesk-Light.woff2" } } } },
    clashExtraLight: { normal: { normal: { src: { url: "/font/ClashGrotesk-Extralight.woff2" } } } },
    clashVariable: { normal: { normal: { src: { url: "/font/ClashGrotesk-Variable.woff2" } } } },

    // ── General Sans ────────────────────────────────────────────────────────
    generalBold: { normal: { normal: { src: { url: "/font/GeneralSans-Bold.woff2" } } } },
    generalSemiBold: { normal: { normal: { src: { url: "/font/GeneralSans-Semibold.woff2" } } } },
    generalMedium: { normal: { normal: { src: { url: "/font/GeneralSans-Medium.woff2" } } } },
    generalRegular: { normal: { normal: { src: { url: "/font/GeneralSans-Regular.woff2" } } } },
    generalLight: { normal: { normal: { src: { url: "/font/GeneralSans-Light.woff2" } } } },
    generalExtraLight: { normal: { normal: { src: { url: "/font/GeneralSans-Extralight.woff2" } } } },
    generalVariable: { normal: { normal: { src: { url: "/font/GeneralSans-Variable.woff2" } } } },


    // ── Switzer ──────────────────────────────────────────────────────────────
    switzerBlack: { normal: { normal: { src: { url: "/font/Switzer-Black.woff2" } } } },
    switzerExtraBold: { normal: { normal: { src: { url: "/font/Switzer-Extrabold.woff2" } } } },
    switzerBold: { normal: { normal: { src: { url: "/font/Switzer-Bold.woff2" } } } },
    switzerSemiBold: { normal: { normal: { src: { url: "/font/Switzer-Semibold.woff2" } } } },
    switzerMedium: { normal: { normal: { src: { url: "/font/Switzer-Medium.woff2" } } } },
    switzerRegular: { normal: { normal: { src: { url: "/font/Switzer-Regular.woff2" } } } },
    switzerLight: { normal: { normal: { src: { url: "/font/Switzer-Light.woff2" } } } },
    switzerThin: { normal: { normal: { src: { url: "/font/Switzer-Thin.woff2" } } } },
    switzerVariable: { normal: { normal: { src: { url: "/font/Switzer-Variable.woff2" } } } },

    // ── Misc ─────────────────────────────────────────────────────────────────
    droidSans: { normal: { normal: { src: { url: "/font/DroidSansMono.woff2" } } } },

    // ── Mango Grotesque ──────────────────────────────────────────────────────
    mangoThin: { normal: { normal: { src: { url: "/font/MangoGrotesque-Thin.woff2" } } } },
    mangoLight: { normal: { normal: { src: { url: "/font/MangoGrotesque-Light.woff2" } } } },
    mangoRegular: { normal: { normal: { src: { url: "/font/MangoGrotesque-Regular.woff2" } } } },
    mangoMedium: { normal: { normal: { src: { url: "/font/MangoGrotesque-Medium.woff2" } } } },
    mangoSemiBold: { normal: { normal: { src: { url: "/font/MangoGrotesque-SemiBold.woff2" } } } },
    mangoBold: { normal: { normal: { src: { url: "/font/MangoGrotesque-Bold.woff2" } } } },
    mangoExtraBold: { normal: { normal: { src: { url: "/font/MangoGrotesque-ExtraBold.woff2" } } } },

      // ── More display fonts ──────────────────────────────────────────────────
    against: { normal: { normal: { src: { url: "/font/against regular.woff2" } } } },
    galter: { normal: { normal: { src: { url: "/font/Galter.woff2" } } } },
    lamoric: { normal: { normal: { src: { url: "/font/Lamoric Rowen TTF.woff2" } } } },
    vogue: { normal: { normal: { src: { url: "/font/Vogue.ttf" } } } },

    // ── Neue Machina ─────────────────────────────────────────────────────────
    neueUltraBold: { normal: { normal: { src: { url: "/font/NeueMachina-Ultrabold.otf" } } } },
    neueRegular: { normal: { normal: { src: { url: "/font/NeueMachina-Regular.otf" } } } },
    neueLight: { normal: { normal: { src: { url: "/font/NeueMachina-Light.otf" } } } },

    // ── Revain ───────────────────────────────────────────────────────────────
    revain: { normal: { normal: { src: { url: "/font/Revain-Regular.ttf" } } } },

}