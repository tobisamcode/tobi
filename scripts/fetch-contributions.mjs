// Snapshot GitHub contribution calendars (2020 → this year) into
// src/data/contributions.json for the profile page's activity grid.
// Uses the `gh` CLI's login (or GITHUB_TOKEN). Run: pnpm contributions
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const USER = 'tobisamcode';
const FIRST_YEAR = 2020;
const LEVEL = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

const query = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

async function fetchYear(year) {
  const from = `${year}-01-01T00:00:00Z`;
  const to = `${year}-12-31T23:59:59Z`;
  let json;
  if (process.env.GITHUB_TOKEN) {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `bearer ${process.env.GITHUB_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, variables: { login: USER, from, to } }),
    });
    json = await res.json();
  } else {
    json = JSON.parse(
      execFileSync(
        'gh',
        [
          'api',
          'graphql',
          '-f',
          `query=${query}`,
          '-F',
          `login=${USER}`,
          '-F',
          `from=${from}`,
          '-F',
          `to=${to}`,
        ],
        {
          encoding: 'utf8',
        },
      ),
    );
  }
  const cal = json.data.user.contributionsCollection.contributionCalendar;
  return {
    total: cal.totalContributions,
    // Each week is Sunday → Saturday; [date, count, level 0–4].
    weeks: cal.weeks.map((w) =>
      w.contributionDays.map((d) => [d.date, d.contributionCount, LEVEL[d.contributionLevel] ?? 0]),
    ),
  };
}

const years = {};
for (let y = new Date().getFullYear(); y >= FIRST_YEAR; y--) {
  years[y] = await fetchYear(y);
  console.log(`${y}: ${years[y].total} contributions`);
}
writeFileSync(
  new URL('../src/data/contributions.json', import.meta.url),
  JSON.stringify({ user: USER, generatedAt: new Date().toISOString(), years }) + '\n',
);
console.log('Wrote src/data/contributions.json');
