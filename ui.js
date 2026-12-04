// Paper UI controller: Cardstock chapter tabs, native <dialog closedby="any"> detail sheets,
// full reader mode, WCAG 2.2.2 motion pause control, and subtle paper flap sound on open/close.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { PaperSound, hashSeed } from 'papercraft/lib/paper-sound.js';
import { PROFILE } from './data/profile.js';

// Generate seamless procedural cardstock fibre tile once for HTML panels (paper-ui.md section 6)
try {
  const tile = P2.paperSheet({ size: 320, color: '#efe4cd', seed: 19, fibres: 0.8, mottle: 0.04, tooth: 0.04 });
  document.documentElement.style.setProperty('--paper', `url(${tile.toDataURL()})`);
} catch {
  // Fallback SVG noise tile stays active from styles.css
}

const sfx = new PaperSound();
const unlockAudio = () => sfx.unlock();
addEventListener('pointerdown', unlockAudio, { once: true });
addEventListener('keydown', unlockAudio, { once: true });

// ---- Elements ----
const cover = document.getElementById('bookCover');
const coverStatus = document.getElementById('coverStatus');
const tabsWrap = document.getElementById('chapterTabs');
const dockHint = document.getElementById('dockHint');
const detailDialog = document.getElementById('detailDialog');
const readerDialog = document.getElementById('readerDialog');
const btnOverview = document.getElementById('btnOverview');
const btnReader = document.getElementById('btnReader');
const btnPause = document.getElementById('btnPause');

