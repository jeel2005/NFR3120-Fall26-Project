// CODE REFERENCES:
// - Mongoose schema and model (fields with types, module.exports = mongoose.model(...)):
//   MongoDB slides and CRUD_Part-1 example (models/book.js)
// - The password is saved as a hash, not plain text
//   see helpers/password.js
// - required and unique on a field

let mongoose = require('mongoose');

let userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
},
{
  collection: 'users'
});

module.exports = mongoose.model('User', userSchema);
