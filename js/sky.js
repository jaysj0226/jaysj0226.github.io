import { nightTime, skyAt } from './ephemeris.js';
import { stars } from './stars.js';
import { colors, drawChart, panorama, phaseIcon, planetName } from './sky-art.js';

const cities = {
  gongju: ['공주', 'Gongju', 36.46, 127.12, 'Asia/Seoul'],
  seoul: ['서울', 'Seoul', 37.57, 126.98, 'Asia/Seoul'],
  busan: ['부산', 'Busan', 35.18, 129.08, 'Asia/Seoul'],
  jeju: ['제주', 'Jeju', 33.5, 126.53, 'Asia/Seoul'],
  tokyo: ['도쿄', 'Tokyo', 35.68, 139.69, 'Asia/Tokyo'],
  sydney: ['시드니', 'Sydney', -33.87, 151.21, 'Australia/Sydney'],
  london: ['런던', 'London', 51.51, -0.13, 'Europe/London'],
  newyork: ['뉴욕', 'New York', 40.71, -74.01, 'America/New_York'],
  santiago: ['산티아고', 'Santiago', -33.45, -70.67, 'America/Santiago'],
};
const phases = [
  ['삭', 'New moon'],
  ['초승달', 'Waxing crescent'],
  ['상현달', 'First quarter'],
  ['차오르는 달', 'Waxing gibbous'],
  ['보름달', 'Full moon'],
  ['기우는 달', 'Waning gibbous'],
  ['하현달', 'Last quarter'],
  ['그믐달', 'Waning crescent'],
];
const reasons = {
  below: ['지평선 아래', 'Below horizon'],
  sun: ['태양에 가까움', 'Near the Sun'],
  day: ['하늘이 밝음', 'Bright sky'],
  faint: ['너무 어두움', 'Too faint'],
};