// ---- Mandatory Safari fallback for <dialog closedby="any"> (Modern Web Guidance) ----
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
    dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
  }
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---- Render Chapter Detail Content ----
function renderChapterBody(id) {
  if (id === 'about') {
    const a = PROFILE.about;
    return `
      <div class="stat-grid">
        ${PROFILE.stats.map((s) => `<div class="stat-slip"><span class="stat-val">${esc(s.value)}</span><span class="stat-lbl">${esc(s.label)}</span></div>`).join('')}
      </div>
      <div class="two-col">
        <section class="paper-subcard">
          <h2>學歷</h2>
          <ul>${a.education.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>
          <p style="font-size:0.84rem;color:var(--ink-soft);margin-top:0.5rem;">
            <strong>博士論文：</strong>${esc(a.dissertation.zh)}<br>
            <a href="${esc(a.dissertation.url)}" target="_blank" rel="noopener noreferrer">論文永久連結（臺灣博碩士論文系統）</a>
          </p>
        </section>
        <section class="paper-subcard">
          <h2>重要經歷</h2>
          <ul>${a.experience.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>
        </section>
      </div>
      <section class="paper-subcard">
        <h2>四大研究主軸</h2>
        <div class="two-col">
          ${a.pillars.map((p) => `<div><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p></div>`).join('')}
        </div>
      </section>
    `;
  }

  if (id === 'xr-teaching') {
    return `
      <section class="paper-subcard">
        <h2>核心專長領域</h2>
        <ul class="chip-list">
          ${PROFILE.expertise.map((k) => `<li class="paper-chip">${esc(k)}</li>`).join('')}
        </ul>
      </section>
      <section class="paper-subcard">
        <h2>歷年開設與代表課程</h2>
        <ul class="record-list">
          ${PROFILE.teaching.map((t) => `
            <li class="record-item">
              <div class="record-title">${esc(t.course)}</div>
              <div class="record-meta"><span>${esc(t.org)}</span><span>${esc(t.focus)}</span></div>
            </li>
          `).join('')}
        </ul>
      </section>
    `;
  }

  if (id === 'traffic-safety') {
    return `
      <p style="margin-top:0;font-size:0.9rem;color:var(--ink-soft);">${esc(PROFILE.projects.summary)}</p>
      <div class="inner-tabs" role="tablist" aria-label="計畫分類">
        <button type="button" class="inner-tab" role="tab" aria-selected="true" data-subtab="gov">政府／醫療／產學委託（${PROFILE.projects.govIndustry.length} 件）</button>
        <button type="button" class="inner-tab" role="tab" aria-selected="false" data-subtab="nstc-pi">國科會－主持人（${PROFILE.projects.nstcPI.length} 件）</button>
        <button type="button" class="inner-tab" role="tab" aria-selected="false" data-subtab="nstc-co">國科會－共同主持人（${PROFILE.projects.nstcCoPI.length} 件）</button>
      </div>
      <div id="subtabPanel"></div>
    `;
  }

  if (id === 'medical-patents') {
    return `
      <section class="paper-subcard">
        <h2>臨床醫學人文與 ECMO 虛擬實境代表計畫</h2>
        <ul class="record-list">
          ${PROFILE.projects.medicalHighlights.map((p) => `
            <li class="record-item">
              <div class="record-title">${esc(p.code)} · ${esc(p.title)}</div>
              <div class="record-meta">
                <span class="badge-pill">${esc(p.org)}</span>
                <span>${esc(p.role)}</span>
                <span>${esc(p.period)}</span>
                <span>經費：NT$ ${esc(p.amount)}</span>
              </div>
            </li>
          `).join('')}
        </ul>
      </section>
      <section class="paper-subcard">
        <h2>發明專利（2 件）</h2>
        <ul class="record-list">
          ${PROFILE.patents.invention.map((p) => `
            <li class="record-item">
              <div class="record-title">${esc(p.title)}</div>
              <div class="record-meta">
                <span class="badge-pill">${esc(p.no)}</span>
                <span>核准：${esc(p.date)}</span>
                <span>專利權人：${esc(p.assignee)}</span>
                <span>發明人：${esc(p.inventors)}</span>
              </div>
            </li>
          `).join('')}
        </ul>
      </section>
      <section class="paper-subcard">
        <h2>新型專利（6 件）</h2>
        <ul class="record-list">
          ${PROFILE.patents.utility.map((p) => `
            <li class="record-item">
              <div class="record-title">${esc(p.title)}</div>
              <div class="record-meta">
                <span class="badge-pill">${esc(p.no)}</span>
                <span>核准：${esc(p.date)}</span>
                <span>專利權人：${esc(p.assignee)}</span>
              </div>
            </li>
          `).join('')}
        </ul>
      </section>
    `;
  }

  if (id === 'awards-pubs') {
    return `
      <div class="inner-tabs" role="tablist" aria-label="得獎與著作分類">
        <button type="button" class="inner-tab" role="tab" aria-selected="true" data-subtab="awards">個人得獎與榮譽（${PROFILE.awards.length}）</button>
        <button type="button" class="inner-tab" role="tab" aria-selected="false" data-subtab="journals">期刊論文（${PROFILE.publications.journals.length} 篇）</button>
        <button type="button" class="inner-tab" role="tab" aria-selected="false" data-subtab="conf-intl">國際研討會（${PROFILE.publications.conferencesIntl.length} 篇）</button>
        <button type="button" class="inner-tab" role="tab" aria-selected="false" data-subtab="conf-tw">國內研討會（${PROFILE.publications.conferencesDomestic.length} 篇）</button>
        <button type="button" class="inner-tab" role="tab" aria-selected="false" data-subtab="reports">交通部專書報告（${PROFILE.publications.reports.length} 件）</button>
      </div>
      <div id="subtabPanel"></div>
    `;
  }

  // contact
  const ct = PROFILE.contact;
  return `
    <section class="paper-subcard">
      <h2>現職單位與公開聯繫</h2>
      <p><strong>${esc(ct.affiliation)}</strong><br><span style="font-size:0.84rem;color:var(--ink-soft);">${esc(ct.departmentEn)}</span></p>
      <p>${esc(ct.guidance)}</p>
    </section>
    <section class="paper-subcard">
      <h2>歡迎合作與指導主題</h2>
      <ul>${ct.topics.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    </section>
    <div class="privacy-callout">
      <strong>隱私保護聲明：</strong>${esc(PROFILE.privacyNote)}
    </div>
  `;
}

