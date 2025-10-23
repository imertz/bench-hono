# Express vs Hono Benchmark

A comprehensive performance benchmark comparison between Express.js running on Node.js and Hono.js running on Bun.js. This benchmark tests 20 different scenarios including:

- Basic HTTP operations (GET, POST, query/route parameters)
- Database operations (SELECT, INSERT, UPDATE, DELETE)
- Middleware performance (logging, authentication, CORS)
- File operations (upload, download with various sizes)
- Compression overhead (gzip enabled vs disabled)
- WebSocket performance (echo server)
- Resource monitoring (memory, CPU usage)
- Automated result exports (JSON, HTML reports)
- Docker containerization
- CI/CD integration with GitHub Actions

## Prerequisites

- Node.js >= 18.0.0
- Bun >= 1.0.0
- npm

## Installation

```bash
# Clone the repository
git clone https://github.com/imertz/bench-hono.git
cd bench-hono

# Install dependencies
npm install
```

## Usage

1. Start the Express server:

```bash
npm run start:express
```

2. In a new terminal, start the Hono server:

```bash
npm run start:hono
```

3. In a third terminal, run the benchmark:

```bash
npm run benchmark
```

## Benchmark Scenarios

The benchmark tests 20 different scenarios across multiple categories:

### Basic HTTP Operations

1. **Simple Response** (`GET /hello`)
   - Basic JSON response
   - Tests raw framework performance

2. **Query Parameters** (`GET /search?q=test&limit=5`)
   - URL parameter parsing
   - Array generation based on parameters

3. **Route Parameters** (`GET /users/:id`)
   - URL route parameter extraction
   - Object creation with dynamic values

4. **POST with Body Parsing** (`POST /users`)
   - JSON body parsing
   - Request body validation

### Database Read Operations

5. **Database Select All** (`GET /db/users`)
   - Full table scan of 100,000 records
   - Tests database query performance

6. **Database Select Single** (`GET /db/users/:id`)
   - Single record retrieval by ID
   - Tests indexed query performance

7. **Database Pagination** (`GET /db/users/paginated?page=1&limit=10`)
   - Offset/limit query handling
   - Tests pagination efficiency

### Database Write Operations

8. **Database INSERT** (`POST /db/users`)
   - Single record insertion
   - Tests write performance with prepared statements

9. **Database UPDATE** (`PUT /db/users/:id`)
   - Single record update by ID
   - Tests update query performance

10. **Database DELETE** (`DELETE /db/users/:id`)
    - Single record deletion by ID
    - Tests delete operation performance

### Middleware Performance

11. **Logging Middleware** (`GET /middleware/logging`)
    - Request/response logging overhead
    - Measures middleware impact

12. **Authentication Middleware** (`GET /middleware/auth`)
    - JWT token validation simulation
    - Tests auth middleware overhead

13. **CORS Middleware** (`GET /middleware/cors`)
    - Cross-origin header handling
    - Tests CORS middleware impact

14. **All Middleware Combined** (`GET /middleware/all`)
    - Stacked middleware performance
    - Tests cumulative middleware overhead

### File Operations

15. **File Download - Small** (`GET /file/download/small`)
    - 100KB file download
    - Tests small file transfer performance

16. **File Download - Medium** (`GET /file/download/medium`)
    - 1MB file download
    - Tests medium file transfer performance

17. **File Download - Large** (`GET /file/download/large`)
    - 5MB file download
    - Tests large file transfer and streaming

### Compression Performance

18. **Compression - JSON** (`GET /compression/json`)
    - Large JSON payload with gzip compression
    - Tests compression overhead and efficiency

19. **Compression - Text** (`GET /compression/text`)
    - Large text payload with gzip compression
    - Measures text compression performance

20. **Compression - Disabled** (`GET /compression/disabled`)
    - Same payload without compression
    - Baseline for compression comparison

### WebSocket Support

Both servers support WebSocket connections for real-time communication testing:
- **Express**: WebSocket server via `ws` library
- **Hono**: Native WebSocket support via Bun runtime

## Benchmark Results

Results from different hardware configurations:

### OVH VPS (1 CPU, 2GB RAM)

