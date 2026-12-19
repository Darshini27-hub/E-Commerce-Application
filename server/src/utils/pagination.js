const { MAX_PAGE_LIMIT } = require('../config/constants');

const getPagination = (query, defaultLimit = 12) => {
  let page = parseInt(query.page);
  let limit = parseInt(query.limit);
  if (isNaN(page) || page < 1) 
    page = 1;
  if (isNaN(limit) || limit < 1) 
    limit = defaultLimit;
  if (limit > MAX_PAGE_LIMIT) 
    limit = MAX_PAGE_LIMIT;
  return { page, limit, skip: (page - 1) * limit };
};

module.exports = getPagination;
