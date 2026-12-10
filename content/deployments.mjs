import { products } from "./products.mjs";
import { hackathonProjects } from "./hackathons.mjs";

// Public websites supplied by the owner on 10 December 2026. HTTP/TLS checks
// confirmed all twelve custom domains. These links do not imply hosted runtimes
// for desktop products or real-world validation for simulations.
const summaries = {
  atlas: "Design workflows. Understand every step.",
  vibes: "A private media experience, on your terms.",
  envision: "A browser studio for spatial experiments.",
  servio: "A calmer home for local development processes.",
  prism: "Branch planning and pull requests inside VS Code.",
  luminescent: "React components with a little more light.",
  auditbench: "Local Lighthouse audits and performance history.",
};

export const deployedProjects = [
  { id: "feature-os", name: "Feature OS", url: "https://feature-os.axvrma.com", kind: "Browser experiment", summary: "An offline-first feature-phone simulator with keypad controls.", playground: true },
  ...products.map((product) => ({
    id: product.id, name: product.name, url: product.website || product.live,
    kind: product.id === "luminescent" ? "Component library" : "Product website",
    summary: summaries[/** @type {keyof typeof summaries} */ (product.id)],
    playground: ["atlas", "luminescent", "auditbench"].includes(product.id),
  })),
  { id: "boxbay-ai", name: "BoxBay AI", url: "https://boxbay-ai.axvrma.com", kind: "Independent simulation", summary: "A Jebel Ali-inspired container-storage simulation.", playground: true },
  ...hackathonProjects.map((project) => ({
    id: project.id, name: project.name, url: project.live || "", kind: "Hackathon prototype",
    summary: project.description, playground: project.id === "excuse-generator-3000",
  })),
];
