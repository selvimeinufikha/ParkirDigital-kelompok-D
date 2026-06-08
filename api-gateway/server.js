const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());

const VEHICLE_SERVICE =
  process.env.VEHICLE_SERVICE_URL ||
  "http://vehicle-service:8080";

const SLOT_SERVICE =
  process.env.PARKING_SERVICE_URL ||
  "http://parking-slot-service:5000";

const TRANSACTION_SERVICE =
  process.env.TRANSACTION_SERVICE_URL ||
  "http://transaction-service:3002";

const PAYMENT_SERVICE =
  process.env.PAYMENT_SERVICE_URL ||
  "http://payment-service:8000";

app.get("/", (req, res) => {
  res.json({
    service: "api-gateway",
    status: "running",
    project: "Digital Parking System"
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "healthy"
  });
});

app.get("/api/vehicles", async (req, res) => {
  try {
    const response = await axios.get(
      `${VEHICLE_SERVICE}/vehicles`
    );
    res.json(response.data);
  } catch (err) {
    res.status(500).json({
      error: "Vehicle service unavailable"
    });
  }
});

app.get("/api/slots", async (req, res) => {
  try {
    const response = await axios.get(
      `${SLOT_SERVICE}/slots`
    );
    res.json(response.data);
  } catch (err) {
    res.status(500).json({
      error: "Parking slot service unavailable"
    });
  }
});

app.get("/api/transactions", async (req, res) => {
  try {
    const response = await axios.get(
      `${TRANSACTION_SERVICE}/transactions`
    );
    res.json(response.data);
  } catch (err) {
    res.status(500).json({
      error: "Transaction service unavailable"
    });
  }
});

app.get("/api/payments", async (req, res) => {
  try {
    const response = await axios.get(
      `${PAYMENT_SERVICE}/api/payments`
    );
    res.json(response.data);
  } catch (err) {
    res.status(500).json({
      error: "Payment service unavailable"
    });
  }
});

app.listen(3000, () => {
  console.log("API Gateway running on port 3000");
});