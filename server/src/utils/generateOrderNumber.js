const Counter = require('../models/Counter');

const generateOrderNumber = async () => {
  const now = new Date();
  const day =
    now.getFullYear() +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0');

  const counter = await Counter.findOneAndUpdate(
    {_id: 'order-' + day },
    {$inc: { seq: 1 } },
    {new: true, upsert: true }
  );

  return 'ORD-' + day + '-' + String(counter.seq).padStart(4, '0');
};

module.exports = generateOrderNumber;
