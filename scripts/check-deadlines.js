'use strict';

const events = require('../events');

const DAY_MS = 86_400_000;

function dayDifference(deadline, today) {
  const end = Date.parse(`${deadline}T00:00:00Z`);
  const start = Date.parse(`${today}T00:00:00Z`);
  return Math.round((end - start) / DAY_MS);
}

function classifyDeadlines(items, today, windowDays = 30) {
  const result = { overdue: [], dueSoon: [], later: [], undated: [] };
  for (const event of items.filter(item => item.status === 'Open')) {
    if (!event.deadline) {
      result.undated.push(event);
      continue;
    }
    const daysLeft = dayDifference(event.deadline, today);
    const entry = { ...event, daysLeft };
    if (daysLeft < 0) result.overdue.push(entry);
    else if (daysLeft <= windowDays) result.dueSoon.push(entry);
    else result.later.push(entry);
  }
  const byDeadline = (a, b) => a.deadline.localeCompare(b.deadline) || a.name.localeCompare(b.name);
  result.overdue.sort(byDeadline);
  result.dueSoon.sort(byDeadline);
  result.later.sort(byDeadline);
  result.undated.sort((a, b) => a.name.localeCompare(b.name));
  return result;
}

function eventLine(event) {
  if (!event.deadline) return `- [${event.name}](${event.official_url}) — deadline not published`;
  const timing = event.daysLeft === 0 ? 'closes today' : event.daysLeft === 1 ? '1 day left' : event.daysLeft === -1 ? '1 day overdue' : event.daysLeft > 1 ? `${event.daysLeft} days left` : `${Math.abs(event.daysLeft)} days overdue`;
  return `- [${event.name}](${event.official_url}) — **${event.deadline}** (${timing})`;
}

function renderSection(title, items, emptyText) {
  return `## ${title}\n\n${items.length ? items.map(eventLine).join('\n') : emptyText}`;
}

function renderMarkdown(report, today, windowDays = 30) {
  const parts = [
    '# Deadline tracker',
    `**${report.overdue.length} overdue · ${report.dueSoon.length} due within ${windowDays} days · ${report.undated.length} open without a deadline**`,
    renderSection('Overdue but still marked open', report.overdue, 'None.'),
    renderSection(`Due within ${windowDays} days`, report.dueSoon, 'None.'),
    renderSection('Open without a published deadline', report.undated, 'None.'),
    '<!-- deadline-tracker -->',
    `_Generated automatically for ${today}. The workflow updates this issue daily; confirm details on each official source before applying._`
  ];
  return `${parts.join('\n\n')}\n`;
}

function cliArguments(argv) {
  const valueAfter = flag => {
    const index = argv.indexOf(flag);
    return index >= 0 ? argv[index + 1] : undefined;
  };
  return {
    today: valueAfter('--today') || new Date().toISOString().slice(0, 10),
    windowDays: Number(valueAfter('--window') || 30)
  };
}

if (require.main === module) {
  const { today, windowDays } = cliArguments(process.argv.slice(2));
  process.stdout.write(renderMarkdown(classifyDeadlines(events, today, windowDays), today, windowDays));
}

module.exports = { classifyDeadlines, renderMarkdown };
