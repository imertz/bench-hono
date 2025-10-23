import autocannon from "autocannon";
import BetterSqlite3 from "better-sqlite3";
import { writeFileSync } from "fs";
import { performance } from "perf_hooks";

// Add new database scenario
const DB_SIZE = 100000;

// Store results for export
const allResults = [];

// Setup function to create and populate databases
async function setupDatabases() {
  // Setup Bun:SQLite database
  const db = new BetterSqlite3("db.sqlite");
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      name TEXT,
      email TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Populate databases
  console.log("Populating databases with 100,000 records...");

  const bunInsert = db.prepare("INSERT INTO users (name, email) VALUES (?, ?)");

  db.transaction(() => {
    for (let i = 0; i < DB_SIZE; i++) {
      bunInsert.run(`User${i}`, `user${i}@example.com`);
    }
  })();

  db.close();

  console.log("Databases populated successfully!");
}

const scenarios = [
  {
    name: "Simple Response",
    method: "GET",
    path: "/hello",
  },
  {
    name: "Query Parameters",
    method: "GET",
    path: "/search?q=test&limit=5",
  },
  {
    name: "Route Parameters",
    method: "GET",
    path: "/users/123",
  },
  {
    name: "POST with Body",
    method: "POST",
    path: "/users",
    body: JSON.stringify({
      username: "testuser",
      email: "test@example.com",
    }),
    headers: {
      "content-type": "application/json",
    },
  },
  // Database read scenarios
  {
    name: "Database Select All",
    method: "GET",
    path: "/db/users",
  },
  {
    name: "Database Select Single",
    method: "GET",
    path: "/db/users/50000", // Middle record
  },
  {
    name: "Database Select with Limit",
    method: "GET",
    path: "/db/users/paginated?page=1&limit=10",
  },
  // Database write scenarios
  {
    name: "Database INSERT",
    method: "POST",
    path: "/db/users",
    body: JSON.stringify({
      name: "New User",
      email: "newuser@example.com",
    }),
    headers: {
      "content-type": "application/json",
    },
  },
  {
    name: "Database UPDATE",
    method: "PUT",
    path: "/db/users/1000",
    body: JSON.stringify({
      name: "Updated User",
      email: "updated@example.com",
    }),
    headers: {
      "content-type": "application/json",
    },
  },
  {
    name: "Database DELETE",
    method: "DELETE",
    path: "/db/users/99999",
  },
  // Middleware scenarios
  {
    name: "Middleware - Logging",
    method: "GET",
    path: "/middleware/logging",
  },
  {
    name: "Middleware - Auth",
    method: "GET",
    path: "/middleware/auth",
    headers: {
      authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test.signature",
    },
  },
  {
    name: "Middleware - CORS",
    method: "GET",
    path: "/middleware/cors",
    headers: {
      origin: "https://example.com",
    },
  },
  {
    name: "Middleware - All Combined",
    method: "GET",
    path: "/middleware/all",
    headers: {
      authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test.signature",
      origin: "https://example.com",
    },
  },
  // File download scenarios
  {
    name: "File Download - Small (100KB)",
    method: "GET",
    path: "/file/download/small",
  },
  {
    name: "File Download - Medium (1MB)",
    method: "GET",
    path: "/file/download/medium",
  },
  {
    name: "File Download - Large (5MB)",
    method: "GET",
    path: "/file/download/large",
  },
  // Compression scenarios
  {
    name: "Compression - JSON (Enabled)",
    method: "GET",
    path: "/compression/json",
    headers: {
      "accept-encoding": "gzip, deflate",
    },
  },
  {
    name: "Compression - Text (Enabled)",
    method: "GET",
    path: "/compression/text",
    headers: {
      "accept-encoding": "gzip, deflate",
    },
  },
  {
    name: "Compression - Disabled",
    method: "GET",
    path: "/compression/disabled",
  },
];

// Function to get memory usage
function getMemoryUsage() {
  const usage = process.memoryUsage();
  return {
    rss: (usage.rss / 1024 / 1024).toFixed(2), // MB
    heapTotal: (usage.heapTotal / 1024 / 1024).toFixed(2), // MB
    heapUsed: (usage.heapUsed / 1024 / 1024).toFixed(2), // MB
    external: (usage.external / 1024 / 1024).toFixed(2), // MB
  };
}