| Scenario         | Framework | Requests/sec | Latency (ms) | Throughput (MB/sec) |
| ---------------- | --------- | ------------ | ------------ | ------------------- |
| Simple Response  | Express   | 1,897.70     | 52.21        | 0.47                |
|                  | Hono      | 9,043.21     | 10.65        | 1.16                |
| Query Parameters | Express   | 1,955.46     | 50.61        | 0.68                |
|                  | Hono      | 8,978.80     | 10.72        | 2.03                |
| Route Parameters | Express   | 2,038.30     | 48.53        | 0.58                |
|                  | Hono      | 9,339.21     | 10.25        | 1.52                |
| POST with Body   | Express   | 1,577.40     | 62.89        | 0.50                |
|                  | Hono      | 9,222.40     | 10.40        | 1.79                |

### Hetzner ARM (2 CPU, 4GB RAM)

| Scenario         | Framework | Requests/sec | Latency (ms) | Throughput (MB/sec) |
| ---------------- | --------- | ------------ | ------------ | ------------------- |
| Simple Response  | Express   | 3,790.55     | 25.87        | 0.94                |
|                  | Hono      | 18,732.41    | 4.92         | 2.39                |
| Query Parameters | Express   | 3,466.82     | 28.34        | 1.20                |
|                  | Hono      | 19,278.41    | 4.78         | 4.36                |
| Route Parameters | Express   | 3,862.70     | 25.41        | 1.10                |
|                  | Hono      | 18,676.41    | 4.95         | 3.05                |
| POST with Body   | Express   | 2,923.50     | 33.72        | 0.92                |
|                  | Hono      | 20,316.80    | 4.39         | 3.95                |

### Raspberry Pi 4 Model B (4GB RAM)

| Scenario         | Framework | Requests/sec | Latency (ms) | Throughput (MB/sec) |
| ---------------- | --------- | ------------ | ------------ | ------------------- |
| Simple Response  | Express   | 712.90       | 139.60       | 0.18                |
|                  | Hono      | 5,035.40     | 19.66        | 0.64                |
| Query Parameters | Express   | 850.30       | 117.01       | 0.30                |
|                  | Hono      | 6,078.80     | 16.19        | 1.37                |
| Route Parameters | Express   | 965.50       | 102.89       | 0.27                |
|                  | Hono      | 6,065.20     | 16.25        | 0.99                |
| POST with Body   | Express   | 682.00       | 145.78       | 0.22                |
|                  | Hono      | 5,428.40     | 18.03        | 1.06                |

## Key Findings

1. Performance Advantage:

   - Hono.js consistently outperforms Express.js across all hardware configurations
   - The performance gap widens on lower-power devices
   - Raspberry Pi shows the largest relative difference (6.3x-8.0x faster)

2. Hardware Impact:

   - Both frameworks perform best on ARM architecture (Hetzner)
   - Express.js shows more sensitivity to hardware limitations
   - Hono.js maintains more consistent performance across different hardware

3. Operation Types:

   - POST operations with body parsing show the biggest performance gap
   - Query parameter handling is consistently efficient in Hono
   - Simple responses and route parameters show similar ratios within each setup

4. Latency Patterns:
   - Express latency increases dramatically on lower-power hardware
   - Hono maintains relatively stable latency even on Raspberry Pi
   - ARM hardware shows the best latency for both frameworks

## Features

### Resource Monitoring

The benchmark automatically tracks:

- **Memory Usage**: Heap memory consumption before/after each test
- **CPU Usage**: User and system CPU time
- **Memory Delta**: Change in heap usage during benchmark execution
- **Test Duration**: Precise timing for each scenario

### Export Formats

Results are automatically exported in multiple formats:

#### JSON Export

- Machine-readable format for further analysis
- Includes full resource metrics
- Platform and version information
- Summary statistics (average speedup, total scenarios)
- Filename: `benchmark-results-[timestamp].json`

#### HTML Report

- Beautiful, interactive HTML report
- Color-coded framework comparison
- Summary dashboard with key metrics
- Responsive table design
- Easy to share and view in browser
- Filename: `benchmark-results-[timestamp].html`

### Test Configuration

