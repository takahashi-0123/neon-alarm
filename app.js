'use strict';

/* ===== State ===== */
let alarms = [];
let firingAlarmId = null;
let audioCtx = null;
let noiseSource = null;
let tickInterval = null;

/* ===== Audio ===== */
function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playAlarmSound() {
  const ctx = getAudioContext();

  const freqs = [880, 1100, 880, 1100];
  let time = ctx.currentTime;

  freqs.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0, time + i * 0.25);
    gain.gain.linearRampToValueAtTime(0.3, time + i * 0.25 + 0.02);
    gain.gain.linearRampToValueAtTime(0.2, time + i * 0.25 + 0.22);
    gain.gain.linearRampToValueAtTime(0, time + i * 0.25 + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(time + i * 0.25);
    osc.stop(time + i * 0.25 + 0.25);
  });
}

function startContinuousAlarm() {
  playAlarmSound();
  noiseSource = setInterval(playAlarmSound, 1200);
}

function stopContinuousAlarm() {
  if (noiseSource) {
    clearInterval(noiseSource);
    noiseSource = null;
  }
}

/* ===== Persistence ===== */
function saveAlarms() {
  localStorage.setItem('neon-alarms', JSON.stringify(alarms));
}

function loadAlarms() {
  try {
    const stored = localStorage.getItem('neon-alarms');
    if (stored) {
      alarms = JSON.parse(stored);
    }
  } catch {
    alarms = [];
  }
}

/* ===== Clock ===== */
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');

  document.getElementById('clockDisplay').textContent = `${h}:${m}:${s}`;

  const days = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'];
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  const dateStr = `${now.getFullYear()}年 ${months[now.getMonth()]} ${now.getDate()}日 ${days[now.getDay()]}`;
  document.getElementById('clockDate').textContent = dateStr;

  const hour = now.getHours();
  let period = '';
  if (hour >= 5 && hour < 12) period = 'AM · おはよう';
  else if (hour >= 12 && hour < 17) period = 'PM · こんにちは';
  else if (hour >= 17 && hour < 21) period = 'PM · こんばんは';
  else period = 'AM · おやすみ';
  document.getElementById('clockAmPm').textContent = period;
}

/* ===== Alarm Checking ===== */
function checkAlarms() {
  if (firingAlarmId !== null) return;

  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  for (const alarm of alarms) {
    if (!alarm.enabled) continue;
    if (alarm.time === currentTime && now.getSeconds() < 5) {
      if (alarm.lastFired !== currentTime) {
        alarm.lastFired = currentTime;
        saveAlarms();
        fireAlarm(alarm);
        return;
      }
    }
  }
}

function fireAlarm(alarm) {
  firingAlarmId = alarm.id;

  document.getElementById('firingTime').textContent = alarm.time;
  document.getElementById('firingLabel').textContent = alarm.label || 'アラーム';

  const modal = document.getElementById('alarmModal');
  modal.classList.add('visible');

  startContinuousAlarm();
  renderAlarmList();
}

/* ===== Modal Actions ===== */
function dismissAlarm() {
  stopContinuousAlarm();
  firingAlarmId = null;
  document.getElementById('alarmModal').classList.remove('visible');
  renderAlarmList();
}

function snoozeAlarm() {
  stopContinuousAlarm();

  const alarm = alarms.find(a => a.id === firingAlarmId);
  if (alarm) {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 5);
    const snoozeTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const snoozeAlarmObj = {
      id: Date.now(),
      time: snoozeTime,
      label: `💤 ${alarm.label || 'スヌーズ'}`,
      enabled: true,
      lastFired: null,
    };
    alarms.push(snoozeAlarmObj);
    alarms.sort((a, b) => a.time.localeCompare(b.time));
    saveAlarms();
  }

  firingAlarmId = null;
  document.getElementById('alarmModal').classList.remove('visible');
  renderAlarmList();
}

/* ===== Next Alarm Text ===== */
function getNextAlarmText(timeStr) {
  const now = new Date();
  const [h, m] = timeStr.split(':').map(Number);

  const alarmDate = new Date();
  alarmDate.setHours(h, m, 0, 0);

  if (alarmDate <= now) {
    alarmDate.setDate(alarmDate.getDate() + 1);
  }

  const diff = alarmDate - now;
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);

  if (hours === 0) return `${mins}分後`;
  if (mins === 0) return `${hours}時間後`;
  return `${hours}時間${mins}分後`;
}

