import { defineField, defineType } from 'sanity'
import { STALE_HINT, hasEnglish } from './localized'

export const dishNote = defineType({
  name: 'dishNote',
  title: 'Group note',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Label',
      description: 'For editors only, for example “Fried Rice”. Customers don’t see it.',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'text',
      title: 'Text',
      description: STALE_HINT,
      type: 'localizedText',
      validation: (rule) => rule.custom(hasEnglish),
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'text.en' } },
})
