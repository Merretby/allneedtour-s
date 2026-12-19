/**
 * The shop's public details, in one place: footer, contact page and other
 * mentions read from here.
 * Sources: the Instagram profile @paramazar_by_hasna and the shop's map listing.
 */
export const SITE = {
  name: "Paramazar by Hasna",
  shortName: "Paramazar",
  tagline: "Parapharmacie à Marrakech",
  description: "Conseils personnalisés & cosmétiques authentiques",

  phone: {
    display: "+212 6 73 74 91 00",
    href: "tel:+212673749100",
  },

  /** WhatsApp number in international format, digits only (wa.me links). */
  whatsapp: "212673749100",

  address: {
    lines: [
      "Magasin N° 75 (rez-de-chaussée), Riad Ezzaytoun",
      "Lot Agdal, Route d'Ourika",
      "Marrakech, Maroc",
    ],
    mapsUrl: "https://maps.app.goo.gl/cbVZnLG1GCAFD34B7",
  },

  social: {
    instagram: {
      handle: "@paramazar_by_hasna",
      url: "https://www.instagram.com/paramazar_by_hasna/",
    },
    facebook: {
      url: "https://www.facebook.com/share/1ABTcooKmm/",
    },
    tiktok: {
      handle: "@paramazarbyhasna",
      url: "https://www.tiktok.com/@paramazarbyhasna",
    },
  },
} as const;
