const examples = {
  jotai: () => import('./jotai'),
  zustand: () => import('./zustand'),
  signals: () => import('./signals'),
} as const

const requested = new URLSearchParams(window.location.search).get('example')
const loadExample = examples[requested as keyof typeof examples] ?? examples.jotai

void loadExample()
