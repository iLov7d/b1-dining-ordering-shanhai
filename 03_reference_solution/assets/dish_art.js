/**
 * Original procedural inline SVG culinary illustrations for 山海小馆.
 * Zero external image assets or URLs.
 */

const PALETTES = {
  braised_pork: ["#F4DFCC", "#C46134", "#8D2E18", "#5E7F53"],
  crispy_fish: ["#F5E9CE", "#D4903A", "#8B5A1F", "#4D7C52"],
  claypot_chicken: ["#EFE2D3", "#B96C3C", "#4A3A31", "#5E7A4B"],
  kungpao: ["#F6E2D5", "#CC5A33", "#7F2F1C", "#4E794B"],
  golden_tofu: ["#F8ECC4", "#DAA029", "#A66A14", "#4D7F53"],
  steamed_abalone: ["#E1ECEA", "#4F7F7A", "#C48B45", "#2B4D49"],
  poached_shrimp: ["#F7E3DD", "#D96A4C", "#8E4332", "#47785A"],
  fish_soup: ["#E7ECE6", "#D9B26F", "#5F8378", "#2E4C46"],
  crab: ["#EFE6DD", "#B45638", "#7B3A26", "#9A8F84"],
  clam_salad: ["#E1ECE2", "#598967", "#C67C46", "#375B43"],
  xiaolongbao: ["#F2E7D8", "#C89B63", "#8E6334", "#B8472A"],
  water_chestnut_cake: ["#F5EBCC", "#D29B44", "#8D6229", "#5B7A54"],
  scallion_pancake: ["#F2E8D2", "#C98D3E", "#4A774C", "#7A4C22"],
  custard_bun: ["#EFE7DC", "#D4A43C", "#3B3632", "#B8472A"],
  pickled_radish: ["#F5E9E2", "#D35A45", "#6B8E60", "#8D2F21"],
  seafood_noodle: ["#F1E4CF", "#C9863D", "#4F7B75", "#B8472A"],
  mushroom_rice: ["#EDE2D1", "#8C633B", "#527B4B", "#C5933A"],
  dandan_noodle: ["#F6E0D3", "#B93C24", "#8D5B32", "#4D7B4A"],
  steamed_rice: ["#ECECE6", "#FFFFFF", "#5C7D72", "#B8472A"],
  plum_soda: ["#E2EFE7", "#538B6E", "#A7C99E", "#2C5542"],
  oolong_tea: ["#F3E8CE", "#C5892E", "#7B4F1C", "#4A6E4E"],
  mango_pomelo: ["#FBECC5", "#E4A426", "#DA6145", "#5B7C4B"],
  lemon_tea: ["#F4E9C9", "#C97D2E", "#E0B93A", "#4A7243"],
  combo_duo: ["#EFE4D4", "#B8472A", "#2E6F65", "#C5933A"],
  combo_family: ["#F2E2D0", "#A93F24", "#325A52", "#D49B38"],
  combo_solo: ["#E6ECE6", "#C67E32", "#2E6F65", "#B8472A"],
  combo_tea: ["#F3E9D9", "#B86E34", "#4D7D69", "#D4A43C"],
};

function steamPaths(color = "#FFFFFF", opacity = 0.72) {
  return `<path d="M52 24 q-4 -7 0 -13 t0 -10" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="2" stroke-linecap="round"/>
          <path d="M68 21 q4 -7 0 -13" fill="none" stroke="${color}" stroke-opacity="${opacity * 0.85}" stroke-width="2" stroke-linecap="round"/>
          <path d="M84 25 q-3 -6 0 -11" fill="none" stroke="${color}" stroke-opacity="${opacity * 0.75}" stroke-width="2" stroke-linecap="round"/>`;
}

