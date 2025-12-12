import express from "express";
import path from "path";
import { ENV } from "./lib/env.js";

const app = express();
const __dirname = path.resolve();

// API Routes
app.get("/api/books", (req, res) => {
  res.send("This is a book");
});

// Serve frontend in production
if (ENV.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  // Wildcard route - Express v4 supports this
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.send("Backend running in development mode");
  });
}

app.listen(ENV.PORT, () => {
  console.log("Server is running on port " + ENV.PORT);
});
