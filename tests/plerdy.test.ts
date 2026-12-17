// Unit tests (npm test): the Plerdy settings and cookie names (utils/plerdy.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { isPlerdyCookieName, parsePlerdyConfig } from "../utils/plerdy.ts";

const HASH = "3bb4295014f025290f0bfa73edb267a7";

test("both numbers of the snippet turn Plerdy on", () => {
    assert.deepEqual(parsePlerdyConfig({ suid: "83575", hash: HASH }), { suid: 83575, hash: HASH });
    assert.deepEqual(parsePlerdyConfig({ suid: 83575, hash: ` ${HASH.toUpperCase()} ` }), { suid: 83575, hash: HASH });
});

test("an empty, half-filled or wrong environment keeps Plerdy off", () => {
    assert.equal(parsePlerdyConfig(undefined), null);
    assert.equal(parsePlerdyConfig({ suid: "", hash: "" }), null);
    assert.equal(parsePlerdyConfig({ suid: "83575", hash: "" }), null);
    assert.equal(parsePlerdyConfig({ suid: "", hash: HASH }), null);
    assert.equal(parsePlerdyConfig({ suid: "0", hash: HASH }), null);
    assert.equal(parsePlerdyConfig({ suid: "-5", hash: HASH }), null);
    assert.equal(parsePlerdyConfig({ suid: "83575.5", hash: HASH }), null);
    assert.equal(parsePlerdyConfig({ suid: "abc", hash: HASH }), null);
    assert.equal(parsePlerdyConfig({ suid: "83575", hash: HASH.slice(1) }), null);
    assert.equal(parsePlerdyConfig({ suid: "83575", hash: "z".repeat(32) }), null);
});

test("only cookies with Plerdy in the name are removed when consent is withdrawn", () => {
    assert.equal(isPlerdyCookieName("_plerdy_visit"), true);
    assert.equal(isPlerdyCookieName("PLERDY-id"), true);
    assert.equal(isPlerdyCookieName("_ga"), false);
    assert.equal(isPlerdyCookieName("chebotaru-cookie-consent"), false);
});

test("the marker in the page head holds the snippet but is never run", async () => {
    const { plerdySnippet, PLERDY_SCRIPT } = await import("../utils/plerdy.ts");
    const text = plerdySnippet({ suid: 83575, hash: HASH });
    assert.ok(text.includes(`w._site_hash_code="${HASH}"`));
    assert.ok(text.includes("w._suid=83575;"));
    assert.ok(text.includes(PLERDY_SCRIPT));
    assert.ok(!text.includes("</script"), "the text must not be able to close its own tag");
});
