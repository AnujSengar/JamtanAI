#!/usr/bin/env python
"""Test search for D03632."""

from app.database import SessionLocal
from app.models import Drug, DrugCatalogEntry
from app.services.search import search_drugs

session = SessionLocal()
drugs = session.query(Drug).all()
catalog = session.query(DrugCatalogEntry).all()

print(f"Total drugs: {len(drugs)}")
print(f"Total catalog entries: {len(catalog)}")

# Test different search queries
queries = ["D03632", "VIT SOL", "9 VIT SOL INJ", "vitamin"]

for q in queries:
    results = search_drugs(drugs, catalog, q, limit=5)
    print(f"\nSearch for '{q}':")
    for drug_id, designation, prix, source, score in results:
        print(f"  [{score}] {drug_id}: {designation} ({source})")
        if drug_id == "D03632":
            print(f"    ✓ Found D03632!")
