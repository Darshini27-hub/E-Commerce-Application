const NEXT_STATUS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

const canMove = (from, to) => NEXT_STATUS[from].includes(to);

module.exports = { NEXT_STATUS, canMove };
