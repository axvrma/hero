import { test } from "node:test";
import assert from "node:assert/strict";
import { deployedProjects } from "../content/deployments.mjs";
import { products } from "../content/products.mjs";
import { hackathonProjects } from "../content/hackathons.mjs";
import { safeUrl } from "../scripts/lib/content.mjs";

test("the owner's twelve deployed projects use unique public custom domains and preserve app downloads", () => {
  assert.equal(deployedProjects.length, 12);
  assert.equal(new Set(deployedProjects.map(({ id }) => id)).size, 12);
  assert.equal(new Set(deployedProjects.map(({ url }) => url)).size, 12);
  for (const project of deployedProjects) {
    assert.ok(safeUrl(project.url), project.id);
    assert.ok(new URL(project.url).hostname.endsWith(".axvrma.com"), project.id);
    assert.ok(project.summary && project.kind, project.id);
  }
  for (const project of [...products, ...hackathonProjects]) {
    const deployment = deployedProjects.find(({ id }) => id === project.id);
    assert.equal(deployment?.url, project.website || project.live, project.id);
  }
  assert.equal(deployedProjects.find(({ id }) => id === "feature-os").url, "https://feature-os.axvrma.com");
  assert.equal(deployedProjects.find(({ id }) => id === "boxbay-ai").kind, "Independent simulation");
  assert.equal(products.find(({ id }) => id === "auditbench").live, "https://github.com/axvrma/auditbench/releases/latest");
});
