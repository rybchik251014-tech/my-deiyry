// === Частицы фона ===
const particlesContainer = document.getElementById('particles');
for (let i = 0; i < 30; i++) {
  const p = document.createElement('div');
  p.className = 'particle';
  p.style.left = Math.random() * 100 + '%';
  p.style.animationDelay = Math.random() * 20 + 's';
  p.style.animationDuration = (15 + Math.random() * 15) + 's';
  particlesContainer.appendChild(p);
}

// === Данные ===
let data = {
  tasks: JSON.parse(localStorage.getItem('tasks') || '[]'),
  ideas: JSON.parse(localStorage.getItem('ideas') || '[]'),
  reminders: JSON.parse(localStorage.getItem('reminders') || '[]'),
  taskFilter: 'all'
};

function save() {
  localStorage.setItem('tasks', JSON.stringify(data.tasks));
  localStorage.setItem('ideas', JSON.stringify(data.ideas));
  localStorage.setItem('reminders', JSON.stringify(data.reminders));
}

// === Вкладки ===
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'stats') renderStats();
  });
});

// === Уведомления (тосты) ===
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

// === ЗАДАЧИ ===
function addTask() {
  const title = document.getElementById('taskTitle').value.trim();
  const desc = document.getElementById('taskDesc').value.trim();
  if (!title) { toast('Введите название задачи'); return; }
  data.tasks.unshift({
    id: Date.now(),
    title, desc,
    done: false,
    created: new Date().toISOString()
  });
  document.getElementById('taskTitle').value = '';
  document.getElementById('taskDesc').value = '';
  save(); renderTasks();
  toast('✅ Задача добавлена');
}

function toggleTask(id) {
  const t = data.tasks.find(x => x.id === id);
  if (t) { t.done = !t.done; save(); renderTasks(); }
}

function deleteTask(id) {
  data.tasks = data.tasks.filter(x => x.id !== id);
  save(); renderTasks();
  toast('🗑️ Задача удалена');
}

function renderTasks() {
  const list = document.getElementById('taskList');
  let filtered = data.tasks;
  if (data.taskFilter === 'active') filtered = data.tasks.filter(t => !t.done);
  if (data.taskFilter === 'done') filtered = data.tasks.filter(t => t.done);

  if (filtered.length === 0) {
    list.innerHTML = '<div class="empty">Пока пусто. Добавь свою первую задачу!</div>';
    return;
  }

  list.innerHTML = filtered.map(t => `
    <div class="item ${t.done ? 'done' : ''}">
      <button class="icon-btn success" onclick="toggleTask(${t.id})">${t.done ? '↩️' : '✓'}</button>
      <div class="item-content">
        <div class="item-title"><span class="badge task">задача</span>${escapeHtml(t.title)}</div>
        ${t.desc ? `<div class="item-desc">${escapeHtml(t.desc)}</div>` : ''}
        <div class="item-meta">${formatDate(t.created)}</div>
      </div>
      <button class="icon-btn danger" onclick="deleteTask(${t.id})">🗑️</button>
    </div>
  `).join('');
}

document.querySelectorAll('#tasks .filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#tasks .filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    data.taskFilter = btn.dataset.filter;
    renderTasks();
  });
});

// === ИДЕИ ===
function addIdea() {
  const title = document.getElementById('ideaTitle').value.trim();
  const desc = document.getElementById('ideaDesc').value.trim();
  if (!title) { toast('Введи заголовок идеи'); return; }
  data.ideas.unshift({
    id: Date.now(),
    title, desc,
    created: new Date().toISOString()
  });
  document.getElementById('ideaTitle').value = '';
  document.getElementById('ideaDesc').value = '';
  save(); renderIdeas();
  toast('💡 Идея сохранена');
}

function deleteIdea(id) {
  data.ideas = data.ideas.filter(x => x.id !== id);
  save(); renderIdeas();
  toast('🗑️ Идея удалена');
}

function renderIdeas() {
  const list = document.getElementById('ideaList');
  if (data.ideas.length === 0) {
    list.innerHTML = '<div class="empty">Нет идей. Запиши свою первую!</div>';
    return;
  }
  list.innerHTML = data.ideas.map(i => `
    <div class="item">
      <div style="font-size:1.8rem;">💡</div>
      <div class="item-content">
        <div class="item-title"><span class="badge idea">идея</span>${escapeHtml(i.title)}</div>
        ${i.desc ? `<div class="item-desc">${escapeHtml(i.desc)}</div>` : ''}
        <div class="item-meta">${formatDate(i.created)}</div>
      </div>
      <button class="icon-btn danger" onclick="deleteIdea(${i.id})">🗑️</button>
    </div>
  `).join('');
}

