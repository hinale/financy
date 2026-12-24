export type CategoryColorName =
  | 'blue'
  | 'purple'
  | 'pink'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'

export type CategoryColor = {
  readonly name: CategoryColorName
  readonly label: string
  readonly dark: string
  readonly base: string
  readonly light: string
  readonly tagClassName: string
  readonly iconClassName: string
  readonly swatchClassName: string
}

/**
 * As 7 cores de categoria do Style Guide.
 * `base` é o hex salvo na API; `dark` e `light` compõem tags e ícones.
 * As classes ficam escritas por extenso para o Tailwind encontrá-las no build.
 */
export const CATEGORY_COLORS: readonly CategoryColor[] = [
  {
    name: 'blue',
    label: 'Azul',
    dark: '#1D4ED8',
    base: '#2563EB',
    light: '#DBEAFE',
    tagClassName: 'bg-blue-light text-blue-dark',
    iconClassName: 'bg-blue-light text-blue-base',
    swatchClassName: 'bg-blue-base',
  },
  {
    name: 'purple',
    label: 'Roxo',
    dark: '#7E22CE',
    base: '#9333EA',
    light: '#F3E8FF',
    tagClassName: 'bg-purple-light text-purple-dark',
    iconClassName: 'bg-purple-light text-purple-base',
    swatchClassName: 'bg-purple-base',
  },
  {
    name: 'pink',
    label: 'Rosa',
    dark: '#BE185D',
    base: '#DB2777',
    light: '#FCE7F3',
    tagClassName: 'bg-pink-light text-pink-dark',
    iconClassName: 'bg-pink-light text-pink-base',
    swatchClassName: 'bg-pink-base',
  },
  {
    name: 'red',
    label: 'Vermelho',
    dark: '#B91C1C',
    base: '#DC2626',
    light: '#FEE2E2',
    tagClassName: 'bg-red-light text-red-dark',
    iconClassName: 'bg-red-light text-red-base',
    swatchClassName: 'bg-red-base',
  },
  {
    name: 'orange',
    label: 'Laranja',
    dark: '#C2410C',
    base: '#EA580C',
    light: '#FFEDD5',
    tagClassName: 'bg-orange-light text-orange-dark',
    iconClassName: 'bg-orange-light text-orange-base',
    swatchClassName: 'bg-orange-base',
  },
  {
    name: 'yellow',
    label: 'Amarelo',
    dark: '#A16207',
    base: '#CA8A04',
    light: '#FEF9C3',
    tagClassName: 'bg-yellow-light text-yellow-dark',
    iconClassName: 'bg-yellow-light text-yellow-base',
    swatchClassName: 'bg-yellow-base',
  },
  {
    name: 'green',
    label: 'Verde',
    dark: '#15803D',
    base: '#16A34A',
    light: '#DCFCE7',
    tagClassName: 'bg-green-light text-green-dark',
    iconClassName: 'bg-green-light text-green-base',
    swatchClassName: 'bg-green-base',
  },
]

export function findCategoryColorByHex(hex: string): CategoryColor | undefined {
  const normalizedHex = hex.trim().toUpperCase()

  return CATEGORY_COLORS.find((color) => color.base === normalizedHex)
}
