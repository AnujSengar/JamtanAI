from datetime import date, datetime

from pydantic import BaseModel, Field


class DrugSearchResult(BaseModel):
    id: str
    designation: str
    prix_cfa: float | None = None
    source: str = "master"


class PharmacyInfo(BaseModel):
    id: str
    name: str
    phone: str | None = None
    address: str | None = None
    city: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    distance_km: float


class InventoryInfo(BaseModel):
    current_stock: float | None = None
    reference_price: float | None = None
    margin_rate: float | None = None
    pu_ht_plus_margin: float | None = None
    tax_group: str | None = None
    tva_rate: float | None = None
    public_price_ttc: float | None = None
    specific_tax_rate: float | None = None
    indicative_price_cfa: float | None = None
    expiry_date: date | None = None
    last_updated: datetime | None = None
    stock_status: str = "in_stock"


class AvailabilityItem(BaseModel):
    pharmacy: PharmacyInfo
    inventory: InventoryInfo
    rank: int


class AvailabilityResponse(BaseModel):
    drug_id: str
    drug_designation: str
    user_lat: float
    user_lon: float
    results: list[AvailabilityItem]


class HealthResponse(BaseModel):
    status: str
    database: str
