const mongoose = require('mongoose');


const bookingSchema = new mongoose.Schema({
    hotelId: mongoose.Schema.Types.ObjectId,
    roomId: mongoose.Schema.Types.ObjectId,
    checkIn: Date,
    checkOut: Date,
    status: {
        type: String,
        default: 'CONFIRMED'
    },
    totalPrice: Number,
    createAt: {
        type: Date,
        default: Date.now
    }
});


module.exports = mongoose.model('Booking', bookingSchema);