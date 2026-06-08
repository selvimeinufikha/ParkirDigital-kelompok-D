import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import axios from "axios";

const VEHICLE_SERVICE =
  process.env.VEHICLE_SERVICE_URL || "http://vehicle-service:8080";

const SLOT_SERVICE =
  process.env.PARKING_SERVICE_URL || "http://parking-slot-service:5000";

const TRANSACTION_SERVICE =
  process.env.TRANSACTION_SERVICE_URL || "http://transaction-service:3002";

const PAYMENT_SERVICE =
  process.env.PAYMENT_SERVICE_URL || "http://payment-service:8000";

const typeDefs = `#graphql

type Vehicle {
  id: ID
  plate: String
  type: String
}

type Slot {
  id: ID
  slot: String
  status: String
}

type Transaction {
  id: ID
  vehicle_id: Int
  slot_id: Int
  status: String
}

type Payment {
  id: ID
  transaction_id: Int
  amount: Int
  status: String
}

type ServiceStatus {
  status: String
  message: String
}

type SystemStatus {
  vehicle: ServiceStatus
  slot: ServiceStatus
  transaction: ServiceStatus
  payment: ServiceStatus
}

type Query {
  vehicles: [Vehicle]
  slots: [Slot]
  transactions: [Transaction]
  payments: [Payment]
  systemStatus: SystemStatus
}
`;

const safeGet = async (url) => {
  try {
    const res = await axios.get(url, {
      timeout: 5000,
    });

    if (Array.isArray(res.data)) {
      return res.data;
    }

    if (res.data?.data) {
      return res.data.data;
    }

    return res.data || [];
  } catch (error) {
    console.error(`Error accessing ${url}:`, error.message);
    return [];
  }
};

const checkService = async (url) => {
  try {
    await axios.get(url, {
      timeout: 5000,
    });

    return {
      status: "UP",
      message: "Service is running",
    };
  } catch (error) {
    return {
      status: "DOWN",
      message: error.message,
    };
  }
};

const resolvers = {
  Query: {
    vehicles: async () => {
      return await safeGet(`${VEHICLE_SERVICE}/vehicles`);
    },

    slots: async () => {
      return await safeGet(`${SLOT_SERVICE}/slots`);
    },

    transactions: async () => {
      return await safeGet(`${TRANSACTION_SERVICE}/transactions`);
    },

    payments: async () => {
      return await safeGet(`${PAYMENT_SERVICE}/api/payments`);
    },

    systemStatus: async () => {
      const [vehicle, slot, transaction, payment] = await Promise.all([
        checkService(`${VEHICLE_SERVICE}/vehicles`),
        checkService(`${SLOT_SERVICE}/slots`),
        checkService(`${TRANSACTION_SERVICE}/transactions`),
        checkService(`${PAYMENT_SERVICE}/api/payments`),
      ]);

      return {
        vehicle,
        slot,
        transaction,
        payment,
      };
    },
  },
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

const { url } = await startStandaloneServer(server, {
  listen: {
    port: 4000,
    host: "0.0.0.0",
  },
});

console.log(`🚀 GraphQL Gateway running at ${url}`);