export function setupSky(redraw) {
  const $ = (id) => document.getElementById(id);
  const panel = $('skyPanel'),
    open = $('skyOpen'),
    city = $('skyCity'),
    locate = $('skyLocate');
  const slider = $('skyTime'),
    lines = $('skyLines'),
    message = $('skyMessage');
  let site = cities.gongju,
    request = 0,
    preview = null,
    lastMinute,
    sky;
  const en = () => document.documentElement.lang === 'en';
  const tr = (ko, english) => (en() ? english : ko);

  for (const [id, entry] of Object.entries(cities)) city.add(new Option(entry[0], id));
  function direction({ az, alt }) {
    const names = tr(
      ['북', '북동', '동', '남동', '남', '남서', '서', '북서'],
      ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
    );
    return names[Math.round(az / 45) % 8] + ' · ' + Math.round(alt) + '°';
  }
  function describe() {
    const { moon, planets } = sky;
    const date = preview ?? new Date();
    const time = new Intl.DateTimeFormat(en() ? 'en-GB' : 'ko-KR', {
      timeZone: site[4],
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZoneName: 'short',
    }).format(date);
    $('skyMode').textContent = preview ? tr('미리보기', 'Preview') : tr('지금', 'Live');
    $('skyDate').dateTime = date.toISOString();
    $('skyDate').textContent = time;
    slider.setAttribute('aria-valuetext', time);
    slider.value = preview ? Math.round((preview - Date.now()) / 60000) : 0;
    const quarter = Math.round(moon.phase / 90);
    const index = Math.abs(moon.phase - quarter * 90) < 7
      ? (quarter * 2) % 8
      : Math.floor(moon.phase / 90) * 2 + 1;
    const phase = tr(...phases[index]);
    const title = phase + ' · ' + Math.round(moon.fraction * 100) + '%';
    $('skyMoonText').textContent = title;
    $('skyMoonPlace').textContent = moon.visible ? direction(moon) : tr(...reasons.below);
    phaseIcon(panel.querySelector('.skyMoon canvas'), moon);
    phaseIcon(open.querySelector('canvas'), moon);
    const caption =
      tr(site[0], site[1]) +
      ' · ' +
      (preview ? tr('밤하늘 미리보기', 'Sky preview') : tr('밤하늘', 'Night sky'));
    open.querySelector('span').textContent = caption;
    open.setAttribute('aria-label', caption + ' · ' + title);
    $('skyClose').ariaLabel = tr('닫기', 'Close');
    city.ariaLabel = tr('관측 도시', 'Observing location');
    slider.ariaLabel = tr('앞으로 24시간', 'Next 24 hours');
    $('skyMap').ariaLabel = tr('북쪽이 위, 동쪽이 왼쪽인 하늘 지도', 'Sky chart, north up and east left');
    for (const opt of city.options) {
      const entry = cities[opt.value] ?? site;
      opt.textContent = tr(entry[0], entry[1]);
    }
    $('skyPlanets').replaceChildren(
      ...planets.map((p) => {
        const li = document.createElement('li');
        li.textContent = planetName(p.id, en());
        li.style.setProperty('--dot', colors[p.id]);
        li.classList.toggle('visible', p.visible);
        const status = document.createElement('span');
        status.textContent = p.visible ? direction(p) : tr(...reasons[p.reason]);
        li.title =
          tr('방위각 ', 'Azimuth ') +
          Math.round(p.az) +
          '° · ' +
          tr('고도 ', 'Altitude ') +
          Math.round(p.alt) +
          '°';
        li.append(status);
        return li;
      }),
    );
    if (panel.open) drawChart($('skyMap'), sky, lines.checked, en());
  }
  function refresh(date) {
    preview = date;
    lastMinute = undefined;
    redraw();
  }
  function chooseSite(entry) {
    site = entry;
    message.textContent = '';
    const now = new Date();
    const daytime = skyAt(now, site[2], site[3]).sun.alt > -6;
    preview = daytime ? nightTime(now, site[2], site[3]) : null;
    lastMinute = undefined;
  }
  function cancelLookup() {
    request++;
    locate.disabled = false;
    message.textContent = '';
  }
  city.onchange = () => {
    cancelLookup();
    chooseSite(cities[city.value]);
    city.querySelector('[value="device"]')?.remove();
    redraw();
  };
  locate.onclick = () => {
    const id = ++request;
    locate.disabled = true;
    message.textContent = tr('위치를 확인하고 있어요.', 'Finding your location…');
    function failed(error) {
      if (id !== request) return;
      locate.disabled = false;
      message.textContent =
        error?.code === 1
          ? tr('위치 권한이 꺼져 있어요. 도시를 선택해 주세요.', 'Location blocked. Choose a city instead.')
          : tr(
              '위치를 확인하지 못했어요. 도시를 선택해 주세요.',
              'Location unavailable. Please choose a city.',
            );
    }
    if (!navigator.geolocation) return failed();
    try {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          if (id !== request) return;
          locate.disabled = false;
          // Keep only an approximate position in this tab, never the raw fix.
          const round = (n) => Math.round(n * 10) / 10;
          chooseSite(['내 위치', 'My location', round(coords.latitude), round(coords.longitude)]);
          if (!city.querySelector('[value="device"]'))
            city.add(new Option(tr('내 위치', 'My location'), 'device'));
          city.value = 'device';
          redraw();
        },
        failed,
        { enableHighAccuracy: false, maximumAge: 300000, timeout: 10000 },
      );
    } catch {
      failed();
    }
  };
  open.onclick = () => {
    panel.showModal();
    panel.scrollTop = 0;
    describe();
  };
  $('skyClose').onclick = () => panel.close();
  panel.onclose = cancelLookup;
  panel.onclick = (event) => {
    if (event.target !== panel) return;
    const b = panel.getBoundingClientRect();
    if (
      event.clientX < b.left ||
      event.clientX > b.right ||
      event.clientY < b.top ||
      event.clientY > b.bottom
    )
      panel.close();
  };
  $('skyNow').onclick = () => refresh(null);
  $('skyNight').onclick = () => {
    const date = nightTime(new Date(), site[2], site[3]);
    if (date) refresh(date);
    else
      message.textContent = tr(
        '앞으로 24시간 동안 태양이 고도 −12°를 지나지 않아요.',
        'No dusk crossing in the next 24 hours.',
      );
  };
  slider.oninput = () => refresh(+slider.value ? new Date(Date.now() + slider.value * 60000) : null);
  lines.onchange = redraw;
  chooseSite(site);
  open.hidden = false;
  setInterval(() => {
    if (!document.hidden && document.documentElement.hasAttribute('data-night')) redraw();
  }, 60000);
  return function paint(canvas, layout) {
    const now = Date.now();
    if (preview && preview.getTime() <= now) preview = null;
    const minute = Math.floor((preview?.getTime() ?? now) / 60000);
    if (lastMinute !== minute) {
      sky = skyAt(preview ?? new Date(now), site[2], site[3], stars);
      lastMinute = minute;
    }
    describe();
    panorama(canvas, sky, lines.checked, layout);
  };
}
