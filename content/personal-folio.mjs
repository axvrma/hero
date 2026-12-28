/**
 * Homepage copy. One idea per screen: a headline, a line, a picture.
 * Existing records supply the profile, career, projects and publication status.
 */
export const hero = {
  headline: ["I build what", "isn’t there yet."],
  line: "A new field and a blank page. My favorite place to start.",
};

/** Fields with real work behind them, linked beneath the hero. */
export const fields = [
  { label: "Ideas", name: "Hackathons", href: "#hackathons" },
  { label: "3D worlds", name: "Envision", href: "/work#envision" },
  { label: "Automation", name: "Invoice processing", href: "/work#intelligent-invoice-processing" },
  { label: "Performance", name: "Auditbench", href: "/work#auditbench" },
  { label: "Media", name: "Vibes", href: "/work#vibes" },
  { label: "Interfaces", name: "Luminescent", href: "/work#luminescent" },
];

export const cases = [
  { id: "intelligent-invoice-processing", field: "Logistics", place: "DP World", title: "Invoices that enter themselves.", line: "I led the team that automated invoice extraction and posting.", plot: "sort" },
  { id: "configuration-driven-ui", field: "Telecom", place: "Airtel Africa", title: "One app. A different form for every region.", plot: "terrain" },
  { id: "bridging-design-and-engineering", field: "Startup", place: "Nurtr", title: "Where design met engineering.", plot: "braid" },
];

export const hackathon = {
  title: "8 hours. Top 8.",
  name: "Paytm Hackathon",
  line: "Business Shield, a decision-support prototype for small merchants.",
  figures: [["8", "Hours to build"], ["Top 8", "Finish"], ["≈450", "Projects"]],
};

export const introduction = {
  about: [
    "I’ve always wanted to know how things work. That took me from visual design, to building products, to engineering enterprise software at DP World.",
    "After hours I build independent products, run a homelab and explore practical AI.",
  ],
};

export const relatedCases = {
  "intelligent-invoice-processing": ["dynamic-shipment-workflows", "micro-frontend-communication"],
};

export const prototype = {
  id: "boxbay-ai", live: "https://boxbay-ai.axvrma.com", name: "BoxBay AI", category: "Independent prototype",
  tagline: "The right container. Already on top.",
  summary: "A 3D yard that predicts pickups and picks the slot.",
  note: "Simulated yard. Synthetic data and hypothetical moves.",
  contribution: "I prototyped placement and restacking decisions based on anticipated retrieval order and seasonal demand.",
  outcome: "The simulation compares retrieval efficiency under different placement rules. The demonstration was framed around Jebel Ali port. Results describe a model yard and hypothetical moves.",
};

/** The top of the résumé. Every figure is owner-supplied or counted from the site. */
export const resume = {
  headline: "I turn manual, messy work into software people rely on.",
  summary: "Senior engineer at home with the architecture, the interface and the room. I take products from a blank page to production across enterprise platforms, AI-assisted automation and design systems, and lead the people and deadlines along the way.",
  facts: [["8+ years", "Building software"], ["2.5 days to 4 hours", "Module onboarding, DP World"], ["12 live", "Projects of my own"]],
  products: ["atlas", "envision", "servio", "luminescent"],
};

export const skills = [
  ["Interface", ["Angular", "React", "TypeScript", "JavaScript", "Redux", "HTML", "CSS"]],
  ["Architecture", ["Micro-frontends", "Design systems", "Configuration-driven UI", "System design", "Web performance"]],
  ["Platform and AI", ["Node.js", "Python", "Docker", "AI/ML", "Developer experience"]],
];

export const articles = [
  {
    id: "enterprise-simplicity", status: "draft", title: "What building enterprise software taught me about simplicity",
    summary: "A note on making operational work easier by modeling the handoffs people already make.",
    paragraphs: [
      "On a shipment filing workflow, the useful starting point was to see how work moved from one person to the next. Some of that logic was buried in email. Mapping responsibilities and handoffs gave us something concrete to build around.",
      "We used roles and shipment configuration to determine the next task. That gave users a more direct path through the workflow. It also gave the engineering team a new responsibility: make each supported variation understandable and testable.",
      "I now look for the point where a user has had to remember something the software could reasonably know. That is often the most practical place to simplify a system.",
    ],
  },
  {
    id: "better-architecture-questions", status: "draft", title: "Why good architecture starts with asking better questions",
    summary: "On the questions that make boundaries between systems easier to maintain.",
    paragraphs: [
      "When a workflow spans several micro-frontends, a technical discussion can quickly turn into a choice about how to transport events. A more useful first conversation is about what each module needs to know and when that information stops being relevant.",
      "Those answers describe the agreement between the teams. They also make it easier to spot a dependency that exists only because a boundary was drawn in an awkward place.",
      "Before choosing a mechanism, I try to write the agreement with an example from the user’s actual workflow. If the example is hard to explain, there is probably a design decision we still owe ourselves.",
    ],
  },
  {
    id: "ai-real-world-logistics", status: "draft", title: "What happens when AI meets real-world logistics",
    summary: "What a personal container-stacking simulation taught me about evaluating placement decisions.",
    paragraphs: [
      "A stack can look efficient when a container arrives and become expensive when someone needs to retrieve it. That makes placement an interesting prediction problem: a local decision today changes the options available tomorrow.",
      "In a personal simulation, I explored whether expected pickup order and seasonal patterns could guide those decisions. Running the same demand through different placement policies helped me see which assumptions mattered.",
      "A simulation gives me a way to ask a better question about a real yard. Field constraints, forecast errors and equipment availability would all matter before anyone could assess operational value.",
    ],
  },
];

// Shown newest first. Same-year entries keep the order used here.
export const recognition = [
  { year: 2026, title: "Kudos Award", issuer: "DP World", achievement: 1, line: "Led invoice processing from scratch." },
  { year: 2026, title: "Finalist", issuer: "Paytm Hackathon", hackathon: "paytm-hackathon", image: "paytm-hackathon-photo" },
  { year: 2024, title: "First place", issuer: "Microsoft GitTogether", hackathon: "excuse-generator-3000" },
  { year: 2023, title: "Kudos Award", issuer: "DP World", achievement: 0, image: "dp-world-kudos-2023", line: "Module onboarding, 2.5 days to 4 hours." },
  { year: 2021, title: "Star Performer", issuer: "Airtel Africa", achievement: 2 },
  { year: 2020, title: "First place", issuer: "Major League Hacking", achievement: 3 },
  { year: 2018, title: "Developer recognition", issuer: "Google Assistant", achievement: 4, image: "google-assistant-2018" },
  { year: 2017, title: "Rank 544", issuer: "TCS CodeVita · Season 5", body: "Placed 544th in the fifth season of the CodeVita programming competition." },
].sort((a, b) => b.year - a.year);

export const testimonials = [
  { title: "Sample teammate", issuer: "Illustrative testimonial", body: "Abhishek helped us turn a messy workflow into something the whole team could discuss. A small prototype gave engineering and operations a chance to agree on the handoffs before we built them." },
  { title: "Sample collaborator", issuer: "Illustrative testimonial", body: "We could follow the decisions as the project evolved. The demo and the written context made it easy for everyone to contribute." },
];
