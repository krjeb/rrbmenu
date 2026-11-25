import type { Tag } from '../menu/types'
import beef from '../assets/tags/beef.svg'
import chicken from '../assets/tags/chicken.svg'
import pork from '../assets/tags/pork.svg'
import recommended from '../assets/tags/recommended.svg'
import shrimp from '../assets/tags/shrimp.svg'
import spicy from '../assets/tags/spicy.svg'
import tempeh from '../assets/tags/tempeh.svg'
import vegetarian from '../assets/tags/vegetarian.svg'

/** The client's custom tag icons (SVG). */
export const TAG_ICONS: Record<Tag, string> = {
  recommended,
  spicy,
  vegetarian,
  beef,
  chicken,
  pork,
  shrimp,
  tempeh,
}
