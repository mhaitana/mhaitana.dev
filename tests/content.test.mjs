import assert from "node:assert/strict";
import test from "node:test";
import { buildCareerTimeline, experiences, getExperiences, profile, selectedImpact, skillCategories } from "../lib/data.ts";

const now = new Date("2026-09-05T00:00:00Z");

test("every career role has unique, valid source dates and renderable evidence", () => {
  assert.equal(new Set(experiences.map((experience) => experience.id)).size, experiences.length);
  for (const experience of experiences) {
    assert.match(experience.startDate, /^\d{4}-(0[1-9]|1[0-2])$/);
    if (experience.endDate !== null) {
      assert.match(experience.endDate, /^\d{4}-(0[1-9]|1[0-2])$/);
      assert.ok(experience.endDate >= experience.startDate, experience.id);
    }
    assert.ok(experience.title && experience.company && experience.summary, experience.id);
    assert.ok(experience.achievements.length > 0, experience.id);
  }
});

test("roles run from the newest start date to the oldest", () => {
  const starts = experiences.map((experience) => experience.startDate);
  assert.deepEqual(starts, [...starts].sort().reverse());
});

test("the core stack only names technologies used in a listed role", () => {
  const used = new Set(experiences.flatMap((experience) => experience.technologies));
  for (const technology of profile.stack) assert.ok(used.has(technology), technology);
});

test("the timeline places roles on one axis that ends with the current month", () => {
  const roles = [
    { id: "now", type: "Full-time", startDate: "2026-01", endDate: null },
    { id: "year", type: "Casual", startDate: "2025-01", endDate: "2025-12" },
    { id: "early", type: "Reserves", startDate: "2007-10", endDate: null },
  ];
  // January 2025 to December 2026 is 24 months, so one year is half the axis.
  const { spans, years, yearWidth } = buildCareerTimeline(roles, "2025-01", new Date("2026-12-25T00:00:00Z"));
  assert.equal(yearWidth, 50);
  assert.deepEqual(years, [{ year: 2025, offset: 0 }, { year: 2026, offset: 50 }]);
  assert.deepEqual(spans, [
    { id: "now", offset: 50, width: 50, clipped: false, current: true, fullTime: true },
    { id: "year", offset: 0, width: 50, clipped: false, current: false, fullTime: false },
    { id: "early", offset: 0, width: 100, clipped: true, current: true, fullTime: false },
  ]);
});

test("every real role fits on the timeline", () => {
  for (const { id, offset, width } of buildCareerTimeline(experiences, undefined, now).spans) {
    assert.ok(offset >= 0 && width > 0 && offset + width <= 100.0001, id);
  }
});

test("selected impact points to existing roles and achievement evidence", () => {
  assert.equal(new Set(selectedImpact.map((impact) => impact.id)).size, selectedImpact.length);
  for (const impact of selectedImpact) {
    const role = experiences.find((experience) => experience.id === impact.experienceId);
    assert.ok(role, `Unknown role for ${impact.id}`);
    assert.ok(impact.achievementIndexes.length > 0);
    for (const index of impact.achievementIndexes) {
      assert.ok(Number.isInteger(index) && index >= 0 && index < role.achievements.length, impact.id);
    }
    for (const field of ["title", "problem", "role", "system", "outcome"]) assert.ok(impact[field].trim(), `${impact.id}.${field}`);
  }
});

test("career factory returns plain values and computes present roles per render", () => {
  const current = getExperiences(now);
  const later = getExperiences(new Date("2026-10-01T00:00:00Z"));
  assert.equal(current.find((role) => role.id === "costar").duration, "1 year 2 months");
  assert.equal(later.find((role) => role.id === "costar").duration, "1 year 3 months");
  assert.equal(current.find((role) => role.id === "domain").duration, later.find((role) => role.id === "domain").duration);
  for (const experience of current) {
    assert.equal(Object.getPrototypeOf(experience), Object.prototype);
    assert.ok(Object.values(Object.getOwnPropertyDescriptors(experience)).every((descriptor) => !descriptor.get && !descriptor.set));
  }
  assert.deepEqual(JSON.parse(JSON.stringify(current)), current);
});

test("skills have usage context instead of arbitrary scores", () => {
  for (const category of skillCategories) {
    assert.ok(category.name && category.context);
    assert.ok(category.skills.length > 0);
    assert.ok(category.skills.every((skill) => skill.name && !("proficiency" in skill)));
  }
});
