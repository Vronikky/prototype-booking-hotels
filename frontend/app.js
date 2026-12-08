const API = '/graphql';

async function gql(query, variables) {
    const res = await fetch(API, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({query, variables})
    });
    const json = await res.json();
    if (json.errors) throw new Error(json.errors[0].message);
    return json.data;
}

async function searchHotels() {
    const city = document.getElementById('city').value;
    const checkIn = document.getElementById('checkIn').value;
    const checkOut = document.getElementById('checkOut').value;

    // Проверка дат
    if (checkIn && checkOut && new Date(checkIn) >= new Date(checkOut)) {
        return alert('Дата выезда должна быть позже даты заезда!');
    }

    try {
        const data = await gql(QUERIES.HOTELS, {city});
        const results = document.getElementById('results');
        if (!data.hotels || data.hotels.length === 0) {
            results.innerHTML = '<p>Ничего не найдено</p>';
            return;
        }
        results.innerHTML = data.hotels.map(h => `
            <div class="hotel"> 
                <h3>${h.name} - ${h.city}</h3>
                <p>${h.address}</p>
                ${h.rooms.map(r => `
                <div class="room">
                <span>${r.type} - ${r.price} руб./ночь (до ${r.capacity} чел.)</span>
                    <button onclick="book('${h._id}', '${r._id}')">Забронировать</button>
                </div>
            `).join('')}
            </div>   
        `).join('');
    } catch (e) {
        alert("Ошибка при поиске: " + e.message);
    }
}

async function book(hotelId, roomId) {
    const checkIn = document.getElementById('checkIn').value;
    const checkOut = document.getElementById('checkOut').value;
    if (!checkIn || !checkOut) return alert('Укажите даты');
    try {
        const data = await gql(QUERIES.CREATE_BOOKING, {
            input: { hotelId, roomId, checkIn, checkOut }
        });
        alert(`Бронь создана. Статус: ${data.createBooking.status}`);
        loadBookings();
    } catch (e) {
        alert(e.message);
    }
}

async function loadBookings() {
    try {
        const data = await gql(QUERIES.BOOKINGS);
        const list = document.getElementById('bookingList');
        if (!data.bookings || data.bookings.length === 0) {
            list.innerHTML = '<p>Бронирований пока нет</p>';
            return;
        }
        list.innerHTML = data.bookings.map(b => {
            // Если бронь отменена, кнопки не показываем
            const buttons = b.status !== 'CANCELLED' ? `
                <button onclick="cancelBooking('${b._id}')" style="background: #ff4d4d; color: white;">Отменить</button>
                <button onclick="updateBooking('${b._id}')" style="background: #4da6ff; color: white;">Изменить даты</button>
            ` : '';

            return `
            <div class="booking" style="border: 1px solid #ccc; padding: 10px; margin: 5px 0;">
                <b>${b.status}</b> | ${b.checkIn.slice(0, 10)} -> ${b.checkOut.slice(0, 10)} | ${b.totalPrice} Руб
                <br><br>
                ${buttons}
            </div>
            `;
        }).join('');
    } catch (e) {
        console.error(e);
    }
}

// Функция отмены брони
async function cancelBooking(id) {
    if (!confirm('Вы уверены, что хотите отменить бронь?')) return;
    try {
        await gql(QUERIES.CANCEL_BOOKING, {id});
        alert('Бронь успешно отменена');
        loadBookings(); // Обновляем список
    } catch (e) {
        alert('Ошибка: ' + e.message);
    }
}

// Функция изменения дат брони
async function updateBooking(id) {
    const newCheckIn = prompt('Введите новую дату заезда (ГГГГ-ММ-ДД):', '2026-12-25');
    const newCheckOut = prompt('Введите новую дату выезда (ГГГГ-ММ-ДД):', '2026-12-28');
    if (!newCheckIn || !newCheckOut) return;

    try {
        await gql(QUERIES.UPDATE_BOOKING, {
            id: id,
            input: { checkIn: newCheckIn, checkOut: newCheckOut }
        });
        alert('Бронь успешно изменена');
        loadBookings(); // Обновляем список
    } catch (e) {
        alert('Ошибка: ' + e.message);
    }
}

const today = new Date().toISOString().split('T')[0];
document.getElementById('checkIn').value = today;
document.getElementById('checkOut').value = new Date(Date.now() + 86400000).toISOString().split('T')[0];
loadBookings();