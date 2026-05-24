"""
Import JamtanaiDataSheet.xlsx into SQLite.

Usage (from backend/):
  python -m scripts.import_excel
  python -m scripts.import_excel --file ../Data/JamtanaiDataSheet.xlsx
"""

from __future__ import annotations

import argparse
import sys
from datetime import datetime, timedelta
from pathlib import Path

import pandas as pd
from rapidfuzz import fuzz
from sqlalchemy.orm import Session

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.config import settings  # noqa: E402
from app.database import Base, SessionLocal, engine  # noqa: E402
from app.models import Drug, DrugCatalogEntry, Inventory, Pharmacy  # noqa: E402


def strip_columns(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df.columns = [str(c).strip() for c in df.columns]
    return df


def excel_serial_to_datetime(serial) -> datetime | None:
    if serial is None or (isinstance(serial, float) and pd.isna(serial)):
        return None
    try:
        val = float(serial)
        # Excel 1900 date system: day 1 = 1899-12-30
        return datetime(1899, 12, 30) + timedelta(days=val)
    except (TypeError, ValueError):
        return None


def parse_price(value) -> float | None:
    if value is None or (isinstance(value, float) and pd.isna(value)):
        return None
    if isinstance(value, (int, float)):
        return float(value)
    s = str(value).strip().replace(",", "").replace(" ", "")
    try:
        return float(s)
    except ValueError:
        return None


def safe_str(value) -> str | None:
    if value is None or (isinstance(value, float) and pd.isna(value)):
        return None
    return str(value).strip() or None


def safe_float(value) -> float | None:
    if value is None or (isinstance(value, float) and pd.isna(value)):
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


# Niamey center — Excel "Length" column stores offset from ~2.1°E, not absolute longitude
NIAMEY_LON_BASE = 2.1092


def fix_niamey_longitude(lat: float | None, lon: float | None) -> float | None:
    """Convert spreadsheet longitude offsets to WGS84 degrees east."""
    if lon is None:
        return None
    if lat is not None and 10 < lat < 20 and abs(lon) < 1.5:
        return NIAMEY_LON_BASE + lon
    return lon


def normalize_designation(text: str) -> str:
    return " ".join(str(text).lower().split())


def match_drug_id(designation: str, drugs_by_norm: dict[str, str]) -> str | None:
    norm = normalize_designation(designation)
    if norm in drugs_by_norm:
        return drugs_by_norm[norm]
    best_id = None
    best_score = 0
    for drug_norm, drug_id in drugs_by_norm.items():
        score = fuzz.ratio(norm, drug_norm)
        if score > best_score and score >= 92:
            best_score = score
            best_id = drug_id
    return best_id


def load_pharmacies(session: Session, path: Path) -> int:
    df = strip_columns(pd.read_excel(path, sheet_name="Niamey_Pharmacies"))
    
    # Normalize column names to lowercase for consistency
    df.columns = [c.lower() for c in df.columns]
    
    count = 0
    for _, row in df.iterrows():
        pid = safe_str(row.get("pharmacy_id"))
        if not pid:
            continue
        lat = safe_float(row.get("latitude"))
        raw_lon = safe_float(row.get("longitude"))
        pharmacy = Pharmacy(
            id=pid,
            name=safe_str(row.get("name")) or pid,
            phone=safe_str(row.get("phone")),
            address=safe_str(row.get("address")),
            city=safe_str(row.get("city")),
            latitude=lat,
            longitude=fix_niamey_longitude(lat, raw_lon),
        )
        session.merge(pharmacy)
        count += 1
    return count


def load_drugs(session: Session, path: Path) -> dict[str, str]:
    df = strip_columns(pd.read_excel(path, sheet_name="master_drugs"))
    drugs_by_norm: dict[str, str] = {}
    count = 0
    for _, row in df.iterrows():
        drug_id = safe_str(row.get("drug_id"))
        if not drug_id:
            continue
        designation = safe_str(row.get("designation")) or drug_id
        drug = Drug(
            id=drug_id,
            designation=designation,
            prix_cfa=safe_float(row.get("prix_cfa")),
            tax_group=safe_str(row.get("tax_group")),
            tva_rate=safe_float(row.get("tva_rate")),
        )
        session.merge(drug)
        drugs_by_norm[normalize_designation(designation)] = drug_id
        count += 1
    print(f"  master_drugs: {count} rows")
    return drugs_by_norm


def load_catalog(session: Session, path: Path, drugs_by_norm: dict[str, str]) -> int:
    df = strip_columns(pd.read_excel(path, sheet_name="Drugs"))
    count = 0
    for _, row in df.iterrows():
        designation = safe_str(row.get("Product Designation"))
        if not designation:
            continue
        matched = match_drug_id(designation, drugs_by_norm)
        entry = DrugCatalogEntry(
            designation=designation,
            price_cfa=parse_price(row.get("Price (CFA)")),
            stock=safe_float(row.get("stock")),
            matched_drug_id=matched,
        )
        session.add(entry)
        count += 1
    return count


def load_inventory(session: Session, path: Path) -> int:
    df = strip_columns(pd.read_excel(path, sheet_name="Inventory_Seed"))
    count = 0
    session.query(Inventory).delete()
    for _, row in df.iterrows():
        pharmacy_id = safe_str(row.get("pharmacy_id"))
        drug_id = safe_str(row.get("drug_id"))
        if not pharmacy_id or not drug_id:
            continue
        expiry_dt = excel_serial_to_datetime(row.get("expiry_date"))
        updated_dt = excel_serial_to_datetime(row.get("last_updated"))
        inv = Inventory(
            pharmacy_id=pharmacy_id,
            drug_id=drug_id,
            current_stock=safe_float(row.get("current_stock")),
            reference_price=safe_float(row.get("reference_price")),
            margin_rate=safe_float(row.get("margin_rate")),
            pu_ht_plus_margin=safe_float(row.get("pu_ht_plus_margin")),
            tax_group=safe_str(row.get("tax_group")),
            tva_rate=safe_float(row.get("tva_rate")),
            public_price_ttc=safe_float(row.get("public_price_ttc")),
            specific_tax_rate=safe_float(row.get("specific_tax_rate")),
            expiry_date=expiry_dt.date() if expiry_dt else None,
            last_updated=updated_dt,
        )
        session.add(inv)
        count += 1
    return count


def run_import(excel_file: Path) -> None:
    if not excel_file.exists():
        raise FileNotFoundError(f"Excel file not found: {excel_file}")

    print(f"Importing from {excel_file}")
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as session:
        session.query(DrugCatalogEntry).delete()
        session.query(Inventory).delete()
        session.query(Drug).delete()
        session.query(Pharmacy).delete()
        session.commit()

        n_pharm = load_pharmacies(session, excel_file)
        print(f"  Niamey_Pharmacies: {n_pharm} rows")
        drugs_by_norm = load_drugs(session, excel_file)
        n_cat = load_catalog(session, excel_file, drugs_by_norm)
        print(f"  Drugs catalog: {n_cat} rows")
        n_inv = load_inventory(session, excel_file)
        print(f"  Inventory_Seed: {n_inv} rows")
        session.commit()

    print("Import complete.")


def main():
    parser = argparse.ArgumentParser(description="Import JamTanai Excel data")
    parser.add_argument(
        "--file",
        type=Path,
        default=Path(settings.excel_path),
        help="Path to JamtanaiDataSheet.xlsx",
    )
    args = parser.parse_args()
    run_import(args.file)


if __name__ == "__main__":
    main()
