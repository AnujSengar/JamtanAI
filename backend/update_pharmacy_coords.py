#!/usr/bin/env python
"""Add missing coordinates to pharmacy P010 using pandas."""

import pandas as pd
import shutil

excel_path = '../Data/JamtanaiDataSheet.xlsx'
backup_path = '../Data/JamtanaiDataSheet_backup.xlsx'

print("Reading Excel file...")

# Read all sheets
xls = pd.ExcelFile(excel_path)
sheets_dict = {}

for sheet_name in xls.sheet_names:
    sheets_dict[sheet_name] = pd.read_excel(excel_path, sheet_name=sheet_name)

# Get the Niamey_Pharmacies sheet
df_pharm = sheets_dict['Niamey_Pharmacies'].copy()

print(f"Columns in Niamey_Pharmacies: {list(df_pharm.columns)}")
print(f"Total pharmacies: {len(df_pharm)}")

# Find P010 (check first column)
p010_mask = df_pharm.iloc[:, 0].astype(str).str.strip() == 'P010'
p010_indices = df_pharm[p010_mask].index.tolist()

if not p010_indices:
    print("❌ P010 not found")
    exit(1)

p010_idx = p010_indices[0]
print(f"✓ Found P010 at index {p010_idx}")

# Update coordinates
lat_col = ' Latitude'
lon_col = ' Length'

print(f"Before: Latitude={df_pharm.loc[p010_idx, lat_col]}, Longitude={df_pharm.loc[p010_idx, lon_col]}")

df_pharm.loc[p010_idx, lat_col] = 13.51
df_pharm.loc[p010_idx, lon_col] = 0.0

print(f"After: Latitude={df_pharm.loc[p010_idx, lat_col]}, Longitude={df_pharm.loc[p010_idx, lon_col]}")

# Write back to Excel
print("\nWriting updated data back to Excel...")
try:
    # Create a backup first
    shutil.copy(excel_path, backup_path)
    print(f"✓ Backup created")
    
    # Write sheets back
    with pd.ExcelWriter(excel_path, engine='openpyxl') as writer:
        for sheet_name, df in sheets_dict.items():
            if sheet_name == 'Niamey_Pharmacies':
                df_pharm.to_excel(writer, sheet_name=sheet_name, index=False)
            else:
                df.to_excel(writer, sheet_name=sheet_name, index=False)
    
    print("✅ Successfully updated P010 coordinates!")
    print("\n📋 Next steps:")
    print("   1. Run: python -m scripts.import_excel")
    print("   2. Restart uvicorn: uvicorn app.main:app --reload --port 8001")
    print("   3. Refresh your browser")
    
except PermissionError as e:
    print(f"❌ Permission denied: {e}")
    print("   Make sure Excel or file explorer isn't accessing the file")
    exit(1)
except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()
    exit(1)
