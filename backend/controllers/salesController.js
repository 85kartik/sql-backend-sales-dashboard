const { getReports, getRegions } = require('../models/salesModel');
const render = require('../../frontend/views/dashboard');

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const showDashboard = async (req, res) => {
  try {
    const start = req.query.start ?? '2025-01-01';
    const end = req.query.end ?? '2025-12-31';
    const region = req.query.region ?? '';
    const target = req.query.minimum || '0';

    const regions = await getRegions();
    const minimum = Math.round(Number(target) * 100);
    const validDateRange = validDate(start) && validDate(end) && start <= end;
    const validRegion = region === '' || regions.includes(region);
    const validMinimum = typeof target === 'string' &&
      /^\d+(\.\d{1,2})?$/.test(target) && Number.isSafeInteger(minimum);

    if (!validDateRange || !validRegion || !validMinimum) {
      return res.status(400).send('<p>Enter a valid date range, region and nonnegative revenue target.</p><a href="/">Reset filters</a>');
    }

    const filters = { start, end, region, minimum };
    const reports = await getReports(filters);
    return res.send(render(reports, filters, regions));
  } catch (error) {
    console.error('Dashboard request failed:', error.message);
    return res.status(500).type('text').send('Unable to load sales reports. Check the PostgreSQL connection and run sql/seed.sql.');
  }
};

module.exports = { showDashboard };
