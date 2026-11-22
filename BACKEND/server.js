const express = require("express");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

// Load the repository environment file when running from either the root or
// BACKEND directory. A BACKEND/.env file, when present, takes precedence.
const envPaths = [
  path.join(__dirname, ".env"),
  path.join(__dirname, "..", ".env"),
  path.join(process.cwd(), ".env"),
];
const envPath = envPaths.find((candidate) => fs.existsSync(candidate));
dotenv.config(envPath ? { path: envPath } : undefined);

const cors = require("cors");
const {globalErrorHandler,notFoundHandler} = require("./middlewares/globalErrorHandler");
const userRouter = require("./routes/Users/userRouter");
const connectDB=require('./config/databse')
const categoriesRouter = require("./routes/Categories/categoriesRouter");
const postRouter = require("./routes/Posts/postRouter");
const commentRouter = require("./routes/Comments/commentRouter");
const sendEmail = require("./utils/sendEmail");
const aiRouter = require("./routes/ai/aiRouter");

// Create an express app
const app = express();
const serverStartedAt = Date.now();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS Configuration
const configuredOrigins = (process.env.CORS_ALLOWED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = new Set([
  "https://blogspire.tech",
  "https://www.blogspire.tech",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...configuredOrigins,
]);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};
app.use(cors(corsOptions));

// Setup routes
app.use("/api/v1/users", userRouter);

app.use("/api/v1/categories", categoriesRouter);

app.use("/api/v1/posts", postRouter);

app.use("/api/v1/comments", commentRouter);
// ai routes

app.use("/api/v1/ai",aiRouter);
// Lightweight health endpoint for uptime checks and frontend status page.
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "blogspire-backend",
    uptimeSeconds: Math.floor((Date.now() - serverStartedAt) / 1000),
    timestamp: new Date().toISOString(),
  });
});
// establsiing coonection to mngoose
connectDB();
// setup up the  middle ware
app.use(express.json());




//Not found error handler
app.use(notFoundHandler);
//setuping global error handler
app.use(globalErrorHandler);
// Start server
const PORT = process.env.PORT||3000;
const startServer = async () => {
  const { default: chalk } = await import("chalk");
  const server = app.listen(PORT, () => {
    console.log(chalk.bold.green(`Blogspire API is listening on port ${PORT}.`));
  });

  server.on("error", (error) => {
    console.error(chalk.bold.red("Failed to start the Blogspire API."));55
    console.error(chalk.red(error.message));
    process.exitCode = 1;
  });
};

startServer().catch((error) => {
  console.error("Failed to initialize the Blogspire API.");
  console.error(error.message);
  process.exitCode = 1;
});
