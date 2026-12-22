// Separate from the original shift wallet: XP never buys gear or unlocks maps.
(() => {
  'use strict';
  const key = 'bilmagic-career-v2';
  const ranks = [[1,'Warehouse Trainee'], [6,'Order Picker'], [11,'Packing Specialist'],
    [16,'Dispatch Officer'], [21,'Senior Associate'], [26,'Team Leader'],
    [31,'Warehouse Supervisor'], [41,'Operations Manager'], [50,'BILMAGIC Legend']];
  const step = 300;
  const defaults = {version:2, xp:0, orders:0, cartons:0, items:0, quality:0,
    errors:0, perfect:0, tests:0, rush:0, specials:0, shifts:0,
    day:0, daily:0, weekly:0, goals:0, clean:0, bestClean:0, days:0, bestDays:0};
  let saved = {...defaults}, sessionOnly = false, source;
  // Re-read before awarding so a different tab or an import can replace a save.
  // Never overwrite a malformed profile or a newer format, even mid-shift.
  function load() {
    try {
      const raw = localStorage.getItem(key);
      if (raw === source) return;
      source = raw;
      const data = raw === null ? {...defaults} : JSON.parse(raw);
      if (data?.version === 2 && Object.keys(defaults).every(k =>
          Number.isSafeInteger(data[k]) && data[k] >= 0 && data[k] <= 1e12) &&
          data.quality <= 100 * data.orders && data.cartons >= data.orders &&
          data.items >= data.orders && data.bestClean >= data.clean && data.bestDays >= data.days) {
        saved = data;
        sessionOnly = false;
        return;
      }
    } catch { /* Keep playing in memory if storage isn't accessible. */ }
    sessionOnly = true;
  }
  load();
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      load();
      notify();
    }
  });
  function notify() {
    window.dispatchEvent(new CustomEvent('bm-career', {detail:summary()}));
  }
  function save() {
    if (!sessionOnly) {
      try {
        const raw = JSON.stringify(saved);
        localStorage.setItem(key, raw);
        source = raw;
      }
      catch { sessionOnly = true; }
    }
    notify();
  }
  function summary() {
    const xp = saved.xp;
    const level = Math.min(50, 1 + Math.floor(xp / step));
    const rank = ranks.filter(([start]) => level >= start).pop()[1];
    return {level, xp, rank};
  }

  // Measure gaps inside each packed footprint, not empty space in the 5×3 tray.
  // This keeps small orders competitive. Dividers occupy space but aren't stock.
  function grade(cartons, products, dimensions) {
    let items = 0, area = 0, footprint = 0, protection = 35, passed = false;
    for (const {parts, testResult} of cartons) {
      const divider = parts.some(item => item.id === 'divider');
      let left = Infinity, top = Infinity, right = 0, bottom = 0;
      for (const part of parts) {
        const [w,h] = dimensions(part);
        area += w*h;
        left = Math.min(left, part.x);
        top = Math.min(top, part.y);
        right = Math.max(right, part.x+w);
        bottom = Math.max(bottom, part.y+h);
        const stock = products[part.id];
        if (!stock) continue;
        items++;
        if (stock.fragile) {
          const secure = part.padded || divider || testResult?.passed;
          const points = !part.wrapped ? 0 : testResult?.passed === false ? 15 : secure ? 35 : 30;
          protection = Math.min(protection, points);
          if (testResult?.passed) passed = true;
        }
      }
      footprint += (right-left)*(bottom-top);
    }
    const fit = Math.round(25 * area / footprint);
    const accuracy = Math.max(0, 40 - shift.errors * 10);
    return {items, accuracy, fit, protection, passed, quality:accuracy + fit + protection};
  }
  // Match Daily Manifest's UTC clock. The Unix epoch began on a Thursday.
  const today = () => Math.floor(Date.now() / 86400000);
  const week = day => Math.floor((day + 3) / 7);
  const goals = [
    {id:'daily', title:'Daily', task:'Ship 3 orders', target:3, bonus:50},
    {id:'weekly', title:'Weekly', task:'Ship 10 orders without errors', target:10, bonus:150}
  ];
  const achievements = [
    ['First dispatch', 'Ship an order', 'orders', 1],
    ['Perfect fit', 'Reach 100% quality', 'perfect', 1],
    ['Shockproof', 'Ship after a test pass', 'tests', 1],
    ['Beat the buzzer', 'Meet 5 rush deadlines', 'rush', 5],
    ['Sure hands', 'Ship 10 error-free orders in a row', 'bestClean', 10],
    ['Regular shift', 'Ship on 3 consecutive days', 'bestDays', 3],
    ['All-rounder', 'Ship 10 special orders', 'specials', 10],
    ['Full pallet', 'Dispatch 25 cartons', 'cartons', 25],
    ['Quality lead', 'Earn 8 perfect ratings', 'perfect', 8],
    ['Steady hands', 'Meet 5 daily or weekly goals', 'goals', 5],
    ['Century club', 'Ship 100 orders', 'orders', 100]
  ];
  const unlocked = () => achievements.filter(([, , key, target]) => saved[key] >= target);
  function updateGoals(row) {
    const day = today();
    if (day !== saved.day) {
      saved.days = day === saved.day + 1 ? saved.days + 1 : 1;
      saved.bestDays = Math.max(saved.bestDays, saved.days);
      saved.daily = 0;
      if (week(day) !== week(saved.day)) saved.weekly = 0;
      saved.day = day;
    }
    saved.clean = shift.errors ? 0 : saved.clean + 1;
    saved.bestClean = Math.max(saved.clean, saved.bestClean);
    row.bonuses = [];
    for (const {id, title, target, bonus} of goals) {
      if (id === 'weekly' && shift.errors) continue;
      if (++saved[id] === target) {
        saved.goals++;
        row.xp += bonus;
        row.bonuses.push(`${title} goal +${bonus} XP`);
      }
    }
  }

  let shift;
  function reset() {
    shift = {rows:[], elapsed:0, errors:0, xp:0, quality:0, ended:false,
      startLevel:summary().level, prior:unlocked()};
  }
  function error() { shift.errors++; }
  function ship({cartons, products, dimensions, rush, rushBonus, special, timed, elapsed}) {
    if (shift.ended || !cartons.length || cartons.some(c => !c?.parts?.length)) return;
    const row = grade(cartons, products, dimensions);
    if (!row.items || !Number.isFinite(row.quality)) return;
    const ms = Math.max(0, elapsed - shift.elapsed);
    const fast = timed && ms > 0 && ms <= (40 + row.items * 15) * 1000;
    row.seconds = Math.round(ms / 1000);
    row.speed = rush ? (rushBonus ? 15 : 0) : fast ? 10 : 0;
    // In-game customer feedback, never an external review or a wallet adjustment.
    const late = rush && !rushBonus;
    row.rating = Math.max(1, row.quality / 20 - (late ? .5 : 0));
    row.feedback = row.protection < 35 ? 'More protection needed' : late ? 'Missed rush deadline' :
      row.accuracy < 40 ? 'Double-check stock' : row.fit < 25 ? 'Reduce gaps' : 'Packed with care';
    if (special === 'gift') row.message = cartons[0].message;
    row.xp = 20 + row.items * 4 + (cartons.length - 1) * 10 + Math.floor(row.quality / 4) + row.speed;
    load();
    saved.orders++;
    saved.items += row.items;
    saved.cartons += cartons.length;
    saved.quality += row.quality;
    saved.errors += shift.errors;
    if (row.quality === 100) saved.perfect++;
    if (row.passed) saved.tests++;
    if (rushBonus) saved.rush++;
    if (special) saved.specials++;
    updateGoals(row);
    saved.xp += row.xp;
    shift.xp += row.xp;
    shift.quality += row.quality;
    shift.rows.push(row);
    shift.elapsed = elapsed;
    shift.errors = 0;
    save();
  }
  function finish(completed) {
    if (shift.ended) return;
    shift.ended = true;
    const count = shift.rows.length;
    if (completed && count) {
      load();
      saved.shifts++;
      save();
    }
    const {level, rank} = summary();
    const promotion = level > shift.startLevel ? ` · Level ${level} ↑ ${rank}` : '';
    const badges = unlocked().filter(entry => !shift.prior.includes(entry)).map(([name]) => name);
    report.querySelector('span').innerHTML = count ?
      `+${shift.xp} XP · ${Math.round(shift.quality/count)}% packing quality${promotion}` +
      `<small>Satisfaction ${(shift.rows.reduce((sum,r) => sum+r.rating,0)/count).toFixed(1)}/5</small>` +
      (badges.length ? `<small>Unlocked: ${badges.join(' · ')}</small>` : '') : 'No orders shipped · 0 XP';
  }

  const style = document.createElement('style');
  style.textContent = `
    #career-report,#career-dialog .line{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
    #career-report{border-block:1px dashed #658378;padding:8px 0;color:var(--lime);font-size:14px;font-weight:700}
    #career-report span{flex:1 1 185px}
    #career-report small,#career-dialog small{display:block;font-size:12px;line-height:1.5;font-weight:400;color:#c3d1c5}
    #career-report button{font-size:13px;padding:8px 11px;min-height:40px}
    #career-dialog{overscroll-behavior:contain;padding:0;overflow-wrap:anywhere}
    #career-dialog header{position:sticky;top:0;background:#1e312a;padding:12px 16px;border-bottom:1px solid #465f54}
    #career-dialog h2{margin:0;font-size:25px}
    #career-dialog h2:after{display:none}
    #career-dialog form{margin:0}
    #career-dialog button{padding:8px 13px;min-height:40px}
    #career-body{padding:14px 16px;font-size:14px;line-height:1.5}
    #career-body b,#career-body .earned{color:var(--lime)}
    #career-body progress{accent-color:var(--lime);width:100%;height:10px;display:block;margin:6px 0}
    #career-body section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:6px;margin-bottom:8px}
    #career-body article{padding:8px 10px;background:#101f1c;border:1px solid #405c50;border-radius:5px}
    #career-body h3{margin:15px 0 6px;font-size:16px}
    #career-body summary{cursor:pointer;color:#ffda98;padding:7px 0}
    #career-body p{margin:5px 0;font-size:13px}
    #career-body strong{font-size:18px}
    #career-body .slip{margin-bottom:6px;border-left:3px solid #84d9ca}
    #career-menu{border-color:#84b1a0}
  `;
  document.head.append(style);
  const dialog = document.createElement('dialog');
  dialog.id = 'career-dialog';
  dialog.setAttribute('aria-labelledby', 'career-title');
  dialog.innerHTML = `<header class="line"><h2 id="career-title">Career</h2>
    <form method="dialog"><button class="button" aria-label="Close career" autofocus>Close</button></form></header>
    <div id="career-body"></div>`;
  document.body.append(dialog);
  function open() {
    load();
    const {level, rank, xp} = summary();
    const day = today();
    const average = saved.orders ? `${Math.round(saved.quality/saved.orders)}%` : '—';
    const days = day > saved.day+1 ? 0 : saved.days;
    dialog.querySelector('#career-body').innerHTML = `
      ${sessionOnly ? '<p>Session only. Storage is unavailable or the existing career could not be read safely.</p>' : ''}
      <div class="line"><strong>Level ${level} · ${rank}</strong><b>${xp} XP</b></div>
      ${level === 50 ? '<small>Highest rank reached</small>' : `<progress aria-label="Level progress" max="${step}" value="${xp%step}"></progress>
        <small>${step-xp%step} XP to level ${level+1}</small>`}
      <details><summary>Rank ladder</summary>${ranks.map(([n,title]) => `<div class="line">${title}<small>Level ${n}</small></div>`).join('')}</details>
      ${shift.rows.length ? `<h3>Packing quality · This shift</h3>${shift.rows.map((r,i) => `<article class="slip">
        <div class="line">Order ${i+1} · ${r.quality}%<b>+${r.xp} XP</b></div>
        <small>Accuracy ${r.accuracy}/40 · Fit ${r.fit}/25 · Protection ${r.protection}/35</small>
        <small class="satisfaction">Satisfaction ${r.rating.toFixed(1)}/5 · ${r.feedback}</small>
        <small>${r.seconds}s active${r.speed ? ` · Speed +${r.speed} XP` : ''}${r.bonuses.map(b => ` · ${b}`).join('')}</small></article>`).join('')}` : ''}
      <details><summary>How packing quality and XP work</summary>
        <p>Accuracy starts at 40. Each stock or packing error costs 10. Keep items close together for up to 25 fit points. Protection starts at 35. Wrap fragile items, then reinforce them or pass the conveyor test where available.</p>
        <p>Each order earns 20 XP, plus 4 per item, 10 for a second carton and 1 per 4 quality points. Ship within 40 seconds plus 15 per item in Timed or Daily for 10 extra XP. Rush tickets use their own deadline for 15 instead.</p>
        <p>Simulated satisfaction converts quality to a five-point scale. A missed rush deadline costs half a point, down to a minimum of one. Ratings do not change rewards.</p>
        <p>All modes count toward XP. Only Timed Shifts earn credits and unlock maps.</p></details>
      <h3>Goals</h3><section>${goals.map(({id,title,task,target,bonus}) => {
        const current = id === 'daily' ? saved.day === day : week(saved.day) === week(day);
        const n = current ? Math.min(target,saved[id]) : 0;
        return `<article><div class="line">${title} · +${bonus} XP<b>${n === target ? '✓ ' : ''}${n}/${target}</b></div>
          <progress aria-label="${title} goal" max="${target}" value="${n}"></progress><small>${task}</small></article>`;
      }).join('')}</section><small>Resets at midnight UTC · Weeks start Monday</small>
      <h3>Career stats</h3><section>
        <article><b>${saved.orders} orders</b> · ${saved.shifts} shifts complete<small>${saved.items} items · ${saved.cartons} cartons · ${saved.specials} special orders</small></article>
        <article><b>${average} quality</b> · ${saved.perfect} perfect<small>${saved.errors} errors · ${saved.tests} tests passed · ${saved.rush} rush bonuses</small></article>
        <article><b>${saved.clean} clean orders in a row</b><small>Best streak: ${saved.bestClean}</small></article>
        <article><b>${days}-day streak</b><small>Best: ${saved.bestDays} days · ${saved.goals} goals met</small></article>
      </section>
      <h3>Achievements · ${unlocked().length}/${achievements.length}</h3>
      <section>${achievements.map(([name,task,k,target]) => `<article>${saved[k]>=target ? '<span class="earned">✓ '+name+'</span>' : name}
        <small>${task} · ${Math.min(target,saved[k])}/${target}</small></article>`).join('')}</section>`;
    dialog.querySelectorAll('.slip').forEach((slip,i) => {
      if (!shift.rows[i].message) return;
      const note = document.createElement('small');
      note.className = 'enclosure';
      note.textContent = 'Gift note: ' + shift.rows[i].message;
      slip.append(note);
    });
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  const report = document.createElement('div');
  report.id = 'career-report';
  report.innerHTML = '<span></span> <button class="button" type="button" aria-haspopup="dialog">Career details</button>';
  report.querySelector('button').addEventListener('click', open);
  document.getElementById('payout').after(report);
  const menu = document.createElement('button');
  menu.id = 'career-menu';
  menu.type = 'button';
  menu.className = 'button';
  menu.setAttribute('aria-haspopup', 'dialog');
  menu.innerHTML = 'Career<small>XP, goals &amp; packing quality</small>';
  menu.addEventListener('click', open);
  document.querySelector('#game-menu [data-bilmagic-save-menu]').before(menu);
  reset();
  window.BMProgress = {summary, reset, error, ship, finish};
  notify();
})();
