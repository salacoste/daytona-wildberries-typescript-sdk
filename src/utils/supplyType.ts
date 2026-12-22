/**
 * Supply type resolution for acceptance coefficients
 *
 * Internal helper shared by `calculateSupplyCost()` and `compareTariffs()`.
 *
 * The live endpoint behind `sdk.tariffs.getAcceptanceCoefficients()` identifies the supply type by
 * `boxTypeID` only — it does not return a `boxTypeName`. That is why the supply type is always
 * derived from the ID here and never matched by (Russian) display name.
 *
 * @module utils/supplyType
 * @internal
 */

/** Minimal shape needed to resolve a supply type (accepts any coefficient row) */
export interface SupplyTypeCarrier {
  /** Supply type ID: `2` — Boxes, `5` — Monopallets, `6` — Supersafe. Absent for QR-supply with boxes */
  boxTypeID?: number | null;
}

/** Supply types offered by a warehouse, as used by the supply cost helpers */
export type SupplyType = 'box' | 'pallet' | 'supersafe';

/** `boxTypeID` values returned by the acceptance coefficients endpoint */
const BOX_TYPE_ID_BOXES = 2;
const BOX_TYPE_ID_MONOPALLETS = 5;
const BOX_TYPE_ID_SUPERSAFE = 6;

/**
 * Derives the supply type of an acceptance coefficient from its `boxTypeID`
 *
 * Mapping:
 * - `2` — Boxes (`Короба`)
 * - `5` — Monopallets (`Монопаллеты`)
 * - `6` — Supersafe (`Суперсейф`)
 * - missing — QR-supply with boxes: the API does not return `boxTypeID` for it, so it is treated as
 *   a box supply
 *
 * @param coefficient - Acceptance coefficient (or any object carrying `boxTypeID`)
 * @returns Supply type, or `undefined` for an unknown `boxTypeID`
 */
export function getSupplyType(coefficient: SupplyTypeCarrier): SupplyType | undefined {
  const boxTypeID = coefficient.boxTypeID;

  if (boxTypeID === undefined || boxTypeID === null) {
    return 'box';
  }

  switch (boxTypeID) {
    case BOX_TYPE_ID_BOXES:
      return 'box';
    case BOX_TYPE_ID_MONOPALLETS:
      return 'pallet';
    case BOX_TYPE_ID_SUPERSAFE:
      return 'supersafe';
    default:
      return undefined;
  }
}

/**
 * Picks the coefficient of the requested supply type from a list of coefficients of one warehouse
 *
 * Rows with an explicit `boxTypeID` always win over QR-supply rows (no `boxTypeID`), which are
 * only a fallback for the `box` type.
 *
 * @param coefficients - Coefficients of a single warehouse
 * @param supplyType - Requested supply type
 * @returns Matching coefficient or `undefined` when the warehouse has none of that type
 */
export function pickCoefficientBySupplyType<T extends SupplyTypeCarrier>(
  coefficients: T[],
  supplyType: SupplyType
): T | undefined {
  const typeWithExplicitId = coefficients.find(
    (coefficient) => coefficient.boxTypeID != null && getSupplyType(coefficient) === supplyType
  );

  if (typeWithExplicitId) {
    return typeWithExplicitId;
  }

  return coefficients.find((coefficient) => getSupplyType(coefficient) === supplyType);
}
