# Caesar's Bay Run Club

Upcoming and past runs, with links to the club on Strava and Instagram.

**Open it: https://plempert.github.io/caesars-bay-run-club/**

## Add a run

Edit [`runs.json`](https://github.com/plempert/caesars-bay-run-club/edit/main/runs.json) and commit. The site updates in a minute or two.

```json
{
  "date": "2027-01-02",
  "title": "To the Bridge and Back",
  "meet": "9:00 AM",
  "run": "9:15 AM",
  "place": "Wendy's",
  "distance": "4+ miles",
  "pace": "social pace, 12 min/mile",
  "notes": "Optional extra line"
}
```

Separate runs with a comma. Only `date` (year-month-day) is required. Write times like `9:15 AM`. A `place` can also start with "inside" or "outside". Order doesn't matter: runs are sorted by date, and each moves to Past Runs an hour after it starts.

## Run locally

```bash
python3 -m http.server 4191 --bind 127.0.0.1
```

Plain HTML, CSS and JavaScript, with no build step. The home screen icons are PNG copies of `icons/icon.svg`.
