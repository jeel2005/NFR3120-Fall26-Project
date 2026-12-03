// CODE REFERENCES:
// - require('express'), express.Router(), router.get(), res.render(), module.exports:
//   WebProject template (routes/index.js)
// - async / await with try / catch and passing errors to next(): Chapter 10 slides
//   and CRUD_Part-1 example (routes/book.js)
// - Creating a user with new User(...) and save(): MongoDB slides
// - req.body (form data): WebProject template (app.js, express.urlencoded)
// - arrow functions (=>): Demo/fat-arrow.js
// - if / else and string checks: Chapter 8
// - Login, Register and Logout routes, findOne(), req.session (userId and username),
//   req.session.destroy() and res.redirect()

let express = require('express');
let router = express.Router();
let User = require('../models/user');
let { hashPassword, checkPassword } = require('../helpers/password');

/* GET Login page. */
router.get('/login', (req, res, next) => {
  res.render('login', {
    title: 'Login',
    errors: [],
    username: '',
    required: req.query.required === '1',
    registered: req.query.registered === '1',
    loggedOut: req.query.loggedout === '1'
  });
});

/* POST Login form. */
router.post('/login', async (req, res, next) => {
  try {
    let username = String(req.body.username || '').trim();
    let password = String(req.body.password || '');

    let user = await User.findOne({ username: username });

    // The same message is used for a wrong username or a wrong password
    if (!user || !checkPassword(password, user.password))
    {
      return res.status(401).render('login', {
        title: 'Login',
        errors: ['Wrong username or password.'],
        username: username,
        required: false,
        registered: false,
        loggedOut: false
      });
    }

    // Remember the user in the session
    req.session.userId = user._id;
    req.session.username = user.username;
    res.redirect('/');
  }
  catch (err) {
    next(err);
  }
});

/* GET Register page. */
router.get('/register', (req, res, next) => {
  res.render('register', { title: 'Register', errors: [], username: '' });
});

/* POST Register form. */
router.post('/register', async (req, res, next) => {
  try {
    let username = String(req.body.username || '').trim();
    let password = String(req.body.password || '');
    let confirm = String(req.body.confirm || '');
    let errors = [];

    if (username.length < 3) errors.push('Username must be at least 3 characters.');
    if (password.length < 6) errors.push('Password must be at least 6 characters.');
    if (password != confirm) errors.push('Passwords do not match.');

    if (errors.length == 0)
    {
      let taken = await User.findOne({ username: username });
      if (taken) errors.push('That username is already taken.');
    }

    if (errors.length > 0)
    {
      return res.status(400).render('register', {
        title: 'Register',
        errors: errors,
        username: username
      });
    }

    // Save the new user with a hashed password
    let newUser = new User({ username: username, password: hashPassword(password) });
    await newUser.save();
    res.redirect('/login?registered=1');
  }
  catch (err) {
    next(err);
  }
});

/* GET Logout. */
router.get('/logout', (req, res, next) => {
  req.session.destroy(() => {
    res.redirect('/login?loggedout=1');
  });
});

module.exports = router;
