/**
 * The catalogue's tags, in display order. A component lists the ones that are true of it in the
 * `tags` field of its frontmatter. Unlike the category (what it is), a tag says what sets it off,
 * how it is drawn or where it goes.
 */
export const tags = [
  { id: 'hover', title: 'Hover', description: 'Reacts when the pointer is over it.' },
  { id: 'pointer', title: 'Pointer', description: 'Follows or leans toward the pointer.' },
  { id: 'click', title: 'Click', description: 'Plays when it is pressed.' },
  { id: 'drag', title: 'Drag', description: 'Can be turned or moved by dragging.' },
  { id: 'scroll', title: 'Scroll', description: 'Starts or moves with the scroll.' },
  { id: 'loop', title: 'Loop', description: 'Moves by itself, without end.' },
  { id: 'background', title: 'Background', description: 'Sits behind your content.' },
  { id: 'media', title: 'Media', description: 'Frames or treats an image or a video.' },
  { id: 'css-only', title: 'CSS only', description: 'No JavaScript in the browser.' },
  { id: 'canvas', title: 'Canvas', description: 'Drawn on a canvas or by a shader.' },
] as const

export type TagId = (typeof tags)[number]['id']

export const tagIds = tags.map((t) => t.id) as [TagId, ...TagId[]]
