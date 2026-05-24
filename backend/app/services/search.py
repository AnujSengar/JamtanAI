from rapidfuzz import fuzz, process

from app.models import Drug, DrugCatalogEntry


def _normalize(text: str) -> str:
    return " ".join(text.lower().split())


def search_drugs(
    drugs: list[Drug],
    catalog: list[DrugCatalogEntry],
    query: str,
    limit: int = 15,
) -> list[tuple[str, str, float | None, str, int]]:
    """
    Returns list of (drug_id, designation, prix_cfa, source, score).
    Higher score is better.
    """
    if not query.strip():
        return []

    q = _normalize(query)
    candidates: dict[str, tuple[str, str, float | None, str, int]] = {}

    drug_choices = {d.id: d.designation for d in drugs}
    if drug_choices:
        matches = process.extract(
            q,
            {_normalize(v): k for k, v in drug_choices.items()},
            scorer=fuzz.WRatio,
            limit=limit * 2,
        )
        for _, score, norm_key in matches:
            if score < 50:
                continue
            drug_id = next(
                k for k, v in drug_choices.items() if _normalize(v) == norm_key
            )
            drug = next(d for d in drugs if d.id == drug_id)
            prev = candidates.get(drug_id)
            if not prev or score > prev[4]:
                candidates[drug_id] = (
                    drug_id,
                    drug.designation,
                    drug.prix_cfa,
                    "master",
                    int(score),
                )

    seen_designations: set[str] = set()
    for entry in catalog:
        if entry.matched_drug_id and entry.matched_drug_id in candidates:
            continue
        norm = _normalize(entry.designation)
        if norm in seen_designations:
            continue
        score = int(fuzz.WRatio(q, norm))
        if score < 50:
            continue
        seen_designations.add(norm)
        key = entry.matched_drug_id or f"catalog:{entry.id}"
        if key in candidates and candidates[key][4] >= score:
            continue
        candidates[key] = (
            entry.matched_drug_id or key,
            entry.designation,
            entry.price_cfa,
            "catalog" if not entry.matched_drug_id else "master",
            score,
        )

    ranked = sorted(candidates.values(), key=lambda x: x[4], reverse=True)
    return ranked[:limit]
