const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const mongoose = require('mongoose');
const { makeExecutableSchema } = require('@graphql-tools/schema');
const { loadFilesSync } = require('@graphql-tools/load-files');
const { mergeTypeDefs } = require('@graphql-tools/merge');
const path = require('path');
const Hotel = require('./models/Hotel');


const { seedData } = require('./seed');

// Загружаем схему из файла .graphql
const typeDefs = mergeTypeDefs(loadFilesSync(path.join(__dirname, 'schema/**/*.graphql')));

const resolvers = {
    Query: {
        hotels: async (_, { city }) => Hotel.find(city ? { city } : {})
    }
};

const schema = makeExecutableSchema({ typeDefs, resolvers });
const app = express();
app.use('/graphql', graphqlHTTP({ schema, graphiql: true }));

const PORT = process.env.PORT || 4001;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/hotel_db';

mongoose.connect(MONGO_URL).then(async () => { // <-- Добавляем async
    console.log('Hotel Service Connected to MongoDB');

    // Запускаем заполнение БД (если она пуста)
    await seedData();

    app.listen(PORT, () => console.log(`Hotel Service on port ${PORT}`));
}).catch(err => {
    console.error('MongoDB error:', err);
    process.exit(1);
});