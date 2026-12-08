const mongoose = require('mongoose');


const roomSchema = new mongoose.Schema({
    type: String,
    price: Number,
    capacity: Number
});

const hotelSchema = new mongoose.Schema({
    name: String,
    type: String,
    city: String,
    address: String,
    rooms: [roomSchema]
});


module.exports = mongoose.model('Hotel', hotelSchema);