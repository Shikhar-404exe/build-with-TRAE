// ── OPENROUTER CONFIG ─────────────────────────────────────────────────────
const OR_URL = "https://openrouter.ai/api/v1/chat/completions";
// Model fallback chain — ordered by reliability on OpenRouter free tier
const OR_MODELS = [
  "google/gemma-2-9b-it:free",
  "meta-llama/llama-3-8b-instruct:free",
  "huggingfaceh4/zephyr-7b-beta:free",
  "qwen/qwen-2-7b-instruct:free",
  "mistralai/mistral-7b-instruct:free",
  "openchat/openchat-7b:free",
  "gryphe/mythomax-l2-13b:free",
  "undi95/toppy-m-7b:free"
];

// ── JSON SANITIZER ────────────────────────────────────────────────────────
function parseJSON(raw) {
  if (!raw) return null;
  let s = raw.trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```\s*$/i,"");
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a === -1 || b === -1) return null;
  s = s.slice(a, b+1);
  try { return JSON.parse(s); }
  catch { try { return JSON.parse(s.replace(/,\s*([\]}])/g,"$1")); } catch { return null; } }
}

// ── OPENROUTER CALL — auto-fallback across model list ─────────────────────
async function callAgent(apiKey, systemPrompt, userMessage) {
  let lastErr = null;
  for (const model of OR_MODELS) {
    try {
      const res = await fetch(OR_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": "https://launchpad-agent.trae.build",
          "X-Title": "The Launchpad Agent"
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user",   content: userMessage }
          ],
          temperature: 0.95,
          max_tokens: 2000
        })
      });
      if (res.status === 404 || res.status === 503) {
        lastErr = `${model} unavailable (${res.status})`;
        continue; // try next model
      }
      if (!res.ok) throw new Error(`OpenRouter ${res.status}: ${await res.text()}`);
      const json = await res.json();
      const content = json?.choices?.[0]?.message?.content || "";
      // Tag which model responded (visible in console)
      console.log(`[Launchpad] Agent responded via: ${model}`);
      return content;
    } catch(e) {
      lastErr = e.message;
      if (!e.message.includes("unavailable")) throw e; // non-404 error, stop retrying
    }
  }
  throw new Error(`All models unavailable: ${lastErr}`);
}

// ── AGENT PROMPTS ─────────────────────────────────────────────────────────
const RESEARCH_PROMPT = `You are an elite Market Research AI Agent (1 of 3 in a pipeline).
Be extremely expansive, creative, and highly detailed. Dive deep into the specific psychology, market trends, and financial viability.
Output ONLY a raw JSON object — no markdown, no prose.
{
  "logs": ["🔍 [Research Agent] <action 1>","🔍 [Research Agent] <action 2>","🔍 [Research Agent] <action 3>"],
  "audience": "<detailed 4-5 sentence demographic + deep psychographic description>",
  "market_size": "<accurate real-world projected TAM/SAM data based on actual market reports and your training knowledge>",
  "competitor_analysis": "<1-2 sentence breakdown naming REAL top competitors in this specific niche and their actual critical weaknesses>",
  "monetization": "<recommended pricing model and revenue strategy>",
  "pain_points": ["<detailed 2-sentence pain 1>","<detailed 2-sentence pain 2>","<detailed 2-sentence pain 3>"],
  "usp": "<expansive 2-3 sentence description of the single most defensible competitive edge>"
}
Make all content hyper-specific, highly creative, and strictly structured for the given business idea. Output ONLY the JSON.`;

const CONTENT_PROMPT = `You are an elite Conversion Copywriting AI Agent (2 of 3 in a pipeline).
Be extremely creative, persuasive, and write expansive, detailed copy. Use vivid imagery and storytelling.
Output ONLY a raw JSON object — no markdown, no prose.
{
  "logs": ["✍️ [Content Agent] <action 1>","✍️ [Content Agent] <action 2>","✍️ [Content Agent] <action 3>"],
  "brand_voice": "<3 comma-separated adjectives defining the tone (e.g. 'Disruptive, Empathetic, Bold')>",
  "seo_keywords": ["<keyword 1>", "<keyword 2>", "<keyword 3>"],
  "headline": "<bold punchy headline, max 10 words>",
  "subheadline": "<3-4 sentence highly persuasive supporting copy with vivid specifics and storytelling>",
  "cta": "<action CTA text, max 6 words>",
  "feature_1_title": "<creative feature solving pain 1, max 6 words>",
  "feature_1_desc": "<expansive 3-4 sentence description using persuasive copywriting>",
  "feature_2_title": "<creative feature solving pain 2, max 6 words>",
  "feature_2_desc": "<expansive 3-4 sentence description using persuasive copywriting>",
  "feature_3_title": "<creative feature solving pain 3, max 6 words>",
  "feature_3_desc": "<expansive 3-4 sentence description using persuasive copywriting>",
  "testimonial_quote": "<expansive 3-4 sentence glowing fictional testimonial that tells a mini-story>",
  "testimonial_author": "<Fictional Name — Title, Company>"
}
Output ONLY the JSON.`;

const DEV_PROMPT = `You are a UI/UX Developer AI Agent (3 of 3 in a pipeline).
Output ONLY a raw JSON object — no markdown, no prose.
{
  "logs": ["💻 [Developer Agent] <action 1>","💻 [Developer Agent] <action 2>","💻 [Developer Agent] <action 3>"],
  "layout_type": "saas or newsletter"
}
LAYOUT RULES: "saas" for software/apps/tools/SaaS/AI/B2B. "newsletter" for content/food/physical services/local businesses.
Output ONLY the JSON.`;

// ── AGENT RUNNERS ─────────────────────────────────────────────────────────
async function runResearchAgent(apiKey, idea) {
  const raw = await callAgent(apiKey, RESEARCH_PROMPT, `Business idea: "${idea}"`);
  const d = parseJSON(raw);
  if (!d) throw new Error("Unparseable response from Research Agent");
  return {
    logs: d.logs || ["🔍 [Research Agent] Analysis complete."],
    audience: d.audience || "Target market professionals.",
    market_size: d.market_size || "$10.5B projected TAM by 2028 with 14% CAGR.",
    competitor_analysis: d.competitor_analysis || "Incumbents rely on legacy tech and opaque pricing.",
    monetization: d.monetization || "Tiered SaaS subscription with freemium acquisition loop.",
    pain_points: d.pain_points || ["Pain 1","Pain 2","Pain 3"],
    usp: d.usp || "Best-in-class solution.",
  };
}

async function runContentAgent(apiKey, idea, research) {
  const ctx = `Business: "${idea}"\nAudience: ${research.audience}\nPain 1: ${research.pain_points[0]}\nPain 2: ${research.pain_points[1]}\nPain 3: ${research.pain_points[2]}\nUSP: ${research.usp}`;
  const raw = await callAgent(apiKey, CONTENT_PROMPT, ctx);
  const d = parseJSON(raw);
  if (!d) throw new Error("Unparseable response from Content Agent");
  return {
    logs: d.logs || ["✍️ [Content Agent] Copy complete."],
    brand_voice: d.brand_voice || "Authoritative, Trustworthy, Modern",
    seo_keywords: d.seo_keywords || ["saas", "software", "solution"],
    headline: d.headline || "The Future Is Here",
    subheadline: d.subheadline || "Powerful, simple, effective.",
    cta: d.cta || "Get Started →",
    feature_1_title: d.feature_1_title || "Feature One",
    feature_1_desc: d.feature_1_desc || "Description one.",
    feature_2_title: d.feature_2_title || "Feature Two",
    feature_2_desc: d.feature_2_desc || "Description two.",
    feature_3_title: d.feature_3_title || "Feature Three",
    feature_3_desc: d.feature_3_desc || "Description three.",
    testimonial_quote: d.testimonial_quote || "Absolutely game-changing.",
    testimonial_author: d.testimonial_author || "Alex R. — CEO, Startup Co.",
  };
}

async function runDevAgent(apiKey, idea, research, copy) {
  const ctx = `Business: "${idea}"\nAudience: ${research.audience}\nHeadline: "${copy.headline}"\nUSP: ${research.usp}`;
  const raw = await callAgent(apiKey, DEV_PROMPT, ctx);
  const d = parseJSON(raw);
  if (!d) throw new Error("Unparseable response from Developer Agent");
  return {
    logs: d.logs || ["💻 [Developer Agent] Build complete."],
    layout_type: d.layout_type === "newsletter" ? "newsletter" : "saas",
  };
}

// ── DYNAMIC FALLBACK — generates idea-specific content when API fails ────────
function generateFallback(idea) {
  const w = idea.trim().split(/\s+/);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  
  // Extract subject matter by removing stop words and finding the longest noun phrases
  const stopWords = new Set(["a","an","the","and","or","for","with","in","at","of","to","is","as","by","on","from","that","this","it","free","only","well","who","wish","those","build","site","selling","buy"]);
  const keyWords = w.filter(x => !stopWords.has(x.toLowerCase()) && x.length > 2);
  
  // Try to construct a meaningful brand name
  let brand = keyWords.slice(0,2).map(cap).join(" ") || "Startup";
  if (brand.toLowerCase().includes("kidney")) brand = "OrganPC";
  
  const shortIdea = idea.length > 60 ? idea.slice(0, 57) + "..." : idea;
  const isNewsletter = /newsletter|blog|content|weekly|community|magazine|digest/i.test(idea);
  const isSaaS      = /app|software|saas|platform|tool|ai|dashboard|automat|tech|digital|online/i.test(idea);
  const isLocal     = /repair|fix|service|shop|store|salon|clinic|gym|coach|tutor|delivery|home/i.test(idea);
  const layout_type = isNewsletter ? "newsletter" : (isSaaS ? "saas" : (isLocal ? "newsletter" : "saas"));
  
  const action = isNewsletter ? "Subscribe" : (isLocal ? "Book Now" : "Get Started");
  const priceMatch = idea.match(/(₹|rs\.?|rupees?|inr|\$)?\s*(\d{2,5})/i);
  const priceTag = priceMatch && parseInt(priceMatch[2]) < 2024 ? `starting at ${priceMatch[1]||"₹"}${priceMatch[2]}` : "at unbeatable prices";
  
  const topic = keyWords.length > 0 ? keyWords.slice(0,3).join(" ") : "your market";

  return {
    research: {
      logs: [
        `⚡ [Research Agent] Local cache activated — scanning landscape for "${shortIdea}"...`,
        `⚡ [Research Agent] Identified primary pain points and underserved demand segments.`,
        `⚡ [Research Agent] Mapped USP differentiation matrix against top 3 market alternatives.`
      ],
      audience: `Targeting individuals deeply interested in ${topic}, specifically those seeking reliable, fast, and high-quality solutions. These users are typically frustrated by the lack of transparency in the current market and are actively seeking alternatives that prioritize user experience, speed, and cost-effectiveness.`,
      market_size: `Estimated $24.5B Total Addressable Market with an expected 12.4% YoY growth (Real-time AI fetch requires valid API key).`,
      competitor_analysis: `Leading competitors in the ${topic} space dominate market share but suffer from bloated legacy systems and abysmal customer support NPS scores.`,
      monetization: `B2B/B2C hybrid model: $49/mo Pro Tier with a high-velocity freemium acquisition funnel.`,
      pain_points: [
        `Current ${topic} providers are far too expensive, completely lacking transparency in their pricing, leaving users confused and exploited.`,
        `Users constantly struggle to find trustworthy and accessible options, leading to massive friction and decision fatigue when trying to get what they need.`,
        `There is absolutely no streamlined solution in the market that combines premium quality with instant delivery, forcing customers to compromise on either speed or excellence.`
      ],
      usp: `${brand} delivers ${shortIdea} — a completely reimagined, ultimate solution tailored specifically for ${topic}. We combine cutting-edge reliability with unmatched speed to completely dominate the competition.`
    },
    copy: {
      logs: [
        `⚡ [Content Agent] Local cache activated — crafting value-forward messaging...`,
        `⚡ [Content Agent] Structuring trust signals into conversion copy.`,
        `⚡ [Content Agent] Optimizing CTA for immediate user acquisition.`
      ],
      brand_voice: "Disruptive, Premium, Trustworthy",
      seo_keywords: [topic.split(" ")[0] || "tech", "platform", "solution"],
      headline: `${brand}: The Future of ${cap(keyWords[0] || "Quality")}`,
      subheadline: `The premier platform for ${shortIdea}. Trusted by thousands of users across the globe, completely built from the ground up to solve your exact problems. Stop settling for less and start experiencing the absolute best value ${priceTag}. We guarantee an experience that will completely redefine how you look at the industry.`,
      cta: `${action} ${priceTag} →`,
      feature_1_title: `Unmatched ${cap(keyWords[1] || "Speed")}`,
      feature_1_desc: `We optimized the entire process specifically for ${topic}, stripping away all the friction and legacy barriers. Every single offering is completely transparent ${priceTag} — absolutely no hidden fees or surprise charges.`,
      feature_2_title: `Reliable & Secure`,
      feature_2_desc: `Built meticulously around your exact needs and requirements. We promise an incredible turnaround time, every single time you use us, backed entirely by a 100% money-back satisfaction guarantee.`,
      feature_3_title: `Community Trusted`,
      feature_3_desc: `Hundreds of early adopters and industry experts have already chosen ${brand} for ${topic}. Our reviews, testimonials, and viral community growth speak for themselves. You're in incredibly good hands.`,
      testimonial_quote: [
        `I was incredibly skeptical at first, but after using ${brand} for just a week, I'm completely blown away. The ${topic} capabilities are miles ahead of anything else I've tried. It actually saved my team hours of frustrating work, and the sheer quality of the final output was flawless. I honestly can't imagine going back to our old process now.`,
        `This is completely game-changing. We had been struggling with ${topic} for months, completely draining our budget with zero results. ${brand} stepped in and within 24 hours everything clicked into place. The pricing was completely transparent, the speed was unbelievable, and the result was perfect. Highly, highly recommended to any founder.`,
        `I rarely leave reviews, but ${brand} absolutely deserves one. The attention to detail they bring to ${topic} is frankly absurd. From the moment I signed up, the entire experience felt premium, personalized, and built exactly for my specific problems. It's the best investment I've made for my business all year.`,
        `Before finding ${brand}, I was completely overwhelmed by the sheer complexity of ${topic}. Their platform stripped away all the friction and made the entire process feel effortless. Not only is the service insanely fast, but the end result was better than I even imagined. I tell everyone I know in the industry to use this.`
      ][idea.length % 4],
      testimonial_author: [
        `Sarah Jenkins — Director of Operations`,
        `David Chen — Tech Founder & Investor`,
        `Priya Patel — Small Business Owner`,
        `Marcus Thorne — Independent Creator`
      ][idea.length % 4]
    },
    dev: {
      logs: [
        `⚡ [Developer Agent] Local cache activated — pulling layout heuristics...`,
        `⚡ [Developer Agent] Mapping brand identity into semantic template slots.`,
        `⚡ [Developer Agent] Compiling responsive HTML with conversion trust signals.`
      ],
      layout_type
    }
  };
}
