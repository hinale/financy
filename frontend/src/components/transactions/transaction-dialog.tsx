import { useApolloClient, useMutation, useQuery } from '@apollo/client/react'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  CircleArrowDown,
  CircleArrowUp,
  LoaderCircle,
  Tags,
} from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button, buttonVariants } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { TransactionFields } from '@/graphql/fragments/transaction'
import {
  CREATE_TRANSACTION_MUTATION,
  UPDATE_TRANSACTION_MUTATION,
} from '@/graphql/mutations/transaction'
import { LIST_CATEGORIES_QUERY } from '@/graphql/queries/list-categories'
import { cn } from '@/lib/cn'
import { refreshFinanceQueries } from '@/lib/finance-queries'
import {
  formatCurrencyInputFromCents,
  formatDateInputMask,
  isValidBrazilianDate,
  parseCurrencyInputToCents,
  toDateInputValue,
  toTransactionIsoDate,
} from '@/lib/format'
import { REQUEST_FAILED_MESSAGE } from '@/lib/graphql-error'
import { ROUTE_PATH } from '@/routes/paths'

const CREATE_DIALOG_TITLE = 'Nova transação'
const EDIT_DIALOG_TITLE = 'Editar transação'
const CREATE_DIALOG_DESCRIPTION = 'Registre sua despesa ou receita'
const EDIT_DIALOG_DESCRIPTION = 'Atualize sua despesa ou receita'
const CREATE_SUCCESS_MESSAGE = 'Transação criada com sucesso.'
const UPDATE_SUCCESS_MESSAGE = 'Transação atualizada com sucesso.'
const DESCRIPTION_REQUIRED_MESSAGE = 'Informe a descrição'
const DATE_REQUIRED_MESSAGE = 'Informe a data'
const DATE_INVALID_MESSAGE = 'Informe uma data válida'
const DATE_INPUT_PLACEHOLDER = 'dd/mm/yyyy'
const AMOUNT_REQUIRED_MESSAGE = 'Informe um valor maior que zero'
const CATEGORY_REQUIRED_MESSAGE = 'Selecione uma categoria'
const NO_CATEGORIES_TITLE = 'Cadastre uma categoria primeiro'
const NO_CATEGORIES_DESCRIPTION =
  'Crie uma categoria para conseguir registrar a transação.'
const CATEGORIES_LOAD_ERROR_MESSAGE =
  'Não foi possível carregar as categorias. Tente novamente.'
const REFRESH_AFTER_SAVE_FAILED_MESSAGE =
  'A transação foi salva, mas não foi possível atualizar a lista.'

const TRANSACTION_FORM_SCHEMA = z.object({
  type: z.enum(['EXPENSE', 'INCOME']),
  description: z.string().trim().min(1, DESCRIPTION_REQUIRED_MESSAGE),
  date: z
    .string()
    .min(1, DATE_REQUIRED_MESSAGE)
    .refine(isValidBrazilianDate, DATE_INVALID_MESSAGE),
  amountInCents: z.number().int().min(1, AMOUNT_REQUIRED_MESSAGE),
  categoryId: z.string().min(1, CATEGORY_REQUIRED_MESSAGE),
})

type TransactionFormValues = z.infer<typeof TRANSACTION_FORM_SCHEMA>

type TransactionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction?: TransactionFields | null
}

const EMPTY_FORM_VALUES: TransactionFormValues = {
  type: 'EXPENSE',
  description: '',
  date: '',
  amountInCents: 0,
  categoryId: '',
}

function toFormValues(
  transaction: TransactionFields | null | undefined,
): TransactionFormValues {
  if (!transaction) {
    return EMPTY_FORM_VALUES
  }

  return {
    type: transaction.type,
    description: transaction.description,
    date: toDateInputValue(transaction.date),
    amountInCents: transaction.amount,
    categoryId: transaction.category.id,
  }
}

type TransactionTypeToggleProps = {
  value: TransactionFormValues['type']
  onChange: (value: TransactionFormValues['type']) => void
}

function TransactionTypeToggle({ value, onChange }: TransactionTypeToggleProps) {
  const isExpense = value === 'EXPENSE'
  const isIncome = value === 'INCOME'

  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        aria-pressed={isExpense}
        onClick={() => onChange('EXPENSE')}
        className={cn(
          'inline-flex h-12 items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-base',
          isExpense
            ? 'border-danger bg-red-light text-danger'
            : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-100',
        )}
      >
        <CircleArrowDown aria-hidden="true" className="size-4" />
        Despesa
      </button>
      <button
        type="button"
        aria-pressed={isIncome}
        onClick={() => onChange('INCOME')}
        className={cn(
          'inline-flex h-12 items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-base',
          isIncome
            ? 'border-success bg-green-light text-success'
            : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-100',
        )}
      >
        <CircleArrowUp aria-hidden="true" className="size-4" />
        Receita
      </button>
    </div>
  )
}

