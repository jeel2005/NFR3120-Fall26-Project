// CODE REFERENCES:
// - require('express'), express.Router(), router.get(), res.render(), module.exports,
//   and the "/" and "/home" routes: WebProject template (routes/index.js)
// - express.urlencoded() for handling form data (req.body): WebProject template (app.js)
// - arrow functions (=>): Demo/fat-arrow.js
// - forEach(): Chapter 10
// - filter(): Demo/filter.js and Chapter 10
// - if / else, isNaN and parseInt: Chapter 8 and Demo files
// - async / await with try / catch and passing errors to next(): Chapter 10 slides
//   and CRUD_Part-1 example (routes/book.js)
// - Order.find() to read orders: MongoDB slides and CRUD_Part-1 example (routes/book.js)
// - new Order(...) and save() to create an order: MongoDB slides
// - order form routes and form validation
// - findById(), deleteOne(), req.params, res.redirect(), requireLogin (protecting the Update and Delete
//   routes), and the edit and delete confirmation pages

let express = require('express');
let router = express.Router();
let cafe = require('../data/cafe');
let Order = require('../models/order');
let requireLogin = require('../helpers/requireLogin');

// Reads the order form (used by both New Order and Edit Order)
let readOrderForm = (req) =>
{
  let menu = cafe.getMenu();
  let customer = String(req.body.customer || '').trim();
  let notes = String(req.body.notes || '').trim();
  let qty = {};
  let errors = [];

  // Gets the quantity for each item from the form (between 0 and 20).
  menu.forEach(m =>
  {
    let q = parseInt(req.body['qty_' + m.id]);
    if (isNaN(q) || q < 0) q = 0;
    if (q > 20) q = 20;
    qty[m.id] = q;
  });

  // filter() keeps only the menu items that have a quantity
  let hasItems = menu.filter(m => qty[m.id] > 0).length > 0;

  if (customer == '') errors.push('Please enter your name.');
  if (!hasItems) errors.push('Please choose at least one item.');

  return { customer: customer, notes: notes, qty: qty, errors: errors };
};

// Shows the order form page again with the given values
let showOrderForm = (res, status, heading, action, form) =>
{
  res.status(status).render('order-form', {
    title: heading,
    heading: heading,
    action: action,
    menu: cafe.getMenu(),
    errors: form.errors,
    form: form
  });
};

// Creates a "not found" error for the error page
let notFound = (next) =>
{
  let err = new Error('Order not found');
  err.status = 404;
  return next(err);
};

/* GET home (landing) page. Only logged-in staff get the orders table. */
let showHome = async (req, res, next) =>
{
  try {
    let orders = [];
    if (req.session.userId)
    {
      // filter() keeps the orders that are not finished (like Demo/filter.js)
      let allOrders = await Order.find();
      orders = allOrders.filter(o => o.status !== 'Completed' && o.status !== 'Cancelled');
    }
    res.render('index', {
      title: 'Home',
      menu: cafe.getMenu(),
      orders: orders,
      nextStatus: cafe.nextStatus,
      placed: req.query.placed === '1'
    });
  }
  catch (err) {
    next(err);
  }
};
router.get('/', showHome);
router.get('/home', showHome);

/* GET new order form. Anyone can place an order. */
router.get('/orders/new', function(req, res, next) {
  showOrderForm(res, 200, 'New Order', '/orders', { customer: '', notes: '', qty: {}, errors: [] });
});

/* POST create a new order. Anyone can place an order. */
router.post('/orders', async (req, res, next) => {
  try {
    let form = readOrderForm(req);
    if (form.errors.length > 0)
    {
      return showOrderForm(res, 400, 'New Order', '/orders', form);
    }

    let items = cafe.buildItems(form.qty);
    let order = new Order({
      customer: form.customer,
      notes: form.notes,
      items: items,
      total: cafe.totalOf(items)
    });
    await order.save();
    res.redirect('/?placed=1');
  }
  catch (err) {
    next(err);
  }
});

/* POST change an order's status (Preparing, Ready, Completed or Cancelled). Login required. */
router.post('/orders/:id/status', requireLogin, async (req, res, next) => {
  try {
    let order = await Order.findById(req.params.id);
    let status = cafe.allowedStatuses.find(s => s === String(req.body.status));
    if (!order || !status) return notFound(next);

    order.status = status;
    await order.save();
    res.redirect('/#orders');
  }
  catch (err) {
    next(err);
  }
});

/* GET edit order form (Update). Login required. */
router.get('/orders/:id/edit', requireLogin, async (req, res, next) => {
  try {
    let order = await Order.findById(req.params.id);
    if (!order) return notFound(next);

    // Fill in the quantities that were ordered
    let qty = {};
    order.items.forEach(i => { qty[i.itemId] = i.qty; });
    showOrderForm(res, 200, 'Edit Order', '/orders/' + order._id + '/edit',
      { customer: order.customer, notes: order.notes || '', qty: qty, errors: [] });
  }
  catch (err) {
    next(err);
  }
});

/* POST save the edited order (Update). Login required. */
router.post('/orders/:id/edit', requireLogin, async (req, res, next) => {
  try {
    let order = await Order.findById(req.params.id);
    if (!order) return notFound(next);

    let form = readOrderForm(req);
    if (form.errors.length > 0)
    {
      return showOrderForm(res, 400, 'Edit Order', '/orders/' + order._id + '/edit', form);
    }

    order.customer = form.customer;
    order.notes = form.notes;
    order.items = cafe.buildItems(form.qty);
    order.total = cafe.totalOf(order.items);
    await order.save();
    res.redirect('/#orders');
  }
  catch (err) {
    next(err);
  }
});

/* GET delete confirmation page (Delete). Login required. */
router.get('/orders/:id/delete', requireLogin, async (req, res, next) => {
  try {
    let order = await Order.findById(req.params.id);
    if (!order) return notFound(next);
    res.render('delete-order', { title: 'Delete Order', order: order });
  }
  catch (err) {
    next(err);
  }
});

/* POST delete the order after it was confirmed (Delete). Login required. */
router.post('/orders/:id/delete', requireLogin, async (req, res, next) => {
  try {
    await Order.deleteOne({ _id: req.params.id });
    res.redirect('/#orders');
  }
  catch (err) {
    next(err);
  }
});

module.exports = router;
