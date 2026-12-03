// CODE REFERENCES:
// - Mongoose schema and model (fields with types, module.exports = mongoose.model(...)):
//   MongoDB slides and CRUD_Part-1 example (models/book.js)
// - Order fields (customer, notes, items, total, placed, status)

let mongoose = require('mongoose');

let orderSchema = new mongoose.Schema({
  customer: { type: String, required: true },
  notes: String,
  items: [{ itemId: Number, name: String, price: Number, qty: Number }],
  total: Number,
  placed: { type: Date, default: Date.now },
  status: { type: String, default: 'Pending' }
},
{
  collection: 'orders'
});

module.exports = mongoose.model('Order', orderSchema);
