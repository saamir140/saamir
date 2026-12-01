import { mkdir, writeFile, cp, rm } from "node:fs/promises";
import {
  sprintFee,
  weeklyPlan,
  method,
  phases,
  faqs,
  categories,
} from "../src/content.js";
import { projectBriefs } from "../src/project-briefs.js";
import { fields } from "../lib/fields.js";

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

const intakeOpen = process.env.INTAKE_ENABLED === "true";
const year = new Date().getUTCFullYear();

// One name for the offer, used everywhere: the 45-Day Growth Sprint.
// Applying is step 1 of the sprint and is free.
// Each tab has its own colour and a short purpose, so every tab looks
// different and says why it exists. [slug, label, href, purpose, tab key]
const NAV_LINKS = [
  ["", "Home", "/", "what you get", "home"],
  ["process", "The plan", "/process", "how it works", "plan"],
  ["case-studies", "The work", "/case-studies", "results", "work"],
  ["about", "About", "/about", "who Samir is", "about"],
  ["apply", "Apply", "/apply", "start now", "apply"],
];
const navFor = (active) =>
  `<header id="nav"><div class="wrap nav"><a class="brand" aria-label="Samir Liaquat — home" href="/">Samir Liaquat</a><button class="toggle" aria-expanded="false" aria-controls="links">Menu</button><nav id="links" aria-label="Main navigation">${NAV_LINKS.map(
    ([slug, label, href, purpose, tab]) =>
      `<a href="${href}" class="nav-${tab}"${slug === active ? ' aria-current="page"' : ""}><span class="nav-label">${label}</span><span class="nav-purpose">${purpose}</span></a>`,
  ).join("")}</nav><a class="button sticky-apply" href="/apply" data-place="sticky-header">${intakeOpen ? "Apply now" : '<span class="cta-long">Applications closed</span><span class="cta-short">Closed</span>'}</a></div></header>`;
const footerFor = (active) =>
  `<footer><div class="wrap foot"><p class="foot-brand">Samir Liaquat</p><p>Samir Liaquat helps online stores find where buyers drop off.</p><nav aria-label="Footer navigation">${NAV_LINKS.map(
    ([slug, label, href, , tab]) =>
      `<a href="${href}" class="nav-${tab}"${slug === active ? ' aria-current="page"' : ""}>${label}</a>`,
  ).join("")}</nav><p><a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></p><p>© ${year} Samir Liaquat</p></div></footer>`;

// One-line purpose strip, shown directly under the header on each of the
// 5 main pages. Plain words, pre-existing facts only. Pages with no tab
// (thank-you, privacy, terms, 404) get no strip.
const PURPOSE = {
  "": "This page shows what you get in the 45-Day Growth Sprint — $500, 45 days, one strategist.",
  process:
    "This page shows how the 45 days work — six steps, four phases, one timeline.",
  "case-studies":
    "This page shows the work so far — seven project briefs, with what each number proves and does not prove.",
  about: "This page says who Samir is and how he works with you.",
  apply:
    "This page is where you apply for the 45-Day Growth Sprint — applying is free.",
};
// Page accent = the tab colour. The body class switches --accent for the
// whole page (eyebrow, offer spine, links, purpose strip). Pages with no
// tab keep the default emerald accent.
const TAB_CLASS = {
  "": "tab-home",
  process: "tab-plan",
  "case-studies": "tab-work",
  about: "tab-about",
  apply: "tab-apply",
};
const purposeStrip = (slug) =>
  PURPOSE[slug]
    ? `<div class="wrap"><p class="purpose-strip">${PURPOSE[slug]}</p></div>`
    : "";

// The one primary call to action. Same words, same destination, everywhere.
// When intake is closed the label says so honestly instead of inviting an application.
const applyCta = (place) =>
  `<a class="button" href="/apply" data-place="${place}">${intakeOpen ? "Apply now" : "Applications closed"}</a>`;

const eyebrow = (s) => `<p class="eyebrow">${s}</p>`;
const sectionHead = (step, title, intro = "") =>
  `${eyebrow(step)}<h2>${title}</h2>${intro ? `<p class="intro">${intro}</p>` : ""}`;
