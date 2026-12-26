const PAST_SHOWN = 3;
const STRAVA = 'https://www.strava.com/clubs/2454789';

const $ = (id) => document.getElementById(id);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// Run dates are Brooklyn dates, whatever time zone the phone is in.
const today = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date());

function dateElement(run, options) {
  const time = el('time', '', new Date(`${run.date}T12:00:00Z`)
    .toLocaleDateString('en-US', { timeZone: 'UTC', ...options }));
  time.dateTime = run.date;
  return time;
}

function upcomingRun(run) {
  const item = el('li');
  const link = el('a', 'run');
  link.href = STRAVA;
  link.append(el('strong', '', run.title));
  link.append(dateElement(run, { weekday: 'long', month: 'short', day: 'numeric' }));
  const times = [run.meet && `Meet @ ${run.meet}`, run.run && `Run @ ${run.run}`].filter(Boolean).join(' · ');
  if (times) link.append(el('span', '', times));
  if (run.place) link.append(el('span', '', `Meet at ${run.place}`));
  const effort = [run.distance, run.pace].filter(Boolean).join(' · ');
  if (effort) link.append(el('span', '', effort));
  if (run.notes) link.append(el('span', '', run.notes));
  link.append(el('span', 'open', 'Open in Strava'));
  item.append(link);
  return item;
}

function pastRun(run) {
  const item = el('li', 'past-run');
  item.tabIndex = -1;
  item.append(dateElement(run, { month: 'short', day: 'numeric', year: 'numeric' }), el('h3', '', run.title));
  const effort = [run.distance, run.pace].filter(Boolean).join(' · ');
  if (effort) item.append(el('p', '', effort));
  return item;
}

function show(runs) {
  const byDate = [...runs].sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = byDate.filter((run) => run.date >= today);
  const past = byDate.filter((run) => run.date < today).reverse();

  $('upcoming').replaceChildren(...upcoming.map(upcomingRun));
  $('upcoming-note').textContent = upcoming.length ? '' : 'The next run isn’t posted yet. Check Strava or Instagram for news.';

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
  const response = await fetch('runs.json');
  if (!response.ok) throw new Error(`runs.json: ${response.status}`);
  show(await response.json());
} catch (error) {
  console.error(error);
  $('upcoming-note').textContent = 'The runs didn’t load. Check Strava for the schedule.';
  $('past-note').textContent = '';
}

navigator.serviceWorker?.register('sw.js');
