const DAY = 24 * 60 * 60 * 1000;

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function countNights(checkIn, checkOut) {
  return Math.floor((startOfDay(checkOut) - startOfDay(checkIn)) / DAY);
}

module.exports = { countNights };
