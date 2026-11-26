/**
 * Starting content for the bulk import (M3). Confirmed by the developer on 2026-11-26.
 * Sanity is the source of truth after the import: edit content in the Studio, not here.
 *
 * No descriptions or translations: those are entered in the Studio.
 * Group notes are from the paper menu (docs/SPEC.md, "Persistent additional description").
 */
import type { FoodType, Tag } from '../../app/src/menu/types'

export const NOTES = {
  'fried-rice': { title: 'Fried Rice', en: 'Eggs are scrambled directly into the fried rice.' },
  'chow-mein': { title: 'Chow Mein', en: 'Handmade noodles, eggs, vegetables, protein of your choice.' },
  'pad-thai': {
    title: 'Pad Thai',
    en: 'Eggs, bean sprouts, protein of your choice, lime, ground peanuts, chili flakes on the side.',
  },
  'pad-kra-pao': {
    title: 'Pad Kra Pao',
    en: 'Fragrant Thai stir-fry with basil, protein of your choice, chopped green beans, fried egg.',
  },
} as const
export type NoteKey = keyof typeof NOTES

export const ADD_ONS = {
  'fried-eggs': 'Fried eggs',
  shrimp: 'Shrimp',
  'wagyu-slices': 'Wagyu slices',
  'marinated-beef': 'Marinated beef',
  fishball: 'Fishball',
  chicken: 'Chicken',
  'chinese-pork-sausage': 'Chinese pork sausage',
  'pork-belly': 'Pork belly',
  tofu: 'Tofu',
  tempeh: 'Tempeh',
  vegetables: 'Vegetables (carrot, cabbage, choy sum)',
  jumbo: 'Upgrade to jumbo size (350g rice & 2 eggs)',
  'egg-fried-rice': 'Upgrade rice to Egg Fried Rice',
} as const
export type AddOnKey = keyof typeof ADD_ONS

/** Added to every dish of the food type, after the dish's own add-ons. */
export const GROUP_ADD_ONS: Partial<Record<FoodType, AddOnKey>> = {
  'fried-rice': 'jumbo',
  'stir-fry': 'egg-fried-rice',
}

export interface ImportDish {
  name: string
  tags: Tag[]
  /** The dish's own add-ons, without the food type's upgrade. */
  addOns?: AddOnKey[]
  note?: NoteKey
  /** No cutout exists: borrow this dish's photo and mark the dish as sample content. */
  borrowPhotoFrom?: string
}

const fr = (name: string, tags: Tag[], addOns: AddOnKey[]): ImportDish => ({ name, tags, addOns, note: 'fried-rice' })
const noodles = (name: string, tags: Tag[]): ImportDish => ({ name, tags, addOns: ['fried-eggs'] })
const chowMein = (name: string, tags: Tag[]): ImportDish => ({ name, tags, addOns: ['fried-eggs'], note: 'chow-mein' })
const padThai = (name: string, tags: Tag[]): ImportDish => ({ name, tags, addOns: ['fried-eggs'], note: 'pad-thai' })
const kraPao = (name: string, tags: Tag[]): ImportDish => ({ name, tags, note: 'pad-kra-pao' })

/** Listed in menu order: a dish's position in its list is its position on the menu. */
export const DISHES: Record<FoodType, ImportDish[]> = {
  'fried-rice': [
    fr('Republic Fried Rice', ['recommended', 'chicken'], ['fried-eggs']),
    fr('Wagyu Fried Rice', ['beef'], ['chinese-pork-sausage']),
    fr('Yangzhou Fried Rice', ['recommended', 'pork', 'shrimp'], ['fishball']),
    fr('Kampung Fried Rice', ['chicken'], ['fried-eggs', 'chicken']),
    fr('Seafood Fried Rice', ['shrimp'], ['pork-belly']),
    fr('XO Fried Rice', ['chicken'], ['fried-eggs', 'chinese-pork-sausage']),
    fr('Tom Yum Fried Rice', ['spicy', 'chicken', 'shrimp'], ['fried-eggs', 'pork-belly']),
    fr('Shrimp Fried Rice', ['spicy', 'shrimp'], ['fried-eggs', 'vegetables']),
    fr('Szechuan Fried Rice', ['spicy', 'chicken'], ['shrimp', 'fishball']),
    fr('Tofu Fried Rice', ['vegetarian'], ['fried-eggs']),
    fr('Pineapple Fried Rice', ['vegetarian'], ['fried-eggs', 'shrimp']),
  ],
  noodles: [
    noodles('Republic Fried Noodles', ['recommended', 'chicken']),
    noodles('Republic Fried Kway Teow', ['chicken']),
    { ...noodles('XO Fried Kway Teow', ['chicken']), borrowPhotoFrom: 'Republic Fried Kway Teow' },
    noodles('Tofu Fried Noodles', ['vegetarian']),
  ],
  'chow-mein': [
    chowMein('Chicken Chow Mein', ['recommended', 'chicken']),
    chowMein('Shrimp Chow Mein', ['shrimp']),
    chowMein('Pork Chow Mein', ['pork']),
  ],
  'pad-thai': [
    padThai('Chicken Pad Thai', ['chicken']),
    padThai('Tofu Pad Thai', ['vegetarian']),
    padThai('Shrimp Pad Thai', ['shrimp']),
    padThai('Pork Pad Thai', ['recommended', 'pork']),
    padThai('Vegetable Pad Thai', ['vegetarian']),
  ],
  'stir-fry': [
    kraPao('Beef Pad Kra Pao', ['beef']),
    kraPao('Pork Pad Kra Pao', ['pork']),
    kraPao('Chicken Pad Kra Pao', ['chicken']),
    kraPao('Tempeh Pad Kra Pao', ['tempeh']),
    { name: 'Beef & Broccoli', tags: ['beef'] },
    { name: 'Cashew Chicken', tags: ['chicken'] },
    { name: 'Kung Pao Chicken', tags: ['spicy', 'chicken'] },
    { name: 'Tom Yum Stir Fry', tags: ['spicy'] },
    { name: 'Crispy Pork Belly Rice', tags: ['pork'] },
  ],
}
