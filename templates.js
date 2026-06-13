// ── GENERATIVE UI CONFIGURATIONS ──────────────────────────────────────────

const FONTS = [
  "Inter", "Playfair Display", "Space Grotesk", "Outfit", "Syne",
  "Plus Jakarta Sans", "JetBrains Mono", "Nunito", "Bricolage Grotesque", "Chivo"
];

const PALETTES = [
  { bg: "#050505", text: "#00ff00", a1: "#ff00ff", a2: "#00ffff", bgType: "solid" }, // Cyberpunk
  { bg: "#fbfbfd", text: "#1d1d1f", a1: "#0071e3", a2: "#42a5f5", bgType: "solid" }, // Apple Minimal
  { bg: "#FFD700", text: "#000000", a1: "#ff4757", a2: "#2ed573", bgType: "solid" }, // Brutalist Yellow
  { bg: "#F9F8F6", text: "#2C2C2C", a1: "#000000", a2: "#555555", bgType: "solid" }, // Editorial
  { bg: "#0F172A", text: "#F8FAFC", a1: "#8B5CF6", a2: "#38BDF8", bgType: "dark" },  // Deep Space
  { bg: "#FFF7ED", text: "#431407", a1: "#EA580C", a2: "#F97316", bgType: "solid" }, // Sunset
  { bg: "#F0FDF4", text: "#14532D", a1: "#16A34A", a2: "#22C55E", bgType: "solid" }, // Nature
  { bg: "#2E1065", text: "#F3E8FF", a1: "#C026D3", a2: "#A855F7", bgType: "dark" },  // Midnight
  { bg: "#EFF6FF", text: "#1E3A8A", a1: "#2563EB", a2: "#3B82F6", bgType: "solid" }, // Retro Blue
  { bg: "#000000", text: "#FFFFFF", a1: "#FFFFFF", a2: "#DDDDDD", bgType: "dark" }   // Mono Dark
];

const BUTTONS = ["pill", "brutalist", "minimal", "glass", "neu"];
const CARDS = ["glass", "solid", "border", "neu", "brutalist"];
const HEROS = ["center", "left", "split"];
const FEATURES = ["grid", "bento", "list"];

// Dynamically construct 30 unique template configurations
const CONFIGS = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  font: FONTS[i % FONTS.length],
  palette: PALETTES[i % PALETTES.length],
  btn: BUTTONS[i % BUTTONS.length],
  card: CARDS[i % CARDS.length],
  hero: HEROS[i % HEROS.length],
  feat: FEATURES[i % FEATURES.length],
}));

// ── GENERATIVE RENDERER ───────────────────────────────────────────────────

