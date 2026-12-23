import { registerDecorator, type ValidationOptions } from 'class-validator'

export const CATEGORY_BASE_COLORS = [
  '#2563EB',
  '#9333EA',
  '#DB2777',
  '#DC2626',
  '#EA580C',
  '#CA8A04',
  '#16A34A',
] as const

const CATEGORY_BASE_COLOR_SET = new Set<string>(CATEGORY_BASE_COLORS)

export function isCategoryBaseColor(value: unknown): boolean {
  return (
    typeof value === 'string' && CATEGORY_BASE_COLOR_SET.has(value.toUpperCase())
  )
}

export function normalizeCategoryColor(color: string): string {
  return color.toUpperCase()
}

export function IsCategoryColor(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string): void {
    registerDecorator({
      name: 'isCategoryColor',
      target: object.constructor,
      propertyName,
      options: {
        message: 'color must be one of the Style Guide category colors',
        ...validationOptions,
      },
      validator: {
        validate(value: unknown): boolean {
          return isCategoryBaseColor(value)
        },
      },
    })
  }
}
