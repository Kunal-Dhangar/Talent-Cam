import express from "express";
import path from "path";
import { ENV } from "./lib/env.js";
import { connectDB } from "./lib/db.js";
import cors from "cors";

import { serve } from "inngest/express";

const app = express();
const __dirname = path.resolve();

app.use(express.json());

//credentials:true =>server allows a browser to include cookies on request
app.use(cors({original:ENV.CLIENT_URL,credentials:true}))

// Inngest webhook endpoint
app.use("/api/inngest", serve({client:inngest,functions}));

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


const startServer = async () => {
    try{
        await connectDB();
        app.listen(ENV.PORT, () => console.log("Server is running on port " + ENV.PORT));

    }catch(error){
        console.error("Error starting the server: ", error);
    }
};

startServer();
