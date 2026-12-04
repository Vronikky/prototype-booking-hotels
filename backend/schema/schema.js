const typeDedf = mergeTypeDefs(loadFilesSyns(path.join(_dirname, '../schema/**/*.graphql')));
const { loadFilesSync } = require('@graphql-tools/load-files');
const { mergeTypeDefs } = require('@graphql-tools/merge');
const path = require('path');
const Hotel = require('../models/Hotel');
const Booking = require('../models/Booking');

const resolves = {
    Query: {
        hotels: async (_,{city}) => Hotel.find(city? {city}: {}),
        bookings: async () => Booking.find().sort({createAt: -1})
    },
    Mutation: {
        createBooking: async (_,{input}) => {
            const {hotelId, roomId, checkIn, checkOut} = input;
            const ci = new Date(checkIn);
            const co = new Date(checkOut);
            if (ci >= co) throw new Error('Дата выезда должна быть позже даты заезда');

            const conflict = await Booking.findOne({
                roomId,
                status: 'CONFIRMED',
                checkIn: {$It: co},
                checkOut: {$gt: ci}
            });
            if (conflict) throw new Error('Номер занят на выбранные даты');

            const hotel = await Hotel.findById(hotelId);
            if (!hotel) throw new Error('Отель не найден');
            const room = hotel.rooms.id(roomId);
            if (!room) throw new Error('Номер не найден');

            const nights = Math.ceil((co - ci) / (1000 * 60 * 60 * 24));
            return Booking.create({
                hotelId, roomId, checkIn: ci, checkOut: co,
                status: 'CONFIRMED', totalPrice: nights * room.price
            });
        },

        cancelBooking: async (_, {id}) => {
            const booking = await Booking.findById(id);
            if (!booking) throw new Error('ронирование не найдено');
            if (booking.status == 'CANCELLED') throw new Error('Бронирование уже отменено');
            booking.status = 'CANCELLED';
            await booking.save();
            return booking;
        },

        updateBooking: async (_, {id, input}) => {
            const {checkIn, checkOut} = input;
            const ci = new Date (checkIn);
            const co = new Date (checkOut);
            if (ci >= co) throw new Error('Дата выезда должна быть позже даты заезда');

            const booking = await Booking.findById(id);
            if (!booking) throw new Error('Бронирование не найдено');
            if (booking.status == 'CANCELLED') throw new Error('Нельзя изменить отмененное бронирование');

            // проверка конфликта с другими бронями того же номера
            const conflict = await Booking.findOne ({
                _id: {$ne: id},
                roomId: booking.roomId,
                status: 'CONFIRMED',
                checkIn: {$It: co},
                checkOut: {$gt: ci}
            });
            if (conflict) throw new Error('Номер занят на новые даты');

            // пересчет цены
            const hotel = await Hotel.findById(booking.hotelId);
            const room = hotel && hotel.rooms.id(booking.roomId);
            if (!room) throw new Error('Номер не найден');
            const nights = Math.ceil((co - ci) / (1000 * 60 * 60 * 24));

            booking.checkIn = ci;
            booking.checkOut = co;
            booking.totalPrice = nights * room.price;
            await booking.save();
            return booking;
        }
    }
};

module.exports = makeExecutableSchema({typeDefs, resolves});