export function TransactionDialog({
  open,
  onOpenChange,
  transaction = null,
}: TransactionDialogProps) {
  const apolloClient = useApolloClient()
  const isEditing = transaction !== null
  const {
    data: categoriesData,
    loading: isLoadingCategories,
    error: categoriesError,
    refetch: refetchCategories,
  } = useQuery(LIST_CATEGORIES_QUERY, { skip: !open })
  const [createTransaction] = useMutation(CREATE_TRANSACTION_MUTATION)
  const [updateTransaction] = useMutation(UPDATE_TRANSACTION_MUTATION)
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(TRANSACTION_FORM_SCHEMA),
    defaultValues: EMPTY_FORM_VALUES,
  })

  const categories = categoriesData?.listCategories ?? []
  const hasCategories = categories.length > 0
  const hasCategoriesLoadError = Boolean(categoriesError && !categoriesData)
  const categoryOptions = categories.map((category) => ({
    value: category.id,
    label: category.name,
  }))

  useEffect(() => {
    if (!open) {
      return
    }

    reset(toFormValues(transaction))
  }, [open, transaction, reset])

  async function refreshAfterSave() {
    try {
      await refreshFinanceQueries(apolloClient)
    } catch {
      toast.error(REFRESH_AFTER_SAVE_FAILED_MESSAGE)
    }
  }

  async function handleSave(values: TransactionFormValues) {
    const payload = {
      description: values.description,
      amount: values.amountInCents,
      type: values.type,
      date: toTransactionIsoDate(values.date),
      categoryId: values.categoryId,
    }

    try {
      if (isEditing && transaction) {
        const { data } = await updateTransaction({
          variables: { id: transaction.id, data: payload },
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

      const { data } = await createTransaction({
        variables: { data: payload },
      })

      if (!data) {
        toast.error(REQUEST_FAILED_MESSAGE)
        return
      }

      toast.success(CREATE_SUCCESS_MESSAGE)
      onOpenChange(false)
      await refreshAfterSave()
    } catch {
      toast.error(REQUEST_FAILED_MESSAGE)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={isEditing ? EDIT_DIALOG_TITLE : CREATE_DIALOG_TITLE}
        description={
          isEditing ? EDIT_DIALOG_DESCRIPTION : CREATE_DIALOG_DESCRIPTION
        }
      >
        {hasCategoriesLoadError ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <p role="alert" className="text-sm font-medium text-danger">
              {CATEGORIES_LOAD_ERROR_MESSAGE}
            </p>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => void refetchCategories()}
            >
              Tentar de novo
            </Button>
          </div>
        ) : !isLoadingCategories && !hasCategories ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-gray-200 text-gray-500">
              <Tags aria-hidden="true" className="size-6" />
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-base font-semibold text-gray-800">
                {NO_CATEGORIES_TITLE}
              </p>
              <p className="text-sm text-gray-500">{NO_CATEGORIES_DESCRIPTION}</p>
            </div>
            <Link
              to={ROUTE_PATH.CATEGORIES}
              className={cn(buttonVariants({ variant: 'outline' }), 'w-full')}
              onClick={() => onOpenChange(false)}
            >
              Ir para categorias
            </Link>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={handleSubmit(handleSave)}
            className="flex flex-col gap-4"
          >
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <TransactionTypeToggle
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />

            <Input
              label="Descrição"
              placeholder="Ex. Almoço no restaurante"
              errorMessage={errors.description?.message}
              {...register('description')}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                control={control}
                name="date"
                render={({ field }) => (
                  <Input
                    label="Data"
                    inputMode="numeric"
                    placeholder={DATE_INPUT_PLACEHOLDER}
                    value={field.value}
                    errorMessage={errors.date?.message}
                    onChange={(event) => {
                      field.onChange(formatDateInputMask(event.target.value))
                    }}
                  />
                )}
              />
              <Controller
                control={control}
                name="amountInCents"
                render={({ field }) => (
                  <Input
                    label="Valor"
                    inputMode="numeric"
                    placeholder="R$ 0,00"
                    value={formatCurrencyInputFromCents(field.value)}
                    errorMessage={errors.amountInCents?.message}
                    onChange={(event) => {
                      field.onChange(parseCurrencyInputToCents(event.target.value))
                    }}
                  />
                )}
              />
            </div>

            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <Select
                  label="Categoria"
                  placeholder="Selecione"
                  options={categoryOptions}
                  value={field.value || undefined}
                  onValueChange={field.onChange}
                  errorMessage={errors.categoryId?.message}
                  disabled={isLoadingCategories}
                />
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || isLoadingCategories}
            >
              {isSubmitting && (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              )}
              Salvar
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
