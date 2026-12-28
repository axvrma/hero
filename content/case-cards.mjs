/**
 * One idea per card: [kind, headline, sentence]. Every card condenses the fuller
 * record in enterprise.mjs or products.mjs, so check a change against that record.
 * @type {Record<string, [kind: string, title: string, body: string][]>}
 */
export const caseCards = {
  "intelligent-invoice-processing": [
    ["Problem", "Invoices waited for people.", "Someone had to act before each invoice could move downstream."],
    ["My part", "I led it.", "And helped deliver the module under a strict deadline."],
    ["Approach", "Read it. Post it.", "OCR inference extracts the details. They post downstream in real time."],
    ["Decision", "Don’t stop at reading.", "Extraction alone would have left the handoff to operations."],
    ["Result", "Less typing. Faster invoices.", "The team shortened processing and reduced manual effort."],
  ],
  "dynamic-shipment-workflows": [
    ["Problem", "One checklist can’t fit every shipment.", "Configurations differ. So do the people doing the work."],
    ["My part", "I owned the frontend.", "I built the workflow application with a small engineering team."],
    ["Approach", "The shipment writes the plan.", "Tasks are generated and assigned by role, level and configuration."],
    ["Trade-off", "Flexibility has a price.", "Each supported variation is another scenario to reason about."],
    ["Result", "The system guides the filing.", "Operations spend less effort coordinating by hand."],
  ],
  "micro-frontend-communication": [
    ["Problem", "One task. Many frontends.", "A change in one module could matter in another."],
    ["My part", "I worked it out solo.", "I explored the approaches, then implemented the communication."],
    ["Constraint", "Together, but separate.", "Modules had to stay distinct and still feel like one flow."],
    ["Trade-off", "Share less.", "Shared knowledge helps coordination, but it also adds coupling."],
    ["Result", "Boundaries nobody notices.", "The workflow coordinates across its frontend modules."],
  ],
  "configuration-driven-ui": [
    ["Problem", "Every region needed its own form.", "A separate frontend for each would repeat the same work."],
    ["My part", "I built the portal.", "I also contributed to the dynamic form builder."],
    ["Approach", "Describe it. Don’t code it.", "Differences live in JSON. One form system renders them all."],
    ["Trade-off", "Common is cheap. Unusual isn’t.", "Rare behavior still needs deliberate support in the engine."],
    ["Result", "One app. Many regions.", "Teams got their own forms without their own frontends."],
  ],
  "bridging-design-and-engineering": [
    ["Problem", "Two teams. Two languages.", "Design files can’t show every engineering constraint."],
    ["My part", "I translated.", "I came from visual design, so I could speak to both sides."],
    ["Approach", "Ask what matters most.", "Agree which details carry the meaning before choosing a solution."],
    ["Result", "Decisions made together.", "Designers and engineers found a more collaborative way to build."],
    ["Lesson", "Know what they’re protecting.", "That is where technical empathy starts."],
  ],
  "life-calculator": [
    ["Question", "How much time has passed?", "I rarely stopped to think about it. So I built an app."],
    ["My part", "Just me and Android.", "A solo project, with the calculation at its center."],
    ["Turning point", "I demoed it in my interview.", "Nurtr’s COO saw it and hired me."],
    ["Lesson", "Small and useful wins.", "Building something makes your thinking visible."],
  ],
  atlas: [
    ["Problem", "Diagrams don’t run.", "They show intent, not what happens to the data."],
    ["Idea", "Draw it, then run it.", "The same graph is designed, executed and debugged."],
    ["Decision", "The engine doesn’t know React.", "It depends on typed contracts, not on the interface."],
    ["Trade-off", "No loops allowed.", "Single-path graphs and virtual time keep every run understandable."],
    ["Limits", "It stays in your browser.", "No syncing or collaboration. External requests and AI are simulated."],
  ],
  vibes: [
    ["Problem", "Your videos. Their platform.", "A personal collection shouldn’t need a social network."],
    ["Idea", "Swipe your own library.", "A Flutter player, an Angular dashboard and your own server."],
    ["Decision", "Keep it easy to host.", "SQLite, one media volume and Docker Compose."],
    ["Trade-off", "Three apps, three lives.", "Player, API and dashboard each run and deploy differently."],
    ["Limits", "The website is a sample.", "It isn’t connected to a private media server."],
  ],
  envision: [
    ["Problem", "3D starts with permissions.", "Spatial experiences often ask for your camera first."],
    ["Idea", "Try “gold rocket.”", "It appears in a studio that needs no camera."],
    ["Decision", "Two doors, one library.", "The studio and AR share the same models."],
    ["Trade-off", "Known words only.", "Commands pick from predefined models. They don’t generate new ones."],
    ["Limits", "AR needs the right device.", "Studio work lasts as long as the tab does."],
  ],
  servio: [
    ["Problem", "Too many terminals.", "It’s hard to see what is running and what just restarted."],
    ["Idea", "One window for every process.", "Start, stop, search and read output in one place."],
    ["Decision", "Restart means stop first.", "It waits for the process to end, then for your delay."],
    ["Trade-off", "Stopping is the hard part.", "Cancelling and cleaning up must be predictable."],
    ["Limits", "Local by design.", "Servio is a desktop app, not a cloud control plane."],
  ],
  prism: [
    ["Problem", "A plan isn’t proof.", "Branch plans and real Git state live in different tools."],
    ["Idea", "Draw your branches in VS Code.", "Every connection shows the evidence behind it."],
    ["Decision", "Secrets stay out of sight.", "Tokens live in VS Code’s SecretStorage, never in the web view."],
    ["Trade-off", "“Not sure” is an answer.", "Missing data shows as inconclusive, never as success."],
    ["Limits", "It looks. It doesn’t touch.", "Branch Flow never merges, pushes or rebases remote branches."],
  ],
  luminescent: [
    ["Problem", "Pretty isn’t enough.", "Components need predictable APIs, focus behavior and themes."],
    ["Idea", "One provider sets the mood.", "Theme, accent, glow and motion in a single place."],
    ["Decision", "Your styles stay yours.", "Scoped variables and no global reset. Tailwind isn’t required."],
    ["Proof", "Tested where it’s used.", "The packed library is installed into React 18 and 19 apps."],
  ],
  auditbench: [
    ["Problem", "A score hides the story.", "One number can’t tell you what changed."],
    ["Idea", "Real Lighthouse. Real history.", "Audit many sites, then compare each run with the last."],
    ["Decision", "One audit at a time.", "A sequential queue, with every result kept in SQLite."],
    ["Trade-off", "Failures stay visible.", "Interrupted audits are recorded, not quietly dropped."],
  ],
};
