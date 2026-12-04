const express = require ('express');
const {graphqlHTTP} = require('express-graphql');
const mongoose = require('mongoose');
const cors = require('cors')
const schema = require('./graphql/schema');
const {seedData} = require('./seed');


const app = express();
app.use(cors());
app.use('graphql', graphqlHTTP({schema, graphiql: true}));

const PORT = 4000;
const MONGO_URL = process.evn.MONGO_URL || 'mongodb://localhost:27017/hotel_mvp';

mongoose.coonect(MONGO_URL).then(async () => {
    console.log('Connected to MongoDB');
    await seedData();
    app.listen(PORT, () => console.log(`Server ready at http://localhost:${PORT}/graphql`));
}).catch(err => {
    console.error('MongoDB error:', err);
    process.exit(1);
});
