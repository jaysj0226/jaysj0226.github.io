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
      (p.venueEn != null && (typeof p.venueEn !== 'string' || !p.venueEn.trim())) ||
      (p.date != null && typeof p.date !== 'string') ||
      (p.month != null && (p.date || typeof p.month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(p.month))) ||
      (p.link != null && typeof p.link !== 'string') ||
      (p.date && !/^\d{4}-\d\d-\d\d$/.test(p.date)) ||
      (p.link && !cleanURL(p.link)) ||
      !['status', 'title', 'authors', 'summary', 'background', 'methods', 'results'].every((k) =>
        pair(p[k]),
      ) ||
      !['headline', 'lead', 'example', 'exampleSource', 'backgroundTitle', 'methodsTitle',
        'resultsTitle', 'evaluationTitle', 'evaluation', 'role', 'detailTitle', 'detail',
        'projectLabel'].every((key) => p[key] == null || pair(p[key])) ||
      (p.related && (p.related === p.id || !items.some((q) => q?.id === p.related))) ||
      (p.project && !/^[a-z0-9-]+$/.test(p.project)) ||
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
        (c.source == null || pair(c.source)) &&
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
            row != null &&
            pair(row.label) &&
            tr(row.label) &&
            Array.isArray(row.values) &&
            row.values.length === c.series.length &&
            (row.counts == null ||
              (Array.isArray(row.counts) && row.counts.length === 2 &&
                row.counts.every(Number.isInteger) &&
                row.counts[0] >= 0 && row.counts[1] > 0 && row.counts[0] <= row.counts[1] &&
                Number((100 * row.counts[0] / row.counts[1]).toFixed(c.digits)) === row.values[0])) &&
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
  const caption = make('figcaption', '', tr(c.title, en));
  if (tr(c.source, en)) caption.append(make('small', '', tr(c.source, en)));
  fig.append(caption);
  // Text labels carry every value, including zeroes. The bars are decorative.
  const rows = make('ul', 'plotRows');
  rows.setAttribute('role', 'list');
  for (const row of c.rows) {
    const line = make('li', 'plotRow');
    const label = make('strong', '', tr(row.label, en));
    if (row.counts) {
      const [count, total] = row.counts;
      label.append(make('span', 'count', en ? count + ' of ' + total : total + '개 중 ' + count + '개'));
    }
    const bars = make('div', 'bars');
    row.values.forEach((v, i) => {
      const bar = make('div', 'bar s' + i);
      const track = make('div', 'track'), fill = make('div', 'fill');
      track.setAttribute('aria-hidden', 'true');
      fill.style.width = (100 * v) / c.max + '%';
      track.append(fill);
      bar.append(make('span', c.series.length > 1 ? 'metric' : 'sr', tr(c.series[i], en)),
        track, make('span', 'stat', v.toFixed(c.digits) + c.unit));
      bars.append(bar);
    });
    line.append(label, bars);
    rows.append(line);
  }
  const axis = make('div', 'plotRow axis'), scale = make('div', 'scale');
  axis.setAttribute('aria-hidden', 'true');
  const ticks = c.max === 5 ? 5 : 3;
  for (let i = 0; i <= ticks; i++) {
    const tick = make('span', '', Number((i * c.max / ticks).toPrecision(4)) + c.unit);
    tick.style.left = (100 * i / ticks) + '%';
    scale.append(tick);
  }
  axis.append(make('span'), scale);
  if (c.series.length > 1) fig.classList.add('paired');
  fig.append(rows, axis);
  if (tr(c.note, en)) fig.append(make('p', 'plotNote', tr(c.note, en)));
  return fig;
}

function venue(p, en, className) {
  const info = make('div', className);
  const name = en && p.venueEn ? p.venueEn : p.venue;
  info.append(make('strong', '', name), make('span', 'status', tr(p.status, en)));
  const published = p.date || p.month;
  if (published) {
    const date = make('time', '', published.replaceAll('-', '.'));
    date.dateTime = published;
    info.append(date);
  }
  return info;
}

function original(p, en) {
  const link = make('a', 'original', en ? 'Full paper' : '논문 원문');
  link.href = cleanURL(p.link);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.append(make('span', 'sr', ' ' + tr(p.title, en)));
  return link;
}