// Function to get CPU usage (simplified)
function getCPUUsage() {
  const usage = process.cpuUsage();
  return {
    user: (usage.user / 1000000).toFixed(2), // seconds
    system: (usage.system / 1000000).toFixed(2), // seconds
  };
}

async function runBenchmark(baseUrl, scenario) {
  // Capture resource usage before
  const memBefore = getMemoryUsage();
  const cpuBefore = getCPUUsage();
  const startTime = performance.now();

  const result = await autocannon({
    url: `${baseUrl}${scenario.path}`,
    connections: 100,
    duration: 10,
    method: scenario.method,
    headers: scenario.headers,
    body: scenario.body,
    title: `${baseUrl.includes("3031") ? "Express" : "Hono"} - ${
      scenario.name
    }`,
  });

  // Capture resource usage after
  const endTime = performance.now();
  const memAfter = getMemoryUsage();
  const cpuAfter = getCPUUsage();

  // Add resource metrics to result
  result.resourceMetrics = {
    duration: ((endTime - startTime) / 1000).toFixed(2), // seconds
    memory: {
      before: memBefore,
      after: memAfter,
      delta: {
        heapUsed: (
          parseFloat(memAfter.heapUsed) - parseFloat(memBefore.heapUsed)
        ).toFixed(2),
      },
    },
    cpu: {
      before: cpuBefore,
      after: cpuAfter,
      delta: {
        user: (parseFloat(cpuAfter.user) - parseFloat(cpuBefore.user)).toFixed(
          2
        ),
        system: (
          parseFloat(cpuAfter.system) - parseFloat(cpuBefore.system)
        ).toFixed(2),
      },
    },
  };

  return result;
}

async function compareBenchmarks() {
  console.log("Starting benchmarks...\n");

  for (const scenario of scenarios) {
    console.log(`Testing: ${scenario.name}`);

    // Test Express.js
    const expressResult = await runBenchmark("http://localhost:3031", scenario);

    // Test Hono.js
    const honoResult = await runBenchmark("http://localhost:3032", scenario);

    // Store results
    const scenarioResult = {
      scenario: scenario.name,
      express: {
        requestsPerSec: expressResult.requests.average.toFixed(2),
        latencyMs: expressResult.latency.average.toFixed(2),
        throughputMBps: (
          expressResult.throughput.average /
          1024 /
          1024
        ).toFixed(2),
        errors: expressResult.errors,
        timeouts: expressResult.timeouts,
        resources: expressResult.resourceMetrics,
      },
      hono: {
        requestsPerSec: honoResult.requests.average.toFixed(2),
        latencyMs: honoResult.latency.average.toFixed(2),
        throughputMBps: (honoResult.throughput.average / 1024 / 1024).toFixed(
          2
        ),
        errors: honoResult.errors,
        timeouts: honoResult.timeouts,
        resources: honoResult.resourceMetrics,
      },
      performance: {
        speedup: (
          honoResult.requests.average / expressResult.requests.average
        ).toFixed(2),
      },
    };

    allResults.push(scenarioResult);

    console.log("\nResults:");
    console.log("\nExpress.js:");
    console.log(`Requests/sec: ${expressResult.requests.average.toFixed(2)}`);
    console.log(`Latency (ms): ${expressResult.latency.average.toFixed(2)}`);
    console.log(
      `Throughput (MB/sec): ${(
        expressResult.throughput.average /
        1024 /
        1024
      ).toFixed(2)}`
    );
    console.log(`Memory Delta (MB): ${expressResult.resourceMetrics.memory.delta.heapUsed}`);

    console.log("\nHono.js:");
    console.log(`Requests/sec: ${honoResult.requests.average.toFixed(2)}`);
    console.log(`Latency (ms): ${honoResult.latency.average.toFixed(2)}`);
    console.log(
      `Throughput (MB/sec): ${(
        honoResult.throughput.average /
        1024 /
        1024
      ).toFixed(2)}`
    );
    console.log(`Memory Delta (MB): ${honoResult.resourceMetrics.memory.delta.heapUsed}`);
    console.log(`\nHono is ${scenarioResult.performance.speedup}x faster`);
    console.log("\n" + "-".repeat(50) + "\n");
  }
}

