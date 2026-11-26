import { defineConfig, defineSingleton } from 'sanity'
import { structureTool } from 'sanity/structure'
import { DATASET, PROJECT_ID } from './project'
import { schemaTypes } from './schemaTypes'
import { DISH_BY_FOOD_TYPE, structure } from './structure'

/** Staff may only edit, publish and undo "Sold out today", never delete or unpublish it. */
const AVAILABILITY_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'RRB Menu',
  projectId: PROJECT_ID,
  dataset: DATASET,
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
    templates: (templates) => [
      ...templates,
      {
        id: DISH_BY_FOOD_TYPE,
        title: 'Dish',
        schemaType: 'dish',
        parameters: [{ name: 'foodType', type: 'string' }],
        value: ({ foodType }: { foodType: string }) => ({ foodType }),
      },
    ],
  },
  document: {
    singletons: [
      // The ID has no dot: a public dataset hides documents whose ID contains one.
      defineSingleton({ documentId: 'availability', schemaType: 'availability', title: 'Sold out today' }),
    ],
    actions: (actions, { schemaType }) =>
      schemaType === 'availability'
        ? actions.filter(({ action }) => action && AVAILABILITY_ACTIONS.has(action))
        : actions,
    newDocumentOptions: (options) => options.filter(({ templateId }) => templateId !== 'translationCache'),
  },
  // Keep the screens simple for staff.
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  scheduledPublishing: { enabled: false },
  tasks: { enabled: false },
  announcements: { enabled: false },
})
