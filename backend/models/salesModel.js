const db = require('../config/db');
const { readFileSync } = require('node:fs');
const path = require('node:path');

const readSql = (name) => readFileSync(path.join(__dirname, '../sql', name + '.sql'), 'utf8');

// Load each report once when the server starts.
const categorySql = readSql('category');
const regionSql = readSql('region');
const monthlySql = readSql('monthly');
const productsSql = readSql('products');
const mixSql = readSql('mix');

async function runReport(sql, parameters) {
  const result = await db.query(sql, parameters);

  // Convert PostgreSQL's aggregate strings before the view adds or formats them.
  for (const row of result.rows) {
    if ('value' in row) row.value = Number(row.value);
    if ('orders' in row) row.orders = Number(row.orders);
    if ('revenue' in row) row.revenue = Number(row.revenue);
  }

  return result.rows;
}

async function getReports(filters) {
  // PostgreSQL uses the array order to fill $1, $2, $3, and $4.
  const dateAndRegion = [filters.start, filters.end, filters.region];
  const withMinimum = [...dateAndRegion, filters.minimum];

  return {
    category: await runReport(categorySql, withMinimum),
    region: await runReport(regionSql, dateAndRegion),
    monthly: await runReport(monthlySql, dateAndRegion),
    products: await runReport(productsSql, dateAndRegion),
    mix: await runReport(mixSql, withMinimum)
  };
}

async function getRegions() {
  const { rows } = await db.query('SELECT DISTINCT region FROM orders ORDER BY region');
  return rows.map(row => row.region);
}

module.exports = { getReports, getRegions };
