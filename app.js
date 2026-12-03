// CODE REFERENCES:
// - Express app setup (requires, view engine, middleware, static folders, 404 and error handlers,
//   using the routers): WebProject template (app.js)
// - Connecting with mongoose.connect() and the connection error / open messages:
//   CRUD_Part-1 example (config/app.js) and MongoDB slides
// - The database address comes from config/db.js
// - express-session setup (session middleware with a secret): MongoDB slides
// - SESSION_SECRET from the .env file, app.locals and res.locals (site name and the logged-in user
//   for the navigation bar)

let createError = require('http-errors');
let express = require('express');
let path = require('path');
let cookieParser = require('cookie-parser');
let logger = require('morgan');
let session = require('express-session');
let mongoose = require('mongoose');
let DB = require('./config/db');

let indexRouter = require('./routes/index');
let authRouter = require('./routes/auth');
let usersRouter = require('./routes/users');

let app = express();

// Connect to MongoDB Atlas
mongoose.connect(DB.URI).catch(err => { console.log('Could not connect to MongoDB: ' + err.message); });
let mongoDB = mongoose.connection;
mongoDB.on('error',console.error.bind(console,'Connection Error'));
mongoDB.once('open',()=>{
  console.log('Connected to MongoDB')
});

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');


app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname,'node_modules')));

// Sessions keep a user logged in between pages (the secret comes from the .env file)
let sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret)
{
  console.log('SESSION_SECRET is missing in the .env file. Using a default one (not safe for a real site).');
  sessionSecret = 'dev-only-secret';
}
app.use(session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false
}));

// Site name and team name, available in every view
app.locals.site = { name: 'Bean There Cafe', team: 'Bean Team' };

// The name of the logged-in user (or null) for every view. The navigation bar uses it.
app.use((req, res, next) => {
  res.locals.currentUser = req.session.username || null;
  next();
});

app.use('/', indexRouter);
app.use('/', authRouter);
app.use('/users', usersRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error', { title: 'Error' });
});

module.exports = app;
