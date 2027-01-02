import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { env } from "./config/env.js";
import { ApiError } from "./utils/ApiError.js";
import { ApiResponse } from "./utils/ApiResponse.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { authenticate } from "./middleware/authenticate.js";
import { authorizeRoles } from "./middleware/authorize.js";
import authRouter from "./modules/auth/auth.routes.js";
import restaurantRouter from "./modules/restaurants/restaurant.routes.js";
import menuRouter from "./modules/menu/menu.routes.js";
import orderRouter from "./modules/orders/order.routes.js";

const app = express();

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  const dbStateMap = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  const readyState = mongoose.connection.readyState;
  const isHealthy = readyState === 1;
  const statusCode = isHealthy ? 200 : 503;

  res.status(statusCode).json(
    new ApiResponse(
      statusCode,
      {
        server: "up",
        database: dbStateMap[readyState] || "unknown",
        environment: env.nodeEnv,
        timestamp: new Date().toISOString(),
      },
      isHealthy ? "Service is healthy" : "Service is unhealthy"
    )
  );
});

app.use("/api/auth", authRouter);
app.use("/api/restaurants", restaurantRouter);
app.use("/api", menuRouter);
app.use("/api", orderRouter);

// Portal route-protection demonstration endpoints (Phase 3.3)
app.get("/api/customer/ping", authenticate, authorizeRoles("CUSTOMER"), (req, res) => {
  res.status(200).json(new ApiResponse(200, { role: req.user.role }, "Customer portal access granted"));
});
app.get("/api/owner/ping", authenticate, authorizeRoles("OWNER"), (req, res) => {
  res.status(200).json(new ApiResponse(200, { role: req.user.role }, "Owner portal access granted"));
});
app.get("/api/delivery/ping", authenticate, authorizeRoles("DELIVERY"), (req, res) => {
  res.status(200).json(new ApiResponse(200, { role: req.user.role }, "Delivery portal access granted"));
});
app.get("/api/admin/ping", authenticate, authorizeRoles("ADMIN"), (req, res) => {
  res.status(200).json(new ApiResponse(200, { role: req.user.role }, "Admin portal access granted"));
});

// 404 handler for unmatched routes
app.use((req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
});

// Centralized error handler
app.use(errorHandler);

export default app;
