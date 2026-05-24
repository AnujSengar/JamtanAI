from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Drug, DrugCatalogEntry, Inventory, Pharmacy
from app.schemas import (
    AvailabilityItem,
    AvailabilityResponse,
    DrugSearchResult,
    InventoryInfo,
    PharmacyInfo,
)
from app.services.search import search_drugs
from app.services.geo import haversine_km

router = APIRouter(prefix="/api/drugs", tags=["drugs"])


@router.get("/search", response_model=list[DrugSearchResult])
def drug_search(
    q: str = Query(..., min_length=1),
    limit: int = Query(15, ge=1, le=50),
    db: Session = Depends(get_db),
):
    drugs = db.query(Drug).all()
    catalog = db.query(DrugCatalogEntry).all()
    results = search_drugs(drugs, catalog, q, limit=limit)
    return [
        DrugSearchResult(
            id=drug_id,
            designation=designation,
            prix_cfa=prix_cfa,
            source=source,
        )
        for drug_id, designation, prix_cfa, source, _ in results
        if not drug_id.startswith("catalog:")
    ]


@router.get("/popular", response_model=list[str])
def get_popular_drugs(
    limit: int = Query(5, ge=1, le=20),
    db: Session = Depends(get_db),
):
    """Get popular/common drug names (shortest names with most availability)."""
    # Get all drugs and count how many pharmacies have them
    drugs = db.query(Drug).all()
    
    drug_availability = []
    for drug in drugs:
        inv_count = db.query(Inventory).filter(Inventory.drug_id == drug.id).count()
        if inv_count > 0:  # Only include drugs available in at least one pharmacy
            drug_availability.append((drug.designation, len(drug.designation), inv_count))
    
    # Sort by: availability count (descending), then name length (shorter names first)
    drug_availability.sort(key=lambda x: (-x[2], x[1]))
    
    results = [name for name, _, _ in drug_availability[:limit]]
    
    # Fallback to first available drugs if no inventory data exists
    if not results:
        results = [drug.designation for drug in db.query(Drug).limit(limit).all()]
    
    return results


@router.get("/{drug_id}/availability", response_model=AvailabilityResponse)
def drug_availability(
    drug_id: str,
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    """Get all pharmacies where a drug is available, sorted by distance from user."""
    drug = db.get(Drug, drug_id)
    if not drug:
        raise HTTPException(status_code=404, detail="Drug not found")

    # Get all pharmacies that have this drug in inventory
    inventory_rows = (
        db.query(Inventory)
        .filter(Inventory.drug_id == drug_id)
        .all()
    )

    if not inventory_rows:
        # No pharmacies have this drug in inventory
        return AvailabilityResponse(
            drug_id=drug_id,
            drug_designation=drug.designation,
            user_lat=lat,
            user_lon=lon,
            results=[],
        )

    # Get pharmacy details
    pharmacy_ids = [inv.pharmacy_id for inv in inventory_rows]
    pharmacies = (
        db.query(Pharmacy)
        .filter(Pharmacy.id.in_(pharmacy_ids))
        .all()
    )

    pharmacy_map = {p.id: p for p in pharmacies}
    inventory_map = {inv.pharmacy_id: inv for inv in inventory_rows}

    results: list[AvailabilityItem] = []
    for inv in inventory_rows:
        pharmacy = pharmacy_map.get(inv.pharmacy_id)
        if not pharmacy or pharmacy.latitude is None or pharmacy.longitude is None:
            continue

        stock_status = (
            "in_stock"
            if (inv.current_stock or 0) > 0
            else "out_of_stock"
        )
        inventory_info = InventoryInfo(
            current_stock=inv.current_stock,
            reference_price=inv.reference_price,
            margin_rate=inv.margin_rate,
            pu_ht_plus_margin=inv.pu_ht_plus_margin,
            tax_group=inv.tax_group,
            tva_rate=inv.tva_rate,
            public_price_ttc=inv.public_price_ttc,
            specific_tax_rate=inv.specific_tax_rate,
            indicative_price_cfa=drug.prix_cfa,
            expiry_date=inv.expiry_date,
            last_updated=inv.last_updated,
            stock_status=stock_status,
        )

        # Calculate distance from user to pharmacy
        distance_km = haversine_km(lat, lon, pharmacy.latitude, pharmacy.longitude)

        results.append(
            AvailabilityItem(
                rank=0,  # Will be set after sorting
                pharmacy=PharmacyInfo(
                    id=pharmacy.id,
                    name=pharmacy.name,
                    phone=pharmacy.phone,
                    address=pharmacy.address,
                    city=pharmacy.city,
                    latitude=pharmacy.latitude,
                    longitude=pharmacy.longitude,
                    distance_km=distance_km,
                ),
                inventory=inventory_info,
            )
        )

    # Sort by distance, prioritizing in-stock items
    results.sort(
        key=lambda x: (
            x.inventory.stock_status != "in_stock",  # in_stock items first
            x.pharmacy.distance_km,  # then by distance
        )
    )

    # Update rank after sorting
    for rank, item in enumerate(results[:limit], start=1):
        item.rank = rank

    return AvailabilityResponse(
        drug_id=drug.id,
        drug_designation=drug.designation,
        user_lat=lat,
        user_lon=lon,
        results=results[:limit],
    )