function body(p, en = false, catalogue = []) {
  const content = make('div', 'paperBody');
  content.append(venue(p, en, 'venueLine'),
    make('h2', 'paperTitle', tr(p.headline, en) || tr(p.title, en)));
  function section(title, text, parent = content, style = '') {
    if (!text) return;
    if (title) parent.append(make('h3', '', title));
    for (const paragraph of text.split(/\n\n+/)) parent.append(make('p', style, paragraph));
  }
  const question = tr(p.example, en);
  const lead = tr(p.lead, en);
  if (lead) section('', lead, content, 'paperLead');
  if (question) {
    const example = make('aside', 'paperExample');
    if (tr(p.exampleSource, en)) example.append(make('small', '', tr(p.exampleSource, en)));
    section(question, tr(p.background, en), example);
    content.append(example);
  } else if (!lead) {
    section('', tr(p.background, en) || tr(p.summary, en), content, 'paperLead');
  }
  section(tr(p.methodsTitle, en) || (en ? 'Study design' : '연구 방법'), tr(p.methods, en));
  section(tr(p.resultsTitle, en) || (en ? 'Results' : '연구 결과'), tr(p.results, en));
  if (p.chart) content.append(chart(p.chart, en));
  if (lead && !question) section(tr(p.backgroundTitle, en), tr(p.background, en));
  section(tr(p.evaluationTitle, en), tr(p.evaluation, en));
  section(en ? 'My contribution' : '제가 맡은 일', tr(p.role, en));
  if (tr(p.detail, en)) {
    const detail = make('details', 'studyDetails');
    detail.append(make('summary', '', tr(p.detailTitle, en) || (en ? 'Details' : '자세히 보기')));
    section('', tr(p.detail, en), detail);
    content.append(detail);
  }
  function linkTo(label, hash) {
    const link = make('a', 'projectRef', label);
    link.href = hash;
    link.setAttribute('aria-haspopup', 'dialog');
    content.append(link);
  }
  const related = catalogue.find((paper) => paper.id === p.related);
  if (p.project || related) {
    content.append(make('h3', '', en ? 'Related work' : '함께 읽기'));
    if (p.project) linkTo(tr(p.projectLabel, en) || (en ? 'View the project' : '관련 프로젝트 보기'), '#project/' + p.project);
    if (related) linkTo(tr(related.headline, en) || tr(related.title, en), '#paper/' + related.id);
  }
  const ref = make('div', 'citation');
  const title = make('h3', '', tr(p.title, en));
  if (!p.title[1]) title.lang = 'en';
  if (tr(p.headline, en)) ref.append(title);
  if (tr(p.authors, en)) ref.append(make('p', 'authors', tr(p.authors, en)));
  if (cleanURL(p.link)) ref.append(original(p, en));
  if (ref.childElementCount) content.append(ref);
  return content;
}

function render(list, items, en) {
  list.replaceChildren();
  if (!items.length)
    list.append(make('p', 'notice', en ? 'No publications yet.' : '등록된 연구가 없습니다.'));
  for (const p of items) {
    const item = make('article', 'publication');
    const box = make('div', 'paperIntro'), heading = make('h3');
    const a = make('a', 'studyLink', tr(p.headline, en) || tr(p.title, en));
    a.href = '#paper/' + p.id;
    a.setAttribute('aria-haspopup', 'dialog');
    heading.append(a);
    box.append(heading);
    if (tr(p.summary, en)) box.append(make('p', '', tr(p.summary, en)));
    const actions = make('div', 'paperActions');
    const readMore = make('span', 'readMore', p.chart || tr(p.results, en)
      ? (en ? 'View study and results' : '연구 과정과 결과 보기')
      : (en ? 'View study design' : '실험 설계 보기'));
    readMore.setAttribute('aria-hidden', 'true');
    actions.append(readMore);
    if (cleanURL(p.link)) actions.append(original(p, en));
    box.append(actions);
    item.append(venue(p, en, 'venue'), box);
    list.append(item);
  }
}
export { load, valid, body, render };
