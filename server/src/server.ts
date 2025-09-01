import cors from "cors";
import express from "express";
import { initializeRedisClient } from "./middlewares/redis";
import setupRouters from "./routers/setup";
import metabenchRouters from "./routers/metabench";
import clmRouters from "./routers/clm";

const app = express();
const PORT = process.env.port || 4000;

app.use(express.json());

// connect to Redis
initializeRedisClient().catch((err) => {
  console.error("Failed to initialize Redis client:", err);
  process.exit(1);
});

const whitelist = ["http://localhost:3000", "http://localhost:4000"];
const corsOptions = {
  origin: function (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void
  ) {
    if (!origin || whitelist.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
};

app.use(cors(corsOptions));

// Routes
app.use("/clm/api", clmRouters);
app.use("/metabench/api", metabenchRouters);
app.use("/setup/api", setupRouters);

app.listen(PORT, () => console.log(`App is running on PORT: ${PORT}`));