function renderSubtab(key) {
  const panel = document.getElementById('subtabPanel');
  if (!panel) return;
  if (key === 'gov') {
    panel.innerHTML = `<ul class="record-list">${PROFILE.projects.govIndustry.map((p) => `
      <li class="record-item">
        <div class="record-title">${esc(p.code)} · ${esc(p.title)}</div>
        <div class="record-meta">
          <span class="badge-pill">${esc(p.org)}</span>
          <span>${esc(p.role)}</span>
          <span>${esc(p.period)}</span>
          <span>NT$ ${esc(p.amount)}</span>
        </div>
      </li>`).join('')}</ul>`;
  } else if (key === 'nstc-pi' || key === 'nstc-co') {
    const list = key === 'nstc-pi' ? PROFILE.projects.nstcPI : PROFILE.projects.nstcCoPI;
    panel.innerHTML = `<ul class="record-list">${list.map((p) => `
      <li class="record-item">
        <div class="record-title">${esc(p.code)} · ${esc(p.title)}</div>
        <div class="record-meta"><span>${esc(p.period)}</span><span>經費：NT$ ${esc(p.amount)}</span></div>
      </li>`).join('')}</ul>`;
  } else if (key === 'awards') {
    panel.innerHTML = `<ul class="record-list">${PROFILE.awards.map((a) => `
      <li class="record-item">
        <div class="record-title">${esc(a.title)}</div>
        <div class="record-meta"><span class="badge-pill">${esc(a.year)}</span><span>${esc(a.detail)}</span></div>
      </li>`).join('')}</ul>`;
  } else if (key === 'journals') {
    panel.innerHTML = `<ul class="record-list">${PROFILE.publications.journals.map((j) => `
      <li class="record-item">
        <div class="record-meta" style="margin-bottom:0.25rem;"><span class="badge-pill">${esc(j.id)}</span><span class="badge-pill">${esc(j.badge)}</span></div>
        <div>${esc(j.text)}${j.doi ? ` <a href="${esc(j.doi)}" target="_blank" rel="noopener noreferrer">DOI</a>` : ''}</div>
      </li>`).join('')}</ul>`;
  } else if (key === 'conf-intl' || key === 'conf-tw' || key === 'reports') {
    const list = key === 'conf-intl' ? PROFILE.publications.conferencesIntl
      : key === 'conf-tw' ? PROFILE.publications.conferencesDomestic
      : PROFILE.publications.reports;
    panel.innerHTML = `<ul class="record-list">${list.map((line) => `<li class="record-item">${esc(line)}</li>`).join('')}</ul>`;
  }
}

// ---- Build bottom chapter tabs ----
function buildTabs() {
  tabsWrap.innerHTML = PROFILE.chapters.map((ch) => `
    <button type="button" class="chapter-tab" data-chapter="${esc(ch.id)}" style="--tab-accent:${esc(ch.accent)};">
      <span class="tab-swatch" aria-hidden="true"></span>
      <span>${esc(ch.short)}</span>
    </button>
  `).join('');

  tabsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chapter]');
    if (!btn) return;
    dockHint?.classList.add('is-faded');
    window.__campus?.focusChapter(btn.dataset.chapter);
  });
}

function updateActiveTab(chapterId) {
  for (const btn of tabsWrap.querySelectorAll('.chapter-tab')) {
    if (btn.dataset.chapter === chapterId) btn.setAttribute('aria-current', 'location');
    else btn.removeAttribute('aria-current');
  }
}

// ---- Open Paper Detail Sheet (<dialog closedby="any">) ----
let activeChapterIdx = -1;

function openChapterDialog(chapterId) {
  const idx = PROFILE.chapters.findIndex((c) => c.id === chapterId);
  if (idx < 0) return;
  activeChapterIdx = idx;
  const ch = PROFILE.chapters[idx];

  detailDialog.style.setProperty('--sheet-accent', ch.accent);
  document.getElementById('detailKicker').textContent = `地標 ${idx + 1} / ${PROFILE.chapters.length} · ${ch.landmark}`;
  document.getElementById('detailTitle').textContent = ch.short;
  document.getElementById('detailSub').textContent = ch.subtitle;
  const body = document.getElementById('detailBody');
  body.innerHTML = renderChapterBody(ch.id);
  body.scrollTop = 0;

  // Wire inner subtabs if present
  const subtabs = body.querySelectorAll('.inner-tab');
  if (subtabs.length) {
    renderSubtab(subtabs[0].dataset.subtab);
    subtabs.forEach((t) => {
      t.addEventListener('click', () => {
        subtabs.forEach((o) => o.setAttribute('aria-selected', String(o === t)));
        renderSubtab(t.dataset.subtab);
      });
    });
  }

  sfx.flap({ size: 0.34, up: true, seed: hashSeed('sheet', ch.id), key: ch.id });
  if (!detailDialog.open) detailDialog.showModal();
}

// Prev / Next chapter inside dialog
document.getElementById('btnPrevChapter').addEventListener('click', () => {
  const nextIdx = (activeChapterIdx - 1 + PROFILE.chapters.length) % PROFILE.chapters.length;
  window.__campus?.focusChapter(PROFILE.chapters[nextIdx].id);
});
document.getElementById('btnNextChapter').addEventListener('click', () => {
  const nextIdx = (activeChapterIdx + 1) % PROFILE.chapters.length;
  window.__campus?.focusChapter(PROFILE.chapters[nextIdx].id);
});

detailDialog.addEventListener('close', () => {
  detailDialog.returnValue = '';
  sfx.flap({ size: 0.28, up: false, seed: hashSeed('sheet', 'close'), key: 'sheet-close' });
});

