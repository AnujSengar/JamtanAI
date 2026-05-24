#!/usr/bin/env python
import requests
import json

resp = requests.get(
    'http://localhost:8001/api/drugs/D03632/availability',
    params={'lat': 13.5116, 'lon': 2.1257}
)

print('Status:', resp.status_code)
data = resp.json()
print('Pharmacies found:', len(data.get('pharmacies', [])))

for p in data.get('pharmacies', [])[:5]:
    pharmacy = p['pharmacy']
    inventory = p['inventory']
    print(f"  {pharmacy['name']}: {inventory['stock_status']} @ {pharmacy.get('distance_km', '?'):.1f}km")
