import test from "node:test";
import assert from "node:assert/strict";

// The browser sends an ISO UTC instant. For an IST wall-clock time of
// 2026-12-07 21:02, the matching instant is 2026-12-07T15:32:00.000Z.
test("IST local date-time maps to the correct UTC instant", () => {
    const utc = new Date("2026-12-07T21:02:00+05:30").toISOString();
    assert.equal(utc, "2026-12-07T15:32:00.000Z");
});

test("UTC instant maps back to the same IST wall-clock time", () => {
    const local = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).format(new Date("2026-12-07T15:32:00.000Z"));
    assert.equal(local, "07/12/2026, 21:02");
});

test("API timestamp format includes explicit timezone", () => {
    const zoned = value => typeof value === "string" && /(Z|[+-]\d{2}:?\\d{2})$/i.test(value) && Number.isFinite(Date.parse(value));
    assert.equal(zoned("2026-12-07T15:32:00.000Z"), true);
    assert.equal(zoned("2026-12-07T21:02"), false);
});
