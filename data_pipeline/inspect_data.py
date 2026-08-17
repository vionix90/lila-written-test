import pyarrow.parquet as pq
import pandas as pd

# Pick one file path from your data folder
file_path = "player_data\player_data\February_10\\0b260629-9386-49d6-a66b-91ccbd3a4abc_3002eeae-28b4-40ca-8089-2ce1ec603642.nakama-0"

print(f"Inspecting file: {file_path}")

# Read the file
table = pq.read_table(file_path)
df = table.to_pandas()

# 1. Print the data types of the columns
print("\n--- Column Data Types ---")
print(df.dtypes)

# 2. Print the first 10 rows of 'ts' and 'event'
print("\n--- First 10 rows of 'ts' and 'event' ---")
print(df[['ts', 'event']].head(10))

# 3. Check for uniqueness
print("\n--- Are timestamps unique? ---")
print(f"Total rows: {len(df)}")
print(f"Unique timestamps: {df['ts'].nunique()}")