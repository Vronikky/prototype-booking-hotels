const QUERIES = {
    HOTELS: `query($city: String) {
        hotels(city: $city) {
            _id
            name
            city
            address
            rooms {_id type price capacity}
        }
    }`,

    BOOKINGS: `{ 
        bookings {status checkIn checkOut totalPrice} 
    }`,

    CREATE_BOOKING: `mutation($input: BookingInput!) {
        createBooking(input: $input)
        {status totalPrice}
    }`,

    CANCEL_BOOKING: `mutation($id: ID!) {
        cancelBooking(id: $id) {_id, status}
    }`,

    UPDATE_BOOKING: `mutation($id: ID!, $input: UpdateBookingInput!) {
        updateBooking(id: $id, input: $input) {
            _id checkIn checkOut status totalPrice
        }
    }`
};