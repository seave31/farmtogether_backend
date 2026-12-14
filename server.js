const express = require('express');

const app = express()

const PORT = 3000;

// Middleware to read JSON data
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Hello World! Express.js is working!');
});

app.get('/api/users', (req, res) => {
    res.json([
        {
            id: 1,
            name: 'Manin'
        },
        {
            id: 2,
            name: 'Yawin'
        }
    ]);
});

//start server
app.listen(PORT, () => {
    console.log(`Server is running at htttp://localhost:${PORT}`);
});