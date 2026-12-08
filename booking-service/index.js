const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const mongoose = require('mongoose');
const { makeExecutableSchema } = require('@graphql-tools/schema');
const { loadFilesSync } = require('@graphql-tools/load-files');
const { mergeTypeDefs } = require('@graphql-tools/merge');
const path = require('path');
const Booking = require('./models/Booking');

// Загружаем схему из файла .graphql
const typeDefs = mergeTypeDefs(loadFilesSync(path.join(__dirname, 'schema/**/*.graphql')));

const resolvers = {
    Query: {
        bookings: async () => Booking.find().sort({ createAt: -1 })
    },
    Mutation: {
        createBooking: async (_, { input }) => {
            const { hotelId, roomId, checkIn, checkOut } = input;
            const ci = new Date(checkIn);
            const co = new Date(checkOut);
            if (ci >= co) throw new Error('Дата выезда должна быть позже даты заезда');

            // Проверка конфликта
            const conflict = await Booking.findOne({
                roomId, status: 'CONFIRMED',
                checkIn: { $lt: co }, checkOut: { $gt: ci }
            });
            if (conflict) throw new Error('Номер занят на выбранные даты');

            const nights = Math.ceil((co - ci) / (1000 * 60 * 60 * 24));

            return Booking.create({
                hotelId, roomId, checkIn: ci, checkOut: co,
                status: 'CONFIRMED', totalPrice: nights * 5000 // Заглушка цены
            });
        },
        cancelBooking: async (_, { id }) => {
            const booking = await Booking.findById(id);
            if (!booking) throw new Error('Бронирование не найдено');
            booking.status = 'CANCELLED';
            await booking.save();
            return booking;
        },
        updateBooking: async (_, { id, input }) => {
            const { checkIn, checkOut } = input;
            const ci = new Date(checkIn);
            const co = new Date(checkOut);
            if (ci >= co) throw new Error('Дата выезда должна быть позже даты заезда');

            const booking = await Booking.findById(id);
            if (!booking) throw new Error('Бронирование не найдено');

            const conflict = await Booking.findOne({
                _id: { $ne: id }, roomId: booking.roomId, status: 'CONFIRMED',
                checkIn: { $lt: co }, checkOut: { $gt: ci }
            });
            if (conflict) throw new Error('Номер занят на новые даты');

            booking.checkIn = ci;
            booking.checkOut = co;
            await booking.save();
            return booking;
        }
    }
};

const schema = makeExecutableSchema({ typeDefs, resolvers });
const app = express();
app.use('/graphql', graphqlHTTP({ schema, graphiql: true }));

const PORT = process.env.PORT || 4002;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/booking_db';

mongoose.connect(MONGO_URL).then(() => {
    console.log('Booking Service Connected to MongoDB');
    app.listen(PORT, () => console.log(`Booking Service on port ${PORT}`));
}).catch(err => {
    console.error('MongoDB error:', err);
    process.exit(1);
});