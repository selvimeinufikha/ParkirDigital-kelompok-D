const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());

const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb://transaction-db:27017/transaction_db";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch((err) => {
    console.error(err);
  });

const transactionSchema = new mongoose.Schema({
  vehicle_id: Number,
  slot_id: Number,
  status: String
});

const Transaction = mongoose.model(
  "Transaction",
  transactionSchema
);

async function seedData() {
  const count = await Transaction.countDocuments();

  if (count === 0) {
    await Transaction.create([
      {
        vehicle_id: 1,
        slot_id: 1,
        status: "ACTIVE"
      },
      {
        vehicle_id: 2,
        slot_id: 2,
        status: "COMPLETED"
      }
    ]);

    console.log("Transaction seed inserted");
  }
}

mongoose.connection.once("open", async () => {
  await seedData();
});

app.get("/", (req, res) => {
  res.json({
    service: "transaction-service",
    language: "Node.js",
    database: "MongoDB"
  });
});

app.get("/health", (req, res) => {
  res.json({
    service: "transaction-service",
    status: "healthy"
  });
});

app.get("/transactions", async (req, res) => {
  try {
    const data = await Transaction.find();

    res.json({
      data: data.map((item) => ({
        id: item._id,
        vehicle_id: item.vehicle_id,
        slot_id: item.slot_id,
        status: item.status
      }))
    });
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});

app.post("/transactions", async (req, res) => {
  try {
    const transaction =
      await Transaction.create(req.body);

    res.status(201).json(transaction);
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});

app.listen(3002, () => {
  console.log(
    "Transaction Service running on port 3002"
  );
});