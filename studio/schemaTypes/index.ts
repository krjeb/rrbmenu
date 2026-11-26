import { addOn } from './addOn'
import { availability } from './availability'
import { dish } from './dish'
import { dishNote } from './dishNote'
import { localizedString, localizedText, nameTranslations } from './localized'
import { translationCache } from './translationCache'

export const schemaTypes = [
  dish,
  dishNote,
  addOn,
  availability,
  translationCache,
  nameTranslations,
  localizedString,
  localizedText,
]
