import { useApolloClient, useMutation } from '@apollo/client/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import type { CategoryFields } from '@/graphql/fragments/category'
import {
  CREATE_CATEGORY_MUTATION,
  UPDATE_CATEGORY_MUTATION,
} from '@/graphql/mutations/category'
import {
  CATEGORY_ICON_OPTIONS,
  DEFAULT_CATEGORY_ICON_NAME,
  isKnownCategoryIconName,
  resolveCategoryIcon,
  resolveCategoryIconName,
} from '@/lib/category-icon'
import {
  CATEGORY_NAME_ALREADY_EXISTS_MESSAGE,
  isDuplicateCategoryNameError,
  resolveCategoryMutationErrorMessage,
} from '@/lib/category-error'
import { cn } from '@/lib/cn'
import { refreshFinanceQueries } from '@/lib/finance-queries'
import { REQUEST_FAILED_MESSAGE } from '@/lib/graphql-error'
import { CATEGORY_COLORS } from '@/theme/category-colors'

const CREATE_DIALOG_TITLE = 'Nova categoria'
const EDIT_DIALOG_TITLE = 'Editar categoria'
const CREATE_DIALOG_DESCRIPTION = 'Organize suas transações com categorias'
const EDIT_DIALOG_DESCRIPTION = 'Atualize as informações da categoria'
const CREATE_SUCCESS_MESSAGE = 'Categoria criada com sucesso.'
const UPDATE_SUCCESS_MESSAGE = 'Categoria atualizada com sucesso.'
const NAME_REQUIRED_MESSAGE = 'Informe o título'
const ICON_REQUIRED_MESSAGE = 'Selecione um ícone'
const COLOR_REQUIRED_MESSAGE = 'Selecione uma cor'
const TITLE_PLACEHOLDER = 'Ex. Alimentação'
const DESCRIPTION_PLACEHOLDER = 'Descrição da categoria'
const REFRESH_AFTER_SAVE_FAILED_MESSAGE =
  'A categoria foi salva, mas não foi possível atualizar a lista.'
const DEFAULT_CATEGORY_COLOR = CATEGORY_COLORS[0]?.base ?? '#2563EB'

const CATEGORY_FORM_SCHEMA = z.object({
  name: z.string().trim().min(1, NAME_REQUIRED_MESSAGE),
  description: z.string().trim(),
  icon: z.string().min(1, ICON_REQUIRED_MESSAGE),
  color: z.string().min(1, COLOR_REQUIRED_MESSAGE),
})

type CategoryFormValues = z.infer<typeof CATEGORY_FORM_SCHEMA>

type CategoryDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  category?: CategoryFields | null
}

const EMPTY_FORM_VALUES: CategoryFormValues = {
  name: '',
  description: '',
  icon: DEFAULT_CATEGORY_ICON_NAME,
  color: DEFAULT_CATEGORY_COLOR,
}

function toFormValues(
  category: CategoryFields | null | undefined,
): CategoryFormValues {
  if (!category) {
    return EMPTY_FORM_VALUES
  }

  return {
    name: category.name,
    description: category.description ?? '',
    icon: resolveCategoryIconName(category.icon),
    color: category.color,
  }
}

function toOptionalDescription(description: string): string | null {
  if (!description) {
    return null
  }

  return description
}

type IconPickerProps = {
  value: string
  errorMessage?: string
  onChange: (iconName: string) => void
}

function IconPicker({ value, errorMessage, onChange }: IconPickerProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend
        className={cn(
          'text-sm font-medium text-gray-700',
          errorMessage && 'text-danger',
        )}
      >
        Ícone
      </legend>
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
        {!isKnownCategoryIconName(value) && (
          <UnknownIconOption iconName={value} />
        )}
        {CATEGORY_ICON_OPTIONS.map(({ name, label, Icon }) => {
          const isSelected = resolveCategoryIconName(value) === name

          return (
            <button
              key={name}
              type="button"
              aria-label={`Ícone ${label}`}
              aria-pressed={isSelected}
              onClick={() => onChange(name)}
              className={cn(
                'inline-flex size-10 items-center justify-center rounded-lg border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-base',
                isSelected
                  ? 'border-brand-base bg-gray-100 text-gray-800'
                  : 'border-gray-300 bg-white text-gray-500 hover:bg-gray-100',
              )}
            >
              <Icon aria-hidden="true" className="size-4" />
            </button>
          )
        })}
      </div>
      {errorMessage && <p className="text-xs text-danger">{errorMessage}</p>}
    </fieldset>
  )
}

type UnknownIconOptionProps = {
  iconName: string
}

