
import "dotenv/config";

import app from "./app.js";
import {
  connectDatabase,
  disconnectDatabase
} from "./config/database.js";

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    
    await connectDatabase();

    
    const server = app.listen(PORT, () => {
      console.log("-----------------------------------");
      console.log("GearUp Backend Started");
      console.log(`API: http://localhost:${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
      console.log("Database: Connected");
      console.log("-----------------------------------");
    });

    let shuttingDown = false;

    const shutdown = async (signal: string) => {
      if (shuttingDown) return;
      shuttingDown = true;

      console.log(`${signal} received. Shutting down...`);

      const forceShutdown = setTimeout(() => {
        console.error("Forced server shutdown.");
        process.exit(1);
      }, 10000);

      forceShutdown.unref();

      server.close(async (error) => {
        try {
          if (error) {
            console.error("Server shutdown error:", error);
            process.exitCode = 1;
          }

          await disconnectDatabase();
        } catch (disconnectError) {
          console.error("Database disconnection failed:", disconnectError);
          process.exitCode = 1;
        } finally {
          clearTimeout(forceShutdown);
          process.exit();
        }
      });
    };

    process.once("SIGTERM", () => void shutdown("SIGTERM"));
    process.once("SIGINT", () => void shutdown("SIGINT"));

  } catch (error) {
    console.error("GearUp startup failed:", error);

    try {
      await disconnectDatabase();
    } catch (disconnectError) {
      console.error("Database cleanup failed:", disconnectError);
    }

    process.exitCode = 1;
  }
}

void startServer();
