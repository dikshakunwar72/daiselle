/** Link to a character's page. A Wikidata id pins the exact character when a name is shared. */
export function characterPath(name, wikidataId) {
  const path = `/characters/${encodeURIComponent(name)}`
  return wikidataId ? `${path}?wd=${wikidataId}` : path
}
