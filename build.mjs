// Fills the page with the GitHub contributions of the day: GITHUB_TOKEN=... node build.mjs
import { cp, readFile, writeFile } from 'node:fs/promises';

const query = '{ user(login: "encarv") { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { contributionLevel } } } } } }';
const res = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}` }, body: JSON.stringify({ query }) });
const cal = (await res.json()).data?.user?.contributionsCollection.contributionCalendar;
// Stops here rather than publishing a page with no score: the last good page stays online.
if (!cal) throw new Error(`GitHub gave no contributions (${res.status})`);

const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
const graph = cal.weeks.map((w) => `<div>${w.contributionDays.map((d) => `<i class="l${levels.indexOf(d.contributionLevel)}"></i>`).join('')}</div>`).join('');
await cp('src', 'dist', { recursive: true });
const page = await readFile('src/index.html', 'utf8');
await writeFile('dist/index.html', page.replace('{{total}}', cal.totalContributions.toLocaleString('en-US')).replace('{{graph}}', graph));
console.log(`${cal.totalContributions} contributions`);