function UnknownIconOption({ iconName }: UnknownIconOptionProps) {
  const Icon = resolveCategoryIcon(iconName)

  return (
    <button
      type="button"
      aria-label="Ícone atual"
      aria-pressed="true"
      className="inline-flex size-10 items-center justify-center rounded-lg border border-brand-base bg-gray-100 text-gray-800 outline-none focus-visible:ring-2 focus-visible:ring-brand-base"
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  )
}

type ColorPickerProps = {
  value: string
  errorMessage?: string
  onChange: (color: string) => void
}

function ColorPicker({ value, errorMessage, onChange }: ColorPickerProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend
        className={cn(
          'text-sm font-medium text-gray-700',
          errorMessage && 'text-danger',
        )}
      >
        Cor
      </legend>
      <div className="flex flex-wrap gap-2">
        {CATEGORY_COLORS.map((categoryColor) => {
          const isSelected = value.toUpperCase() === categoryColor.base

          return (
            <button
              key={categoryColor.name}
              type="button"
              aria-label={`Cor ${categoryColor.label}`}
              aria-pressed={isSelected}
              onClick={() => onChange(categoryColor.base)}
              className={cn(
                'size-8 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-brand-base focus-visible:ring-offset-2',
                categoryColor.swatchClassName,
                isSelected && 'ring-2 ring-gray-800 ring-offset-2',
              )}
            />
          )
        })}
      </div>
      {errorMessage && <p className="text-xs text-danger">{errorMessage}</p>}
    </fieldset>
  )
}

export function CategoryDialog({
  open,
  onOpenChange,
  category = null,
}: CategoryDialogProps) {
  const apolloClient = useApolloClient()
  const isEditing = category !== null
  const [createCategory] = useMutation(CREATE_CATEGORY_MUTATION)
  const [updateCategory] = useMutation(UPDATE_CATEGORY_MUTATION)
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(CATEGORY_FORM_SCHEMA),
    defaultValues: EMPTY_FORM_VALUES,
  })

  useEffect(() => {
    if (!open) {
      return
    }

    reset(toFormValues(category))
  }, [open, category, reset])

  async function refreshAfterSave() {
    try {
      await refreshFinanceQueries(apolloClient)
    } catch {
      toast.error(REFRESH_AFTER_SAVE_FAILED_MESSAGE)
    }
  }

  async function handleSave(values: CategoryFormValues) {
    const payload = {
      name: values.name,
      description: toOptionalDescription(values.description),
      icon: values.icon,
      color: values.color,
    }

    try {
      if (isEditing && category) {
        const { data } = await updateCategory({
          variables: { id: category.id, data: payload },
        })

        if (!data) {
          toast.error(REQUEST_FAILED_MESSAGE)
          return
        }

        toast.success(UPDATE_SUCCESS_MESSAGE)
        onOpenChange(false)
        await refreshAfterSave()
        return
      }

      const { data } = await createCategory({
        variables: { data: payload },
      })

      if (!data) {
        toast.error(REQUEST_FAILED_MESSAGE)
        return
      }

      toast.success(CREATE_SUCCESS_MESSAGE)
      onOpenChange(false)
      await refreshAfterSave()
    } catch (error: unknown) {
      if (isDuplicateCategoryNameError(error)) {
        setError('name', { message: CATEGORY_NAME_ALREADY_EXISTS_MESSAGE })
        toast.error(CATEGORY_NAME_ALREADY_EXISTS_MESSAGE)
        return
      }

      toast.error(resolveCategoryMutationErrorMessage(error))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={isEditing ? EDIT_DIALOG_TITLE : CREATE_DIALOG_TITLE}
        description={
          isEditing ? EDIT_DIALOG_DESCRIPTION : CREATE_DIALOG_DESCRIPTION
        }
        className="max-w-lg"
      >
        <form
          noValidate
          onSubmit={handleSubmit(handleSave)}
          className="flex flex-col gap-4"
        >
          <Input
            label="Título"
            placeholder={TITLE_PLACEHOLDER}
            errorMessage={errors.name?.message}
            {...register('name')}
          />

          <Input
            label="Descrição"
            placeholder={DESCRIPTION_PLACEHOLDER}
            errorMessage={errors.description?.message}
            {...register('description')}
          />

          <Controller
            control={control}
            name="icon"
            render={({ field }) => (
              <IconPicker
                value={field.value}
                errorMessage={errors.icon?.message}
                onChange={field.onChange}
              />
            )}
          />

          <Controller
            control={control}
            name="color"
            render={({ field }) => (
              <ColorPicker
                value={field.value}
                errorMessage={errors.color?.message}
                onChange={field.onChange}
              />
            )}
          />

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting && (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            )}
            Salvar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
