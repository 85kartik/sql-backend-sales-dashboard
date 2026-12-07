const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const money = cents => dollars.format(cents / 100);
const number = value => value.toLocaleString('en-US');
const escape = value => String(value).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);

const empty = '<p class="empty">No results for these filters.</p>';

function chart(rows, format, detail = () => '') {
  if (!rows.length) return empty;
  const maximum = Math.max(1, ...rows.map(row => row.value));
  return `<ul class="chart">${rows.map(row => `
    <li><div class="bar-label"><span>${escape(row.label)}</span>
      <strong>${format(row.value)}</strong></div>
      <div class="track" aria-hidden="true"><div style="width:${100 * row.value / maximum}%"></div></div>
      ${detail(row)}
    </li>`).join('')}</ul>`;
}

function trend(rows) {
  if (!rows.length) return empty;
  const maximum = Math.max(1, ...rows.map(row => row.value));
  return `<div class="trend-scroll"><ol class="trend">${rows.map(row => `
    <li tabindex="0">
      <strong>${money(row.value)}</strong>
      <div class="column-plot" aria-hidden="true"><div class="column" style="height:${100 * row.value / maximum}%"></div></div>
      <time datetime="${escape(row.label)}">${escape(row.label)}</time>
      <small>${number(row.orders)} orders</small>
    </li>`).join('')}</ol></div>`;
}

function pieChart(rows) {
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  if (total === 0) return '';

  const colors = ['#26689a', '#619dce', '#a9d5f1'];
  let end = 0;
  const slices = rows.filter(row => row.value > 0).map((row, index) => {
    const share = row.value / total;
    const start = end;
    end += share;
    const color = colors[index % colors.length];
    return { ...row, share, color, stop: `${color} ${start * 100}% ${Math.min(end * 100, 100)}%` };
  });
  const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });
  return `<figure class="pie">
    <div class="pie-disc" aria-hidden="true" style="background:conic-gradient(${slices.map(slice => slice.stop).join(',')})"></div>
    <figcaption>
      <strong>Share of displayed revenue</strong>
      <ul>${slices.map(slice => `<li><span class="swatch" style="background:${slice.color}" aria-hidden="true"></span>
        <span>${escape(slice.label)}</span><strong>${percent.format(slice.share)}</strong>
      </li>`).join('')}</ul>
    </figcaption>
  </figure>`;
}

function table(headings, rows) {
  if (!rows.length) return empty;
  return `<div class="table-wrap"><table><thead><tr>
    ${headings.map(label => `<th scope="col">${label}</th>`).join('')}
    </tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell =>
      `<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

module.exports = function render(reports, filters, regions) {
  const revenue = reports.monthly.reduce((sum, row) => sum + row.value, 0);
  const orders = reports.monthly.reduce((sum, row) => sum + row.orders, 0);
  const units = reports.products.reduce((sum, row) => sum + row.value, 0);
  const orderDetail = row => `<small>${number(row.orders)} orders</small>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sales Summary</title>
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<aside class="topbar"><div class="topbar-inner">
  <a class="brand" href="#overview">Sales Analytics</a>
  <nav aria-label="Dashboard sections"><a href="#overview">Overview</a><a href="#products">Products</a><a href="#regions">Regions</a></nav>
</div></aside>
<main id="overview">
<header><h1>Sales Summary</h1><span class="dataset">Demo data</span></header>
<form method="get" action="/">
  <label>From<input type="date" name="start" value="${filters.start}" required></label>
  <label>To<input type="date" name="end" value="${filters.end}" required></label>
  <label>Region<select name="region"><option value="">All regions</option>${regions.map(region =>
    `<option ${region === filters.region ? 'selected' : ''}>${escape(region)}</option>`).join('')}</select></label>
  <label>Minimum group revenue ($)<input type="number" name="minimum" min="0" step="0.01" value="${filters.minimum / 100}"></label>
  <button type="submit">Apply filters</button><a href="/">Reset</a>
</form>
<section class="metrics" aria-label="Sales totals">
  <div class="primary">Total revenue<strong>${money(revenue)}</strong></div>
  <div>Orders<strong>${number(orders)}</strong></div>
  <div>Average order value<strong>${orders ? money(revenue / orders) : '—'}</strong></div>
  <div>Units sold<strong>${number(units)}</strong></div>
</section>
<section class="reports" aria-label="Sales reports">
  <article class="wide"><h2>Monthly revenue</h2><p class="caption">Revenue and order count by month</p>
    ${trend(reports.monthly)}
  </article>
  <article><h2>Revenue by category</h2>
    ${pieChart(reports.category)}
    ${chart(reports.category, money)}
  </article>
  <article><h2>Average order value by region</h2>
    ${chart(reports.region, money, orderDetail)}
  </article>
  <article class="wide" id="products"><h2>Product sales and price range</h2>
    ${table(['Product', 'Category', 'Units sold', 'Lowest unit price', 'Highest unit price'],
      reports.products.map(row => [row.label, row.category, number(row.value), money(row.lowest), money(row.highest)]))}
  </article>
  <article class="wide" id="regions"><h2>Revenue by region and category</h2>
    ${table(['Region', 'Category', 'Revenue', 'Orders'],
      reports.mix.map(row => [row.region, row.category, money(row.revenue), number(row.orders)]))}
  </article>
</section>
</main></body>
</html>`;
};
