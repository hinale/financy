import {
  Apple,
  Baby,
  Banknote,
  Bike,
  Book,
  Briefcase,
  Bus,
  Car,
  Cat,
  CircleDollarSign,
  CircleHelp,
  Coffee,
  Dumbbell,
  Film,
  Fuel,
  Gamepad2,
  Gift,
  GraduationCap,
  Hammer,
  HeartPulse,
  House,
  Landmark,
  type LucideIcon,
  Music,
  PawPrint,
  PiggyBank,
  Pill,
  Plane,
  Receipt,
  Shirt,
  ShoppingCart,
  Smartphone,
  Tag,
  Train,
  Utensils,
  Wallet,
  Wifi,
  Wrench,
} from 'lucide-react'

const FALLBACK_CATEGORY_ICON = CircleHelp
const ICON_NAME_SEPARATOR = /[-_\s]/g

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  briefcase: Briefcase,
  car: Car,
  utensils: Utensils,
  gift: Gift,
  heartpulse: HeartPulse,
  book: Book,
  house: House,
  shoppingcart: ShoppingCart,
  wallet: Wallet,
  piggybank: PiggyBank,
  circledollarsign: CircleDollarSign,
  receipt: Receipt,
  plane: Plane,
  bus: Bus,
  train: Train,
  bike: Bike,
  fuel: Fuel,
  coffee: Coffee,
  apple: Apple,
  shirt: Shirt,
  dumbbell: Dumbbell,
  pill: Pill,
  baby: Baby,
  graduationcap: GraduationCap,
  gamepad2: Gamepad2,
  film: Film,
  music: Music,
  pawprint: PawPrint,
  cat: Cat,
  smartphone: Smartphone,
  wifi: Wifi,
  landmark: Landmark,
  banknote: Banknote,
  hammer: Hammer,
  wrench: Wrench,
  tag: Tag,
}

const CATEGORY_ICON_LABELS: Record<string, string> = {
  briefcase: 'Maleta',
  car: 'Carro',
  utensils: 'Talheres',
  gift: 'Presente',
  heartpulse: 'Saúde',
  book: 'Livro',
  house: 'Casa',
  shoppingcart: 'Carrinho',
  wallet: 'Carteira',
  piggybank: 'Cofrinho',
  circledollarsign: 'Dinheiro',
  receipt: 'Recibo',
  plane: 'Avião',
  bus: 'Ônibus',
  train: 'Trem',
  bike: 'Bicicleta',
  fuel: 'Combustível',
  coffee: 'Café',
  apple: 'Maçã',
  shirt: 'Camiseta',
  dumbbell: 'Academia',
  pill: 'Remédio',
  baby: 'Bebê',
  graduationcap: 'Formatura',
  gamepad2: 'Jogos',
  film: 'Filme',
  music: 'Música',
  pawprint: 'Pata',
  cat: 'Gato',
  smartphone: 'Celular',
  wifi: 'Internet',
  landmark: 'Banco',
  banknote: 'Nota',
  hammer: 'Martelo',
  wrench: 'Ferramenta',
  tag: 'Etiqueta',
}

export type CategoryIconOption = {
  readonly name: string
  readonly label: string
  readonly Icon: LucideIcon
}

export const CATEGORY_ICON_OPTIONS: readonly CategoryIconOption[] = Object.entries(
  CATEGORY_ICONS,
).map(([name, Icon]) => ({
  name,
  label: CATEGORY_ICON_LABELS[name] ?? name,
  Icon,
}))

export const DEFAULT_CATEGORY_ICON_NAME = CATEGORY_ICON_OPTIONS[0]?.name ?? 'tag'

export function normalizeIconName(iconName: string): string {
  return iconName.trim().toLowerCase().replace(ICON_NAME_SEPARATOR, '')
}

export function resolveCategoryIcon(iconName: string): LucideIcon {
  return CATEGORY_ICONS[normalizeIconName(iconName)] ?? FALLBACK_CATEGORY_ICON
}

export function resolveCategoryIconName(iconName: string): string {
  const normalizedIconName = normalizeIconName(iconName)

  if (CATEGORY_ICONS[normalizedIconName]) {
    return normalizedIconName
  }

  return iconName.trim()
}

export function isKnownCategoryIconName(iconName: string): boolean {
  return Boolean(CATEGORY_ICONS[normalizeIconName(iconName)])
}
