/**
 * After a language is tapped, S1 stays up this long before the menu is built. The button needs
 * its 150 ms press transition to finish first: building the menu blocks the page for a moment,
 * and a half-finished transition would freeze and then jump.
 */
export const PICK_HOLD_MS = 140