function generateTemplate(copy, config) {
  const { font, palette, btn, card, hero, feat } = config;
  const { bg, text, a1, a2, bgType } = palette;
  const brand = copy.headline.split(" ").slice(0, 2).join(" ");

  // --- Dynamic CSS Components ---

  const btnCSS = {
    pill: `background: linear-gradient(135deg, ${a1}, ${a2}); color: ${bgType === 'dark' ? '#fff' : '#fff'}; border-radius: 999px; border: none; box-shadow: 0 10px 20px ${a1}44; transition: transform 0.2s;`,
    brutalist: `background: ${a1}; color: ${bgType === 'dark' ? '#000' : '#000'}; border: 3px solid ${text}; box-shadow: 6px 6px 0 ${text}; border-radius: 0; font-weight: 900; text-transform: uppercase; transition: all 0.1s;`,
    minimal: `background: transparent; color: ${text}; border: 1px solid ${text}; border-radius: 6px; font-weight: 600;`,
    glass: `background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); color: ${text}; border: 1px solid rgba(255,255,255,0.2); border-radius: 12px;`,
    neu: `background: ${bg}; color: ${a1}; border-radius: 12px; box-shadow: 6px 6px 12px rgba(0,0,0,0.1), -6px -6px 12px rgba(255,255,255,0.8); font-weight: 800; border: none;`
  }[btn];

  const cardCSS = {
    glass: `background: ${bgType === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)'}; backdrop-filter: blur(16px); border: 1px solid ${text}11; border-radius: 24px; padding: 32px;`,
    solid: `background: ${bgType === 'dark' ? '#1e293b' : '#ffffff'}; box-shadow: 0 10px 30px rgba(0,0,0,0.05); border-radius: 16px; padding: 32px;`,
    border: `background: transparent; border: 1px solid ${text}33; border-radius: 8px; padding: 32px;`,
    neu: `background: ${bg}; border-radius: 20px; box-shadow: inset 6px 6px 12px rgba(0,0,0,0.05), inset -6px -6px 12px rgba(255,255,255,0.5); padding: 32px;`,
    brutalist: `background: ${a2}22; border: 3px solid ${text}; box-shadow: 8px 8px 0 ${text}; border-radius: 0; padding: 32px;`
  }[card];

  // --- HTML Builders ---

  const buildHero = () => {
    if (hero === "center") {
      return `
        <header style="padding: 120px 5% 80px; text-align: center; max-width: 900px; margin: 0 auto;">
          <h1 style="font-size: clamp(48px, 8vw, 80px); font-weight: 800; line-height: 1.1; margin-bottom: 24px; letter-spacing: -2px;">${copy.headline}</h1>
          <p style="font-size: clamp(18px, 2vw, 24px); opacity: 0.8; margin-bottom: 40px; line-height: 1.6;">${copy.subheadline}</p>
          <a href="#" style="display: inline-block; text-decoration: none; padding: 18px 48px; font-size: 18px; ${btnCSS}">${copy.cta}</a>
        </header>
      `;
    }
    if (hero === "left") {
      return `
        <header style="padding: 100px 5%; max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 40px;">
          <div style="flex: 1; max-width: 600px;">
            <h1 style="font-size: clamp(40px, 6vw, 72px); font-weight: 900; line-height: 1.1; margin-bottom: 24px;">${copy.headline}</h1>
            <p style="font-size: 20px; opacity: 0.8; margin-bottom: 40px; line-height: 1.6;">${copy.subheadline}</p>
            <a href="#" style="display: inline-block; text-decoration: none; padding: 16px 40px; font-size: 18px; ${btnCSS}">${copy.cta}</a>
          </div>
          <div style="flex: 1; display: flex; justify-content: center;">
            <div style="width: 100%; max-width: 400px; height: 400px; border-radius: 50%; background: linear-gradient(135deg, ${a1}, ${a2}); opacity: 0.8; filter: blur(40px);"></div>
          </div>
        </header>
      `;
    }
    if (hero === "split") {
      return `
        <header style="display: flex; min-height: 80vh; border-bottom: 1px solid ${text}22;">
          <div style="flex: 1; padding: 80px 5%; display: flex; flex-direction: column; justify-content: center; border-right: 1px solid ${text}22;">
            <h1 style="font-size: clamp(40px, 5vw, 64px); font-weight: 800; line-height: 1.1; margin-bottom: 24px;">${copy.headline}</h1>
            <p style="font-size: 18px; opacity: 0.8; margin-bottom: 40px;">${copy.subheadline}</p>
            <div><a href="#" style="display: inline-block; text-decoration: none; padding: 16px 36px; ${btnCSS}">${copy.cta}</a></div>
          </div>
          <div style="flex: 1; background: linear-gradient(135deg, ${a1}22, ${a2}22); display: flex; align-items: center; justify-content: center;">
            <h2 style="font-size: 120px; opacity: 0.1; font-weight: 900; transform: rotate(-90deg); white-space: nowrap;">${brand}</h2>
          </div>
        </header>
      `;
    }
  };

  const buildFeatures = () => {
    const feats = [
      [copy.feature_1_title, copy.feature_1_desc],
      [copy.feature_2_title, copy.feature_2_desc],
      [copy.feature_3_title, copy.feature_3_desc]
    ];
    
    if (feat === "grid") {
      return `
        <section style="padding: 80px 5%; max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 32px;">
          ${feats.map(f => `
            <div style="${cardCSS}">
              <div style="width: 48px; height: 48px; border-radius: 12px; background: ${a1}33; border: 1px solid ${a1}66; margin-bottom: 20px;"></div>
              <h3 style="font-size: 24px; font-weight: 700; margin-bottom: 16px;">${f[0]}</h3>
              <p style="opacity: 0.7; line-height: 1.6;">${f[1]}</p>
            </div>
          `).join("")}
        </section>
      `;
    }
    if (feat === "bento") {
      return `
        <section style="padding: 80px 5%; max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
          <div style="${cardCSS} grid-column: 1 / -1; background: linear-gradient(135deg, ${a1}, ${a2}); color: ${bgType==='dark'?'#000':'#fff'};">
            <h3 style="font-size: 32px; font-weight: 800; margin-bottom: 16px;">${feats[0][0]}</h3>
            <p style="font-size: 18px; max-width: 600px;">${feats[0][1]}</p>
          </div>
          <div style="${cardCSS}">
            <h3 style="font-size: 24px; font-weight: 700; margin-bottom: 16px;">${feats[1][0]}</h3>
            <p style="opacity: 0.7; line-height: 1.6;">${feats[1][1]}</p>
          </div>
          <div style="${cardCSS}">
            <h3 style="font-size: 24px; font-weight: 700; margin-bottom: 16px;">${feats[2][0]}</h3>
            <p style="opacity: 0.7; line-height: 1.6;">${feats[2][1]}</p>
          </div>
        </section>
      `;
    }
    if (feat === "list") {
      return `
        <section style="padding: 80px 5%; max-width: 900px; margin: 0 auto; display: flex; flex-direction: column; gap: 40px;">
          ${feats.map((f, i) => `
            <div style="${cardCSS} display: flex; gap: 32px; align-items: flex-start;">
              <div style="font-size: 48px; font-weight: 900; color: ${a1}; opacity: 0.5;">0${i+1}</div>
              <div>
                <h3 style="font-size: 28px; font-weight: 800; margin-bottom: 12px;">${f[0]}</h3>
                <p style="opacity: 0.8; font-size: 18px; line-height: 1.7;">${f[1]}</p>
              </div>
            </div>
          `).join("")}
        </section>
      `;
    }
  };

  // --- Final HTML Assembly ---

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${copy.headline}</title>
  <link href="https://fonts.googleapis.com/css2?family=${font.replace(/ /g, "+")}:wght@300;400;600;700;800;900&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: '${font}', sans-serif; }
    body { background: ${bg}; color: ${text}; overflow-x: hidden; min-height: 100vh; }
    ::selection { background: ${a1}; color: ${bg}; }
    .hover-btn:hover { filter: brightness(1.1); opacity: 0.9; }
  </style>
</head>
<body>
  
  <nav style="padding: 24px 5%; max-width: 1400px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid ${text}11;">
    <div style="font-weight: 900; font-size: 20px; letter-spacing: -0.5px;">${brand}.</div>
    <a href="#" class="hover-btn" style="text-decoration: none; padding: 8px 24px; font-size: 14px; ${btnCSS}">LOGIN</a>
  </nav>

  ${buildHero()}
  ${buildFeatures()}

  <section style="padding: 100px 5%; text-align: center; background: ${text}05; margin-top: 60px;">
    <div style="max-width: 800px; margin: 0 auto;">
      <div style="color: ${a1}; font-size: 64px; font-weight: 900; line-height: 0.5; margin-bottom: 20px;">"</div>
      <p style="font-size: clamp(20px, 3vw, 28px); font-weight: 600; line-height: 1.5; margin-bottom: 32px; font-style: italic;">${copy.testimonial_quote}</p>
      <div style="display: flex; align-items: center; justify-content: center; gap: 16px;">
        <div style="width: 48px; height: 48px; border-radius: 50%; background: ${a1}; color: ${bg}; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 20px;">${copy.testimonial_author.charAt(0)}</div>
        <div style="text-align: left;">
          <div style="font-weight: 800; font-size: 16px;">${copy.testimonial_author.split("—")[0]?.trim() || copy.testimonial_author}</div>
          <div style="opacity: 0.6; font-size: 14px;">${copy.testimonial_author.split("—")[1]?.trim() || "Verified User"}</div>
        </div>
      </div>
    </div>
  </section>

  <footer style="padding: 40px 5%; text-align: center; opacity: 0.5; font-size: 14px; border-top: 1px solid ${text}11;">
    <p>© 2025 ${brand}. Algorithmically Generated Template Design #${config.id}.</p>
  </footer>

</body>
</html>`;
}

// ── EXPORT THE 30 TEMPLATES ───────────────────────────────────────────────

window.APP_TEMPLATES = CONFIGS.map(config => (copy) => generateTemplate(copy, config));