- **Connections**: 100 concurrent connections
- **Duration**: 10 seconds per scenario
- **Database**: SQLite with 100,000 pre-populated records
- **WAL Mode**: Write-Ahead Logging enabled for better performance
- **Prepared Statements**: All queries use prepared statements

## Project Structure

```
bench-hono/
├── .github/
│   └── workflows/
│       └── benchmark.yml       # GitHub Actions workflow
├── express/
│   ├── express-server.js       # Express.js test server (port 3031)
│   └── Dockerfile              # Express container image
├── hono/
│   ├── hono-server.js          # Hono.js test server (port 3032)
│   └── Dockerfile              # Hono container image
├── benchmark.js                # Main benchmark script
├── docker-compose.yml          # Docker Compose configuration
├── Dockerfile.benchmark        # Benchmark runner container
├── db.sqlite                   # SQLite database (auto-generated)
├── package.json
└── README.md
```

## API Endpoints

### Basic Routes
- `GET /hello` - Simple JSON response
- `GET /search?q=...&limit=...` - Query parameter handling
- `GET /users/:id` - Route parameter extraction
- `POST /users` - JSON body parsing

### Database Routes
- `GET /db/users` - List all users
- `GET /db/users/:id` - Get user by ID
- `GET /db/users/paginated?page=...&limit=...` - Paginated results
- `POST /db/users` - Create new user
- `PUT /db/users/:id` - Update user
- `DELETE /db/users/:id` - Delete user

### Middleware Routes
- `GET /middleware/logging` - With logging middleware
- `GET /middleware/auth` - With auth middleware (requires Bearer token)
- `GET /middleware/cors` - With CORS middleware
- `GET /middleware/all` - All middleware combined

### File Routes
- `POST /file/upload` - Upload file (multipart/form-data)
- `GET /file/download/small` - Download 100KB file
- `GET /file/download/medium` - Download 1MB file
- `GET /file/download/large` - Download 5MB file

### Compression Routes
- `GET /compression/json` - Large JSON with gzip compression
- `GET /compression/text` - Large text with gzip compression
- `GET /compression/disabled` - Same payload without compression

## Docker Support

The benchmark suite includes full Docker containerization for consistent testing environments.

### Using Docker Compose

```bash
# Build and run all services
docker-compose up --build

# Run in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### Individual Container Builds

```bash
# Build Express container
docker build -f express/Dockerfile -t bench-express .

# Build Hono container
docker build -f hono/Dockerfile -t bench-hono .

# Run containers
docker run -p 3031:3031 bench-express
docker run -p 3032:3032 bench-hono
```

### Architecture

- **Express Container**: Node.js 20 Alpine with Express server
- **Hono Container**: Bun latest with Hono server
- **Benchmark Container**: Node.js 20 Alpine with autocannon
- **Network**: Bridge network for inter-container communication
- **Volumes**: Shared database and result storage

## CI/CD Integration

Automated benchmarking via GitHub Actions:

### Workflow Features

- **Trigger Events**:
  - Push to main/master branch
  - Pull requests
  - Weekly scheduled runs (Sunday 00:00 UTC)
  - Manual workflow dispatch

- **Test Matrix**:
  - Native Node.js and Bun installation
  - Docker containerized testing
  - Multiple OS support (can be extended)

- **Artifacts**:
  - Benchmark results (JSON and HTML)
  - 30-day retention
  - Automatic PR comments with summary

### Running Locally

```bash
# Install dependencies
npm install

# Setup database
node setup-db.js

# Start servers (in separate terminals)
npm run start:express
npm run start:hono

# Run benchmark
npm run benchmark
```

## Performance Optimization Tips

### For Production Deployments

1. **Enable WAL Mode**: SQLite Write-Ahead Logging improves concurrent access
2. **Use Prepared Statements**: All queries use prepared statements for optimal performance
3. **Compression**: Enable gzip for large payloads (built into Phase 2)
4. **Connection Pooling**: Consider connection limits based on hardware
5. **Reverse Proxy**: Use Nginx or similar for production load balancing

### Hardware Considerations

- **CPU**: More cores benefit Bun's concurrent request handling
- **Memory**: Ensure adequate heap space for large file operations
- **Disk I/O**: SSD recommended for database operations
- **Network**: Bandwidth matters for file transfer benchmarks

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
