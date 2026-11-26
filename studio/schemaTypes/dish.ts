import { defineArrayMember, defineField, defineType } from 'sanity'
import type { FoodType } from '../../app/src/menu/types'
import { STALE_HINT } from './localized'
import { FOOD_TYPE_OPTIONS, TAG_OPTIONS, foodTypeTitle } from './options'

export const dish = defineType({
  name: 'dish',
  title: 'Dish',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'English name',
      description: `The official name. Customers say it to the cashier. ${STALE_HINT}`,
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'nameTranslations',
      title: 'Name translations',
      type: 'nameTranslations',
    }),
    defineField({
      name: 'foodType',
      title: 'Food type',
      type: 'string',
      options: { list: FOOD_TYPE_OPTIONS, layout: 'radio' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Position in its food type',
      description: '1 shows first.',
      type: 'number',
      validation: (rule) => rule.required().integer().positive(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      description: `Only the client’s real description. ${STALE_HINT}`,
      type: 'localizedText',
      validation: (rule) =>
        rule.custom((value) => ((value as { en?: string } | undefined)?.en?.trim() ? true : 'No English description yet.')).warning(),
    }),
    defineField({
      name: 'photo',
      title: 'Photo',
      description: 'Cut-out photo with a transparent background (PNG).',
      type: 'image',
      options: { accept: 'image/png,image/webp' },
      validation: (rule) => rule.required().warning('No photo yet.'),
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      description: 'What is in the dish. Check against the recipe.',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: { list: TAG_OPTIONS, layout: 'grid' },
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'addOns',
      title: 'Recommended add-ons',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'addOn' }] })],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'note',
      title: 'Group note',
      description: 'Extra text shown above the description, shared by a group of dishes.',
      type: 'reference',
      to: [{ type: 'dishNote' }],
    }),
    defineField({
      name: 'isSample',
      title: 'Sample content',
      description: 'On if the photo or any text is a placeholder or reused. Must be off before launch.',
      type: 'boolean',
      initialValue: false,
    }),
  ],
  orderings: [{ name: 'menuOrder', title: 'Position', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { name: 'name', foodType: 'foodType', order: 'order', isSample: 'isSample', media: 'photo' },
    prepare: ({ name, foodType, order, isSample, media }) => ({
      title: name,
      subtitle: [foodType && foodTypeTitle(foodType as FoodType), order && `#${order}`, isSample && 'SAMPLE']
        .filter(Boolean)
        .join(' · '),
      media,
    }),
  },
})
