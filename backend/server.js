const express = require("express");
const path = require("node:path");
const salesRoutes = require("./routes/salesRoutes");

const app = express();
const port = Number(process.env.PORT ?? 5600);

app.use(express.static(path.join(__dirname, "../frontend/public")));
app.use("/", salesRoutes);

const server = app.listen(port, "127.0.0.1", () => {
  console.log("Sales dashboard running at http://127.0.0.1:" + server.address().port);
});
