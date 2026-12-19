/**
 * Which products each menu sub-category shows.
 *
 * The imported catalogue groups products into broad, sometimes misleading
 * groups ("MASQUES ET CREMES" is hair care, for example), so each entry names
 * the product groups to search and, where a group is too broad, words the
 * product name must contain:
 *   nameHas: "serum,ampoule"          -> the name contains any of these words
 *   nameHas: "femme,women;parfum"     -> groups separated by ";" must all match
 *   nameHas: "masque;-cheveux"        -> a word starting with "-" is excluded
 *
 * Keys are the menu path below the category: "Sub-category" or
 * "Sub-category/Item", as in the side menu. An item without an entry uses its
 * sub-category's entry; a sub-category without one shows the whole category.
 */
export interface SubcategoryFilter {
  categories: string[];
  nameHas?: string;
}

// ------------------------------- product groups -------------------------------

/** Mixed groups: only ever used together with name words. */
const MIXED = ["Divers", "Accueil"];

const FACE = [
  "SOINS HYDRATANTS",
  "CREMES JOUR",
  "CREMES NUIT",
  "PREMIERES RIDES",
  "SOINS ANTI AGE",
  "PEAUX MATURES",
  "SOINS ANTI IMPERFECTIONS",
  "SOINS ANTI ACNE",
  "SOINS ANTI ROUGEURS",
  "SOINS ECLAIRCISSANTS ET ANTI PIGMENTS",
  "CREMES DEPIGMENTANTES",
  "CREMES ECLATS",
  "SOINS ECLAT ET ANTI TACHES",
  "VISAGE",
  "Skincare",
  "PRODUITS COREENS",
  "MASQUES VISAGE",
  "GOMMAGES VISAGE",
  "DEMAQUILLANTS ET NETTOYANTS",
  "SOINS CONTOURS YEUX",
  "ANTI-ÂGE (LIFTACTIV)",
  "Anti Age",
  "ACIDE HYALURONIQUE",
  "HYDRATANT VISAGE",
  ...MIXED,
];

const HAIR = [
  "Capillaire",
  "SHAMPOINGS USAGE FREQUENT",
  "SHAMPOINGS",
  "SHAMPOING CHEVEUX SECS",
  "SHAMPOING CHEVEUX GRAS",
  "SHAMPOING CHEVEUX COLORES",
  "SHAMPOINGS ANTI-CHUTE",
  "SHAMPOINGS ANTI-PELLICULAIRES",
  "APRES SHAMPOING",
  "MASQUES ET CREMES",
  "SERUMS ET HUILES",
  "SOINS DES CHEVEUX",
  "Soin Capillaire Premium",
  "PRODUITS CHEVEUX BIO",
  "PRODUITS AMERICAINS CHEVEUX",
  "CHEVEUX",
  "CAPILLAIRE - DERCOS",
  "ANTI CHUTE",
  "SPRAYS VOLUME CHEVEUX",
  "PRODUITS COIFFANTS",
  "GELS COIFFANTS",
  "Racine",
];

const SHAMPOOS = [
  "SHAMPOINGS USAGE FREQUENT",
  "SHAMPOINGS",
  "SHAMPOING CHEVEUX SECS",
  "SHAMPOING CHEVEUX GRAS",
  "SHAMPOING CHEVEUX COLORES",
  "SHAMPOINGS ANTI-CHUTE",
  "SHAMPOINGS ANTI-PELLICULAIRES",
];

const MAKEUP = [
  "Maquillage",
  "FONDS DE TEINT",
  "TEINT",
  "CREMES TEINTEES ET FONDS DE TEINT",
  "ANTI CERNES ET CORRECTEURS",
  "POUDRES",
  "BLUSH",
  "GLOW",
  "YEUX ET SOURCILS",
  "YEUX",
  "CRAYONS ET MASCARA",
  "LEVRES",
  "LIPSTICK DAY",
  "LIPS MAYBELLINE",
  "ONGLES",
  "ACCESSOIRES DE MAQUILLAGES",
  "MAKE UP YOUR MIND",
  "MAQUILLAGE - MAKEUP",
];

const EYES = ["YEUX ET SOURCILS", "YEUX", "CRAYONS ET MASCARA"];
const LIPS = ["LEVRES", "LIPSTICK DAY", "LIPS MAYBELLINE", "Maquillage"];
const NAILS = ["ONGLES", "ACCESSOIRES DE MAQUILLAGES"];

const PERFUME = ["PARFUMS", "Parfums", "COFFRETS", "PRODUITS AMERICAINS VISAGE ET CORPS", ...MIXED];
/** The product is a fragrance (not a perfumed body lotion or shower gel). */
const FRAGRANCE = "parfum,toilette,cologne,edp,edt,mist,brume,extrait,fragrance";

const SUN = [
  "CREMES SOLAIRES",
  "SPRAY SOLAIRE",
  "HUILE SOLAIRE",
  "GELS SOLAIRE",
  "PROTECTIONS SOLAIRES",
  "PROTECTION SOLAIRE VISAGE",
  "PROTECTION SOLAIRE - CAPITAL SOLEIL",
  "SOLAIRE",
];

