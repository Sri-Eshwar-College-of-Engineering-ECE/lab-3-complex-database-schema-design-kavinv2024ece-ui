const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// 🔴 IMPORTANT: Use YOUR password
const pool = new Pool({
  user: "postgres",
  host: "127.0.0.1",
  database: "ecommerce_db",
  password: "root",   // set this same in pgAdmin
  port: 5432,
});

// ✅ TEST DB
pool.query("SELECT NOW()")
  .then(() => console.log("✅ PostgreSQL Connected"))
  .catch(err => console.error("❌ DB Error:", err.message));

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("Server working 🚀");
});

// GET PRODUCTS
app.get("/products", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products");
    res.json(result.rows);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// TOP PRODUCTS (BI)
app.get("/top-products", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.name,
             SUM(oi.quantity) AS total_sold
      FROM order_items oi
      JOIN products p ON oi.product_id = p.product_id
      GROUP BY p.name
      ORDER BY total_sold DESC;
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.listen(5000, () => {
  console.log("🚀 Server running at http://localhost:5000");
});