import { TAGS, type Tag } from '../menu/types'
import { TAG_ICONS } from './tagIconUrls'

/** Display-only tag icons, in the fixed tag order. */
export function TagIcons({ tags, className }: { tags: readonly Tag[]; className?: string }) {
  const ordered = TAGS.filter((tag) => tags.includes(tag))
  if (ordered.length === 0) return null
  return (
    <span className={className}>
      {ordered.map((tag) => (
        <img key={tag} src={TAG_ICONS[tag]} alt="" />
      ))}
    </span>
  )
}
