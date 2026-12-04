const mongoose = require('mongoose');
const Hotel = require('./models/Hotel');

async function seedData () {
    if ((await Hotel.countDocuments()) > 0) return;
    await Hotel.create ([
        {
            name: 'Grand Hotel', type: 'hotel', city: 'Moscow', address: 'Tverskaya 1',
            rooms: [
                {
                    _id: new mongoose.Types.ObjectId(), type: 'Standart', price: 5000, capacity: 2
                },
                {
                    _id: new mongoose.Types.ObjectId(), type: 'Lux', price: 12000, capacity: 2
                }
                ]
        },
        {
            name: 'Sea View', type: 'hotel', city: 'Sochi', address: 'Morskaya 5',
            rooms: [
                {
                    _id: new mongoose.Types.ObjectId(), type: 'Standart', price: 3000, capacity: 3
                },
                {
                    _id: new mongoose.Types.ObjectId(), type: 'Lux', price: 11000, capacity: 2
                }
            ]
        }
    ]);
    console.log('Seed data inserted');
}

module.exports = {seedData};

