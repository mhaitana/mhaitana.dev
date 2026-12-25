import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  getSnapshotStatus, mergeActivity, selectFeaturedRepos, summariseActivity, summariseContributions, summariseLanguages,
  summarisePrivateActivity, technologyName,
} from "../lib/github-worklog.ts";
import { readGitHubSnapshot } from "../lib/github-snapshot.ts";

// Sample data, so these tests don't change with each weekly sync. The saved data
// itself is checked by the last test in this file.
const savedAt = "2026-07-11T11:53:04.313Z";
const repo = (id, name, fork = false, pushed_at = "2026-07-01T00:00:00Z") => ({
  id, name, fork, pushed_at, full_name: `mhaitana/${name}`, html_url: `https://github.com/mhaitana/${name}`,
  private: false, description: null, language: "TypeScript",
});
const snapshot = {
  fetched_at: savedAt,
  username: "mhaitana",
  authenticated: true,
  profile: { login: "mhaitana", html_url: "https://github.com/mhaitana" },
  repos: [
    repo(1, "sample-fork", true, "2026-07-11T00:00:00Z"), repo(2, "docker-llm-stack"),
    repo(3, "agentlens"), repo(4, "agent-usage"),
  ],
  events: [{
    id: "1", type: "PushEvent", public: true, created_at: "2026-07-11T08:00:00Z", payload: {},
    repo: { id: 3, name: "mhaitana/agentlens", url: "https://api.github.com/repos/mhaitana/agentlens" },
  }],
  languageStats: [{ name: "TypeScript", bytes: 100, percentage: 100 }],
  contributionCalendar: { totalContributions: 3, weeks: [{ contributionDays: [{ date: "2026-07-11", contributionCount: 3, color: "" }] }] },
};

test("snapshot freshness distinguishes old, missing and current data without inventing a sync date", () => {
  const now = new Date("2026-09-05T00:00:00Z");
  assert.equal(getSnapshotStatus("2026-09-04T00:00:00Z", now), "current");
  assert.equal(getSnapshotStatus("2026-07-11T11:53:04Z", now), "stale");
  assert.equal(getSnapshotStatus("", now), "unavailable");
  assert.equal(getSnapshotStatus("not-a-date", now), "unavailable");
});

test("selected work prefers curated original projects over a recently updated fork", () => {
  const sorted = selectFeaturedRepos([...snapshot.repos].reverse());
  assert.deepEqual(sorted.slice(0, 3).map((repo) => repo.name), ["agentlens", "agent-usage", "docker-llm-stack"]);
  assert.equal(sorted.some((repo) => repo.fork), false);
  assert.equal(selectFeaturedRepos([{ ...snapshot.repos[0], private: true }]).length, 0);
});

test("activity groups repeated public events by repository, type and day without claiming commit counts", () => {
  const base = snapshot.events[0];
  const groups = summariseActivity([
    { ...base, id: "1", created_at: "2026-07-11T08:00:00Z" },
    { ...base, id: "2", created_at: "2026-07-11T10:00:00Z" },
    { ...base, id: "3", created_at: "2026-07-10T10:00:00Z" },
    { ...base, id: "4", public: false, repo: { ...base.repo, name: "owner/private-project" } },
  ]);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].count, 2);
  assert.equal(groups[0].date, "2026-07-11");
  assert.equal(groups[1].count, 1);
  assert.equal(JSON.stringify(groups).includes("private-project"), false);
});

test("private work becomes one unnamed row a day, listed after public work from the same day", () => {
  const days = summarisePrivateActivity([
    { date: "2026-07-10", type: "PushEvent", count: 2 },
    { date: "2026-07-11", type: "PushEvent", count: 5 },
    { date: "2026-07-11", type: "PullRequestEvent", count: 1 },
    { date: "2026-07-11", type: "PullRequestReviewEvent", count: 2 },
    { date: "2026-07-11", type: "CreateEvent", count: 4 },
  ]);
  assert.deepEqual(days, [
    { date: "2026-07-11", pushes: 5, pullRequests: 3, other: 4 },
    { date: "2026-07-10", pushes: 2, pullRequests: 0, other: 0 },
  ]);
  const merged = mergeActivity(summariseActivity(snapshot.events), days);
  assert.deepEqual(merged.map((row) => [row.date, "repo" in row]), [["2026-07-11", true], ["2026-07-11", false], ["2026-07-10", false]]);
  assert.deepEqual(summarisePrivateActivity([]), []);
});

test("monthly summary correctly separates year boundaries and counts active days", () => {
  const rows = summariseContributions({ totalContributions: 10, weeks: [{ contributionDays: [
    { date: "2025-12-31", contributionCount: 3, color: "" },
    { date: "2026-01-01", contributionCount: 7, color: "" },
    { date: "2026-01-02", contributionCount: 0, color: "" },
  ] }] });
  assert.deepEqual(rows, [
    { month: "2025-12", contributions: 3, activeDays: 1, recordedDays: 1 },
    { month: "2026-01", contributions: 7, activeDays: 1, recordedDays: 2 },
  ]);
  assert.deepEqual(summariseContributions({ totalContributions: 0, weeks: [] }), []);
});

test("languages under one per cent fold into Other so the bars still total 100", () => {
  assert.deepEqual(
    summariseLanguages([{ name: "Python", percentage: 60 }, { name: "Rust", percentage: 38.5 }, { name: "Shell", percentage: 0.9 }, { name: "CSS", percentage: 0.6 }]),
    [{ name: "Python", percentage: 60 }, { name: "Rust", percentage: 38.5 }, { name: "Other", percentage: 1.5 }],
  );
  assert.deepEqual(summariseLanguages([{ name: "Python", percentage: 100 }]), [{ name: "Python", percentage: 100 }]);
  assert.deepEqual(summariseLanguages([]), []);
});

