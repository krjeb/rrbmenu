import { defineArrayMember, defineField, defineType } from 'sanity'

/** The one document staff change daily. The tablet reads it while running. */
export const availability = defineType({
  name: 'availability',
  title: 'Sold out today',
  type: 'document',
  fields: [
    defineField({
      name: 'soldOut',
      title: 'Sold-out dishes',
      description:
        'Add each dish that is sold out and remove it when it is back. Then press Publish. Dishes stay sold out until you remove them.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'dish' }],
          options: {
            disableNew: true,
            // Hide dishes that are already on the list.
            filter: ({ document }) => {
              const listed = (document.soldOut ?? []) as { _ref?: string }[]
              return { filter: '!(_id in $listed)', params: { listed: listed.flatMap((item) => item._ref ?? []) } }
            },
          },
        }),
      ],
      validation: (rule) => rule.unique(),
    }),
  ],
  preview: { prepare: () => ({ title: 'Sold out today' }) },
})
