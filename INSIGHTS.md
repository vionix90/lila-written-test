# LILA BLACK - Level Design & Telemetry Insights

## Insight 1: The "Minepit" Funnel in Grand Rift
* **What caught my eye in the data:** Matches in Grand Rift consistently follow an aggressive funneling loop: players begin by looting along the perimeter/spawns and inevitably converge into the central **Minepit** area, where almost all mid-to-late match combat occurs.
* **Supporting Data & Patterns:** When playing back Grand Rift matches on the timeline, Loot markers (Green) dominate the outer perimeter during the first 20-30% of match duration. As the timeline progresses, movement vectors converge, and the Combat Heatmap illuminates intensely over the Minepit coordinates with high clusters of Player Kills (White) and Deaths (Red).
* **Actionable Items & Affected Metrics:** 
  * **Actionable Items:** If this funnel is too harsh, Level Designers should distribute secondary high-tier loot hubs away from the Minepit to encourage alternative routes. If the Minepit is intended to be the grand finale arena, designers should add more subterranean tunnels or vertical cover to prevent high-ground camping.
  * **Metrics Affected:** *Time-to-first-engagement*, *Combat dispersion rate*, and *Perimeter zone utilization percentage*.
* **Why a Level Designer should care:** It reveals whether the spatial geometry is guiding players organically or creating dead zones where 70% of the map becomes irrelevant after the first 3 minutes.

---

## Insight 2: Balanced Spatial Engagement in Lockdown
* **What caught my eye in the data:** In stark contrast to larger maps, **Lockdown** exhibits a remarkably healthy, decentralized distribution of player navigation, loot acquisition, and combat encounters across the entire map.
* **Supporting Data & Patterns:** Toggling between the Traffic Heatmap and Combat Heatmap on Lockdown matches shows multi-hub activity without a single overwhelming hotspot. Green (Loot), Blue (Human paths), and Red/White (Combat) markers are evenly populated across all four quadrants throughout the timeline.
* **Actionable Items & Affected Metrics:** 
  * **Actionable Items:** Lockdown's spatial metrics (corridor density, room sightlines, and loot chest spacing) should be documented and used as the "gold standard" benchmark when prototyping future close-quarters extraction maps.
  * **Metrics Affected:** *Player exploration breadth*, *Map real estate utilization*, and *Match-to-match outcome variance*.
* **Why a Level Designer should care:** It validates that the layout successfully avoids "must-visit" meta areas, ensuring players feel every section of the map has tactical value and survival opportunities.

---

## Insight 3: Predictable, Static Bot Pathing
* **What caught my eye in the data:** Bot trajectories (Yellow paths) follow virtually identical, rigid patrol routes across different matches rather than displaying reactive or randomized behavior.
* **Supporting Data & Patterns:** Filtering specifically for Bots across multiple matches on the same map shows yellow movement lines overlapping the exact same coordinates repeatedly. Bots rarely stray from their fixed patrol loops unless directly aggroed by a human player entering their immediate radius.
* **Actionable Items & Affected Metrics:** 
  * **Actionable Items:** Level Designers and AI engineers should introduce randomized waypoint branching into the AI NavMesh and dynamic patrol radii. Additionally, adding sound/alert triggers that lure bots toward nearby gunfight coordinates would make encounters less predictable.
  * **Metrics Affected:** *PvE Threat Rating*, *Player farming exploitation rate*, and *Long-term session replayability*.
* **Why a Level Designer should care:** Predictable bot paths allow experienced players to easily memorize safe looting routes, eliminating the tension and unpredictability that makes extraction shooters exciting.