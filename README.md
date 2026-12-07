# Sales Summary Dashboard

## Run locally with PostgreSQL

1. Start PostgreSQL and create an empty database named `sales_dashboard`. In pgAdmin, connect to the server and use **Databases → Create → Database**.
2. Open the Query Tool for `sales_dashboard` and run [sql/seed.sql](backend/sql/seed.sql). This creates both tables and loads 144 sample orders from January through December 2025. If you use `psql`, run `psql -h 127.0.0.1 -U postgres -d sales_dashboard -v ON_ERROR_STOP=1 -f backend/sql/seed.sql` from this folder.
3. Inside the `backend` folder, copy `.env.example` to `.env` and fill in your PostgreSQL username and password. Adjust the host or port if needed.
4. From the `backend` folder, run `npm install` and then `npm start` with Node.js 24 or newer. Open [the dashboard](http://127.0.0.1:5600).

Use the date and region controls to filter all reports. Minimum group revenue applies to the category and region-by-category reports. Dollar totals sum quantity multiplied by the recorded unit price. The SQL stores prices in cents. An order with purchases in multiple categories can count once in each category it touched.

## Dashboard screenshots

### Overview and monthly revenue

![Dashboard filters, four sales totals, and the monthly revenue chart](docs/dashboard-overview.png)

### Category and regional breakdown

![Revenue by category pie chart and average order value by region](docs/dashboard-breakdown.png)

### Product and regional reports

![Product sales and prices alongside revenue and order counts by region and category](docs/dashboard-tables.png)

| SQL report | Grouping and measures |
| --- | --- |
| [Revenue by category](backend/sql/category.sql) | Category revenue using SUM and a HAVING threshold |
| [Average order value by region](backend/sql/region.sql) | SUM per order, then AVG and COUNT by region |
| [Monthly sales](backend/sql/monthly.sql) | Revenue and distinct order count by year and month |
| [Product sales](backend/sql/products.sql) | Units sold and MIN and MAX unit prices by category and product |
| [Regional category sales](backend/sql/mix.sql) | Revenue and distinct order count by region and category, with HAVING |

## Project folders

- `backend/` contains the Express server, routes, controllers, model, database config, and SQL files.
- `frontend/` contains the dashboard HTML template and CSS. Express serves both through one local server.
- `docs/` contains the screenshots and database diagram.

## How the code works

1. [Route](backend/routes/salesRoutes.js) receives a request for the dashboard.
2. [Controller](backend/controllers/salesController.js) reads and validates the date, region, and minimum revenue filters.
3. [Model](backend/models/salesModel.js) passes the filters to the five SQL files and returns their rows.
4. [View](frontend/views/dashboard.js) turns those rows into totals, charts, and tables.

Start reading at [server.js](backend/server.js), where Express mounts the routes. The PostgreSQL connection lives in [config/db.js](backend/config/db.js), and the dashboard styles live in [public/styles.css](frontend/public/styles.css). Set `PORT` before startup to use a different port.

In the report files, PostgreSQL placeholders `$1`, `$2`, and `$3` are the start date, end date, and region. An empty region includes all regions. The two reports with `HAVING` also take a minimum revenue in cents as `$4`.

## Database schema

![Sales schema showing the one-to-many relationship from orders.id to order_items.order_id](docs/sales-schema.svg)

Each order item belongs to one order through `order_items.order_id → orders.id`. An order can have multiple items, and `(order_id, product)` uniquely identifies each item.