const offerLink = `<p class="closing-link"><a class="textlink" href="/#offer">See the offer →</a></p>`;
const portrait = `<figure class="founder-portrait"><img src="/assets/saamir-liaquat.webp" srcset="/assets/saamir-liaquat-560.webp 560w, /assets/saamir-liaquat.webp 1254w" sizes="(max-width: 639px) min(88vw, 592px), 640px" width="1254" height="1254" alt="Samir Liaquat, independent ecommerce growth strategist" fetchpriority="high"></figure>`;

// The offer box: the only coloured block on the site, once per page, on home and apply only.
const offerBox = (stepLabel) =>
  `<section class="offer-box" id="offer" aria-labelledby="offer-title">${eyebrow(stepLabel)}<h2 id="offer-title">The 45-Day Growth Sprint</h2><p class="offer-price"><span class="fact">${sprintFee}</span> <span class="dot" aria-hidden="true">·</span> <span class="fact">45 days</span> <span class="dot" aria-hidden="true">·</span> <span class="fact">One strategist</span></p><h3>What you get</h3><ul class="offer-list"><li>I check your store — product pages, checkout, ads, and how sales are counted.</li><li>I find the main place buyers drop off — and the first fix worth trying.</li><li>I rank what to fix first — by what it could earn, what it costs, and what you keep on each sale.</li><li>I plan what to say and try — who the offer is for, and which ad ideas to test.</li><li>I make the agreed changes live on your store — and check that they work.</li><li>I measure the result against your normal numbers — and hand you the findings and next steps.</li></ul><p class="offer-not"><strong>Not included:</strong> the money you pay Google or Meta for ads, paid tools, and outside production.</p>${intakeOpen ? `${applyCta("offer")}<p class="offer-note">Applying is free. Samir reviews every application and replies with the next step.</p>` : `<p class="closed-note"><strong>Applications are currently closed.</strong></p><p><a class="textlink" href="/process">See the plan →</a></p>`}</section>`;

const heroPortrait = `<figure class="hero-portrait"><img src="/assets/saamir-liaquat.webp" srcset="/assets/saamir-liaquat-560.webp 560w, /assets/saamir-liaquat.webp 1254w" sizes="(max-width: 639px) calc(100vw - 48px), 520px" width="1254" height="1254" alt="Samir Liaquat, independent ecommerce growth strategist" fetchpriority="high"><figcaption><p class="hero-name">Samir Liaquat</p><p class="hero-role">Independent ecommerce growth strategist</p></figcaption></figure>`;

const hero = `<section class="hero" id="home"><div class="wrap">${heroPortrait}${eyebrow("45-day growth sprint")}<h1>Find where your store loses buyers.</h1><p class="hero-sub">I’m Samir Liaquat. I check your online store from the first ad to the checkout, fix the places where buyers get stuck, and test whether the fix works.</p><p class="facts"><span class="fact">45 days</span> <span class="dot" aria-hidden="true">·</span> <span class="fact">$500 USD</span> <span class="dot" aria-hidden="true">·</span> <span class="fact">One strategist</span></p>${applyCta("hero")}</div></section>`;

const planSection = `<section class="block" id="sprint"><div class="wrap">${sectionHead(
  "Step 1 — The plan",
  "Your 45-day plan",
  "Six steps, four phases, one 45-day timeline. The steps are the work. The phases are the calendar.",
)}<ol class="steps">${phases
  .map(
    ([days, name, , desc], i) =>
      `<li><h3>Phase ${i + 1} · Days ${days} — ${name}</h3><p>${desc}</p></li>`,
  )
  .join("")}</ol><p><a class="textlink" href="/process">Read the full plan →</a></p></div></section>`;

