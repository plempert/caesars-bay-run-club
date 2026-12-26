const PAST_SHOWN = 3;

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
  const item = el('li', 'run');
  item.append(el('h3', '', run.title));

  const facts = el('div', 'facts');
  const day = el('p');
  day.append(dateElement(run, { weekday: 'long' }), dateElement(run, { month: 'short', day: 'numeric' }));
  facts.append(day);
  if (run.meet || run.run) {
    const times = el('p');
    if (run.meet) times.append(el('span', '', `Meet @ ${run.meet}`));
    if (run.run) times.append(el('span', '', `Run @ ${run.run}`));
    facts.append(times);
  }
  if (run.place) facts.append(el('p', '', `Meet at ${run.place}`));
  item.append(facts);

  const effort = [run.distance, run.pace].filter(Boolean).join(' · ');
  if (effort) item.append(el('p', 'effort', effort));
  if (run.notes) item.append(el('p', 'notes', run.notes));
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

if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) $('install').hidden = true;
navigator.serviceWorker?.register('sw.js');
