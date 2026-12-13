const make = (tag, name, text) => {
  const el = document.createElement(tag);
  if (name) el.className = name;
  if (text !== undefined) el.textContent = text;
  return el;
};
const tr = (pair, en) => (en && pair?.[1]) || pair?.[0] || pair?.[1] || '';
const pair = (a) => Array.isArray(a) && a.length === 2 && a.every((t) => typeof t === 'string');
const cleanURL = (s) => {
  try {
    const u = new URL(s);
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : '';
  } catch {
    return '';
  }
};
function valid(items) {
  if (!Array.isArray(items) || new Set(items.map((p) => p?.id)).size !== items.length) return false;
  return items.every((p) => {
    if (
      !p ||
      typeof p.id !== 'string' ||
      !/^[a-z0-9-]{1,85}$/.test(p.id) ||
      typeof p.venue !== 'string' ||
      !p.venue.trim() ||
      (p.date != null && typeof p.date !== 'string') ||
      (p.link != null && typeof p.link !== 'string') ||
      (p.date && !/^\d{4}-\d\d-\d\d$/.test(p.date)) ||
      (p.link && !cleanURL(p.link)) ||
      !['status', 'title', 'authors', 'summary', 'background', 'methods', 'results'].every((k) =>
        pair(p[k]),
      ) ||
      !tr(p.title) ||
      !tr(p.status)
    )
      return false;
    const c = p.chart;
    return (
      !c ||
      (pair(c.title) &&
        tr(c.title) &&
        pair(c.note) &&
        typeof c.unit === 'string' &&
        Number.isInteger(c.digits) &&
        c.digits >= 0 &&
        c.digits <= 5 &&
        Number.isFinite(c.max) &&
        c.max > 0 &&
        Array.isArray(c.series) &&
        [1, 2].includes(c.series.length) &&
        c.series.every((k) => pair(k) && tr(k)) &&
        Array.isArray(c.rows) &&
        c.rows.length &&
        c.rows.every(
          (row) =>
            pair(row.label) &&
            tr(row.label) &&
            Array.isArray(row.values) &&
            row.values.length === c.series.length &&
            row.values.every((v) => Number.isFinite(v) && v >= 0 && v <= c.max),
        ))
    );
  });
}
async function load() {
  const response = await fetch('./research.json', { cache: 'no-store' });
  if (!response.ok) throw Error('Research file unavailable');
  const items = await response.json();
  if (!valid(items)) throw Error('Invalid research file');
  return items;
}
function chart(c, en) {
  const fig = make('figure', 'plot');
  fig.append(make('figcaption', '', tr(c.title, en)));
  const legend = make('div', 'keys');
  c.series.forEach((s, i) => legend.append(make('span', 's' + i, tr(s, en))));
  fig.append(legend);
  for (const row of c.rows) {
    const line = make('div', 'plotRow');
    line.append(make('strong', '', tr(row.label, en)));
    const bars = make('div', 'bars');
    row.values.forEach((v, i) => {
      const bar = make('div', 'bar s' + i);
      const track = make('div', 'track'),
        fill = make('div', 'fill');
      fill.style.width = (100 * v) / c.max + '%';
      track.append(fill);
      const stat = make('span', 'stat', v.toFixed(c.digits) + c.unit);
      stat.prepend(make('span', 'sr', tr(c.series[i], en) + ' '));
      bar.append(track, stat);
      bars.append(bar);
    });
    line.append(bars);
    fig.append(line);
  }
  const axis = make('div', 'plotRow axis'),
    scale = make('div', 'scale');
  for (const v of [0, c.max / 2, c.max]) scale.append(make('span', '', Number(v.toPrecision(8)) + c.unit));
  axis.append(make('span'), scale);
  fig.append(axis);
  if (tr(c.note, en)) fig.append(make('p', 'plotNote', tr(c.note, en)));
  return fig;
}
function body(p, en = false) {
  const content = make('div', 'paperBody');
  const meta = make('div', 'venueLine');
  meta.append(make('b', '', p.venue), make('span', '', tr(p.status, en)));
  if (p.date) meta.append(make('time', '', p.date.replaceAll('-', '.')));
  content.append(meta, make('h2', 'paperTitle', tr(p.title, en)));
  if (tr(p.authors, en)) content.append(make('p', 'authors', tr(p.authors, en)));
  const blocks = [
    ['background', '연구 배경', 'Background'],
    [
      'methods',
      !tr(p.results, en) && !p.chart ? '방법 및 실험 설계' : '방법',
      !tr(p.results, en) && !p.chart ? 'Methods and experimental design' : 'Methods',
    ],
    ['results', '실험 결과', 'Results'],
  ];
  if (!blocks.some(([k]) => tr(p[k], en))) content.append(make('p', '', tr(p.summary, en)));
  for (const [key, ko, eng] of blocks) {
    if (tr(p[key], en)) content.append(make('h3', '', en ? eng : ko), make('p', '', tr(p[key], en)));
  }
  if (p.chart) content.append(chart(p.chart, en));
  if (cleanURL(p.link)) {
    const link = make('a', 'original', en ? 'Read original' : '논문 원문 보기');
    link.href = cleanURL(p.link);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    content.append(link);
  }
  return content;
}
function render(list, items, en) {
  list.replaceChildren();
  if (!items.length)
    list.append(make('p', 'notice', en ? 'No publications yet.' : '등록된 연구가 없습니다.'));
  for (const p of items) {
    const item = make('article', 'publication'),
      info = make('div', 'venue');
    info.append(make('strong', '', p.venue));
    if (p.date) {
      const date = make('time', '', p.date.replaceAll('-', '.'));
      date.dateTime = p.date;
      info.append(date);
    }
    info.append(make('span', 'status', tr(p.status, en)));
    const box = make('div', 'paperIntro'),
      heading = make('h3');
    const a = make('a', 'studyLink', tr(p.title, en));
    a.href = '#paper/' + p.id;
    a.setAttribute('aria-haspopup', 'dialog');
    heading.append(a);
    box.append(heading);
    if (tr(p.authors, en)) box.append(make('p', 'byline', tr(p.authors, en)));
    if (tr(p.summary, en)) box.append(make('p', '', tr(p.summary, en)));
    const actions = make('div', 'paperActions');
    actions.append(make('span', 'readMore', en ? 'Study details' : '연구 자세히 보기'));
    if (cleanURL(p.link)) {
      const original = make('a', 'original', en ? 'Read original' : '논문 원문');
      original.href = cleanURL(p.link);
      original.rel = 'noopener noreferrer';
      original.target = '_blank';
      actions.append(original);
    }
    box.append(actions);
    item.append(info, box);
    list.append(item);
  }
}

export { load, valid, body, render };
