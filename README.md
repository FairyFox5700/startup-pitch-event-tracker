# 2027 Applications, Programmes & Speaking Opportunity Tracker

Interactive static tracker for European speaker CFPs, founder programmes, leadership fellowships, professional recognition, startup competitions and investor events.

## Features

- 49 researched opportunities: 32 open and 17 watchlist entries
- Search and filters for availability, type, theme and reachability
- Deadline and event-date sorting
- Saved opportunities, application stages and private browser notes
- CSV export of the current view
- Official source and direct application links
- Daily automated deadline report in a single GitHub issue
- Responsive, dependency-free HTML

## Deadline automation

The `Track application deadlines` workflow runs every day at 07:17 UTC and can also be started manually. It runs the test suite, classifies open opportunities as overdue, due within 30 days or missing a deadline, and creates or updates the `Automated deadline tracker` issue. It does not change event data automatically; expired entries remain visible for manual verification against their official sources.

## Run locally

Open `index.html` directly, or serve this folder with any static web server.

## Test

```bash
node --test tests/*.test.js
```

The tests validate catalog quality, deadline state, filtering, sorting, summary counts and required page controls.

## Data warning

Expanded and reviewed 26 December 2026. Organizer details can change. Every card includes a verification note and official source; reconfirm eligibility, costs and deadlines before applying.