// Export results to JSON
function exportToJSON() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `benchmark-results-${timestamp}.json`;

  const exportData = {
    timestamp: new Date().toISOString(),
    platform: process.platform,
    nodeVersion: process.version,
    results: allResults,
    summary: {
      totalScenarios: allResults.length,
      averageSpeedup: (
        allResults.reduce((sum, r) => sum + parseFloat(r.performance.speedup), 0) /
        allResults.length
      ).toFixed(2),
    },
  };

  writeFileSync(filename, JSON.stringify(exportData, null, 2));
  console.log(`\nResults exported to ${filename}`);
}

// Export results to HTML
function exportToHTML() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `benchmark-results-${timestamp}.html`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Express vs Hono Benchmark Results</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            max-width: 1400px;
            margin: 0 auto;
            padding: 20px;
            background: #f5f5f5;
        }
        h1 {
            color: #333;
            text-align: center;
        }
        .summary {
            background: white;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        table {
            width: 100%;
            border-collapse: collapse;
            background: white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            border-radius: 8px;
            overflow: hidden;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        th {
            background: #4CAF50;
            color: white;
            font-weight: 600;
        }
        tr:hover {
            background: #f5f5f5;
        }
        .express {
            background: #ff6b6b;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            display: inline-block;
        }
        .hono {
            background: #4ecdc4;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            display: inline-block;
        }
        .speedup {
            font-weight: bold;
            color: #4CAF50;
        }
        .footer {
            text-align: center;
            margin-top: 20px;
            color: #666;
        }
    </style>
</head>
<body>
    <h1>Express vs Hono Benchmark Results</h1>

    <div class="summary">
        <h2>Summary</h2>
        <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
        <p><strong>Platform:</strong> ${process.platform}</p>
        <p><strong>Node Version:</strong> ${process.version}</p>
        <p><strong>Total Scenarios:</strong> ${allResults.length}</p>
        <p><strong>Average Speedup:</strong> ${(
          allResults.reduce((sum, r) => sum + parseFloat(r.performance.speedup), 0) /
          allResults.length
        ).toFixed(2)}x</p>
    </div>

    <table>
        <thead>
            <tr>
                <th>Scenario</th>
                <th>Framework</th>
                <th>Requests/sec</th>
                <th>Latency (ms)</th>
                <th>Throughput (MB/s)</th>
                <th>Memory Delta (MB)</th>
                <th>Speedup</th>
            </tr>
        </thead>
        <tbody>
${allResults
  .map(
    (r) => `
            <tr>
                <td rowspan="2"><strong>${r.scenario}</strong></td>
                <td><span class="express">Express</span></td>
                <td>${r.express.requestsPerSec}</td>
                <td>${r.express.latencyMs}</td>
                <td>${r.express.throughputMBps}</td>
                <td>${r.express.resources.memory.delta.heapUsed}</td>
                <td rowspan="2" class="speedup">${r.performance.speedup}x</td>
            </tr>
            <tr>
                <td><span class="hono">Hono</span></td>
                <td>${r.hono.requestsPerSec}</td>
                <td>${r.hono.latencyMs}</td>
                <td>${r.hono.throughputMBps}</td>
                <td>${r.hono.resources.memory.delta.heapUsed}</td>
            </tr>
`
  )
  .join("")}
        </tbody>
    </table>

    <div class="footer">
        <p>Benchmark run with autocannon - 100 connections, 10 second duration</p>
    </div>
</body>
</html>`;

  writeFileSync(filename, html);
  console.log(`HTML report exported to ${filename}`);
}

async function main() {
  await setupDatabases();
  await compareBenchmarks();

  // Export results
  exportToJSON();
  exportToHTML();

  console.log("\n✓ Benchmark complete!");
}

main().catch(console.error);
