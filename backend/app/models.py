from datetime import date, datetime

from sqlalchemy import Date, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Pharmacy(Base):
    __tablename__ = "pharmacies"

    id: Mapped[str] = mapped_column(String(16), primary_key=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str | None] = mapped_column(String(64))
    address: Mapped[str | None] = mapped_column(Text)
    city: Mapped[str | None] = mapped_column(String(128))
    latitude: Mapped[float | None] = mapped_column(Float)
    longitude: Mapped[float | None] = mapped_column(Float)

    inventory_rows: Mapped[list["Inventory"]] = relationship(back_populates="pharmacy")


class Drug(Base):
    __tablename__ = "drugs"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    designation: Mapped[str] = mapped_column(String(512), nullable=False, index=True)
    prix_cfa: Mapped[float | None] = mapped_column(Float)
    tax_group: Mapped[str | None] = mapped_column(String(64))
    tva_rate: Mapped[float | None] = mapped_column(Float)

    inventory_rows: Mapped[list["Inventory"]] = relationship(back_populates="drug")


class DrugCatalogEntry(Base):
    """Extended search index from Drugs sheet (no drug_id)."""

    __tablename__ = "drugs_catalog"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    designation: Mapped[str] = mapped_column(String(512), nullable=False, index=True)
    price_cfa: Mapped[float | None] = mapped_column(Float)
    stock: Mapped[float | None] = mapped_column(Float)
    matched_drug_id: Mapped[str | None] = mapped_column(
        String(32), ForeignKey("drugs.id"), nullable=True
    )


class Inventory(Base):
    __tablename__ = "inventory"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    pharmacy_id: Mapped[str] = mapped_column(
        String(16), ForeignKey("pharmacies.id"), nullable=False, index=True
    )
    drug_id: Mapped[str] = mapped_column(
        String(32), ForeignKey("drugs.id"), nullable=False, index=True
    )
    current_stock: Mapped[float | None] = mapped_column(Float)
    reference_price: Mapped[float | None] = mapped_column(Float)
    margin_rate: Mapped[float | None] = mapped_column(Float)
    pu_ht_plus_margin: Mapped[float | None] = mapped_column(Float)
    tax_group: Mapped[str | None] = mapped_column(String(64))
    tva_rate: Mapped[float | None] = mapped_column(Float)
    public_price_ttc: Mapped[float | None] = mapped_column(Float)
    specific_tax_rate: Mapped[float | None] = mapped_column(Float)
    expiry_date: Mapped[date | None] = mapped_column(Date)
    last_updated: Mapped[datetime | None] = mapped_column(DateTime)

    pharmacy: Mapped["Pharmacy"] = relationship(back_populates="inventory_rows")
    drug: Mapped["Drug"] = relationship(back_populates="inventory_rows")
