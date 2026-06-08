// ===== CONFIGURACIÓN =====
const CONFIG = {
  whatsappNumber: '573189306234',
  barberoNombre: 'Ducketsa',
  adminUser: 'admin',
  adminPass: 'ducketsa2025',

  // Horarios disponibles según el día
  getSlots: function(date) {
    const day = date.getDay(); // 0=Dom, 1=Lun ... 6=Sáb
    const isWeekendOrHoliday = (day === 0 || day === 6) || isHoliday(date);
    if (isWeekendOrHoliday) {
      return generateSlots('07:00', '20:00', 30);
    } else {
      const morning = generateSlots('07:00', '11:00', 30);
      const evening = generateSlots('19:00', '21:00', 30);
      return [...morning, ...evening];
    }
  }
};

// Festivos colombianos 2025 (formato MM-DD)
const HOLIDAYS_2025 = [
  '01-01','01-06','03-24','04-17','04-18','05-01',
  '06-02','06-23','06-30','07-20','08-07','08-18',
  '10-13','11-03','11-17','12-08','12-25'
];

function isHoliday(date) {
  const key = String(date.getMonth()+1).padStart(2,'0') + '-' + String(date.getDate()).padStart(2,'0');
  return HOLIDAYS_2025.includes(key);
}

function generateSlots(start, end, stepMin) {
  const slots = [];
  let [h, m] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  while (h < endH || (h === endH && m < endM)) {
    slots.push(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`);
    m += stepMin;
    if (m >= 60) { h += Math.floor(m/60); m = m % 60; }
  }
  return slots;
}

// ===== ALMACENAMIENTO LOCAL =====
function getBookings() {
  return JSON.parse(localStorage.getItem('ducketsa_bookings') || '[]');
}

function saveBooking(booking) {
  const bookings = getBookings();
  bookings.push(booking);
  localStorage.setItem('ducketsa_bookings', JSON.stringify(bookings));
}

function isSlotTaken(dateStr, time) {
  return getBookings().some(b => b.date === dateStr && b.time === time);
}

// ===== ESTADO =====
let currentDate = new Date();
let calYear = currentDate.getFullYear();
let calMonth = currentDate.getMonth();
let selectedDate = null;
let selectedTime = null;
let currentUser = JSON.parse(localStorage.getItem('ducketsa_user') || 'null');

// ===== NAVBAR =====
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  nav.style.borderBottomColor = window.scrollY > 50
    ? 'rgba(201,168,76,0.5)' : 'rgba(201,168,76,0.3)';
});

function toggleMenu() {
  document.querySelector('.nav-links').classList.toggle('open');
}

// Cierra el menú al hacer click en un link
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelector('.nav-links').classList.remove('open');
  });
});

// ===== STEPS DE RESERVA =====
function goToStep2() {
  const name = document.getElementById('clientName').value.trim();
  if (!name) { alert('Por favor ingresa tu nombre'); return; }
  document.getElementById('step1').classList.add('hidden');
  document.getElementById('step2').classList.remove('hidden');
  renderCalendar();
}

function goToStep1() {
  document.getElementById('step2').classList.add('hidden');
  document.getElementById('step1').classList.remove('hidden');
}

// ===== CALENDARIO =====
function renderCalendar() {
  const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  document.getElementById('calMonthYear').textContent = `${months[calMonth]} ${calYear}`;

  const grid = document.getElementById('calGrid');
  grid.innerHTML = '';

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const today = new Date();
  today.setHours(0,0,0,0);

  // Espacios vacíos al inicio
  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-day empty';
    grid.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(calYear, calMonth, d);
    const div = document.createElement('div');
    div.className = 'cal-day';
    div.textContent = d;

    if (date < today) {
      div.classList.add('past');
    } else {
      if (date.toDateString() === today.toDateString()) div.classList.add('today');
      if (selectedDate && date.toDateString() === selectedDate.toDateString()) div.classList.add('selected');
      div.addEventListener('click', () => selectDate(date, div));
    }
    grid.appendChild(div);
  }
}

function selectDate(date, el) {
  document.querySelectorAll('.cal-day').forEach(d => d.classList.remove('selected'));
  el.classList.add('selected');
  selectedDate = date;
  selectedTime = null;
  document.getElementById('confirmBtn').disabled = true;
  renderTimeSlots(date);
}

function renderTimeSlots(date) {
  const dateStr = date.toISOString().split('T')[0];
  const slots = CONFIG.getSlots(date);
  const container = document.getElementById('timeSlots');
  container.innerHTML = '';

  const label = date.toLocaleDateString('es-CO', { weekday:'long', day:'numeric', month:'long' });
  document.getElementById('selectedDateLabel').textContent =
    '🕐 Horarios disponibles — ' + label.charAt(0).toUpperCase() + label.slice(1);

  slots.forEach(time => {
    const taken = isSlotTaken(dateStr, time);
    const div = document.createElement('div');
    div.className = 'slot' + (taken ? ' taken' : '');
    div.textContent = taken ? '' : time;
    div.title = taken ? 'No disponible' : time;
    if (!taken) {
      div.addEventListener('click', () => {
        document.querySelectorAll('.slot').forEach(s => s.classList.remove('selected'));
        div.classList.add('selected');
        selectedTime = time;
        document.getElementById('confirmBtn').disabled = false;
      });
    }
    container.appendChild(div);
  });

  document.getElementById('timeSlotsSection').classList.remove('hidden');
}

function prevMonth() {
  calMonth--;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  selectedDate = null; selectedTime = null;
  document.getElementById('timeSlotsSection').classList.add('hidden');
  renderCalendar();
}

function nextMonth() {
  calMonth++;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  selectedDate = null; selectedTime = null;
  document.getElementById('timeSlotsSection').classList.add('hidden');
  renderCalendar();
}

// ===== CONFIRMAR RESERVA =====
function confirmBooking() {
  if (!selectedDate || !selectedTime) return;

  const name = document.getElementById('clientName').value.trim();
  const phone = document.getElementById('clientPhone').value.trim();
  const service = document.getElementById('serviceSelect').value;
  const serviceLabel = service === 'peluquiada'
    ? 'Peluquiada — $15.000'
    : 'Peluquiada + Barba & Cejas — $17.000';

  const dateStr = selectedDate.toISOString().split('T')[0];
  const dateLabel = selectedDate.toLocaleDateString('es-CO', {
    weekday:'long', day:'numeric', month:'long', year:'numeric'
  });

  const booking = {
    id: Date.now(),
    name, phone, service: serviceLabel,
    date: dateStr, dateLabel, time: selectedTime,
    createdAt: new Date().toISOString()
  };

  saveBooking(booking);

  // Notificación por WhatsApp al barbero
  const msg = `🔔 *NUEVA RESERVA — Barber Shop Ducketsa*\n\n` +
    `👤 Cliente: ${name}\n` +
    `📞 WhatsApp: ${phone || 'No indicado'}\n` +
    `✂ Servicio: ${serviceLabel}\n` +
    `📅 Fecha: ${dateLabel}\n` +
    `🕐 Hora: ${selectedTime}\n\n` +
    `_Confirma o contacta al cliente._`;

  const waURL = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  window.open(waURL, '_blank');

  // Mostrar confirmación
  document.getElementById('confirmDetails').innerHTML = `
    <p><strong>Nombre:</strong> ${name}</p>
    <p><strong>Servicio:</strong> ${serviceLabel}</p>
    <p><strong>Fecha:</strong> ${dateLabel}</p>
    <p><strong>Hora:</strong> ${selectedTime}</p>
  `;

  document.getElementById('step2').classList.add('hidden');
  document.getElementById('step3').classList.remove('hidden');
}

function newBooking() {
  selectedDate = null; selectedTime = null;
  document.getElementById('clientName').value = '';
  document.getElementById('clientPhone').value = '';
  document.getElementById('timeSlotsSection').classList.add('hidden');
  document.getElementById('step3').classList.add('hidden');
  document.getElementById('step1').classList.remove('hidden');
  document.getElementById('confirmBtn').disabled = true;
}

// ===== ESTADO DEL LOCAL =====
function updateStatus() {
  const now = new Date();
  const day = now.getDay();
  const h = now.getHours();
  const min = now.getMinutes();
  const timeNum = h * 60 + min;
  const isWeekend = day === 0 || day === 6 || isHoliday(now);

  let open = false;
  if (isWeekend) {
    open = (timeNum >= 7*60 && timeNum < 20*60);
  } else {
    open = (timeNum >= 7*60 && timeNum < 11*60) || (timeNum >= 19*60 && timeNum < 21*60);
  }

  const banner = document.getElementById('statusBanner');
  if (open) {
    banner.textContent = '🟢 Estamos ABIERTOS ahora mismo';
    banner.className = 'status-banner open';
  } else {
    banner.textContent = '🔴 Estamos CERRADOS en este momento';
    banner.className = 'status-banner closed';
  }
}

updateStatus();
setInterval(updateStatus, 60000);

// ===== MODAL USUARIO =====
function openUserModal() {
  document.getElementById('userModal').classList.remove('hidden');
  if (currentUser && currentUser.role === 'admin') {
    showAdminPanel();
  } else if (currentUser && currentUser.role === 'client') {
    showClientPanel();
  }
}

function closeUserModal() {
  document.getElementById('userModal').classList.add('hidden');
}

document.getElementById('userModal').addEventListener('click', function(e) {
  if (e.target === this) closeUserModal();
});

function showTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.add('hidden'));
  document.getElementById(tabId).classList.remove('hidden');
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  event.target.classList.add('active');
}

// ===== LOGIN CLIENTE (sin contraseña) =====
function loginClient() {
  const name = document.getElementById('clientLoginName').value.trim();
  if (!name) { alert('Por favor ingresa tu nombre'); return; }
  currentUser = { role: 'client', name };
  localStorage.setItem('ducketsa_user', JSON.stringify(currentUser));
  showClientPanel();
}

function showClientPanel() {
  document.getElementById('modalContent').classList.add('hidden');
  document.getElementById('clientPanel').classList.remove('hidden');

  const bookings = getBookings().filter(b =>
    b.name.toLowerCase() === currentUser.name.toLowerCase()
  );

  const list = document.getElementById('clientBookingsList');
  if (bookings.length === 0) {
    list.innerHTML = '<p class="no-bookings">No tienes reservas aún.<br>¡Reserva tu primer turno!</p>';
  } else {
    list.innerHTML = bookings.reverse().map(b => `
      <div class="booking-item">
        <strong>${b.dateLabel}</strong> — ${b.time}
        <p>${b.service}</p>
      </div>
    `).join('');
  }
}

function logoutClient() {
  currentUser = null;
  localStorage.removeItem('ducketsa_user');
  document.getElementById('clientPanel').classList.add('hidden');
  document.getElementById('modalContent').classList.remove('hidden');
  document.getElementById('clientLoginName').value = '';
}

// ===== LOGIN ADMIN =====
function loginAdmin() {
  const user = document.getElementById('adminUser').value.trim();
  const pass = document.getElementById('adminPass').value;
  if (user === CONFIG.adminUser && pass === CONFIG.adminPass) {
    currentUser = { role: 'admin', name: 'Administrador' };
    localStorage.setItem('ducketsa_user', JSON.stringify(currentUser));
    showAdminPanel();
  } else {
    alert('Usuario o contraseña incorrectos');
  }
}

function showAdminPanel() {
  document.getElementById('modalContent').classList.add('hidden');
  document.getElementById('adminPanel').classList.remove('hidden');

  const bookings = getBookings();
  const list = document.getElementById('adminBookingsList');

  if (bookings.length === 0) {
    list.innerHTML = '<p class="no-bookings">No hay reservas aún.</p>';
  } else {
    list.innerHTML = bookings.reverse().map(b => `
      <div class="booking-item">
        <strong>${b.name}</strong> — ${b.time} del ${b.dateLabel}
        <p>${b.service}</p>
        ${b.phone ? `<p>📞 ${b.phone}</p>` : ''}
      </div>
    `).join('');
  }
}

function logoutAdmin() {
  currentUser = null;
  localStorage.removeItem('ducketsa_user');
  document.getElementById('adminPanel').classList.add('hidden');
  document.getElementById('modalContent').classList.remove('hidden');
  document.getElementById('adminUser').value = '';
  document.getElementById('adminPass').value = '';
}
