import { cn } from '@/lib/cn'
import { CATEGORY_COLORS } from '@/theme/category-colors'

type Swatch = {
  name: string
  hex: string
  className: string
}

const BRAND_SWATCHES: readonly Swatch[] = [
  { name: 'brand-dark', hex: '#124B2B', className: 'bg-brand-dark' },
  { name: 'brand-base', hex: '#1F6F43', className: 'bg-brand-base' },
]

const GRAYSCALE_SWATCHES: readonly Swatch[] = [
  { name: 'gray-800', hex: '#111827', className: 'bg-gray-800' },
  { name: 'gray-700', hex: '#374151', className: 'bg-gray-700' },
  { name: 'gray-600', hex: '#4B5563', className: 'bg-gray-600' },
  { name: 'gray-500', hex: '#6B7280', className: 'bg-gray-500' },
  { name: 'gray-400', hex: '#9CA3AF', className: 'bg-gray-400' },
  { name: 'gray-300', hex: '#D1D5DB', className: 'bg-gray-300' },
  { name: 'gray-200', hex: '#E5E7EB', className: 'bg-gray-200' },
  { name: 'gray-100', hex: '#F9FAFB', className: 'bg-gray-100' },
]

const NEUTRAL_SWATCHES: readonly Swatch[] = [
  { name: 'black', hex: '#000000', className: 'bg-black' },
  { name: 'white', hex: '#FFFFFF', className: 'bg-white' },
]

const FEEDBACK_SWATCHES: readonly Swatch[] = [
  { name: 'danger', hex: '#EF4444', className: 'bg-danger' },
  { name: 'success', hex: '#19AD70', className: 'bg-success' },
]

const CATEGORY_TONE_CLASS_NAMES = {
  blue: { dark: 'bg-blue-dark', base: 'bg-blue-base', light: 'bg-blue-light' },
  purple: { dark: 'bg-purple-dark', base: 'bg-purple-base', light: 'bg-purple-light' },
  pink: { dark: 'bg-pink-dark', base: 'bg-pink-base', light: 'bg-pink-light' },
  red: { dark: 'bg-red-dark', base: 'bg-red-base', light: 'bg-red-light' },
  orange: { dark: 'bg-orange-dark', base: 'bg-orange-base', light: 'bg-orange-light' },
  yellow: { dark: 'bg-yellow-dark', base: 'bg-yellow-base', light: 'bg-yellow-light' },
  green: { dark: 'bg-green-dark', base: 'bg-green-base', light: 'bg-green-light' },
} as const

const CATEGORY_SWATCHES: readonly Swatch[] = CATEGORY_COLORS.flatMap((color) => [
  {
    name: `${color.name}-dark`,
    hex: color.dark,
    className: CATEGORY_TONE_CLASS_NAMES[color.name].dark,
  },
  {
    name: `${color.name}-base`,
    hex: color.base,
    className: CATEGORY_TONE_CLASS_NAMES[color.name].base,
  },
  {
    name: `${color.name}-light`,
    hex: color.light,
    className: CATEGORY_TONE_CLASS_NAMES[color.name].light,
  },
])

type SwatchGroupProps = {
  title: string
  swatches: readonly Swatch[]
  columnsClassName?: string
}

function SwatchGroup({
  title,
  swatches,
  columnsClassName = 'grid-cols-2 sm:grid-cols-5',
}: SwatchGroupProps) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium text-gray-700">{title}</h3>
      <ul className={cn('grid gap-3', columnsClassName)}>
        {swatches.map((swatch) => (
          <li key={swatch.name} className="flex flex-col gap-1">
            <span
              className={cn('h-10 rounded-md border border-gray-200', swatch.className)}
            />
            <span className="text-xs font-semibold text-gray-800">{swatch.hex}</span>
            <span className="text-xs text-gray-500">{swatch.name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ColorSection() {
  return (
    <section
      aria-labelledby="colors-title"
      className="flex flex-col gap-6 rounded-xl border border-gray-200 bg-white p-6"
    >
      <h2 id="colors-title" className="text-xl font-semibold text-gray-800">
        Cores
      </h2>
      <SwatchGroup title="Brand" swatches={BRAND_SWATCHES} />
      <SwatchGroup title="Grayscale" swatches={GRAYSCALE_SWATCHES} />
      <div className="grid gap-6 sm:grid-cols-2">
        <SwatchGroup
          title="Neutral"
          swatches={NEUTRAL_SWATCHES}
          columnsClassName="grid-cols-2"
        />
        <SwatchGroup
          title="Feedback"
          swatches={FEEDBACK_SWATCHES}
          columnsClassName="grid-cols-2"
        />
      </div>
      <SwatchGroup
        title="Cores de categoria"
        swatches={CATEGORY_SWATCHES}
        columnsClassName="grid-cols-3"
      />
    </section>
  )
}
