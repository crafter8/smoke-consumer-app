import assert from "node:assert/strict";
import process from "node:process";
import { createCrafter8Client, createPublicHttpTransport } from "@crafter8/sdk";

const baseUrl = String(process.env.CRAFTER8_API_BASE_URL || "").trim();
const expectedSlug = String(process.env.EXPECTED_DATAPACK_SLUG || "").trim();
const expectedPackageName = String(process.env.EXPECTED_DATAPACK_PACKAGE || "").trim();
const expectedContentKey = String(process.env.EXPECTED_CONTENT_KEY || "items").trim();

if (!baseUrl || !expectedSlug || !expectedPackageName) {
  throw new Error("CRAFTER8_API_BASE_URL, EXPECTED_DATAPACK_SLUG, and EXPECTED_DATAPACK_PACKAGE are required.");
}

const client = createCrafter8Client({
  transport: createPublicHttpTransport({ baseUrl })
});

async function sleep(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForDatapack(timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const datapacks = await client.datapacks.list();
    const match = datapacks.find((entry) => String(entry?.slug || "") === expectedSlug);
    if (match) {
      return { datapacks, match };
    }
    await sleep(1000);
  }
  throw new Error(`Timed out waiting for datapack ${expectedSlug}`);
}

const { datapacks, match } = await waitForDatapack();
assert.equal(match.packageName, expectedPackageName);

const manifest = await client.datapacks.getManifest(expectedSlug);
assert.equal(manifest.datapack?.slug, expectedSlug);
assert.equal(manifest.datapack?.packageName, expectedPackageName);
assert.equal(manifest.manifest?.slug, expectedSlug);
assert.equal(manifest.manifest?.packageName, expectedPackageName);

const contents = await client.datapacks.listContents(expectedSlug);
assert.ok(Array.isArray(contents.contents));
assert.ok(contents.contents.some((entry) => entry.key === expectedContentKey));

const resolved = await client.datapacks.resolveContent(expectedSlug, expectedContentKey);
assert.equal(resolved.sourceKind, "published");
assert.equal(resolved.datapack?.slug, expectedSlug);
assert.match(resolved.url, /external-sdk-smoke-datapack\/0\.1\.0\/items\.json$/);

const payload = await client.datapacks.readContent(expectedSlug, expectedContentKey);
assert.ok(Array.isArray(payload));
assert.equal(payload[0].id, "smoke-item-1");

console.log(JSON.stringify({
  ok: true,
  datapackCount: datapacks.length,
  slug: expectedSlug,
  resolvedUrl: resolved.url,
  firstItemId: payload[0].id
}, null, 2));