test("package-style technology names are shown the way people write them", () => {
  assert.equal(technologyName({ name: "Nextjs", normalisedName: "nextjs" }), "Next.js");
  assert.equal(technologyName({ name: "React", normalisedName: "react" }), "React");
});

test("missing, corrupt and malformed snapshots retain a useful profile and honest empty state", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "worklog-test-"));
  const file = path.join(directory, "snapshot.json");
  try {
    for (const content of [null, "{broken", "{}", JSON.stringify({ ...snapshot, repos: null })]) {
      if (content !== null) fs.writeFileSync(file, content);
      const data = readGitHubSnapshot(file, "mhaitana");
      assert.equal(data.profile.html_url, "https://github.com/mhaitana");
      assert.equal(data.fetched_at, "");
      assert.deepEqual(data.repos, []);
      assert.equal(getSnapshotStatus(data.fetched_at), "unavailable");
    }
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("a saved snapshot stays available offline and strips explicitly private entries", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "worklog-test-"));
  const file = path.join(directory, "snapshot.json");
  try {
    fs.writeFileSync(file, JSON.stringify({ ...snapshot,
      repos: [...snapshot.repos, { ...snapshot.repos[0], id: 999, private: true, name: "private-name", full_name: "owner/private-name" }],
      events: [...snapshot.events, { ...snapshot.events[0], public: false, repo: { ...snapshot.events[0].repo, id: 999, name: "owner/private-name" } }],
      privateActivity: [{ date: "2026-07-11", type: "PushEvent", count: 3, repo: "owner/private-name" }, { date: "private-name", type: "PushEvent", count: 1 }, null],
    }));
    const data = readGitHubSnapshot(file, "mhaitana");
    assert.equal(data.fetched_at, savedAt);
    assert.deepEqual(data.privateActivity, [{ date: "2026-07-11", type: "PushEvent", count: 3 }]);
    assert.equal(data.repos.length, snapshot.repos.length);
    assert.equal(data.events.length, snapshot.events.length);
    assert.equal(JSON.stringify(data).includes("private-name"), false);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("a successful empty sync is distinct from an unreadable snapshot", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "worklog-test-"));
  const file = path.join(directory, "snapshot.json");
  try {
    fs.writeFileSync(file, JSON.stringify({ ...snapshot, repos: [], events: [], languageStats: [], contributionCalendar: null }));
    const data = readGitHubSnapshot(file, "mhaitana");
    assert.equal(data.fetched_at, savedAt);
    assert.deepEqual(data.repos, []);
    assert.deepEqual(data.events, []);
    assert.equal(data.contributionCalendar, null);
    assert.equal(getSnapshotStatus(data.fetched_at, new Date("2026-07-12")), "current");
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("an explicitly private repository also suppresses contradictory public activity for that name", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "worklog-test-"));
  const file = path.join(directory, "snapshot.json");
  try {
    fs.writeFileSync(file, JSON.stringify({ ...snapshot,
      repos: [...snapshot.repos, { ...snapshot.repos[0], id: 999, private: true, name: "private-name", full_name: "owner/private-name" }],
      events: [...snapshot.events, { ...snapshot.events[0], id: "private-event", public: true, repo: { id: 999, name: "owner/private-name", url: "https://api.github.com/repos/owner/private-name" } }],
    }));
    const data = readGitHubSnapshot(file, "mhaitana");
    assert.equal(data.repos.length, snapshot.repos.length);
    assert.equal(data.events.length, snapshot.events.length);
    assert.equal(JSON.stringify(data).includes("private-name"), false);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("a malformed optional calendar leaves the valid public projects available", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "worklog-test-"));
  const file = path.join(directory, "snapshot.json");
  try {
    fs.writeFileSync(file, JSON.stringify({ ...snapshot, contributionCalendar: { totalContributions: 10, weeks: [null] } }));
    const data = readGitHubSnapshot(file, "mhaitana");
    assert.equal(data.repos.length, snapshot.repos.length);
    assert.equal(data.fetched_at, snapshot.fetched_at);
    assert.equal(data.contributionCalendar, null);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

// The weekly sync runs this before it commits, so it must hold for any valid data.
test("the saved GitHub data is complete and holds nothing private", () => {
  const file = new URL("../lib/github-data.json", import.meta.url);
  const saved = JSON.parse(fs.readFileSync(file, "utf8"));
  const data = readGitHubSnapshot(file, "mhaitana");
  assert.equal(data.fetched_at, saved.fetched_at);
  assert.equal(saved.repos.some((repo) => repo.private), false);
  assert.equal(saved.repos.every((repo) => repo.full_name.startsWith("mhaitana/")), true);
  assert.equal(saved.events.some((event) => event.public !== true), false);
  for (const row of saved.privateActivity ?? []) {
    assert.deepEqual(Object.keys(row), ["date", "type", "count"]);
    assert.match(row.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(row.type, /^[A-Za-z]+Event$/);
    assert.ok(Number.isInteger(row.count) && row.count > 0);
  }
  assert.ok(data.repos.length > 0, "No public repositories were saved");
  assert.equal(data.repos.length, saved.repos.length);
  assert.ok(data.contributionCalendar, "The contribution calendar is missing or malformed");
  const months = summariseContributions(data.contributionCalendar);
  assert.ok(months.length >= 12, `Only ${months.length} months were saved`);
  assert.equal(months.reduce((total, month) => total + month.contributions, 0), data.contributionCalendar.totalContributions);
  const total = summariseLanguages(data.languageStats).reduce((sum, language) => sum + language.percentage, 0);
  assert.ok(Math.abs(total - 100) < 0.2, `Languages add up to ${total}%`);
});
