const config = require('./src/config');
const app = require('./src/app');

//start server
app.listen(config.port, (error) => {
    if (error) throw error;
    console.log(`Server is running at http://localhost:${config.port}`);
});
