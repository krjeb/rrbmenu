import { defineField, defineType } from 'sanity'
import { STALE_HINT, hasEnglish } from './localized'

/** A text-only suggestion. No price, and no availability. */
export const addOn = defineType({
  name: 'addOn',
  title: 'Add-on',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      description: `Without a price. ${STALE_HINT}`,
      type: 'localizedString',
      validation: (rule) => rule.custom(hasEnglish),
    }),
  ],
  preview: { select: { title: 'name.en' } },
})
