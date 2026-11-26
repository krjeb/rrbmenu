/**
 * DEVELOPMENT SAMPLE ONLY. Replaced by menu.json from Sanity in M4.
 *
 * Real: the 32 English dish names, their groups and starting order (from the photo
 * file prefixes), the four group notes (from the paper menu) and the jumbo add-on.
 * Real: also Republic Fried Rice's description (English and Indonesian).
 * Sample (never launch): the other descriptions, Indonesian dish names and notes, tags, and
 * the sold-out list. Protein tags follow the dish names; Recommended, Spicy and
 * Vegetarian are placeholders until the client's lists are entered.
 */
import type { MenuData, MenuDish } from '../menu/model'
import type { FoodType, Tag } from '../menu/types'

const photo = (slug: string) => `/fixtures/${slug}.webp`
const slugOf = (name: string) =>
  name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const PROTEINS: Tag[] = ['beef', 'chicken', 'pork', 'shrimp', 'tempeh']

function dish(
  foodType: FoodType,
  order: number,
  en: string,
  opts: {
    tags?: Tag[]
    id?: string
    photoSlug?: string
    note?: string
    description?: MenuDish['description']
  } = {},
): MenuDish {
  const slug = slugOf(en)
  const proteins = PROTEINS.filter((p) => en.toLowerCase().includes(p))
  return {
    id: slug,
    foodType,
    order,
    tags: [...(opts.tags ?? []), ...proteins],
    name: { en, id: opts.id ?? `[ID sample] ${en}` },
    description: opts.description ?? {
      en: '[Sample] The client’s description of this dish will appear here.',
      id: '[ID sample] The Indonesian description will appear here.',
    },
    photo: photo(opts.photoSlug ?? slug),
    noteId: opts.note,
    addOnIds: ['jumbo'],
    isSample: true,
  }
}

const FR = 'fried-rice'
const SF = 'stir-fry'

export const sampleMenu: MenuData = {
  dishes: [
    dish(FR, 1, 'Republic Fried Rice', {
      tags: ['recommended', 'spicy'],
      id: 'Nasi Goreng Republic',
      note: 'fried-rice',
      description: {
        en: 'Dry egg noodles infused with caramelized soy sauce, wok-tossed with chicken, egg, carrots, choy sum, and cabbage.',
        id: 'Mi telur kering yang dibumbui kecap manis karamel, ditumis di wajan dengan ayam, telur, wortel, sawi choy, dan kubis.',
      },
    }),
    dish(FR, 2, 'Wagyu Fried Rice', { tags: ['recommended'], note: 'fried-rice' }),
    dish(FR, 3, 'Yangzhou Fried Rice', { note: 'fried-rice' }),
    dish(FR, 4, 'Kampung Fried Rice', { tags: ['spicy'], note: 'fried-rice' }),
    dish(FR, 5, 'Seafood Fried Rice', { note: 'fried-rice' }),
    dish(FR, 6, 'XO Fried Rice', { note: 'fried-rice' }),
    dish(FR, 7, 'Tom Yum Fried Rice', { tags: ['spicy'], note: 'fried-rice' }),
    dish(FR, 8, 'Shrimp Fried Rice', { note: 'fried-rice' }),
    dish(FR, 9, 'Szechuan Fried Rice', { tags: ['spicy'], note: 'fried-rice' }),
    dish(FR, 10, 'Tofu Fried Rice', { tags: ['vegetarian'], note: 'fried-rice' }),
    dish(FR, 11, 'Pineapple Fried Rice', { note: 'fried-rice' }),
    dish('noodles', 1, 'Republic Fried Noodles', { tags: ['recommended'] }),
    dish('noodles', 2, 'Republic Fried Kway Teow'),
    dish('noodles', 3, 'Tofu Fried Noodles', { tags: ['vegetarian'] }),
    dish('chow-mein', 1, 'Chicken Chow Mein', { note: 'chow-mein' }),
    dish('chow-mein', 2, 'Shrimp Chow Mein', { note: 'chow-mein' }),
    dish('chow-mein', 3, 'Pork Chow Mein', { note: 'chow-mein' }),
    // No cutout photo exists yet: reuses the Chicken Chow Mein photo.
    dish('chow-mein', 4, 'Tofu Chow Mein', { tags: ['vegetarian'], note: 'chow-mein', photoSlug: 'chicken-chow-mein' }),
    dish('pad-thai', 1, 'Chicken Pad Thai', { tags: ['recommended'], note: 'pad-thai' }),
    dish('pad-thai', 2, 'Tofu Pad Thai', { tags: ['vegetarian'], note: 'pad-thai' }),
    dish('pad-thai', 3, 'Shrimp Pad Thai', { note: 'pad-thai' }),
    dish('pad-thai', 4, 'Pork Pad Thai', { note: 'pad-thai' }),
    dish('pad-thai', 5, 'Vegetable Pad Thai', { tags: ['vegetarian'], note: 'pad-thai' }),
    dish(SF, 1, 'Beef Pad Kra Pao', { tags: ['recommended', 'spicy'], note: 'pad-kra-pao' }),
    dish(SF, 2, 'Pork Pad Kra Pao', { tags: ['spicy'], note: 'pad-kra-pao' }),
    dish(SF, 3, 'Chicken Pad Kra Pao', { tags: ['spicy'], note: 'pad-kra-pao' }),
    dish(SF, 4, 'Tempeh Pad Kra Pao', { tags: ['spicy', 'vegetarian'], note: 'pad-kra-pao' }),
    dish(SF, 5, 'Beef & Broccoli'),
    dish(SF, 6, 'Cashew Chicken'),
    dish(SF, 7, 'Kung Pao Chicken', { tags: ['spicy'] }),
    dish(SF, 8, 'Tom Yum Stir Fry', { tags: ['spicy'] }),
    dish(SF, 9, 'Crispy Pork Belly Rice'),
  ],
  notes: {
    'fried-rice': { en: 'Eggs are scrambled directly into the fried rice.', id: '[ID sample] Fried Rice note' },
    'chow-mein': { en: 'Handmade noodles, eggs, vegetables, protein of your choice.', id: '[ID sample] Chow Mein note' },
    'pad-thai': {
      en: 'Eggs, bean sprouts, protein of your choice, lime, ground peanuts, chili flakes on the side.',
      id: '[ID sample] Pad Thai note',
    },
    'pad-kra-pao': {
      en: 'Fragrant Thai stir-fry with basil, protein of your choice, chopped green beans, fried egg.',
      id: '[ID sample] Pad Kra Pao note',
    },
  },
  addOns: {
    jumbo: { en: 'Upgrade to jumbo size', id: 'Tingkatkan ke ukuran jumbo' },
  },
}

/** Sample sold-out dishes for testing the sold-out card. */
export const sampleSoldOut: ReadonlySet<string> = new Set(['xo-fried-rice', 'tom-yum-stir-fry'])
