// utils 
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const method = require('method-override');
const authroutes = require('./routes/authroutes');
const eventroutes = require('./routes/events');
const adminroutes = require('./routes/admin');
const path = require('path');
const session = require('express-session');
const flash = require('connect-flash');

const setupExpressApp = () => {
    const app = express();
    app.set('view engine', 'ejs');
    app.set('views', __dirname + '/views');
    app.use(express.urlencoded({ extended: true }));
    app.use(method('_method'));
    app.use(express.static(path.join(__dirname, 'public')));

    // Session and flash middleware
    app.use(session({ 
      secret: 'Viswesh', 
      resave: true, 
      saveUninitialized: true 
    }));
    app.use(flash());

    return app;
};

const setupRoutes = (app) => {
    app.use(authroutes);
    app.use(eventroutes);
    app.use(adminroutes);
};

const startServer = (app, initialPort, maxRetries = 5) => {
    const tryListen = (port, attemptsLeft) => {
        const server = app.listen(port);

        server.on('listening', () => {
            console.log(`Server is running on http://localhost:${port}`);
        });

        server.on('error', (error) => {
            if (error.code === 'EADDRINUSE' && attemptsLeft > 0) {
                console.warn(`Port ${port} is in use. Trying port ${port + 1}...`);
                return tryListen(port + 1, attemptsLeft - 1);
            }

            console.error(`Failed to start server: ${error.message}`);
        });

        return server;
    };

    return tryListen(initialPort, maxRetries);
};

const initialize = () => {
    const PORT = Number(process.env.PORT) || 3000;
    const app = setupExpressApp();
    setupRoutes(app);
    return { app, PORT };
};

module.exports = {
    initialize,
    startServer,
};