/* ===== Render ===== */
function renderAlarmList() {
  const list = document.getElementById('alarmList');
  const emptyState = document.getElementById('emptyState');
  const countBadge = document.getElementById('alarmCount');

  countBadge.textContent = alarms.length;

  if (alarms.length === 0) {
    list.innerHTML = '';
    list.appendChild(emptyState);
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  const fragment = document.createDocumentFragment();

  alarms.forEach(alarm => {
    const item = document.createElement('div');
    item.className = `alarm-item ${alarm.enabled ? 'active' : 'disabled'}`;
    item.dataset.id = alarm.id;

    const isFiring = alarm.id === firingAlarmId;

    item.innerHTML = `
      <div class="alarm-time-display">${alarm.time}</div>
      <div class="alarm-info">
        <div class="alarm-label-text">${escapeHtml(alarm.label || 'アラーム')}</div>
        <div class="alarm-next">${alarm.enabled ? (isFiring ? '🔔 発火中！' : `次回: ${getNextAlarmText(alarm.time)}`) : 'オフ'}</div>
      </div>
      <div class="alarm-controls">
        <label class="toggle" title="${alarm.enabled ? 'オフにする' : 'オンにする'}">
          <input type="checkbox" ${alarm.enabled ? 'checked' : ''} data-action="toggle" data-id="${alarm.id}">
          <span class="toggle-slider"></span>
        </label>
        <button class="delete-btn" data-action="delete" data-id="${alarm.id}" title="削除">✕</button>
      </div>
    `;

    fragment.appendChild(item);
  });

  list.innerHTML = '';
  list.appendChild(emptyState);
  list.appendChild(fragment);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ===== Add Alarm ===== */
function addAlarm() {
  const timeInput = document.getElementById('alarmTimeInput');
  const labelInput = document.getElementById('alarmLabelInput');

  const time = timeInput.value;
  if (!time) {
    shakeElement(timeInput);
    return;
  }

  const alarm = {
    id: Date.now(),
    time,
    label: labelInput.value.trim(),
    enabled: true,
    lastFired: null,
  };

  alarms.push(alarm);
  alarms.sort((a, b) => a.time.localeCompare(b.time));
  saveAlarms();
  renderAlarmList();

  labelInput.value = '';

  const btn = document.getElementById('addAlarmBtn');
  btn.innerHTML = '<span class="btn-icon">✓</span> 追加しました！';
  btn.style.background = 'linear-gradient(135deg, #00d4ff, #00c48c)';
  setTimeout(() => {
    btn.innerHTML = '<span class="btn-icon">＋</span> 追加する';
    btn.style.background = '';
  }, 1500);
}

function shakeElement(el) {
  el.style.animation = 'none';
  el.offsetHeight;
  el.style.animation = 'shake-input 0.4s ease';
  setTimeout(() => { el.style.animation = ''; }, 400);
  el.focus();
}

/* ===== Event Delegation ===== */
function setupEvents() {
  document.getElementById('addAlarmBtn').addEventListener('click', addAlarm);

  document.getElementById('alarmTimeInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') addAlarm();
  });

  document.getElementById('alarmLabelInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') addAlarm();
  });

  document.getElementById('alarmList').addEventListener('change', e => {
    if (e.target.dataset.action === 'toggle') {
      const id = Number(e.target.dataset.id);
      const alarm = alarms.find(a => a.id === id);
      if (alarm) {
        alarm.enabled = e.target.checked;
        if (alarm.enabled) alarm.lastFired = null;
        saveAlarms();
        renderAlarmList();
      }
    }
  });

  document.getElementById('alarmList').addEventListener('click', e => {
    const btn = e.target.closest('[data-action="delete"]');
    if (btn) {
      const id = Number(btn.dataset.id);
      const item = btn.closest('.alarm-item');
      if (item) {
        item.style.transition = 'all 0.25s ease';
        item.style.opacity = '0';
        item.style.transform = 'translateX(20px) scale(0.95)';
        setTimeout(() => {
          alarms = alarms.filter(a => a.id !== id);
          saveAlarms();
          renderAlarmList();
        }, 240);
      }
    }
  });

  document.getElementById('dismissBtn').addEventListener('click', dismissAlarm);
  document.getElementById('snoozeBtn').addEventListener('click', snoozeAlarm);

  document.querySelector('.modal-backdrop').addEventListener('click', dismissAlarm);
}

/* ===== CSS for shake animation (injected) ===== */
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake-input {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-6px); }
    40% { transform: translateX(6px); }
    60% { transform: translateX(-4px); }
    80% { transform: translateX(4px); }
  }
`;
document.head.appendChild(shakeStyle);

/* ===== Init ===== */
function init() {
  loadAlarms();
  renderAlarmList();
  setupEvents();
  updateClock();
  setInterval(updateClock, 1000);
  tickInterval = setInterval(checkAlarms, 1000);
}

document.addEventListener('DOMContentLoaded', init);