const BODY = [
  "HYDRATATION CORPS",
  "CORPS",
  "VISAGE ET CORPS",
  "PRODUITS AMERICAINS VISAGE ET CORPS",
  "SOINS MAINS ET PIEDS",
  "Corps & Bain",
  ...MIXED,
];

const BATH = [
  "GELS ET HUILES LAVANTS",
  "SAVON ET PAIN DERMATOLOGIQUE",
  "DOUCHE ET BAIN",
  "HYGIENE CORPORELLE",
  "PRODUITS AMERICAINS VISAGE ET CORPS",
];

/** Body care without the mixed groups. */
const BODY_CORE = ["HYDRATATION CORPS", "CORPS", "VISAGE ET CORPS", "PRODUITS AMERICAINS VISAGE ET CORPS"];
/** Sun care meant for the body. */
const BODY_SUN = "corps,body,spray,lait,huile,oil,famille,family,brume";

const TOOTHPASTE = [
  "DENTIFRICES",
  "DENTIFRICES GENCIVES SENSIBLES",
  "DENTIFRICES BLANCHISSANTS",
  "DENTIFRICES ORTHODONTIQUES",
  "DENTIFRICES ENFANTS",
];
const TOOTHBRUSHES = [
  "BROSSES A DENTS ADULTES",
  "BROSSES A DENTS ENFANTS",
  "BROSSES A DENTS ELECTRIQUES",
  "BROSSES A DENTS",
];
const ORAL = [
  ...TOOTHPASTE,
  ...TOOTHBRUSHES,
  "BAINS DE BOUCHE ET HALEINE FRAICHE",
  "BROSSETTES INTERDENTAIRES ET FILS DENTAIRES",
  "BUCCO-DENTAIRE",
  "DENTAIRE",
];

const SUPPLEMENTS = [
  "COMPLEMENTS ALIMENTAIRES",
  "COMPLEMENTS CHEVEUX ET ONGLES",
  "COMPLEMENTS ALIMENTAIRES ANTI AGE",
  "COMPLEMENTS ALIMENTAIRES ENFANTS",
  "COMPLEMENTS ALIMENTAIRES GROSSESSE",
  "COMPLEMENTS ALIMENTAIRES SENIORS",
  "COMPLEMENTS ALIMENTAIRES BIO",
  "VITAMINES ET FORMES",
];

const BABY = [
  "CHANGES BEBE",
  "BIBERON ET GOUPILLON",
  "SUCETTES ET ATTACHES SUCETTES",
  "TETINE",
  "HYGIENE BEBE",
  "LINGETTES",
  "BEBES ET MAMANS",
  "REPAS BEBE",
  "APPRENTISSAGE REPAS",
  "SOIN NEZ BEBE ET ACCESSOIRES NEZ",
  "POUSSEES DENTAIRES BEBE",
  "PUERICULTURE",
  "SOINS CHEVEUX VISAGE ET CORPS",
];

const NOT_HAIR = "-cheveux,-capillaire,-hair,-scalp,-shampo,-cils,-lash";
const NOT_BODY = "-corps,-body,-mains,-pieds";
const NOT_JEWELRY = "-minimis,-necklace,-collier,-bracelet,-bag charm,-porte cle";
const KOREAN = ["K-Beauty", "PRODUITS COREENS"];

// --------------------------------- the menu ---------------------------------

