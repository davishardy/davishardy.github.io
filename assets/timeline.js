(() => {
  const timeline = document.querySelector('#experience-timeline');
  if (!timeline) return;

  const firstYear = 2003;
  const firstMonth = 1; // February, zero-indexed.
  const today = new Date();
  const lastYear = Math.max(2026, today.getFullYear());
  const present = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const months = (lastYear - firstYear + 1) * 12 - firstMonth;
  const monthWidth = 24;
  // Add future entries here using inclusive start and end months.
  const experiences = [
    { label: 'Born', start: '2003-02', type: 'milestone', color: '#b96c18' },
    // Lehman Brothers filed for bankruptcy on September 15, 2008.
    { label: 'Should have bought a house here', start: '2008-09', type: 'milestone', color: '#8d4eb0' },
    // Estimated U.S. school years; replace with actual dates when available.
    { label: 'Elementary School', start: '2008-09', end: '2014-06', color: '#598047' },
    { label: 'Middle School', start: '2014-09', end: '2017-06', color: '#477d9a' },
    { label: 'High School', start: '2017-09', end: '2021-06', color: '#a65e73' },
    { label: 'Got a GoPro', start: '2013-12', type: 'milestone', color: '#b96c18' },
    { label: 'Started video editing', start: '2015-09', type: 'milestone', color: '#2278ad' },
    { label: 'Got a DSLR', start: '2017-12', type: 'milestone', color: '#8d4eb0' },
    { label: 'Weather Report Producer', start: '2017-09', end: '2018-06', color: '#bb542e' },
    { label: 'Video News Producer', start: '2018-09', end: '2021-06', color: '#177c74' },
    { label: 'Newspaper Editor', start: '2017-09', end: '2021-06', color: '#a75c96' },
    { label: 'Yearbook Editor-in-Chief', start: '2020-09', end: '2021-06', color: '#356db0' },
    { label: 'Senior Portrait Photographer', start: '2019-09', end: '2021-06', color: '#a57421' },
    { label: 'SCAD', start: '2021-09', end: '2025-05', color: '#b96c18' },
    { label: 'YUR', start: '2022-04', end: '2022-09', color: '#2278ad' },
    { label: 'Digital Effects Club', start: '2022-06', end: '2025-05', color: '#8d4eb0' },
    { label: 'NASA × SCADpro', start: '2022-09', end: '2023-03', color: '#bb542e' },
    { label: 'System Support Specialist', start: '2023-04', end: '2025-05', color: '#177c74' },
    { label: 'Bent Image Lab', start: '2023-06', end: '2023-07', color: '#a75c96' },
    { label: 'Time Flies', start: '2023-06', end: '2024-06', color: '#356db0' },
    { label: 'Animation Department Aide', start: '2023-09', end: '2025-05', color: '#a57421' },
    { label: 'The Mill × SCAD', start: '2023-09', end: '2023-11', color: '#ba535b' },
    { label: 'Harbor Picture Company × SCAD', start: '2024-01', end: '2024-03', color: '#677a29' },
    { label: 'Pixar', start: '2024-06', end: '2024-08', color: '#794ea9' },
    { label: 'Oxipital AI', start: '2026-07', end: null, color: '#287a9b' },
  ];
  const monthIndex = date => {
    const [year, month] = date.split('-').map(Number);
    return (year - firstYear) * 12 + month - 1 - firstMonth;
  };
  timeline.style.width = `${months * monthWidth}px`;
  const ticks = timeline.querySelector('.timeline-ticks');
  timeline.parentElement.setAttribute('aria-label', `Experience timeline, February 2003 to December ${lastYear}. Scroll horizontally to explore.`);
  const format = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  for (let index = 0; index < months; index++) {
    const absoluteMonth = index + firstMonth;
    const year = firstYear + Math.floor(absoluteMonth / 12);
    const month = absoluteMonth % 12;
    const tick = document.createElement('div');
    tick.className = `timeline-tick${month === 0 || index === 0 ? ' year' : ''}`;
    tick.title = format.format(new Date(Date.UTC(year, month, 1)));
    if (month === 0 || index === 0) {
      const label = document.createElement('span');
      label.className = 'timeline-year';
      label.textContent = year;
      tick.append(label);
    }
    ticks.append(tick);
  }
  const entries = timeline.querySelector('.timeline-entries');
  entries.setAttribute('role', 'list');
  entries.setAttribute('aria-label', 'Education, experience, projects and activities');
  experiences.forEach(experience => {
    const start = monthIndex(experience.start);
    const end = experience.type === 'milestone' ? start : Math.max(start, monthIndex(experience.end || present));
    const entry = document.createElement('div');
    entry.className = 'timeline-entry';
    if (experience.type === 'milestone') entry.classList.add('timeline-milestone');
    if (experience.type === 'milestone' && start === 0) entry.classList.add('timeline-milestone-first');
    entry.style.left = `${start * monthWidth}px`;
    entry.style.width = `${(end - start) * monthWidth}px`;
    entry.style.setProperty('--entry-color', experience.color);
    const dateLabel = date => {
      const [year, month] = date.split('-').map(Number);
      return format.format(new Date(Date.UTC(year, month - 1, 1)));
    };
    entry.setAttribute('role', 'listitem');
    const endLabel = experience.end ? dateLabel(experience.end) : 'Present';
    const dates = experience.type === 'milestone' ? dateLabel(experience.start) : `${dateLabel(experience.start)} – ${endLabel}`;
    entry.setAttribute('aria-label', `${experience.label}: ${dates}`);
    entry.title = `${experience.label}: ${dates}`;
    const label = document.createElement('span');
    label.className = 'timeline-entry-label';
    label.textContent = experience.label;
    entry.append(label);
    entries.append(entry);
  });
  // Pack chronological entries into the first row with room for both the
  // dated line/dot and its full label. Keep a gap between neighboring items.
  const layoutEntries = () => {
    const gap = 16;
    const rowEnds = [];
    const ordered = [...entries.children].sort((a, b) =>
      parseFloat(a.style.left) - parseFloat(b.style.left));
    ordered.forEach(entry => {
      const start = parseFloat(entry.style.left);
      const occupiedLeft = start - (entry.classList.contains('timeline-milestone') ? 6 : 0);
      const occupiedRight = start + Math.max(
        parseFloat(entry.style.width),
        entry.querySelector('.timeline-entry-label').offsetLeft + entry.querySelector('.timeline-entry-label').getBoundingClientRect().width,
        entry.classList.contains('timeline-milestone') ? 6 : 0,
      );
      let row = rowEnds.findIndex(end => end + gap <= occupiedLeft);
      if (row === -1) row = rowEnds.length;
      rowEnds[row] = occupiedRight;
      entry.style.top = `${row * 2.25 + 0.5}rem`;
    });
    timeline.style.setProperty('--axis-top', `${rowEnds.length * 2.25 + 1.5}rem`);
  };
  layoutEntries();
  document.fonts.ready.then(layoutEntries);
  timeline.parentElement.scrollLeft = monthIndex('2021-01') * monthWidth;
})();
