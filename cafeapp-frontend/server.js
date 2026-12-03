require('dotenv').config();

const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3001;
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3000';

// This is to forward website requests to the back-end server
app.use(createProxyMiddleware({
    target: BACKEND_URL,
    changeOrigin: true
}));

// This is to start the front end gateway
app.listen(PORT, () => {
    console.log('Frontend running on port ' + PORT);
    console.log('Backend connected at ' + BACKEND_URL);
});