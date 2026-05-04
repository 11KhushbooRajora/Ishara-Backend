const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { initializeDatabase } = require("./db/db.connect");
const { Product, Wishlist } = require("./models/ecommerce.models");

const app = express();

// Middleware
app.use(express.json());
app.use(cors({ origin: "*", optionsSuccessStatus: 200 }));

// Root Route
app.get("/", (req, res) => {
  res.send("Hello from Express Server 🚀");
});

// Get all products OR search
app.get("/api/products", async (req, res) => {
  try {
    const { search } = req.query;

    let products;
    if (search && search.trim() !== "") {
      products = await Product.find({
        name: { $regex: search, $options: "i" }
      });
    } else {
      products = await Product.find();
    }

    res.status(200).json({ data: { products } });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch products",
      error: error.message
    });
  }
});

// Create product
app.post("/api/products", async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    const savedProduct = await newProduct.save();

    res.status(201).json({
      message: "Product created successfully",
      data: savedProduct
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create product",
      error: error.message
    });
  }
});

// Get single product
app.get("/api/products/:productId", async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ error: "Product not found" });

    res.status(200).json({ data: product });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

// Wishlist routes
app.get("/api/wishlist/:userId", async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.params.userId }).populate("products");
    res.status(200).json({ data: wishlist ? wishlist.products : [] });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch wishlist" });
  }
});

app.post("/api/wishlist/:userId", async (req, res) => {
  try {
    const { productId } = req.body;

    let wishlist = await Wishlist.findOne({ user: req.params.userId });
    if (!wishlist) wishlist = new Wishlist({ user: req.params.userId, products: [] });

    if (!wishlist.products.includes(productId)) {
      wishlist.products.push(productId);
    }

    await wishlist.save();
    res.status(201).json({ message: "Item added to wishlist", data: wishlist });
  } catch (error) {
    res.status(500).json({ error: "Failed to add item to wishlist" });
  }
});

app.delete("/api/wishlist/:userId/:productId", async (req, res) => {
  try {
    const { userId, productId } = req.params;

    const wishlist = await Wishlist.findOne({ user: userId });
    if (!wishlist) return res.status(404).json({ error: "Wishlist not found" });

    wishlist.products = wishlist.products.filter(
      id => id.toString() !== productId
    );

    await wishlist.save();
    res.status(200).json({ message: "Item removed from wishlist" });
  } catch (error) {
    res.status(500).json({ error: "Failed to remove item" });
  }
});

// Categories
app.get("/api/categories", async (req, res) => {
  try {
    const categories = await Product.distinct("category");
    res.status(200).json({ data: { categories } });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch categories" });
  }
});

app.get("/api/categories/:categoryName", async (req, res) => {
  try {
    const products = await Product.find({ category: req.params.categoryName });

    if (!products.length) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.status(200).json({
      data: { category: { name: req.params.categoryName, products } }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch category" });
  }
});

// Start server AFTER DB connects
const PORT = process.env.PORT || 5000;

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log("✅ Connected to Database");
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error("❌ DB connection failed:", err);
  });