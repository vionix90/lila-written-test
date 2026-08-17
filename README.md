# Lila Product Engineer Test - Player Journey Visualization Tool

A web-based telemetry visualization tool built to help Level Designers analyze player behavior, combat hotspots, and loot distribution across LILA BLACK maps.

### 🔗 Deployed Tool
**[Click here to view the live dashboard](https://lila-written-test.vercel.app/)**

---

### Project Overview
This tool parses raw parquet gameplay data and provides an interactive interface to:
- Visualize player and bot movement on minimaps.
- Filter data by Date, Map, and Match.
- Play back matches with adjustable speed.
- Toggle between Movement Traffic and Combat Heatmaps.
- Identify specific event types (Loot, Kills, Deaths, Storm) with a clear legend.

### Documentation
- **[Architecture Document](ARCHITECTURE.md)**: Details on the data pipeline, tech stack, and design trade-offs.
- **[Level Design Insights](INSIGHTS.md)**: Real observations and actionable items derived from the provided dataset.

### How to Run Locally
1. Ensure you have Python and Node.js installed.
2. Run the ETL pipeline: `cd data_pipeline && python process_data.py`.
3. Start the frontend: `cd frontend && npm install && npm run dev`.