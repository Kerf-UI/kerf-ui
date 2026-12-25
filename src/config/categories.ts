/** The catalogue's categories, in display order. A component's `category` must be one of these ids. */
export const categories = [
  {
    id: 'actions',
    title: 'Actions',
    description: 'Buttons, toggles and whatever starts something.',
  },
  { id: 'forms', title: 'Forms', description: 'Fields, selectors and validation.' },
  {
    id: 'navigation',
    title: 'Navigation',
    description: 'Tabs, menus, breadcrumbs and pagination.',
  },
  { id: 'overlays', title: 'Overlays', description: 'Dialogs, popovers, tooltips and drawers.' },
  {
    id: 'feedback',
    title: 'Feedback',
    description: 'Toasts, alerts, progress and loading states.',
  },
  { id: 'data-display', title: 'Data display', description: 'Tables, cards, badges and avatars.' },
  { id: 'layout', title: 'Layout', description: 'Structure, spacing and scrolling.' },
  {
    id: 'text',
    title: 'Text',
    description: 'Headings and words that type, reveal, rotate or shine.',
  },
  {
    id: 'surfaces',
    title: 'Surfaces',
    description: 'Cards, borders and images that catch the light or the pointer.',
  },
  {
    id: 'mockups',
    title: 'Mockups',
    description: 'Phones, browsers and terminals to frame a screenshot or a demo.',
  },
  {
    id: 'patterns',
    title: 'Patterns',
    description: 'Still textures behind content: grids, dots, stripes, grain.',
  },
  {
    id: 'effects',
    title: 'Effects',
    description: 'Backgrounds that move or answer the pointer.',
  },
  {
    id: 'shaders',
    title: 'Shaders',
    description: 'Fragment shaders on the GPU: fields that move, and photos turned into prints.',
  },
  {
    id: 'ai',
    title: 'AI',
    description: 'Controls and signals for products that think: effort, models, reasoning.',
  },
  {
    id: 'application',
    title: 'Application',
    description: 'Larger pieces assembled for real products.',
  },
] as const

export type CategoryId = (typeof categories)[number]['id']

export const categoryIds = categories.map((c) => c.id) as [CategoryId, ...CategoryId[]]
