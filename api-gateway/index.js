const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { loadSchema } = require('@graphql-tools/load');
const { UrlLoader } = require('@graphql-tools/url-loader');
const { stitchSchemas } = require('@graphql-tools/stitch');

async function createGateway() {
    // Загружаем схемы микросервисов
    const hotelSubschema = {
        schema: await loadSchema(process.env.HOTEL_SERVICE_URL, { loaders: [new UrlLoader()] })
    };
    const bookingSubschema = {
        schema: await loadSchema(process.env.BOOKING_SERVICE_URL, { loaders: [new UrlLoader()] })
    };

    // Объединяем их в единую схему
    const gatewaySchema = stitchSchemas({
        subschemas: [hotelSubschema, bookingSubschema]
    });

    const app = express();
    app.use('/graphql', graphqlHTTP({ schema: gatewaySchema, graphiql: true }));

    const PORT = 4000;
    app.listen(PORT, () => console.log(`API Gateway on port ${PORT}`));
}

createGateway().catch(console.error);