// === НАПОМИНАНИЯ ===
function addReminder() {
  const title = document.getElementById('remTitle').value.trim();
  const time = document.getElementById('remTime').value;
  if (!title || !time) { toast('Заполни название и время'); return; }

  data.reminders.push({
    id: Date.now(),
    title,
    time: new Date(time).toISOString(),
    notified: false,
    created: new Date().toISOString()
  });
  data.reminders.sort((a, b) => new Date(a.time) - new Date(b.time));
  document.getElementById('remTitle').value = '';
  document.getElementById('remTime').value = '';
  save(); renderReminders();
  toast('⏰ Напоминание установлено');

  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

function deleteReminder(id) {
  data.reminders = data.reminders.filter(x => x.id !== id);
  save(); renderReminders();
}

function renderReminders() {
  const list = document.getElementById('reminderList');
  if (data.reminders.length === 0) {
    list.innerHTML = '<div class="empty">Нет напоминаний</div>';
    return;
  }
  list.innerHTML = data.reminders.map(r => {
    const t = new Date(r.time);
    const past = t < new Date();
    return `
      <div class="item" style="${past ? 'opacity:0.5;' : ''}">
        <div style="font-size:1.8rem;">⏰</div>
        <div class="item-content">
          <div class="item-title"><span class="badge reminder">напоминание</span>${escapeHtml(r.title)}</div>
          <div class="item-meta">${t.toLocaleString('ru-RU')} ${past ? '(прошло)' : ''}</div>
        </div>
        <button class="icon-btn danger" onclick="deleteReminder(${r.id})">🗑️</button>
      </div>
    `;
  }).join('');
}

// Проверка напоминаний каждую секунду
setInterval(() => {
  const now = new Date();
  data.reminders.forEach(r => {
    if (!r.notified && new Date(r.time) <= now) {
      r.notified = true;
      save();
      toast('⏰ Напоминание: ' + r.title);
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Напоминание', { body: r.title });
      }
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = 800;
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start(); osc.stop(ctx.currentTime + 0.5);
      } catch(e) {}
    }
  });
}, 1000);

// === КАЛЬКУЛЯТОР ===
let calcExpr = '';

function calcInput(v) {
  if (calcExpr === '0' && /[0-9]/.test(v)) calcExpr = '';
  calcExpr += v;
  updateCalc();
}

function calcClear() {
  calcExpr = '';
  document.getElementById('calcHistory').textContent = '';
  updateCalc();
}

function calcEqual() {
  if (!calcExpr) return;
  try {
    if (!/^[0-9+\-*/().\s]+$/.test(calcExpr)) throw new Error();
    const result = Function('"use strict";return (' + calcExpr + ')')();
    if (result === undefined || !isFinite(result)) throw new Error();
    document.getElementById('calcHistory').textContent = calcExpr + ' =';
    calcExpr = String(Math.round(result * 1e10) / 1e10);
    updateCalc();
  } catch(e) {
    document.getElementById('calcCurrent').textContent = 'Ошибка';
    setTimeout(() => { calcExpr = ''; updateCalc(); }, 1000);
  }
}

function updateCalc() {
  document.getElementById('calcCurrent').textContent = calcExpr || '0';
}

// Клавиатура для калькулятора
document.addEventListener('keydown', (e) => {
  if (!document.getElementById('calc').classList.contains('active')) return;
  if (/[0-9+\-*/().]/.test(e.key)) { e.preventDefault(); calcInput(e.key); }
  else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); calcEqual(); }
  else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') { e.preventDefault(); calcClear(); }
  else if (e.key === 'Backspace') { e.preventDefault(); calcExpr = calcExpr.slice(0, -1); updateCalc(); }
});

// === СТАТИСТИКА ===
function renderStats() {
  const totalTasks = data.tasks.length;
  const doneTasks = data.tasks.filter(t => t.done).length;
  const activeTasks = totalTasks - doneTasks;
  const totalIdeas = data.ideas.length;
  const upcomingReminders = data.reminders.filter(r => new Date(r.time) > new Date()).length;
  const completionRate = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card"><div class="stat-num">${totalTasks}</div><div class="stat-label">Всего задач</div></div>
    <div class="stat-card"><div class="stat-num">${activeTasks}</div><div class="stat-label">Активных</div></div>
    <div class="stat-card"><div class="stat-num">${doneTasks}</div><div class="stat-label">Выполнено</div></div>
    <div class="stat-card"><div class="stat-num">${completionRate}%</div><div class="stat-label">Прогресс</div></div>
    <div class="stat-card"><div class="stat-num">${totalIdeas}</div><div class="stat-label">Идей</div></div>
    <div class="stat-card"><div class="stat-num">${upcomingReminders}</div><div class="stat-label">Предстоящих</div></div>
  `;
}

// === Утилиты ===
function escapeHtml(s) {
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

// Enter для добавления
document.getElementById('taskTitle').addEventListener('keypress', e => { if (e.key === 'Enter') addTask(); });
document.getElementById('taskDesc').addEventListener('keypress', e => { if (e.key === 'Enter') addTask(); });
document.getElementById('ideaTitle').addEventListener('keypress', e => { if (e.key === 'Enter') document.getElementById('ideaDesc').focus(); });
document.getElementById('remTitle').addEventListener('keypress', e => { if (e.key === 'Enter') addReminder(); });

// Инициализация
renderTasks();
renderIdeas();
renderReminders();