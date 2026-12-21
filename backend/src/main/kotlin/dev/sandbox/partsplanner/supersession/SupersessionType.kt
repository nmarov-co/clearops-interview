package dev.sandbox.partsplanner.supersession

/** How a supersession affects stock and demand. */
enum class SupersessionType {
    /** The new part takes over from the old part: stock, demand and orders of the old part belong to the new part. */
    REPLACEMENT,

    /** A link for information only. It never moves stock, demand or orders. */
    INFORMATIONAL,
}
