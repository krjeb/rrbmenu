import type { MenuData } from './model'

/** Reads the menu that the content build baked into the app. */
export async function loadMenu(): Promise<MenuData> {
  const response = await fetch('/content/menu.json')
  // The dev server answers a missing file with the app's HTML page, not a 404.
  if (!response.ok || !response.headers.get('content-type')?.includes('json')) {
    throw new Error('No menu content. Run `npm run content` from the repo root (see CLAUDE.md).')
  }
  return (await response.json()) as MenuData
}
