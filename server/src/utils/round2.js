const round2 = (number) => Math.round((number + Number.EPSILON) * 100) / 100;

module.exports = round2;