export function renderDishArt(artKey, name = "") {
  const [bg, p1, p2, p3] = PALETTES[artKey] || PALETTES.combo_duo;
  let motif = "";

  if (["plum_soda", "oolong_tea", "mango_pomelo", "lemon_tea"].includes(artKey)) {
    motif = `
      <ellipse cx="64" cy="96" rx="28" ry="6" fill="${p2}" fill-opacity="0.18"/>
      <path d="M44 30 L84 30 L78 90 Q64 96 50 90 Z" fill="#FFFFFF" fill-opacity="0.72" stroke="${p3}" stroke-width="2"/>
      <path d="M47 46 L81 46 L76 86 Q64 92 52 86 Z" fill="${p1}" fill-opacity="0.88"/>
      <circle cx="57" cy="60" r="5" fill="#FFFFFF" fill-opacity="0.45"/>
      <circle cx="70" cy="72" r="4" fill="#FFFFFF" fill-opacity="0.4"/>
      <path d="M66 16 L59 74" stroke="${p2}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="73" cy="34" r="9" fill="${p3}" fill-opacity="0.88"/>
      <path d="M73 25 L73 43 M64 34 L82 34" stroke="#FFFDF8" stroke-width="1.4" stroke-opacity="0.75"/>
    `;
  } else if (["xiaolongbao", "custard_bun"].includes(artKey)) {
    motif = `
      <ellipse cx="64" cy="84" rx="44" ry="15" fill="${p2}" fill-opacity="0.22"/>
      <ellipse cx="64" cy="72" rx="44" ry="20" fill="#D5B285" stroke="${p2}" stroke-width="2"/>
      <ellipse cx="64" cy="69" rx="38" ry="15" fill="#F2E2C9"/>
      ${[
        [48, 63], [78, 63], [63, 73],
      ].map(([cx, cy]) => `
        <ellipse cx="${cx}" cy="${cy}" rx="12" ry="9" fill="#FFFDF8" stroke="${p1}" stroke-width="1.4"/>
        <circle cx="${cx}" cy="${cy - 4}" r="2.2" fill="${p1}" fill-opacity="0.85"/>
        <path d="M${cx - 5} ${cy - 2} q5 -4 10 0" fill="none" stroke="${p1}" stroke-width="1.1"/>
      `).join("")}
      ${steamPaths("#FFFFFF", 0.78)}
    `;
  } else if (["seafood_noodle", "dandan_noodle", "fish_soup", "golden_tofu"].includes(artKey)) {
    motif = `
      <ellipse cx="64" cy="92" rx="38" ry="8" fill="${p2}" fill-opacity="0.2"/>
      <path d="M22 54 Q22 92 64 92 Q106 92 106 54 Z" fill="${p3}"/>
      <ellipse cx="64" cy="54" rx="42" ry="16" fill="#FFFDF8" stroke="${p3}" stroke-width="2"/>
      <ellipse cx="64" cy="54" rx="36" ry="12" fill="${p1}" fill-opacity="0.88"/>
      <path d="M38 54 Q52 46 64 55 T90 52" fill="none" stroke="#FFF4D8" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M40 59 Q56 51 70 60 T88 57" fill="none" stroke="#FFF4D8" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="51" cy="51" r="6" fill="#FFFFFF" stroke="${p2}" stroke-width="1.2"/>
      <circle cx="77" cy="52" r="5" fill="${p2}"/>
      <ellipse cx="64" cy="49" rx="7" ry="3" fill="${p3}" fill-opacity="0.8"/>
      ${steamPaths("#FFFFFF", 0.68)}
    `;
  } else if (["steamed_abalone", "poached_shrimp", "crispy_fish", "crab"].includes(artKey)) {
    motif = `
      <ellipse cx="64" cy="84" rx="44" ry="14" fill="${p3}" fill-opacity="0.16"/>
      <ellipse cx="64" cy="64" rx="46" ry="26" fill="#FFFDF8" stroke="${p3}" stroke-width="2"/>
      <ellipse cx="64" cy="64" rx="37" ry="18" fill="${bg}"/>
      <path d="M33 66 Q52 42 82 54 Q94 64 82 72 Q56 82 33 66 Z" fill="${p1}"/>
      <path d="M84 56 L99 48 L96 72 L83 68 Z" fill="${p2}"/>
      <circle cx="48" cy="61" r="2.6" fill="#FFFDF8"/>
      <path d="M52 57 Q64 52 74 58 M50 65 Q62 61 73 66" fill="none" stroke="#FFFDF8" stroke-opacity="0.7" stroke-width="1.6"/>
      <circle cx="40" cy="49" r="4" fill="#5D8C58"/>
      <circle cx="86" cy="76" r="3.5" fill="${p2}"/>
      ${steamPaths("#FFFFFF", 0.6)}
    `;
  } else if (artKey.startsWith("combo_")) {
    motif = `
      <circle cx="44" cy="62" r="26" fill="#FFFDF8" stroke="${p2}" stroke-width="2"/>
      <circle cx="44" cy="62" r="19" fill="${p1}" fill-opacity="0.85"/>
      <circle cx="44" cy="62" r="8" fill="${p3}"/>
      <circle cx="86" cy="54" r="21" fill="#FFFDF8" stroke="${p1}" stroke-width="2"/>
      <circle cx="86" cy="54" r="15" fill="${p2}" fill-opacity="0.88"/>
      <circle cx="80" cy="84" r="15" fill="#FFFDF8" stroke="${p3}" stroke-width="2"/>
      <circle cx="80" cy="84" r="10" fill="${p3}" fill-opacity="0.85"/>
      <rect x="20" y="16" width="38" height="16" rx="8" fill="${p1}"/>
      <text x="39" y="27.5" text-anchor="middle" font-size="9" font-weight="700" fill="#FFFDF8" font-family="sans-serif">超值组合</text>
    `;
  } else {
    motif = `
      <ellipse cx="64" cy="86" rx="43" ry="12" fill="${p2}" fill-opacity="0.18"/>
      <ellipse cx="64" cy="64" rx="44" ry="26" fill="#FFFDF8" stroke="${p2}" stroke-width="2"/>
      <ellipse cx="64" cy="64" rx="34" ry="19" fill="${p1}" fill-opacity="0.9"/>
      <rect x="44" y="51" width="18" height="14" rx="4" fill="${p2}"/>
      <rect x="65" y="55" width="18" height="14" rx="4" fill="${p2}" fill-opacity="0.86"/>
      <rect x="52" y="65" width="18" height="12" rx="4" fill="${p1}"/>
      <circle cx="42" cy="70" r="4.5" fill="${p3}"/>
      <circle cx="82" cy="50" r="4" fill="${p3}"/>
      <path d="M40 50 Q64 42 88 52" fill="none" stroke="#FFFDF8" stroke-opacity="0.55" stroke-width="2"/>
      ${steamPaths("#FFFFFF", 0.65)}
    `;
  }

  return `<svg viewBox="0 0 128 108" width="128" height="108" role="img" aria-label="${name}">
    <defs>
      <radialGradient id="g-${artKey}" cx="50%" cy="42%" r="68%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="${bg}" stop-opacity="1"/>
      </radialGradient>
    </defs>
    <rect width="128" height="108" rx="12" fill="url(#g-${artKey})"/>
    ${motif}
  </svg>`;
}
