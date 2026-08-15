import os
import pandas as pd
import pyarrow.parquet as pq
import json

DATA_DIR = "player_data"
OUTPUT_MATCHES_DIR = "../frontend/public/data/matches"
OUTPUT_METADATA = "../frontend/public/data/metadata.json"

os.makedirs(OUTPUT_MATCHES_DIR, exist_ok=True)

all_data = []

print("Reading Parquet files...")
for root, dirs, files in os.walk(DATA_DIR):
    for file in files:
        if ".nakama-0" in file:
            path = os.path.join(root, file)
            date_folder = os.path.basename(root)
            
            try:
                table = pq.read_table(path)
                df = table.to_pandas()
                df['date'] = date_folder
                all_data.append(df)
            except Exception as e:
                print(f"Failed to read {path}: {e}")

# Combine everything into one massive DataFrame
combined_df = pd.concat(all_data, ignore_index=True)

print("Cleaning and transforming data...")
# 1. Decode event bytes to string
combined_df['event'] = combined_df['event'].apply(lambda x: x.decode('utf-8') if isinstance(x, bytes) else x)

# 2. Determine Bot vs Human (Humans have UUIDs, which contain hyphens)
combined_df['player_type'] = combined_df['user_id'].apply(lambda x: 'Human' if '-' in str(x) else 'Bot')

# 3. Normalize timestamps
# Parquet might load 'ts' as datetime64[ns] or int. Let's convert to raw milliseconds.
if pd.api.types.is_datetime64_any_dtype(combined_df['ts']):
    combined_df['ts_ms'] = combined_df['ts'].astype('int64') // 10**6
else:
    combined_df['ts_ms'] = combined_df['ts']

# Calculate relative time per match (starts at 0ms) for the playback slider
combined_df['relative_time'] = combined_df.groupby('match_id')['ts_ms'].transform(lambda x: x - x.min())

print("Exporting to JSON...")
matches = combined_df.groupby('match_id')
metadata = []

for match_id, group in matches:
    # Sort chronologically for playback
    group = group.sort_values('relative_time')
    
    map_id = group['map_id'].iloc[0]
    date_val = group['date'].iloc[0]
    duration = int(group['relative_time'].max())
    humans = group[group['player_type'] == 'Human']['user_id'].nunique()
    bots = group[group['player_type'] == 'Bot']['user_id'].nunique()
    
    # Store high-level info for the sidebar dropdowns
    metadata.append({
        "match_id": match_id,
        "map_id": map_id,
        "date": date_val,
        "duration": duration,
        "humans": humans,
        "bots": bots
    })
    
    # Export specific match data. We drop 'y' (elevation) to save file size.
    match_data = group[['user_id', 'player_type', 'x', 'z', 'relative_time', 'event']].to_dict(orient='records')
    
    with open(os.path.join(OUTPUT_MATCHES_DIR, f"{match_id}.json"), "w") as f:
        json.dump(match_data, f)

# Save metadata
with open(OUTPUT_METADATA, "w") as f:
    json.dump(metadata, f)

print(f"Successfully processed {len(metadata)} matches!")