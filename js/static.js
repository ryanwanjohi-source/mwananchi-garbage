const storageKey = 'mwananchiBookings';

function getBookings() {
  return JSON.parse(localStorage.getItem(storageKey) || '[]');
}

function saveBookings(bookings) {
  localStorage.setItem(storageKey, JSON.stringify(bookings));
}

function validatePhone(phone) {
  return phone.replace(/\D/g, '').length >= 9;
}

const bookForm = document.querySelector('#static-book-form');
if (bookForm) {
  bookForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const data = new FormData(bookForm);
    const fullname = data.get('fullname').trim();
    const phone = data.get('phone').trim();
    const message = document.querySelector('#static-form-message');

    if (!fullname) {
      message.textContent = 'Please enter your full name.';
      document.querySelector('#fullname').focus();
      return;
    }
    if (!validatePhone(phone)) {
      message.textContent = 'Please enter a valid phone number.';
      document.querySelector('#phone').focus();
      return;
    }

    const bookings = getBookings();
    bookings.unshift({
      id: Date.now(),
      fullname,
      phone,
      area: data.get('area'),
      service: data.get('service'),
      notes: data.get('notes').trim()
    });
    saveBookings(bookings);
    window.location.href = 'bookings.html';
  });
}

const editForm = document.querySelector('#static-edit-form');
if (editForm) {
  const id = Number(new URLSearchParams(window.location.search).get('id'));
  const booking = getBookings().find(function (item) { return item.id === id; });
  if (!booking) {
    editForm.innerHTML = '<p>No booking with that number.</p><p><a href="bookings.html">Back to bookings</a></p>';
  } else {
    editForm.elements.fullname.value = booking.fullname;
    editForm.elements.phone.value = booking.phone;
    editForm.elements.area.value = booking.area;
    editForm.elements.service.value = booking.service;
    editForm.elements.notes.value = booking.notes || '';
    editForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const data = new FormData(editForm);
      const phone = data.get('phone').trim();
      const message = document.querySelector('#static-form-message');
      if (!data.get('fullname').trim()) {
        message.textContent = 'Please enter your full name.';
        return;
      }
      if (!validatePhone(phone)) {
        message.textContent = 'Please enter a valid phone number.';
        return;
      }
      const bookings = getBookings();
      const index = bookings.findIndex(function (item) { return item.id === id; });
      bookings[index] = {
        id,
        fullname: data.get('fullname').trim(),
        phone,
        area: data.get('area'),
        service: data.get('service'),
        notes: data.get('notes').trim()
      };
      saveBookings(bookings);
      window.location.href = 'bookings.html';
    });
  }
}

const bookingsBody = document.querySelector('#bookings-body');
if (bookingsBody) {
  function renderBookings(filter) {
    const text = (filter || '').trim().toLowerCase();
    const bookings = getBookings();
    const filtered = bookings.filter(function (booking) {
      return [booking.fullname, booking.phone, booking.area, booking.service, booking.notes]
        .join(' ').toLowerCase().includes(text);
    });
    bookingsBody.innerHTML = '';
    filtered.forEach(function (booking) {
      const row = document.createElement('tr');
      row.innerHTML =
        '<td>' + booking.id + '</td>' +
        '<td>' + escapeHtml(booking.fullname) + '</td>' +
        '<td>' + escapeHtml(booking.phone) + '</td>' +
        '<td>' + escapeHtml(booking.area) + '</td>' +
        '<td>' + escapeHtml(booking.service) + '</td>' +
        '<td>' + escapeHtml(booking.notes || '') + '</td>' +
        '<td><a href="edit.html?id=' + booking.id + '">Edit</a> ' +
        '<button type="button" data-delete="' + booking.id + '">Delete</button></td>';
      bookingsBody.appendChild(row);
    });
    document.querySelector('#no-bookings').hidden = bookings.length > 0;
  }

  function escapeHtml(value) {
    const element = document.createElement('span');
    element.textContent = value;
    return element.innerHTML;
  }

  renderBookings('');
  const filter = document.querySelector('#static-filter');
  if (filter) {
    filter.addEventListener('input', function () { renderBookings(filter.value); });
  }
  bookingsBody.addEventListener('click', function (event) {
    const button = event.target.closest('[data-delete]');
    if (!button) return;
    if (!confirm('Delete this booking?')) return;
    const id = Number(button.dataset.delete);
    saveBookings(getBookings().filter(function (booking) { return booking.id !== id; }));
    renderBookings(document.querySelector('#static-filter').value);
  });
}
