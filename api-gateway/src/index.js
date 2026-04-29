const express = require("express");
const { createProxyMiddleware, fixRequestBody } = require("http-proxy-middleware");
const swaggerUi = require("swagger-ui-express");
const cors = require("cors");
const swaggerSpec = require("./swagger");

const app = express();
const PORT = process.env.PORT || 3000;
const SPOT_SERVICE_URL = process.env.SPOT_SERVICE_URL || "http://spot-service:3001";
const TICKETING_SERVICE_URL = process.env.TICKETING_SERVICE_URL || "http://ticketing-service:3002";

app.use(cors());

// Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check
app.get("/health", (req, res) => {
  res.json({ service: "api-gateway", status: "ok" });
});

// Proxy: /api/spots/* -> spot-service (mounted at root so path is preserved)
app.use(
  createProxyMiddleware({
    target: SPOT_SERVICE_URL,
    changeOrigin: true,
    pathFilter: "/api/spots",
    on: {
      proxyReq: fixRequestBody,
    },
  })
);

// Proxy: /api/tickets/* -> ticketing-service
app.use(
  createProxyMiddleware({
    target: TICKETING_SERVICE_URL,
    changeOrigin: true,
    pathFilter: "/api/tickets",
    on: {
      proxyReq: fixRequestBody,
    },
  })
);

app.listen(PORT, () => {
  console.log(`[API Gateway] Running on port ${PORT}`);
  console.log(`[API Gateway] Swagger UI: http://localhost:${PORT}/api-docs`);
  console.log(`[API Gateway] Proxying /api/spots -> ${SPOT_SERVICE_URL}`);
  console.log(`[API Gateway] Proxying /api/tickets -> ${TICKETING_SERVICE_URL}`);
});

