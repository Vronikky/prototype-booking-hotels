const API = '/graphql'


async function qql(query, variables) {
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
    const data = await gql (QUERIES.HOTELS, {city});
    const results = document.getElementById('results');
    if (!data.hotels.length) {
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
}


async function book(hotelId, roomId) {
    const checkIn = document.getElementById('checkIn').value;
    const checkOut = document.getElementById('checkOut').value;
    if (!checkIn || !checkOut) return alert('Укажите даты');
    try {
        const data = await gql(QUERIES.CREATE_BOOKING, {
            input: {
                hotelId, roomId, checkIn, checkOut
            }
        });
        alert(`Бронь создана. Статус: ${data.createBooking.status}, Сумма: ${data.createBooking.totalPrice} руб`);
        loadBookings();
    } catch (e) {
        alert(e.message);
    }
}

async function loadBookings() {
    const data = await gql (QUERIES.BOOKINGS);
    document.getElementById('bookingList').innerHTML = data.bookings.map(b =>
    `<div class="booking">
        ${b.status} | $ 
        {b.checkIn.slice(0, 10)} -> $
        {b.checkOut.slice(0, 10)} | $
        {b.totalPrice} Руб
    </div>
    `).join('') || <p>Бронирований пока нет</p>;
}


const today = new Date().toISOString().split('T')[0];
document.getElementById('checkIn').value = today;
document.getElementById('checkOut').value = new Date(Date.now() +
    86400000).toISOString().split('T')[0];
loadBookings();