// ---- Full Reader Mode (<dialog closedby="any"> for plain reading / printing) ----
function populateReader() {
  const host = document.getElementById('readerBody');
  host.innerHTML = PROFILE.chapters.map((ch) => `
    <section class="paper-subcard" style="--sheet-accent:${esc(ch.accent)};margin-bottom:1.1rem;">
      <span class="sheet-kicker" style="background:${esc(ch.accent)};">${esc(ch.landmark)}</span>
      <h2 style="font-size:1.25rem;margin:0.2rem 0 0.65rem;">${esc(ch.short)}</h2>
      ${ch.id === 'traffic-safety'
        ? `<p>${esc(PROFILE.projects.summary)}</p>
           <h3>近年政府／醫療／產學委託計畫（前 12 件）</h3>
           <ul class="record-list">${PROFILE.projects.govIndustry.slice(0, 12).map((p) => `<li class="record-item"><strong>${esc(p.code)}</strong> ${esc(p.title)}（${esc(p.org)}｜${esc(p.role)}｜${esc(p.period)}｜NT$ ${esc(p.amount)}）</li>`).join('')}</ul>
           <h3 style="margin-top:0.85rem;">國科會主持計畫（12 件）</h3>
           <ul class="record-list">${PROFILE.projects.nstcPI.map((p) => `<li class="record-item"><strong>${esc(p.code)}</strong> ${esc(p.title)}（${esc(p.period)}｜NT$ ${esc(p.amount)}）</li>`).join('')}</ul>`
        : ch.id === 'awards-pubs'
        ? `<h3>個人得獎與榮譽</h3>
           <ul class="record-list">${PROFILE.awards.map((a) => `<li class="record-item"><strong>${esc(a.year)}</strong> ${esc(a.title)} — ${esc(a.detail)}</li>`).join('')}</ul>
           <h3 style="margin-top:0.85rem;">期刊論文（16 篇）</h3>
           <ul class="record-list">${PROFILE.publications.journals.map((j) => `<li class="record-item"><strong>${esc(j.id)}</strong> [${esc(j.badge)}] ${esc(j.text)}</li>`).join('')}</ul>
           <h3 style="margin-top:0.85rem;">交通部運輸研究所專書報告（12 件）</h3>
           <ul class="record-list">${PROFILE.publications.reports.map((r) => `<li class="record-item">${esc(r)}</li>`).join('')}</ul>`
        : renderChapterBody(ch.id)}
    </section>
  `).join('');
}

btnReader.addEventListener('click', () => {
  if (!document.getElementById('readerBody').children.length) populateReader();
  sfx.flap({ size: 0.34, up: true, seed: hashSeed('reader'), key: 'reader' });
  readerDialog.showModal();
});
readerDialog.addEventListener('close', () => {
  readerDialog.returnValue = '';
  sfx.flap({ size: 0.28, up: false, seed: hashSeed('reader', 'close'), key: 'reader-close' });
});

// Overview button
btnOverview.addEventListener('click', () => {
  if (detailDialog.open) detailDialog.close();
  window.__campus?.resetOverview();
});

// WCAG 2.2.2 Motion Pause / Play toggle (label changes, no aria-pressed per Modern Web Guidance)
function syncPauseButton() {
  const paused = window.__campus?.isPaused?.() ?? false;
  btnPause.textContent = paused ? '恢復動態' : '暫停動態';
}
btnPause.addEventListener('click', () => {
  const next = !(window.__campus?.isPaused?.() ?? false);
  window.__campus?.setPaused?.(next);
  syncPauseButton();
});

// ---- Wire 3D Scene Bridge + Ready Cover ----
buildTabs();

function attachCampus() {
  if (!window.__campus) {
    requestAnimationFrame(attachCampus);
    return;
  }
  syncPauseButton();
  window.__campus.setOnChapterSelect((chapterId) => {
    updateActiveTab(chapterId);
    if (chapterId) {
      dockHint?.classList.add('is-faded');
      openChapterDialog(chapterId);
    }
  });
}
attachCampus();

function waitReady() {
  if (window.__papercraft?.ready) {
    if (coverStatus) coverStatus.textContent = '立體書展開中…';
    setTimeout(() => {
      cover?.classList.add('is-open');
      setTimeout(() => cover?.remove(), 820);
    }, 180);
    return;
  }
  requestAnimationFrame(waitReady);
}
if (!document.body.classList.contains('is-capture')) waitReady();
