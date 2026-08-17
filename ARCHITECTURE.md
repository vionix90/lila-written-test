# Architecture Document: LILA BLACK Telemetry Tool

## What I Built & Why
I built a static Next.js Single Page Application (SPA) utilizing Deck.gl for WebGL-powered data visualization. 
- **ETL Pipeline (Python/Pandas):** Chosen for its speed in reading 1,200+ Parquet files, decoding byte strings, and calculating relative match durations.
- **Frontend (Next.js & Tailwind):** Chosen for rapid UI development and seamless zero-config deployment to Vercel.
- **Visualizer (Deck.gl):** Chosen over Leaflet/Mapbox because Deck.gl handles flat 2D images (`OrthographicView`) natively and uses WebGL, allowing it to render thousands of points and heatmaps at 60fps without DOM lag.

## Data Flow (Parquet to Screen)
1. **Ingestion:** A Python script loops through the date folders, reading `.nakama-0` Parquet files via `pyarrow`.
2. **Transformation:** The script decodes byte strings to UTF-8, identifies bots vs. humans using Regex/string checks on `user_id`, and calculates a `relative_time` (ms) by subtracting the minimum timestamp from the match.
3. **Storage:** Data is grouped by `match_id` and exported as static JSON arrays.
4. **Rendering:** The Next.js client fetches the match JSON. The UI timeline filters the array based on `relative_time <= currentTime` and passes it to Deck.gl, which redraws the WebGL canvas instantly.

## Coordinate Mapping Logic (The Tricky Part)
Game engines use 3D space, but images are 2D pixel grids drawn from the top-left.
1. **Ignored Elevation:** Dropped the `y` coordinate completely to focus on a 2D top-down view.
2. **Normalization (UV):** Converted the world `(x, z)` to a 0.0 - 1.0 scale using the provided map boundaries: 
   `u = (x - origin_x) / scale`
   `v = (z - origin_z) / scale`
3. **Pixel Conversion:** Multiplied by the 1024x1024 image dimensions. Because image pixels grow downwards (Y goes down) but game coordinates grow upwards, the V-axis was inverted:
   `pixel_x = u * 1024`
   `pixel_y = (1 - v) * 1024`

## Assumptions & Edge Cases Handled
- **Timestamp Discrepancy:** The README stated `ts` represented "time elapsed within the match." However, the data revealed `ts` was actually a high-resolution absolute timestamp (Epoch). I assumed the best way to handle this was to calculate the offset (`current_ts - min_ts` within the match) during the ETL phase to generate a true 0-to-end timeline.
- **Ignoring Elevation:** The `y` coordinate represents 3D elevation. I assumed that for a flat 2D minimap visualization, Level Designers only care about the `x` and `z` planes, so `y` was discarded to reduce JSON file size and improve load times.
- **Data Completeness:** I assumed the provided 5-day dataset is static. Therefore, generating static JSONs is the most efficient architecture, as the data will not change dynamically in real-time.

## Major Trade-offs

| Consideration | Options Evaluated | Decision & Practical Rationale |
| :--- | :--- | :--- |
| **Data Processing Architecture** | 1. Parse Parquet files dynamically in the browser.<br>2. **Pre-process via Python ETL.** | **Pre-processing.** Parsing 1,200+ Parquet files in the browser would cause massive load times and lag. Pre-processing the data into JSON means the Level Designer gets an instant, zero-latency experience when selecting a match. |
| **Mapping Library** | 1. Leaflet / Mapbox<br>2. **Deck.gl** | **Deck.gl.** Traditional map libraries are meant for real-world Lat/Lng geography. Deck.gl has a built-in `OrthographicView` for flat 2D images and uses WebGL to render tens of thousands of data points without dropping frames. |
| **Hosting & Backend** | 1. Node.js server with a Postgres Database.<br>2. **Static JSON on Vercel.** | **Static JSON.** Setting up a database is impractical for a 10MB immutable dataset. Hosting static JSON files alongside the frontend allows for completely free, serverless hosting with immediate data retrieval. |

## Future Scalability (Static vs. Dynamic Architecture)
**Current Limitation:** 
Because this assignment provided a fixed 5-day dataset, I opted for a static data architecture. The ETL pipeline runs locally and generates static JSON files. While this guarantees instant frontend loading and zero hosting costs, it does not scale dynamically. To add new data, a developer must manually re-run the Python script and deploy the new JSON files.

**How to fix this for Production:**
If this tool were integrated into LILA Games' live operations to ingest daily telemetry, the architecture would need to evolve from a static SPA into a fully automated cloud pipeline:

1. **Automated ETL (Cloud Storage):** Raw Parquet files would drop into an AWS S3 bucket. A scheduled nightly cron job (e.g., GitHub Actions or AWS Lambda) would automatically trigger the Python ETL script to process the new files.
2. **Database Migration:** Instead of exporting to static JSON files, the ETL script would push the cleaned data into an analytical database (e.g., PostgreSQL, ClickHouse, or BigQuery).
3. **Backend API:** The Next.js frontend would be updated to use API routes (e.g., `GET /api/matches?date=2026-02-15`). When the Level Designer selects a date, the app fetches the data directly from the database. 

This evolution preserves the blazing-fast Deck.gl frontend while completely automating the data ingestion process.