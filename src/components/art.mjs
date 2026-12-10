import { escape as e } from "../../scripts/lib/content.mjs";
import { projectImage } from "./ui.mjs";

function example(label, title, rows) {
  return `<div class="example-window" aria-hidden="true"><div class="example-chrome"><i></i><i></i><i></i><span>${e(label)}</span></div>
  <div class="example-body"><strong>${e(title)}</strong>${rows.map(([name, detail]) => `<div><span>${e(name)}</span><span>${e(detail)}</span></div>`).join("")}</div></div>`;
}

export function caseArt(kind, content) {
  switch (kind) {
    case "invoice": return example("Workflow illustration", "Invoice processing", [["01 · Invoice received", "Complete"], ["02 · Data extraction", "Complete"], ["03 · Review", "In progress"], ["04 · Downstream posting", "Queued"]]);
    case "nurtr": return example("Product illustration", "Progressive web app", [["Course discovery", "Frontend"], ["Learning experience", "PWA"], ["Customer operations", "CRM"]]);
    case "boxbay": return `<div class="container-demo" aria-hidden="true"><span>BoxBay AI · Prototype</span><div class="container-rows">${"<i></i>".repeat(28)}</div><span>Simulated yard · Placement and retrieval</span></div>`;
    case "hackathons": return projectImage(content.hackathons.find(({ id }) => id === "paytm-hackathon").preview);
  }
  return "";
}
