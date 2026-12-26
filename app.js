const PAST_SHOWN = 3;
const STRAVA = 'https://www.strava.com/clubs/2454789';

const $ = (id) => document.getElementById(id);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// A run counts as past one hour after it starts, in Brooklyn time.
const cutoff = new Date(Date.now() - 60 * 60 * 1000)
  .toLocaleString('sv-SE', { timeZone: 'America/New_York' }).slice(0, 16);

function startOf(run) {
  const [, hour, minute, half] = /^(\d+):(\d+) *([AP])M$/i.exec(run.run || run.meet || '') || [0, 11, 59, 'P'];
  const hour24 = (hour % 12) + (half.toUpperCase() === 'P' ? 12 : 0);
  return `${run.date} ${String(hour24).padStart(2, '0')}:${minute}`;
}

function details(run) {
  const date = el('time', '', new Date(`${run.date}T12:00:00Z`)
    .toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }));
  date.dateTime = run.date;
  const lines = [
    run.title,
    [run.meet && `Meet @ ${run.meet}`, run.run && `Run @ ${run.run}`].filter(Boolean).join(' · '),
    run.place && (/^(in|out)side /i.test(run.place) ? `Meet ${run.place}` : `Meet at ${run.place}`),
    [run.distance, run.pace].filter(Boolean).join(' · '),
    run.notes,
  ].filter(Boolean);
  return [date, ...lines.map((line) => el('span', '', line))];
}

function stravaLink(...contents) {
  const item = el('li');
  const link = el('a', 'run');
  link.href = STRAVA;
  link.append(...contents);
  item.append(link);
  return item;
}

function upcomingRun(run) {
  const arrow = el('span', 'arrow', '↗');
  arrow.setAttribute('aria-hidden', 'true');
  const item = stravaLink(...details(run), arrow);
  return run.break ? [el('li', 'break', run.break), item] : [item];
}

function pastRun(run) {
  const item = el('li', 'past-run');
  item.tabIndex = -1;
  item.append(...details(run));
  return item;
}

function show(runs) {
  const sorted = [...runs].sort((a, b) => startOf(a).localeCompare(startOf(b)));
  const upcoming = sorted.filter((run) => startOf(run) > cutoff);
  const past = sorted.filter((run) => startOf(run) <= cutoff).reverse();

  $('upcoming').replaceChildren(...(upcoming.length
    ? upcoming.flatMap(upcomingRun)
    : [stravaLink(el('span', 'open', 'See what’s next on Strava ↗'))]));

  $('past').replaceChildren(...past.slice(0, PAST_SHOWN).map(pastRun));
  $('past-note').textContent = past.length ? '' : 'Finished runs will show up here.';

  const rest = past.slice(PAST_SHOWN);
  const more = $('more');
  more.hidden = !rest.length;
  more.textContent = `Show ${rest.length} more`;
  more.onclick = () => {
    const items = rest.map(pastRun);
    $('past').append(...items);
    more.hidden = true;
    items[0].focus();
  };
}

try {
  const response = await fetch('runs.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error(`runs.json: ${response.status}`);
  show(await response.json());
} catch (error) {
  console.error(error);
  $('upcoming').replaceChildren(stravaLink(el('span', 'open', 'See the schedule on Strava ↗')));
  $('past-note').textContent = 'The runs didn’t load.';
}

navigator.serviceWorker?.register('sw.js');
