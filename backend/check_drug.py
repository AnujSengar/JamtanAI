#!/usr/bin/env python
"""Quick check if D03632 is in the database."""

from app.database import SessionLocal
from app.models import Drug

session = SessionLocal()
drug = session.get(Drug, "D03632")
print(f"D03632 in database: {drug is not None}")
if drug:
    print(f"  ID: {drug.id}")
    print(f"  Designation: {drug.designation}")
    print(f"  Price CFA: {drug.prix_cfa}")
else:
    print("  Drug not found - may need to run: python -m scripts.import_excel")

# Also check how many drugs total
count = session.query(Drug).count()
print(f"Total drugs in database: {count}")
