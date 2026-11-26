import type { StructureResolver } from 'sanity/structure'
import { FOOD_TYPE_OPTIONS } from './schemaTypes/options'

export const DISH_BY_FOOD_TYPE = 'dish-by-food-type'

/** Studio menu. "Sold out today" comes first because staff use it every day. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title('RRB menu')
    .items([
      S.listItem().singleton('availability'),
      S.divider(),
      S.listItem()
        .id('dishes')
        .title('Dishes')
        .schemaType('dish')
        .child(
          S.list()
            .title('Dishes')
            .items([
              // One list per food type, in menu order.
              ...FOOD_TYPE_OPTIONS.map(({ value, title }) =>
                S.listItem()
                  .id(value)
                  .title(title)
                  .schemaType('dish')
                  .child(
                    S.documentTypeList('dish')
                      .title(title)
                      .filter('_type == "dish" && foodType == $foodType')
                      .params({ foodType: value })
                      .defaultOrdering([{ field: 'order', direction: 'asc' }])
                      .initialValueTemplates([S.initialValueTemplateItem(DISH_BY_FOOD_TYPE, { foodType: value })]),
                  ),
              ),
              S.divider(),
              S.documentTypeListItem('dish').title('All dishes'),
            ]),
        ),
      S.documentTypeListItem('dishNote').title('Group notes'),
      S.documentTypeListItem('addOn').title('Add-ons'),
    ])