// Plain-language rendering of each brief's headline figure, with its limit
// in the same line. The numbers are the source figures; the words explain them.
const headlinePlain = {
  "hair-oil-creative":
    "8.79% of people who saw the ad clicked it — every type of click counted.",
  "messaging-acquisition":
    '124 conversations started, at <span class="num">PKR 34.52</span> each.',
  "saudi-order-flow":
    '<span class="num">Rs 10 lakh</span> in sales — reported by Samir.',
  "fashion-advertising":
    "12% of people who saw the ad clicked it — reported by Samir.",
  "herbal-product-page": "A 17-section brief for a product page.",
  "clothing-label-launch": "The launch has not happened yet.",
  "direct-channel-strategy": "Planning is underway. There are no results yet.",
};
const briefLine = (x) =>
  `<li><h3>${esc(x.title)}</h3><p>${esc(x.challenge)} ${headlinePlain[x.slug]} ${esc(x.status)}</p></li>`;
const completedBriefs = projectBriefs.filter((x) => x.category !== "New launches");
const launchingBriefs = projectBriefs.filter((x) => x.category === "New launches");
const workSection = `<section class="block" id="work"><div class="wrap">${sectionHead(
  "Step 2 — The work",
  "The work",
  "Seven project briefs. Names are not shared. The notes say what each number does — and does not — prove.",
)}<h3>Work so far</h3><ul class="work-list">${completedBriefs.map(briefLine).join("")}</ul><h3>Launching soon</h3><ul class="work-list">${launchingBriefs.map(briefLine).join("")}</ul><p><a class="textlink" href="/case-studies">See all seven projects →</a></p></div></section>`;

const problemsSection = `<section class="block" id="problems"><div class="wrap">${sectionHead(
  "Step 3 — What I’ll work on with you",
  "What I’ll work on with you",
  "Three problems, three fixes. Each one ends with something you can use.",
)}<ul class="work-list"><li><h3>Shoppers leave at checkout</h3><p>I check delivery costs, payment and trust. You get a list of the blocks and a first fix to try.</p></li><li><h3>Clicks do not turn into orders</h3><p>I check whether the ad and the page promise the same thing, and whether every sale is counted. You get a tracking check and a simple plan for the first test.</p></li><li><h3>Every change feels urgent</h3><p>I weigh what each fix could earn, what it costs, and what you keep on each sale. You get a ranked list and agreed priorities.</p></li></ul></div></section>`;

const faqSection = `<section class="block" id="faq"><div class="wrap">${sectionHead(
  "Step 5 — Questions",
  "Questions",
  "The answers in full — nothing hidden behind a click.",
)}<div class="faq-list">${faqs
  .map(([q, a]) => `<div class="faq"><h3>${q}</h3><p>${a}</p></div>`)
  .join("")}</div></div></section>`;

const homeBody =
  hero +
  `<div class="wrap offer-wrap">${offerBox("Step 4 — The offer")}</div>` +
  planSection +
  workSection +
  problemsSection +
  faqSection;

const methodSection = `<section class="block"><div class="wrap">${sectionHead(
  "Step 1 — The six steps",
  "How the work is done",
  "Six steps, in order. Each step ends with something you can use.",
)}<ol class="steps">${method
  .map(
    ([step, title, desc, out], i) =>
      `<li><h3>Step ${i + 1} — ${step}: ${title}</h3><p>${desc}</p><p><strong>You get:</strong> ${out}</p></li>`,
  )
  .join("")}</ol></div></section>`;

const phasesSection = `<section class="block"><div class="wrap">${sectionHead(
  "Step 2 — The four phases",
  "When it happens",
  "Four phases across the 45 days. The steps above fit inside these phases.",
)}<ol class="steps">${phases
  .map(
    ([days, name, tagline, desc, out], i) =>
      `<li><h3>Phase ${i + 1} · Days ${days} — ${name}</h3><p>${tagline} ${desc}</p><p><strong>You get:</strong> ${out}</p></li>`,
  )
  .join("")}</ol></div></section>`;

const weeksSection = `<section class="block"><div class="wrap">${sectionHead(
  "Step 3 — Week by week",
  "What happens each week",
  "The same 45 days, week by week, with what you get at the end of each week.",
)}<ol class="steps">${weeklyPlan
  .map(
    ([week, days, title, action, output]) =>
      `<li><h3>${week} · Days ${days} — ${title}</h3><p>${action}</p><p><strong>You get:</strong> ${output}</p></li>`,
  )
  .join("")}</ol></div></section>`;

