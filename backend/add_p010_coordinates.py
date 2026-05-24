#!/usr/bin/env python
"""Add missing coordinates to pharmacy P010 in Excel file."""

import pandas as pd
from openpyxl import load_workbook
import shutil
import time

excel_path = '../Data/JamtanaiDataSheet.xlsx'
backup_path = '../Data/JamtanaiDataSheet_backup.xlsx'

# Make a backup
try:
    shutil.copy(excel_path, backup_path)
    print(f"✅ Backup created: {backup_path}")
except Exception as e:
    print(f"⚠️  Backup failed: {e}")

# Wait a moment
time.sleep(1)

# Read the Niamey_Pharmacies sheet
df = pd.read_excel(excel_path, sheet_name='Niamey_Pharmacies')

# Find P010 row
p010_idx = None
for idx, row in df.iterrows():
    if str(row.iloc[0]).strip() == 'P010':
        p010_idx = idx
        break

if p010_idx is None:
    print("❌ P010 not found in Niamey_Pharmacies sheet")
    exit(1)

print(f"Found P010 at row {p010_idx + 2}")  # +2 because pandas uses 0-index and Excel has header

# Add sample coordinates for Niamey (near Niamey city center)
# Niamey center: 13.51°N, 2.11°E
latitude = 13.51
longitude_offset = 0.0  # Offset from 2.1°E (will be converted to absolute: 2.1 + 0.0 = 2.1°E)

# Use openpyxl to directly write to Excel
try:
    wb = load_workbook(excel_path)
    ws = wb['Niamey_Pharmacies']

    # Find column indices
    header_row = ws[1]
    lat_col = None
    lon_col = None

    for cell in header_row:
        if 'Latitude' in str(cell.value):
            lat_col = cell.column
        elif 'Length' in str(cell.value):
            lon_col = cell.column

    if lat_col is None or lon_col is None:
        print(f"❌ Could not find Latitude or Length columns (Lat col: {lat_col}, Lon col: {lon_col})")
        exit(1)

    # Write to the P010 row (p010_idx + 2 because row 1 is header)
    row_num = p010_idx + 2
    print(f"Writing coordinates to row {row_num}")
    print(f"  Latitude: {latitude}")
    print(f"  Longitude offset: {longitude_offset}")

    ws.cell(row=row_num, column=lat_col, value=latitude)
    ws.cell(row=row_num, column=lon_col, value=longitude_offset)

    wb.save(excel_path)
    print(f"\n✅ Successfully added coordinates to P010!")
    print(f"\n📋 Next steps:")
    print(f"   1. Run: python -m scripts.import_excel")
    print(f"   2. Refresh the browser")

except PermissionError as e:
    print(f"❌ File is locked: {e}")
    print(f"   Try closing Excel or any file explorer windows accessing the file")
    exit(1)
except Exception as e:
    print(f"❌ Error: {e}")
    exit(1)
