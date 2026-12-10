export function refreshUpcomingEvents(root, now = Date.now()) {
  let visible = 0;
  for (const row of root.querySelectorAll('[data-event-until]')) {
    const until = Date.parse(row.dataset.eventUntil);
    row.hidden = !Number.isFinite(until) || until < now;
    if (!row.hidden) visible++;
  }
  const empty = root.querySelector('[data-events-empty]');
  if (empty) empty.hidden = visible > 0;
}

export function initEvents(root) {
  refreshUpcomingEvents(root);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshUpcomingEvents(root);
  });
}