const scopeItems = [
  [
    "Your store and checkout",
    "What your pages say, product pages, the cart, and where buyers get stuck at checkout.",
  ],
  [
    "Getting new buyers",
    "How your ads are set up, who they reach, what they say, and whether the page keeps the ad’s promise.",
  ],
  [
    "Your offer",
    "How your offer is presented, what stops people buying, trust, and why people buy.",
  ],
  [
    "Content and the buying journey",
    "What buyers read at each step, from first seeing you to deciding to buy.",
  ],
  [
    "Your brand and market",
    "What competitors offer, what makes you different, and whether your message stays the same everywhere.",
  ],
  [
    "Counting sales and testing",
    "Whether every sale and visit is counted right, what the numbers say, and a record of every test.",
  ],
];
const scopeSection = `<section class="block"><div class="wrap">${sectionHead(
  "Step 4 — What gets reviewed",
  "What gets reviewed",
  "These are the areas we may look at. Your written agreement says what is included in your sprint.",
)}<ul class="work-list">${scopeItems
  .map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`)
  .join("")}</ul></div></section>`;

const costSection = `<section class="block"><div class="wrap">${sectionHead(
  "Step 5 — What it costs",
  "What it costs",
)}<p>The full sprint costs ${sprintFee}, one time, for the full 45 days. The money you pay Google or Meta for ads, paid tools and outside production are not included.</p><p><strong>What you bring:</strong> a real product, access to the person who decides, the facts about your business, and the ability to act on tests. Before launch, we focus on the basics.</p></div></section>`;

const nextStepsSection = `<section class="block"><div class="wrap"><div class="next-box">${sectionHead(
  "Step 6 — What happens after you apply",
  "What happens after you apply",
)}<ol class="steps"><li><p><strong>You apply.</strong> It is free.</p></li><li><p><strong>Samir reviews your application</strong> and replies with the next step.</p></li><li><p><strong>If it is a fit,</strong> you agree the scope in writing before work starts.</p></li></ol></div>${offerLink}</div></section>`;

function briefCard(x) {
  const detail = `<dl class="brief-detail"><dt>What was done</dt><dd>${esc(x.work)}</dd><dt>Source</dt><dd>${esc(x.evidence)}</dd>${
    x.readings
      ? `<dt>Source details</dt><dd><ul>${x.readings
          .map(
            ([label, value]) =>
              `<li>${esc(label)} · <span class="num">${esc(value)}</span></li>`,
          )
          .join("")}</ul></dd>`
      : ""
  }<dt>What the record supports</dt><dd>${esc(x.status)}</dd></dl>`;
  return `<article id="work-${esc(x.slug)}" class="brief" data-cat="${esc(x.category)}"><img class="project-image" src="/assets/projects/${esc(x.image)}.webp" alt="" width="600" height="360" loading="lazy"><h3>${esc(x.title)}</h3><p>${esc(x.challenge)}</p><p class="figure"><strong>${esc(x.headline)}</strong> — ${headlinePlain[x.slug]}</p>${detail}</article>`;
}
function workCards() {
  return `<div class="filters" aria-label="Filter work">${["All", ...categories]
    .map(
      (x, i) =>
        `<button data-filter="${x}" aria-pressed="${!i}">${x === "All" ? "All work" : x}</button>`,
    )
    .join("")}</div><h2>Work so far</h2><div class="briefs">${completedBriefs
    .map(briefCard)
    .join("")}</div><h2>Launching soon</h2><div class="briefs">${launchingBriefs
    .map(briefCard)
    .join("")}</div><p class="empty" hidden>No work examples in this category.</p>`;
}

function field([key, name, rule], i) {
  const attr = `name="${key}" id="${key}" aria-describedby="err-${key}" ${i < 10 ? "required" : ""}`;
  const control = Array.isArray(rule)
    ? `<select ${attr}><option value="">Select an option</option>${rule.map((x) => `<option>${x}</option>`).join("")}</select>`
    : key === "goal"
      ? `<textarea ${attr} minlength="20" maxlength="1000" rows="4"></textarea>`
      : `<input ${attr} type="${key === "email" ? "email" : key === "store_url" ? "url" : "text"}" maxlength="${rule}" ${key === "full_name" ? 'minlength="2" autocomplete="name"' : key === "email" ? 'autocomplete="email"' : key === "store_url" ? 'placeholder="https://"' : ""}>`;
  return `<div class="field ${key === "goal" ? "wide" : ""}"><label for="${key}">${name}</label>${control}<small id="err-${key}"></small></div>`;
}
// The form is rendered only when intake is open. When intake is closed the
// page shows a closed notice and no form at all.
const form = `<form id="lead" action="/api/leads" method="post"><p id="status" role="alert" tabindex="-1"></p><fieldset><legend>Your store</legend><div class="fields">${fields.slice(0, 10).map(field).join("")}</div></fieldset><details><summary>Commercial context (optional)</summary><div class="fields">${fields
  .slice(10)
  .map((x, i) => field(x, i + 10))
  .join(
    "",
  )}</div></details><div hidden><input name="company_fax" tabindex="-1" autocomplete="off"></div><label class="check"><input type="checkbox" name="privacy_consent" required aria-describedby="err-privacy_consent"> <span>I have read the <a href="/privacy" target="_blank" rel="noopener">privacy notice</a> and agree to the use of these details to review my application.</span></label><small id="err-privacy_consent"></small><button class="button" type="submit">Send application</button><noscript><p>Enable JavaScript to submit securely.</p></noscript></form>`;

const inner = (tag, h, body) =>
  `<div class="wrap inner">${eyebrow(tag)}<h1>${h}</h1>${body}</div>`;

const applyBody = intakeOpen
  ? `<div class="wrap offer-wrap">${offerBox("The offer")}</div>` +
    inner(
      "Apply",
      "Apply",
      `<p>The application is free. Share the facts about your store so Samir can review the fit and suggest a next step. Please leave out passwords and customer information.</p><p>Sending an application asks for a fit review. It does not create an agreement or reserve a start date.</p>${form}<p class="offer-note">Samir reviews every application and replies by email about the next step.</p>`,
    )
  : `<div class="wrap offer-wrap">${offerBox("The offer")}</div>` +
    inner(
      "Apply",
      "Apply",
      `<p><strong>Applications are currently closed.</strong></p><p>There is no form to fill in while applications are closed. When the next sprint opens, this page will take applications again.</p><p><a class="textlink" href="/process">See the plan →</a></p>`,
    );

const pages = {
  "": [
    "Ecommerce Growth Strategist | 45-Day Growth Sprint – Samir Liaquat",
    homeBody,
  ],
  process: [
    "The plan | Samir Liaquat",
    inner(
      "The plan",
      "The plan",
      "<p>Six steps, four phases, one 45-day timeline. The steps are the work. The phases are the calendar. The weeks are the detail.</p>",
    ) +
      methodSection +
      phasesSection +
      weeksSection +
      scopeSection +
      costSection +
      nextStepsSection,
  ],
  about: [
    "About Samir Liaquat",
    `<section class="wrap inner about-founder"><div>${eyebrow("About")}<h1>About Samir</h1>${portrait}${sectionHead(
      "Step 1 — Who I am",
      "Who I am",
    )}<p>I work directly with founders who want to understand why their store is not selling as well as it should, and decide what to change first.</p><p>We start with your customers, what each sale earns and costs, and the steps a buyer takes before paying. I turn what I find into a short list of decisions. We agree what will change, and I write down what changed. You keep control of your accounts and approvals.</p>${sectionHead(
      "Step 2 — How I work",
      "How I work",
    )}<ol class="steps">${method
      .map(
        ([step, title, desc], i) =>
          `<li><h3>Step ${i + 1} — ${step}: ${title}</h3><p>${desc}</p></li>`,
      )
      .join("")}</ol>${sectionHead(
      "Step 3 — Who this is for",
      "Who this is for",
    )}<p>Shops that are already selling and have visitors or sales to learn from, and founders getting ready to launch with a clear product and market.</p><p><strong>Who this is not for:</strong> if you need guaranteed sales, instant results, or a full store rebuild with no set scope, this is unlikely to fit.</p></div>${offerLink}</section>`,
  ],
  "case-studies": [
    "The work | Samir Liaquat",
    inner(
      "The work",
      "The work",
      `<p>Seven project briefs. Names are not shared. The photos are illustrations, not proof. The notes under each project say what each number does — and does not — prove.</p>${workCards()}`,
    ) + `<div class="wrap">${offerLink}</div>`,
  ],
  apply: ["Apply for the 45-Day Growth Sprint | Samir Liaquat", applyBody],
  "thank-you": [
    "Thank you | Samir Liaquat",
    inner(
      "Thank you",
      "Thank you.",
      '<p id="confirmation">Your submission reference appears after a successful application.</p><a class="textlink" href="/">Back to the home page</a>',
    ),
  ],
  privacy: [
    "Privacy notice | Samir Liaquat",
    inner(
      "Website information",
      "Privacy notice",
      "<p>This form asks for contact details, store information, business goals and optional commercial ranges so Samir can assess fit and respond.</p><h2>Processing and access</h2><p>When intake is enabled, Vercel processes the request, a restricted Supabase database stores the application and Resend delivers the acknowledgment and review notification. A short-lived hashed network identifier is used to limit spam. No advertising pixels or marketing subscriptions are enabled.</p><h2>Your application</h2><p>Reply to the acknowledgment email to request access, correction or deletion. Include your application reference. Please do not include customer records or account credentials.</p>",
    ),
  ],
  terms: [
    "Terms | Samir Liaquat",
    inner(
      "Website information",
      "Terms",
      "<p>The information here describes a potential engagement. Submitting an application requests a fit review. It does not create a service agreement or reserve a start date.</p><h2>Engagement scope</h2><p>Deliverables, responsibilities, pricing, IP, confidentiality, cancellation and payment terms are agreed in writing before work begins. Examples illustrate the approach. Outcomes depend on the business and are not guaranteed.</p>",
    ),
  ],
  404: [
    "Page not found | Samir Liaquat",
    inner(
      "404",
      "This page does not exist.",
      '<p>The page may have moved.</p><a class="textlink" href="/">Back to the home page</a>',
    ),
  ],
};
const live = process.env.PUBLIC_LAUNCH === "approved",
  origin = process.env.SITE_ORIGIN || "https://saamir.vercel.app";
await rm("dist", { recursive: true, force: true });
await mkdir("dist");
await cp("public", "dist", { recursive: true });
await cp("assets", "dist/assets", { recursive: true });
for (const [slug, [title, body]] of Object.entries(pages)) {
  const path = "/" + slug,
    desc = slug
      ? title + " | Samir Liaquat."
      : "Find where your online store loses buyers. A 45-day growth sprint with one strategist, for $500 USD. Apply now — applying is free.";
  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": slug === "about" ? "ProfilePage" : "WebPage",
    name: title,
    url: origin + path,
    ...(slug === "about"
      ? {
          mainEntity: {
            "@type": "Person",
            name: "Samir Liaquat",
            jobTitle: "Ecommerce Growth Strategist",
          },
        }
      : {}),
  });
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="theme-color" content="#0a1a2f"><meta name="color-scheme" content="dark"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="${live && !["404", "apply", "thank-you", "case-studies"].includes(slug) ? "index,follow" : "noindex,follow"}"><link rel="canonical" href="${origin + path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${origin}/assets/share.png"><script type="application/ld+json">${schema}</script><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/style.css"><script defer src="/script.js"></script></head><body${TAB_CLASS[slug] ? ` class="${TAB_CLASS[slug]}"` : ""}><a href="#main" class="skip">Skip to content</a>${navFor(slug)}<main id="main">${purposeStrip(slug)}${body}</main>${footerFor(slug)}</body></html>`;
  await writeFile("dist/" + (slug || "index") + ".html", html);
}
await writeFile(
  "dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    ["", "process", "about", "privacy", "terms"]
      .map((x) => "<url><loc>" + origin + "/" + x + "</loc></url>")
      .join("") +
    "</urlset>",
);
await writeFile(
  "dist/robots.txt",
  "User-agent: *\nDisallow: " +
    (live ? "/api/" : "/") +
    "\nSitemap: " +
    origin +
    "/sitemap.xml\n",
);