export const subcategoryFilters: Record<string, Record<string, SubcategoryFilter>> = {
  "k-beauty": {
    "Sérums coréens": { categories: KOREAN, nameHas: "serum,ampoule" },
    "Masques tissu": { categories: KOREAN, nameHas: "mask,masque,sheet" },
    "Routine coréenne": { categories: KOREAN },
    "Double nettoyage": {
      categories: KOREAN,
      nameHas: "cleansing,cleanser,nettoyant,foam,balm,baume,demaquillant",
    },
    Essence: { categories: KOREAN, nameHas: "essence,toner,tonique,lotion" },
    CICA: { categories: KOREAN, nameHas: "cica,centella,madecassoside" },
    "Marques K-Beauty": { categories: KOREAN },
  },

  skincare: {
    "Sérums": { categories: FACE, nameHas: `serum,ampoule,booster,concentre;${NOT_HAIR},${NOT_BODY},-ampoules,-gelule` },
    "Crèmes jour/nuit": {
      categories: ["CREMES JOUR", "CREMES NUIT", "SOINS HYDRATANTS", "PREMIERES RIDES", "SOINS ANTI AGE", "PEAUX MATURES"],
      nameHas: `creme,cream,soin de jour,soin de nuit,gel-creme;${NOT_BODY},-yeux,-eye,-levres`,
    },
    "Contour des yeux": { categories: ["SOINS CONTOURS YEUX"] },
    Masques: { categories: FACE, nameHas: `masque,mask;${NOT_HAIR},${NOT_BODY},-dermaskin,-savon` },
    "Masques/Masques tissu": { categories: FACE, nameHas: `tissu,sheet;${NOT_HAIR}` },
    "Masques/Masques crème": {
      categories: FACE,
      nameHas: `masque,mask;creme,cream,sleeping,overnight,nuit,hydratant,baume;${NOT_HAIR},-tissu,-sheet,-dermaskin,-savon`,
    },
    Nettoyants: {
      categories: ["DEMAQUILLANTS ET NETTOYANTS", "HYGIENE VISAGE", ...FACE],
      nameHas: `nettoyant,demaquillant,micellaire,cleanser,cleansing,lavant,moussant,foam;${NOT_HAIR},${NOT_BODY}`,
    },
    "Nettoyants/Démaquillants": {
      categories: ["DEMAQUILLANTS ET NETTOYANTS", "HYGIENE VISAGE", ...FACE],
      nameHas: `demaquillant,micellaire,cleansing oil,cleansing balm,huile demaquillante,lait demaquillant;${NOT_HAIR}`,
    },
    "Nettoyants/Nettoyants visage": {
      categories: ["DEMAQUILLANTS ET NETTOYANTS", "HYGIENE VISAGE", ...FACE],
      nameHas: `nettoyant,cleanser,foam,moussant,gel lavant;${NOT_HAIR},${NOT_BODY},-demaquillant`,
    },
    "Soins ciblés": {
      categories: [
        "SOINS ANTI AGE",
        "PREMIERES RIDES",
        "SOINS ANTI IMPERFECTIONS",
        "SOINS ANTI ACNE",
        "SOINS ANTI ROUGEURS",
        "SOINS ECLAIRCISSANTS ET ANTI PIGMENTS",
        "SOINS ECLAT ET ANTI TACHES",
      ],
    },
    "Soins ciblés/Anti-âge": {
      categories: ["SOINS ANTI AGE", "PREMIERES RIDES", "PEAUX MATURES", "ANTI-ÂGE (LIFTACTIV)", "Anti Age"],
    },
    "Soins ciblés/Anti-imperfections": {
      categories: ["SOINS ANTI IMPERFECTIONS", "SOINS ANTI ACNE", "ACNE", "PEAU GRASSE (NORMADERM)"],
    },
    "Soins ciblés/Hydratation": {
      categories: ["SOINS HYDRATANTS", "HYDRATANT VISAGE", "HYDRATATION - MINERAL89", "ACIDE HYALURONIQUE"],
      nameHas: NOT_BODY,
    },
    "Soins ciblés/Pores": { categories: FACE, nameHas: `pore,bha,niacinamide;${NOT_HAIR}` },
    "Soins ciblés/Rougeurs": { categories: ["SOINS ANTI ROUGEURS"] },
    "Soins ciblés/Peaux sensibles": {
      categories: FACE,
      nameHas: `sensible,sensitive,apaisant,tolerance,intolerante,reactive;${NOT_HAIR},${NOT_BODY}`,
    },
    "Solaire visage": { categories: SUN, nameHas: `${NOT_BODY},-enfant,-kids,-bebe,-baby,-cheveux` },
    "Solaire visage/Protection solaire": {
      categories: SUN,
      nameHas: `${NOT_BODY},-enfant,-kids,-bebe,-baby,-cheveux`,
    },
    "Solaire visage/Après-soleil": { categories: ["APRES SOLEIL"] },
    "Solaire visage/Autobronzant": {
      categories: ["BRONZAGE", ...FACE, ...BODY],
      nameHas: "autobronz,auto-bronz,auto bronz,self tan,self-tan,bronzant",
    },
    "Mini/Voyage": { categories: FACE, nameHas: `mini,travel,voyage,format;${NOT_HAIR},${NOT_JEWELRY}` },
    "Par type de peau": { categories: FACE, nameHas: `peau,peaux,skin;${NOT_HAIR}` },
    "Par type de peau/Sèche": { categories: FACE, nameHas: `seche,dry,nourrissant,nutritive,riche;${NOT_HAIR},${NOT_BODY}` },
    "Par type de peau/Mixte": { categories: FACE, nameHas: `mixte,combination;${NOT_HAIR},${NOT_BODY}` },
    "Par type de peau/Grasse": { categories: FACE, nameHas: `grasse,oily,matifiant,sebum;${NOT_HAIR},${NOT_BODY}` },
    "Par type de peau/Sensible": { categories: FACE, nameHas: `sensible,sensitive;${NOT_HAIR},${NOT_BODY}` },
    "Par type de peau/Mature": { categories: ["PEAUX MATURES", "SOINS ANTI AGE"] },
  },

  capillaire: {
    Shampooing: { categories: SHAMPOOS, nameHas: "-shampooing sec,-shampoing sec,-dry shampoo" },
    "Après-shampooing": { categories: ["APRES SHAMPOING"] },
    "Masques cheveux": { categories: HAIR, nameHas: "masque,mask;-visage,-face,-yeux,-dermaskin,-exfoliant" },
    "Soins sans rinçage": {
      categories: HAIR,
      nameHas: "sans rincage,sans rinçage,leave-in,leave in,creme coiffante,lait,spray,serum,fluide;-shampo,-apres",
    },
    "Huile cheveux": { categories: HAIR, nameHas: "huile,oil;-shampo,-visage,-corps" },
    Coloration: { categories: ["COLORATION CHEVEUX", "Racine"] },
    "Shampooing sec": {
      categories: ["SHAMPOING SEC", ...HAIR],
      nameHas: "shampooing sec,shampoing sec,dry shampoo,shampooing poudre",
    },
    Accessoires: { categories: ["ACCESSOIRES POUR CHEVEUX"] },
    "Accessoires/Brosses": { categories: ["ACCESSOIRES POUR CHEVEUX"], nameHas: "brosse,brush,peigne,comb" },
    "Accessoires/Lisseur": {
      categories: ["ACCESSOIRES POUR CHEVEUX", ...MIXED],
      nameHas: "lisseur,fer a lisser,straightener;-brosse,-brush,-tangle",
    },
    "Accessoires/Boucleur": {
      categories: ["ACCESSOIRES POUR CHEVEUX", ...MIXED],
      nameHas: "boucleur,fer a boucler,bigoudi,curler;-brosse,-brush,-cils,-lash,-eyelash",
    },
    "Accessoires/Barrettes/Élastiques": {
      categories: ["ACCESSOIRES POUR CHEVEUX"],
      nameHas: "barrette,elastique,chouchou,pince,scrunch,bandeau,headband,clip,serre-tete,diademe",
    },
    Parapharmacie: {
      categories: ["SHAMPOINGS ANTI-CHUTE", "ANTI CHUTE", "CAPILLAIRE - DERCOS", "SHAMPOINGS ANTI-PELLICULAIRES", "ANTI-POUX"],
    },
    "Parapharmacie/Anti-chute": {
      categories: ["SHAMPOINGS ANTI-CHUTE", "ANTI CHUTE", ...HAIR],
      nameHas: "chute,hair loss,densif,fortifiant,croissance,aminexil",
    },
    "Parapharmacie/Cuir chevelu": { categories: HAIR, nameHas: "cuir chevelu,scalp,pellicul" },
    "Parapharmacie/Volume": { categories: ["SPRAYS VOLUME CHEVEUX", ...HAIR], nameHas: "volum" },
    "Par type": { categories: HAIR, nameHas: "cheveux,hair,capillaire,shampo,boucl,curl" },
    "Par type/Bouclés/Frisés": { categories: HAIR, nameHas: "boucl,curl,fris,curly,ondul" },
    "Par type/Colorés": {
      categories: ["SHAMPOING CHEVEUX COLORES", ...HAIR],
      nameHas: "colore,color;-coloration,-teinture,-racine",
    },
    "Par type/Fins": { categories: HAIR, nameHas: "fins,fine,volum" },
    "Par type/Secs/Abîmés": {
      categories: ["SHAMPOING CHEVEUX SECS", ...HAIR],
      nameHas: "secs,abime,repair,repar,dry,nutri;-shampooing sec,-shampoing sec,-dry shampoo",
    },
    "Par type/Normaux": { categories: HAIR, nameHas: "normaux,tous types,usage frequent,doux" },
  },

  maquillage: {
    Teint: {
      categories: ["FONDS DE TEINT", "TEINT", "CREMES TEINTEES ET FONDS DE TEINT", "ANTI CERNES ET CORRECTEURS", "POUDRES", "BLUSH", "GLOW"],
    },
    "Teint/Fond de teint": {
      categories: ["FONDS DE TEINT", "CREMES TEINTEES ET FONDS DE TEINT"],
      nameHas: "-pinceau,-brush,-brosse,-palette,-eponge,-sponge,-correcteur,-concealer",
    },
    "Teint/Correcteur": {
      categories: ["ANTI CERNES ET CORRECTEURS", ...MAKEUP],
      nameHas: "correcteur,concealer,anti-cernes,anti cernes,anticernes,corrector",
    },
    "Teint/Poudres": { categories: ["POUDRES", ...MAKEUP], nameHas: "poudre,powder;-pinceau,-brush,-brosse,-sourcil,-brow,-eponge,-sponge" },
    "Teint/BB/CC crème": {
      categories: [...MAKEUP, ...FACE],
      nameHas: "bb cream,cc cream,bb creme,cc creme,cc red,cc dull,bb crème,cc crème",
    },
    "Teint/Palette teint": {
      categories: MAKEUP,
      nameHas: "palette;contour,blush,highlight,teint,face,illumin,bronz,glow",
    },
    Yeux: { categories: EYES, nameHas: "-sourcil,-brow,-levre,-lip,-concealer,-correcteur,-fond de teint,-blush" },
    "Yeux/Palettes yeux": {
      categories: EYES,
      nameHas: "palette,eyeshadow,fard a paupiere,fards a paupieres,ombre a paupiere;-sourcil,-brow,-pinceau,-brush",
    },
    "Yeux/Mascara": { categories: EYES, nameHas: "mascara;-sourcil,-brow" },
    "Yeux/Eyeliner": { categories: EYES, nameHas: "eyeliner,eye liner,liner;-sourcil,-brow,-lip,-levre" },
    "Yeux/Crayon": {
      categories: EYES,
      nameHas: "crayon,pencil,khol,kohl,kajal;-sourcil,-brow,-levre,-lip",
    },
    "Yeux/Faux-cils": {
      categories: [...EYES, "ACCESSOIRES DE MAQUILLAGES"],
      nameHas: "faux cils,faux-cils,lash,cils;-mascara,-serum,-sourcil,-brow,-pencil,-crayon",
    },
    "Lèvres": { categories: LIPS, nameHas: "-crayon yeux,-brow,-sourcil" },
    "Lèvres/Rouge à lèvres": {
      categories: LIPS,
      nameHas: "rouge,lipstick,matte ink,superstay,lip color,lip colour,encre",
    },
    "Lèvres/Gloss": { categories: LIPS, nameHas: "gloss,lifter,plump,lip oil,huile a levres,huile levres" },
    "Lèvres/Baume lèvres": { categories: LIPS, nameHas: "baume,balm,soin levres,stick levres,lip care,lip butter" },
    "Lèvres/Crayon lèvres": { categories: LIPS, nameHas: "crayon,pencil,liner;-brow,-sourcil" },
    Sourcils: { categories: EYES, nameHas: "sourcil,brow;-dr brown" },
    "Sourcils/Crayon/Poudre": { categories: EYES, nameHas: "sourcil,brow;crayon,pencil,poudre,powder,liner" },
    "Sourcils/Gel/Mascara": { categories: EYES, nameHas: "sourcil,brow;gel,mascara,soap,fixateur,styling,fix" },
    "Sourcils/Kit sourcils": { categories: EYES, nameHas: "sourcil,brow;kit,palette,set,coffret,trio,duo;-dr brown" },
    Ongles: { categories: ["ONGLES"] },
    "Ongles/Vernis": { categories: NAILS, nameHas: "vernis,polish,nail color,nail lacquer,top coat,base coat;-dissolvant" },
    "Ongles/Accessoires": {
      categories: NAILS,
      nameHas: "lime,dissolvant,ciseau,coupe-ongle,coupe ongle,repousse,polissoir,pince a ongle,manucure",
    },
    "Mini formats": { categories: MAKEUP, nameHas: `mini,travel,voyage;${NOT_JEWELRY}` },
    Coffrets: { categories: [...MAKEUP, "COFFRETS"], nameHas: "coffret,kit,set,trousse;-pinceau seul" },
    "Clean Beauty": { categories: MAKEUP, nameHas: "bio,organic,vegan,clean;-bioblender,-probiotic" },
    "Par effet": { categories: MAKEUP, nameHas: "matte,matifiant,mattif,glow,illumin,highlight,shimmer,nude,naturel,intense,pigment" },
    "Par effet/Matifiant": { categories: MAKEUP, nameHas: "matte,matifiant,mattif" },
    "Par effet/Glow": { categories: [...MAKEUP, "GLOW"], nameHas: "glow,illumin,highlight,shimmer,eclat,radiant" },
    "Par effet/Naturel": { categories: MAKEUP, nameHas: "nude,naturel,natural,tinted;-fibre,-fiber,-miroir,-pinceau,-brush" },
    "Par effet/Haute pigmentation": { categories: MAKEUP, nameHas: "intense,pigment,vivid,bold,vinyl,ink" },
  },

  parfums: {
    "Parfums Femme": {
      categories: PERFUME,
      nameHas: `femme,woman,women,feminin,pour elle,for her;${FRAGRANCE}`,
    },
    "Parfums Femme/Eau de parfum": {
      categories: PERFUME,
      nameHas: "femme,woman,women,feminin,pour elle,for her;eau de parfum,edp",
    },
    "Parfums Femme/Eau de toilette": {
      categories: PERFUME,
      nameHas: "femme,woman,women,feminin,pour elle,for her;eau de toilette,edt",
    },
    "Parfums Femme/Parfum solide": { categories: PERFUME, nameHas: "parfum solide,stick parfum,solid perfume" },
    "Parfums Homme": {
      categories: PERFUME,
      nameHas: `homme,masculin,pour lui,for men,for him;${FRAGRANCE}`,
    },
    "Parfums Homme/Eau de parfum": {
      categories: PERFUME,
      nameHas: "homme,masculin,pour lui,for men,for him;eau de parfum,edp",
    },
    "Parfums Homme/Eau de toilette": {
      categories: PERFUME,
      nameHas: "homme,masculin,pour lui,for men,for him;eau de toilette,edt",
    },
    "Parfums Homme/Parfum solide": { categories: PERFUME, nameHas: "parfum solide,stick parfum,solid perfume" },
    // Fragrances that name no gender.
    "Mixte/Unisexe": {
      categories: ["PARFUMS", "Parfums"],
      nameHas: `${FRAGRANCE};-femme,-woman,-women,-feminin,-homme,-masculin,-for men,-for her,-pour elle,-pour lui,-corporelle,-body,-cheveux,-hair`,
    },
    Miniatures: { categories: PERFUME, nameHas: `mini,miniature,roll-on,roll on,10ml,10 ml,5ml,5 ml;${FRAGRANCE}` },
    Coffrets: { categories: PERFUME, nameHas: `coffret,set,kit;${FRAGRANCE}` },
    "Brume parfumée": { categories: PERFUME, nameHas: "brume,mist;-cheveux,-hair,-thermale,-visage,-solaire,-spf" },
    "Parfum cheveux": { categories: PERFUME, nameHas: "cheveux,hair;parfum,mist,brume,fragrance" },
    "Notes olfactives": { categories: ["PARFUMS", "Parfums"] },
    "Notes olfactives/Vanillé": { categories: PERFUME, nameHas: `vanill;${FRAGRANCE}` },
    "Notes olfactives/Musqué": { categories: PERFUME, nameHas: `musc,musk;${FRAGRANCE}` },
    "Notes olfactives/Boisé": { categories: PERFUME, nameHas: `bois,wood,oud,cedre,santal,vetiver;${FRAGRANCE}` },
    "Notes olfactives/Floral": {
      categories: PERFUME,
      nameHas: `fleur,flower,floral,rose,jasmin,neroli,iris,pivoine,peony,osmanthus,magnolia;${FRAGRANCE}`,
    },
    "Notes olfactives/Sucré": {
      categories: PERFUME,
      nameHas: `sucre,sweet,gourmand,caramel,cafe,coco,cherry,candy,praline,miel,honey,cookie;${FRAGRANCE}`,
    },
    "Services/Recyclage/Recharge": { categories: PERFUME, nameHas: `recharge,refill;${FRAGRANCE}` },
  },

  "sante-bien-etre": {
    Dermatologie: {
      categories: ["POMMADES ET CREMES CICATRISANTES", "CREMES CICATRISANTES", "SOINS ANTISEPTIQUES", "SOINS ANTI ROUGEURS", "SOINS VERGETURES"],
    },
    "Dermatologie/Crèmes": {
      categories: ["POMMADES ET CREMES CICATRISANTES", "CREMES CICATRISANTES", "SOINS ANTISEPTIQUES", "SOINS ANTI ROUGEURS", "SOINS VERGETURES"],
      nameHas: "creme,cream,baume,pommade,balm,gel",
    },
    "Dermatologie/Peaux sensibles": {
      categories: ["HYDRATATION CORPS", "SOINS ANTI ROUGEURS", "SOINS HYDRATANTS", "GELS ET HUILES LAVANTS"],
      nameHas: "atopi,sensible,sensitive,emollient,apaisant,xera,lipikar,atoderm,tolerance",
    },
    "Compléments": { categories: SUPPLEMENTS },
    "Hygiène": { categories: [...SHAMPOOS, ...BATH.filter((group) => !MIXED.includes(group)), "DEODORANTS", ...ORAL] },
    "Hygiène/Capillaire": { categories: SHAMPOOS },
    "Hygiène/Corps": {
      categories: ["GELS ET HUILES LAVANTS", "SAVON ET PAIN DERMATOLOGIQUE", "DOUCHE ET BAIN", "HYGIENE CORPORELLE", "DEODORANTS", "DEODORANTS ET ANTI TRANSPIRANTS", "ANTI-TRANSPIRANTS(DEODORANTS)"],
    },
    "Hygiène/Bucco-dentaire": { categories: ORAL },
    "Maman & Bébé": {
      categories: [
        "BEBES ET MAMANS",
        "CHANGES BEBE",
        "HYGIENE BEBE",
        "COUSSINETS D&#039;ALLAITEMENT ET SOINS",
        "TIRE LAIT",
        "MAMAN ET BEBE - BIO &amp; NATUREL",
        "VETEMENTS GROSSESSE ET ALLAITEMENT",
        "GROSSESSE ET MATERNITE",
        "SOINS CHEVEUX VISAGE ET CORPS",
      ],
    },
    Solaires: { categories: [...SUN, "SOLAIRES BEBES ET ENFANTS", "APRES SOLEIL"] },
    "Par besoin": {
      categories: ["SOINS ANTI ROUGEURS", "POMMADES ET CREMES CICATRISANTES", "CREMES CICATRISANTES", "SOINS VERGETURES", "CELLULITE ET ANTI VERGETURES"],
    },
    "Par besoin/Peaux atopiques": {
      categories: ["HYDRATATION CORPS", "SOINS HYDRATANTS", "SOINS CHEVEUX VISAGE ET CORPS", "GELS ET HUILES LAVANTS"],
      nameHas: "atopi,eczema,emollient,xera,lipikar,atoderm,topialyse,nutratopic,atopiclair",
    },
    "Par besoin/Anti-rougeurs": { categories: ["SOINS ANTI ROUGEURS"] },
    "Par besoin/Cicatrisation": { categories: ["POMMADES ET CREMES CICATRISANTES", "CREMES CICATRISANTES"] },
    "Par besoin/Vergetures": { categories: ["SOINS VERGETURES", "CELLULITE ET ANTI VERGETURES"] },
  },

  "corps-bain": {
    "Soins du corps": { categories: ["HYDRATATION CORPS"] },
    "Soins du corps/Laits": {
      categories: BODY_CORE,
      nameHas: "lait,lotion,milk;-solaire,-spf,-demaquillant,-nettoyant,-visage,-tonique,-cleanser,-mains,-pieds",
    },
    "Soins du corps/Crèmes hydratantes": {
      categories: ["HYDRATATION CORPS", "CORPS", "VISAGE ET CORPS"],
      nameHas: "creme,cream,baume,balm,beurre,butter,emollient;-pieds,-mains,-visage",
    },
    "Soins du corps/Huile nourrissante": {
      categories: BODY_CORE,
      nameHas: "huile,oil;-cheveux,-hair,-demaquillant,-cleansing,-solaire,-spf,-lavante,-nettoyant,-visage,-massage",
    },
    "Gommage & Peeling": {
      categories: ["GOMMAGES ET EXFOLIANTS", ...BODY_CORE, ...BATH],
      nameHas: "gommage,scrub,exfoli,peeling;-visage,-face,-scalp,-cuir chevelu,-levres,-lip,-tonique,-masque,-mousse,-gel moussant",
    },
    "Mains & Pieds": { categories: ["SOINS MAINS ET PIEDS", "MAINS ET PIEDS"] },
    "Solaire corps": {
      categories: [...SUN, "BRONZAGE", "APRES SOLEIL"],
      nameHas: `${BODY_SUN};-visage,-face,-teinte,-tinted`,
    },
    "Solaire corps/Protection": { categories: SUN, nameHas: `${BODY_SUN};-visage,-face,-teinte,-tinted,-apres` },
    "Solaire corps/Après-soleil": { categories: ["APRES SOLEIL"] },
    "Solaire corps/Autobronzant": {
      categories: ["BRONZAGE", ...BODY],
      nameHas: "autobronz,auto-bronz,auto bronz,self tan,self-tan,bronzant",
    },
    "Bain & Douche": {
      categories: ["GELS ET HUILES LAVANTS", "SAVON ET PAIN DERMATOLOGIQUE", "DOUCHE ET BAIN", "HYGIENE CORPORELLE"],
    },
    "Bain & Douche/Gel douche": { categories: BATH, nameHas: "douche,shower,gel lavant,creme lavante;-visage" },
    "Bain & Douche/Savon solide": { categories: BATH, nameHas: "savon,pain,soap;-liquide" },
    "Bain & Douche/Huile de bain": { categories: BATH, nameHas: "huile,oil;-cheveux,-demaquillant,-visage,-massage" },
    "Bain & Douche/Sel de bain": {
      categories: [...BATH, ...MIXED],
      nameHas: "sel de bain,sels de bain,bath salt,bain moussant,bombe de bain,bath bomb,perles de bain",
    },
    "Bien-être": {
      categories: ["HUILES ET CREMES MINCEUR", "CELLULITE ET ANTI VERGETURES", "PODOLOGIE ET BAS VARICES", "ACCESSOIRES HYGIENE-BAIN", "MINCEUR"],
    },
    "Bien-être/Dépollution": {
      categories: [...BODY, ...FACE],
      nameHas: `detox,depollu,charbon,pollution;${NOT_HAIR},-gelule,-comprime,-capsule,-ampoule`,
    },
    "Bien-être/Jambes lourdes": {
      categories: ["PODOLOGIE ET BAS VARICES", "CIRCULATION SANGUINE ET COEUR", ...BODY],
      nameHas: "jambes,legs,circulation,veino,varic,veine",
    },
    "Bien-être/Accessoires": { categories: ["ACCESSOIRES HYGIENE-BAIN"] },
  },

  "hygiene-bebe": {
    "Hygiène visage": { categories: ["DEMAQUILLANTS ET NETTOYANTS", "HYGIENE VISAGE"] },
    "Hygiène bucco-dentaire": { categories: ORAL },
    "Hygiène bucco-dentaire/Dentifrices": { categories: TOOTHPASTE },
    "Hygiène bucco-dentaire/Brosses à dents": { categories: TOOTHBRUSHES },
    "Hygiène intime": {
      categories: ["HYGIENE INTIME", "PROTECTIONS HYGIENIQUES ET TOILETTE INTIME", "TOILETTE INTIME", "PROTECTION HYGIENIQUE"],
    },
    "Bébé": { categories: BABY },
    "Bébé/Changes bébé": { categories: ["CHANGES BEBE"] },
    "Bébé/Biberons": { categories: ["BIBERON ET GOUPILLON"] },
    "Bébé/Sucettes": { categories: ["SUCETTES ET ATTACHES SUCETTES", "TETINE"] },
  },

  "sante-nutrition": {
    "Compléments alimentaires": { categories: SUPPLEMENTS },
    "Compléments alimentaires/Vitamines et formes": { categories: ["VITAMINES ET FORMES"] },
    "Énergie et immunité": { categories: ["ÉNERGIE ET HYDRATATION", "DEFENSES IMMUNITAIRES"] },
    "Énergie et immunité/Énergie et hydratation": { categories: ["ÉNERGIE ET HYDRATATION"] },
    "Énergie et immunité/Défenses immunitaires": { categories: ["DEFENSES IMMUNITAIRES"] },
    "Digestion et sommeil": {
      categories: ["TRANSIT DIGESTION ET ELIMINATION", "SOMMEIL ET DETENTE", "DETOX COUP FAIM VENTRE PLAT"],
    },
    "Digestion et sommeil/Transit digestion et élimination": { categories: ["TRANSIT DIGESTION ET ELIMINATION"] },
    "Digestion et sommeil/Sommeil et détente": { categories: ["SOMMEIL ET DETENTE"] },
    "Huiles essentielles": { categories: ["HUILES ESSENTIELLES", "AROMATHERAPIE", "HUILES VEGETALES", "DIFFUSEURS"] },
  },

  "sport-fitness": {
    "Protéines": { categories: ["PROTÉINES", "COMPLÉMENTS SPORTIFS"] },
    "Protéines/Compléments sportifs": { categories: ["COMPLÉMENTS SPORTIFS"] },
    "Nutrition sportive": { categories: ["NUTRITION SPORT", "BARRES &amp; ENCAS SPORTIFS"] },
    "Nutrition sportive/Barres & encas sportifs": { categories: ["BARRES &amp; ENCAS SPORTIFS"] },
    "Énergie & hydratation": { categories: ["ÉNERGIE ET HYDRATATION"] },
    "Récupération": { categories: ["RÉCUPÉRATION"] },
  },

  "bio-maison": {
    "Cosmétiques bio": { categories: ["COSMETIQUE BIO", "PRODUITS BIO VISAGE ET CORPS", "SOINS BIO VISAGE ET CORPS"] },
    "Cosmétiques bio/Produits bio visage et corps": {
      categories: ["PRODUITS BIO VISAGE ET CORPS", "SOINS BIO VISAGE ET CORPS"],
    },
    "Hygiène bio": { categories: ["PRODUITS HYGIENE BIO"] },
    "Alimentation bio": {
      categories: ["ALIMENTATION BIO ET NATUREL", "PRODUITS ALIMENTAIRES BIO", "PRODUITS EN VRAC ET POUDRE BIO"],
    },
    Maison: {
      categories: ["HYGIENE MAISON", "ENTRETIEN DE LA MAISON", "NETTOYANTS VAISSELLES ET LESSIVES BEBE", "DESINFECTANTS"],
    },
    "Maison/Hygiène maison": { categories: ["HYGIENE MAISON", "DESINFECTANTS"] },
    "Maison/Entretien de la maison": {
      categories: ["ENTRETIEN DE LA MAISON", "NETTOYANTS VAISSELLES ET LESSIVES BEBE"],
    },
  },

  "bons-plans": {
    "À -25%": { categories: ["LES BONS DEALS", "PROMOTIONS DIVERSES", "NOUVELLES OFFRES", "JEUDI TOUT EST PERMIS"] },
    "Petits prix": { categories: ["LES BONS DEALS", "PROMOTIONS DIVERSES", "NOUVELLES OFFRES", "JEUDI TOUT EST PERMIS"] },
    "Coffrets cadeaux": { categories: ["COFFRETS"] },
    "Cartes-cadeaux": { categories: ["COFFRETS"] },
    "Jeux concours": { categories: ["PROMOTIONS DIVERSES"] },
    "Événements spéciaux": { categories: ["PROMOTIONS DIVERSES"] },
  },
};

/**
 * The filter for a menu path such as "Skincare/Masques/Masques tissu":
 * the item's own entry, else its sub-category's.
 */
export function findSubcategoryFilter(
  slug: string | undefined,
  path: string | null | undefined
): SubcategoryFilter | undefined {
  const entries = slug ? subcategoryFilters[slug] : undefined;
  if (!entries || !path) return undefined;
  // Drop the category name; menu names may themselves contain "/" ("BB/CC crème").
  const below = path.split("/").slice(1).join("/");
  const lookup = new Map(Object.keys(entries).map((key) => [key.toLowerCase(), entries[key]]));
  const segments = below.split("/");
  // Longest match first: "Sub/Item", then "Sub".
  for (let end = segments.length; end > 0; end -= 1) {
    const found = lookup.get(segments.slice(0, end).join("/").toLowerCase());
    if (found) return found;
  }
  return undefined;
}
