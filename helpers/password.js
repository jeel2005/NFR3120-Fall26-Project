// CODE REFERENCES:
// - module.exports and arrow functions: WebProject template (routes/index.js) and Demo/fat-arrow.js
// - require('crypto'), scryptSync, randomBytes and timingSafeEqual
//   crypto is built into Node.js.

let crypto = require('crypto');

// Turns a password into "salt:hash" so the real password is never saved
let hashPassword = (password) =>
{
  let salt = crypto.randomBytes(16).toString('hex');
  let hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return salt + ':' + hash;
};

// Checks a typed password against the saved "salt:hash"
let checkPassword = (password, saved) =>
{
  let parts = saved.split(':');
  let hash = crypto.scryptSync(password, parts[0], 64);
  return crypto.timingSafeEqual(hash, Buffer.from(parts[1], 'hex'));
};

module.exports = { hashPassword, checkPassword };
