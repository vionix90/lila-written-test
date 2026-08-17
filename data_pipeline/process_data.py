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

combined_df = pd.concat(all_data, ignore_index=True)

print("Cleaning and transforming data...")
# 1. Decode event bytes
combined_df['event'] = combined_df['event'].apply(lambda x: x.decode('utf-8') if isinstance(x, bytes) else x)
combined_df['player_type'] = combined_df['user_id'].apply(lambda x: 'Human' if '-' in str(x) else 'Bot')

# 2. Keep 'ts' as a datetime object.
# Ensure it is actually a datetime type:
combined_df['ts'] = pd.to_datetime(combined_df['ts'])

print("Exporting to JSON...")
matches = combined_df.groupby('match_id')
metadata = []

for match_id, group in matches:
    # Sort by the datetime objects
    group = group.sort_values('ts')
    
    # Calculate the offset from the first timestamp
    start_time = group['ts'].min()
    
    # Subtracting two datetimes creates a 'timedelta'
    # .dt.total_seconds() * 1000 gives us the milliseconds
    group['relative_time'] = (group['ts'] - start_time).dt.total_seconds() * 1000
    
    duration = int(group['relative_time'].max())
    
    # Fallback: If duration is 0 (meaning all events had the exact same timestamp), force a sequence
    if duration == 0:
        group['relative_time'] = group.groupby('match_id').cumcount() * 1000
        duration = int(group['relative_time'].max())
    
    map_id = group['map_id'].iloc[0]
    date_val = group['date'].iloc[0]
    
    metadata.append({
        "match_id": match_id,
        "map_id": map_id,
        "date": date_val,
        "duration": duration,
        "humans": int(group[group['player_type'] == 'Human']['user_id'].nunique()),
        "bots": int(group[group['player_type'] == 'Bot']['user_id'].nunique())
    })
    
    match_data = group[['user_id', 'player_type', 'x', 'z', 'relative_time', 'event']].to_dict(orient='records')
    
    with open(os.path.join(OUTPUT_MATCHES_DIR, f"{match_id}.json"), "w") as f:
        json.dump(match_data, f)

with open(OUTPUT_METADATA, "w") as f:
    json.dump(metadata, f)

print(f"Successfully processed {len(metadata)} matches!")