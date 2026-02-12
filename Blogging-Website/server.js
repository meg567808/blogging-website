// server.js

const express = require("express");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const dotenv = require("dotenv");

const Blog = require("./models/Blog");
const blogRoute = require("./routes/blogs");

dotenv.config();

const app = express();

// Serve static files
app.use("/public", express.static("public"));

// Connect to MongoDB
mongoose.connect(process.env.CONNECTION_URL)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Set template engine
app.set("view engine", "ejs");

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(methodOverride("_method"));

// Route for index page
app.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 }); // newest first
    res.render("index", { blogs });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Blog routes
app.use("/blogs", blogRoute);

// Start server
const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
