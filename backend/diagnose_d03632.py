#!/usr/bin/env python
"""Diagnose D03632 availability issue."""

import pandas as pd

pharm = pd.read_excel('../Data/JamtanaiDataSheet.xlsx', sheet_name='Niamey_Pharmacies')
inv = pd.read_excel('../Data/JamtanaiDataSheet.xlsx', sheet_name='Inventory_Seed')

# Get D03632 inventory
d03632_inv = inv[inv['drug_id'] == 'D03632']
pharm_id_inv = d03632_inv[' pharmacy_id'].values[0]

print("=" * 60)
print("ROOT CAUSE ANALYSIS")
print("=" * 60)
print(f"\nInventory pharmacy ID for D03632: {repr(pharm_id_inv)}")
print(f"Pharmacy IDs in database (first 5): {[repr(p) for p in pharm[' pharmacy_id'].values[:5]]}")
print(f"Match found: {pharm_id_inv in pharm[' pharmacy_id'].values}")

# Check pharmacy details if it exists
if pharm_id_inv in pharm[' pharmacy_id'].values:
    p_data = pharm[pharm[' pharmacy_id'] == pharm_id_inv]
    print(f"\n✓ Pharmacy {pharm_id_inv} found")
    print(f"  Name: {p_data['Name'].values[0]}")
    print(f"  Latitude: {p_data[' Latitude'].values[0]}")
    print(f"  Longitude: {p_data[' Length'].values[0]}")
else:
    print(f"\n✗ Pharmacy {pharm_id_inv} NOT FOUND in Niamey_Pharmacies")
    print("\n→ This is why D03632 shows 'No pharmacies found'")
    print("  The inventory references a pharmacy that doesn't exist!")
