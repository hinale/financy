import {
  ArrowLeft,
  Briefcase,
  Car,
  CircleDollarSign,
  House,
  PiggyBank,
  ShoppingCart,
  Utensils,
  Wallet,
} from 'lucide-react'
import { Logo, LogoMark } from '@/components/brand/logo'
import { Header } from '@/components/layout/header'
import { ApiStatus } from './api-status'
import { ColorSection } from './color-section'
import { ComponentSection } from './component-section'

const SAMPLE_USER_NAME = 'Conta Teste'

const SAMPLE_ICONS = [
  { name: 'Wallet', icon: Wallet },
  { name: 'Briefcase', icon: Briefcase },
  { name: 'House', icon: House },
  { name: 'Utensils', icon: Utensils },
  { name: 'ShoppingCart', icon: ShoppingCart },
  { name: 'Car', icon: Car },
  { name: 'PiggyBank', icon: PiggyBank },
  { name: 'CircleDollarSign', icon: CircleDollarSign },
  { name: 'ArrowLeft', icon: ArrowLeft },
] as const

function TypographyAndIconsSection() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section
        aria-labelledby="typography-title"
        className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6"
      >
        <h2 id="typography-title" className="text-xl font-semibold text-gray-800">
          Tipografia
        </h2>
        <p className="text-sm text-gray-500">Font Family</p>
        <p className="text-4xl font-bold text-gray-800">Inter</p>
      </section>

      <section
        aria-labelledby="icons-title"
        className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6"
      >
        <h2 id="icons-title" className="text-xl font-semibold text-gray-800">
          Ícones
        </h2>
        <ul className="flex flex-wrap gap-4 text-gray-700">
          {SAMPLE_ICONS.map(({ name, icon: Icon }) => (
            <li key={name} title={name}>
              <Icon aria-label={name} className="size-5" />
            </li>
          ))}
        </ul>
        <p className="text-xs text-gray-500">Ícones da biblioteca Lucide.</p>
      </section>

      <section
        aria-labelledby="vectors-title"
        className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6"
      >
        <h2 id="vectors-title" className="text-xl font-semibold text-gray-800">
          Vetores
        </h2>
        <div className="flex items-center gap-6">
          <Logo />
          <LogoMark />
        </div>
      </section>
    </div>
  )
}

export function StyleGuidePage() {
  return (
    <div className="min-h-screen">
      <Header userName={SAMPLE_USER_NAME} />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-gray-800">Style Guide</h1>
          <p className="text-sm text-gray-600">
            Tokens e componentes base do Financy, extraídos do Figma.
          </p>
        </div>
        <ApiStatus />
        <ColorSection />
        <TypographyAndIconsSection />
        <ComponentSection />
      </main>
    </div>
  )
}
