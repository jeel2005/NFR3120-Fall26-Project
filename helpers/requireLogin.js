// CODE REFERENCES:
// - Express middleware function (req, res, next) and module.exports: WebProject template (app.js and routes/index.js)
// - req.session (from express-session): MongoDB slides
// - Checking that the user is logged in and redirecting to /login

// Put this in front of any route that must be protected.
// If nobody is logged in, send the visitor to the Login page instead.
let requireLogin = (req, res, next) =>
{
  if (!req.session.userId)
  {
    return res.redirect('/login?required=1');
  }
  next();
};

module.exports = requireLogin;
