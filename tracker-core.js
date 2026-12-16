(function(root, factory){
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.PitchTrackerCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function(){
  'use strict';

  function text(event){
    return [event.name,event.organizer,event.category,event.location,event.eligibility,event.benefit,event.why,event.verification]
      .concat(event.theme || []).join(' ').toLowerCase();
  }

  function filterEvents(events, filters){
    filters = filters || {};
    const terms = String(filters.q || '').toLowerCase().split(/\s+/).filter(Boolean);
    return events.filter(event => {
      if (filters.status && event.status !== filters.status) return false;
      if (filters.category && event.category !== filters.category) return false;
      if (filters.reachability && event.reachability !== filters.reachability) return false;
      if (filters.theme && !(event.theme || []).includes(filters.theme)) return false;
      const haystack = text(event);
      return terms.every(term => haystack.includes(term));
    });
  }

  function deadlineValue(event){
    if (!event.deadline) return Number.POSITIVE_INFINITY;
    const value = Date.parse(event.deadline + 'T00:00:00Z');
    return Number.isFinite(value) ? value : Number.POSITIVE_INFINITY;
  }

  function sortEvents(events, mode){
    const copy = events.slice();
    if (mode === 'name') return copy.sort((a,b) => a.name.localeCompare(b.name));
    if (mode === 'event') return copy.sort((a,b) => Date.parse(a.event_start || '9999-12-31') - Date.parse(b.event_start || '9999-12-31') || a.name.localeCompare(b.name));
    if (mode === 'reachability') {
      const rank = {High:0,Medium:1,Stretch:2,Watch:3};
      return copy.sort((a,b) => (rank[a.reachability] ?? 9) - (rank[b.reachability] ?? 9) || deadlineValue(a)-deadlineValue(b));
    }
    return copy.sort((a,b) => deadlineValue(a)-deadlineValue(b) || a.name.localeCompare(b.name));
  }

  function daysUntil(deadline, today){
    if (!deadline) return null;
    const a = Date.parse(deadline + 'T00:00:00Z');
    const b = Date.parse(today + 'T00:00:00Z');
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    return Math.round((a-b)/86400000);
  }

  function deadlineLabel(event, today){
    if (!event.deadline) return event.status === 'Watchlist' ? 'Date not announced' : 'No deadline published';
    const days = daysUntil(event.deadline, today);
    if (days === null) return 'Deadline unverified';
    if (days < 0) return 'Deadline passed';
    if (days === 0) return 'Closes today';
    if (days === 1) return '1 day left';
    return days + ' days left';
  }

  function summary(events, saved){
    saved = saved || {};
    return {
      total: events.length,
      open: events.filter(x => x.status === 'Open').length,
      watchlist: events.filter(x => x.status === 'Watchlist').length,
      high: events.filter(x => x.reachability === 'High').length,
      saved: events.filter(x => saved[x.id]).length
    };
  }

  return {filterEvents, sortEvents, daysUntil, deadlineLabel, summary};
});
