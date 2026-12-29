import { MockedProvider } from '@apollo/client/testing/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { describe, expect, it } from 'vitest'
import {
  CREATE_TRANSACTION_MUTATION,
  DELETE_TRANSACTION_MUTATION,
  UPDATE_TRANSACTION_MUTATION,
} from '@/graphql/mutations/transaction'
import { DASHBOARD_QUERY } from '@/graphql/queries/dashboard'
import { LIST_CATEGORIES_QUERY } from '@/graphql/queries/list-categories'
import { LIST_TRANSACTIONS_QUERY } from '@/graphql/queries/list-transactions'
import { TransactionsPage } from '@/pages/transactions'

const PAGE_SIZE = 10

function normalizeSpaces(value: string): string {
  return value.replace(/\u00a0/g, ' ')
}

function getAllByNormalizedText(expectedText: string) {
  return screen.getAllByText(
    (_, element) => {
      const textContent = element?.textContent ?? ''
      return normalizeSpaces(textContent) === expectedText
    },
    { selector: 'span' },
  )
}

const FOOD_CATEGORY = {
  __typename: 'CategoryModel' as const,
  id: 'cat-food',
  name: 'Alimentação',
  description: null,
  icon: 'utensils',
  color: '#2563EB',
  itemsCount: 1,
}

const SALARY_CATEGORY = {
  __typename: 'CategoryModel' as const,
  id: 'cat-salary',
  name: 'Salário',
  description: null,
  icon: 'briefcase',
  color: '#16A34A',
  itemsCount: 1,
}

const EXPENSE_TRANSACTION = {
  __typename: 'TransactionModel' as const,
  id: 'tx-1',
  description: 'Jantar no Restaurante',
  amount: 8950,
  type: 'EXPENSE' as const,
  date: '2026-12-10T12:00:00.000Z',
  category: FOOD_CATEGORY,
}

const INCOME_TRANSACTION = {
  __typename: 'TransactionModel' as const,
  id: 'tx-2',
  description: 'Pagamento de Salário',
  amount: 425000,
  type: 'INCOME' as const,
  date: '2026-12-01T12:00:00.000Z',
  category: SALARY_CATEGORY,
}

const DEFAULT_LIST_VARIABLES = {
  filters: {},
  limit: PAGE_SIZE,
  offset: 0,
}

const CATEGORIES_RESULT = {
  listCategories: [FOOD_CATEGORY, SALARY_CATEGORY],
}

const CREATED_TRANSACTION = {
  __typename: 'TransactionModel' as const,
  id: 'tx-3',
  description: 'Almoço no restaurante',
  amount: 4550,
  type: 'EXPENSE' as const,
  date: '2026-12-15T15:00:00.000Z',
  category: FOOD_CATEGORY,
}

const UPDATED_TRANSACTION = {
  ...EXPENSE_TRANSACTION,
  description: 'Jantar atualizado',
}

const EMPTY_DASHBOARD_RESULT = {
  dashboard: {
    __typename: 'DashboardSummary' as const,
    balance: 0,
    monthIncome: 0,
    monthExpense: 0,
    recentTransactions: [],
    categorySummaries: [],
  },
}

const PAGE_TWO_TRANSACTION = {
  ...EXPENSE_TRANSACTION,
  id: 'tx-11',
  description: 'Última da página',
}

function buildPageTransactions(count: number, startIndex = 1) {
  return Array.from({ length: count }, (_, index) => ({
    ...EXPENSE_TRANSACTION,
    id: `tx-page-${startIndex + index}`,
    description: `Transação ${startIndex + index}`,
  }))
}

function listTransactionsMock(
  items: Array<typeof EXPENSE_TRANSACTION | typeof INCOME_TRANSACTION>,
  total: number,
  offset = 0,
) {
  return {
    request: {
      query: LIST_TRANSACTIONS_QUERY,
      variables: {
        filters: {},
        limit: PAGE_SIZE,
        offset,
      },
    },
    result: {
      data: {
        listTransactions: {
          __typename: 'TransactionPage',
          total,
          items,
        },
      },
    },
  }
}

function categoriesMock() {
  return {
    request: { query: LIST_CATEGORIES_QUERY },
    result: { data: CATEGORIES_RESULT },
    maxUsageCount: 10,
  }
}

function dashboardRefreshMock() {
  return {
    request: { query: DASHBOARD_QUERY },
    result: { data: EMPTY_DASHBOARD_RESULT },
    maxUsageCount: 5,
  }
}

function renderTransactions(
  mocks: NonNullable<ComponentProps<typeof MockedProvider>['mocks']>,
) {
  return render(
    <MockedProvider mocks={mocks}>
      <MemoryRouter>
        <TransactionsPage />
        <Toaster />
      </MemoryRouter>
    </MockedProvider>,
  )
}

async function fillCreateForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Descrição'), 'Almoço no restaurante')
  await user.type(screen.getByLabelText('Data'), '15/12/2026')
  await user.clear(screen.getByLabelText('Valor'))
  await user.type(screen.getByLabelText('Valor'), '4550')
  const categorySelects = screen.getAllByLabelText('Categoria')
  await user.click(categorySelects[categorySelects.length - 1])
  await user.click(await screen.findByRole('option', { name: 'Alimentação' }))
}

describe('TransactionsPage', () => {
  it('shows the loading skeleton while the queries are in flight', () => {
    renderTransactions([
      {
        request: {
          query: LIST_TRANSACTIONS_QUERY,
          variables: DEFAULT_LIST_VARIABLES,
        },
        delay: 50,
        result: {
          data: {
            listTransactions: {
              __typename: 'TransactionPage',
              total: 0,
              items: [],
            },
          },
        },
      },
      {
        request: { query: LIST_CATEGORIES_QUERY },
        delay: 50,
        result: { data: CATEGORIES_RESULT },
      },
    ])

    expect(screen.getByRole('status')).toHaveTextContent(
      'Carregando transações…',
    )
  })

  it('lists the authenticated user transactions with signed amounts', async () => {
    renderTransactions([
      {
        request: {
          query: LIST_TRANSACTIONS_QUERY,
          variables: DEFAULT_LIST_VARIABLES,
        },
        result: {
          data: {
            listTransactions: {
              __typename: 'TransactionPage',
              total: 2,
              items: [EXPENSE_TRANSACTION, INCOME_TRANSACTION],
            },
          },
        },
      },
      {
        request: { query: LIST_CATEGORIES_QUERY },
        result: { data: CATEGORIES_RESULT },
      },
    ])

    expect(
      await screen.findByRole('heading', { name: 'Transações' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Gerencie todas as suas transações financeiras'),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Jantar no Restaurante').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Pagamento de Salário').length).toBeGreaterThan(0)
    expect(getAllByNormalizedText('-R$ 89,50').length).toBeGreaterThan(0)
    expect(getAllByNormalizedText('+R$ 4.250,00').length).toBeGreaterThan(0)
    expect(screen.getByText('1 a 2 | 2 resultados')).toBeInTheDocument()
  })

  it('shows the empty state when the user has no transactions', async () => {
    renderTransactions([
      {
        request: {
          query: LIST_TRANSACTIONS_QUERY,
          variables: DEFAULT_LIST_VARIABLES,
        },
        result: {
          data: {
            listTransactions: {
              __typename: 'TransactionPage',
              total: 0,
              items: [],
            },
          },
        },
      },
      {
        request: { query: LIST_CATEGORIES_QUERY },
        result: { data: { listCategories: [] } },
      },
    ])

    expect(
      await screen.findByText('Nenhuma transação encontrada'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Crie a primeira transação para começar a organizar suas finanças.',
      ),
    ).toBeInTheDocument()
  })

  it('shows the filtered empty state when the search has no matches', async () => {
    const user = userEvent.setup()

    renderTransactions([
      {
        request: {
          query: LIST_TRANSACTIONS_QUERY,
          variables: DEFAULT_LIST_VARIABLES,
        },
        result: {
          data: {
            listTransactions: {
              __typename: 'TransactionPage',
              total: 1,
              items: [EXPENSE_TRANSACTION],
            },
          },
        },
      },
      {
        request: { query: LIST_CATEGORIES_QUERY },
        result: { data: CATEGORIES_RESULT },
      },
      {
        request: {
          query: LIST_TRANSACTIONS_QUERY,
          variables: {
            filters: { search: 'cinema' },
            limit: PAGE_SIZE,
            offset: 0,
          },
        },
        result: {
          data: {
            listTransactions: {
              __typename: 'TransactionPage',
              total: 0,
              items: [],
            },
          },
        },
      },
    ])

    expect(
      (await screen.findAllByText('Jantar no Restaurante')).length,
    ).toBeGreaterThan(0)

    await user.type(screen.getByLabelText('Buscar'), 'cinema')

    expect(
      await screen.findByText(
        'Tente ajustar a busca ou os filtros para encontrar o que procura.',
      ),
    ).toBeInTheDocument()
  })

  it('asks for confirmation before deleting a transaction', async () => {
    const user = userEvent.setup()

    renderTransactions([
      {
        request: {
          query: LIST_TRANSACTIONS_QUERY,
          variables: DEFAULT_LIST_VARIABLES,
        },
        result: {
          data: {
            listTransactions: {
              __typename: 'TransactionPage',
              total: 1,
              items: [EXPENSE_TRANSACTION],
            },
          },
        },
      },
      {
        request: { query: LIST_CATEGORIES_QUERY },
        result: { data: CATEGORIES_RESULT },
      },
    ])

    expect(
      (await screen.findAllByText('Jantar no Restaurante')).length,
    ).toBeGreaterThan(0)

    await user.click(
      screen.getAllByRole('button', {
        name: 'Excluir Jantar no Restaurante',
      })[0],
    )

    expect(screen.getByText('Excluir transação')).toBeInTheDocument()
    expect(
      screen.getByText('Essa ação não pode ser desfeita.'),
    ).toBeInTheDocument()
  })

  it('opens the create dialog from the page shortcut', async () => {
    const user = userEvent.setup()

    renderTransactions([
      {
        request: {
          query: LIST_TRANSACTIONS_QUERY,
          variables: DEFAULT_LIST_VARIABLES,
        },
        result: {
          data: {
            listTransactions: {
              __typename: 'TransactionPage',
              total: 1,
              items: [EXPENSE_TRANSACTION],
            },
          },
        },
      },
      {
        request: { query: LIST_CATEGORIES_QUERY },
        result: { data: CATEGORIES_RESULT },
      },
      {
        request: { query: LIST_CATEGORIES_QUERY },
        result: { data: CATEGORIES_RESULT },
      },
    ])

    expect(
      await screen.findByRole('heading', { name: 'Transações' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Nova transação' }))

    expect(
      await screen.findByRole('heading', { name: 'Nova transação' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Registre sua despesa ou receita'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeInTheDocument()
  })

  it('retries the queries after a load error', async () => {
    const user = userEvent.setup()

    renderTransactions([
      {
        request: {
          query: LIST_TRANSACTIONS_QUERY,
          variables: DEFAULT_LIST_VARIABLES,
        },
        error: new Error('network'),
      },
      {
        request: { query: LIST_CATEGORIES_QUERY },
        result: { data: CATEGORIES_RESULT },
      },
      {
        request: {
          query: LIST_TRANSACTIONS_QUERY,
          variables: DEFAULT_LIST_VARIABLES,
        },
        result: {
          data: {
            listTransactions: {
              __typename: 'TransactionPage',
              total: 1,
              items: [EXPENSE_TRANSACTION],
            },
          },
        },
      },
      {
        request: { query: LIST_CATEGORIES_QUERY },
        result: { data: CATEGORIES_RESULT },
      },
    ])

    expect(
      await screen.findByText(
        'Não foi possível carregar as transações. Tente novamente.',
      ),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(
      (await screen.findAllByText('Jantar no Restaurante')).length,
    ).toBeGreaterThan(0)
  })

  it('creates a transaction from the dialog', async () => {
    const user = userEvent.setup()

    renderTransactions([
      listTransactionsMock([EXPENSE_TRANSACTION], 1),
      categoriesMock(),
      {
        request: {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            data: {
              description: 'Almoço no restaurante',
              amount: 4550,
              type: 'EXPENSE',
              date: '2026-12-15T15:00:00.000Z',
              categoryId: FOOD_CATEGORY.id,
            },
          },
        },
        result: { data: { createTransaction: CREATED_TRANSACTION } },
      },
      listTransactionsMock([CREATED_TRANSACTION, EXPENSE_TRANSACTION], 2),
      dashboardRefreshMock(),
    ])

    expect(
      await screen.findByRole('heading', { name: 'Transações' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Nova transação' }))
    expect(
      await screen.findByRole('heading', { name: 'Nova transação' }),
    ).toBeInTheDocument()

    await fillCreateForm(user)
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(
      await screen.findByText('Transação criada com sucesso.'),
    ).toBeInTheDocument()
    expect(
      (await screen.findAllByText('Almoço no restaurante')).length,
    ).toBeGreaterThan(0)
  })

  it('keeps the create dialog open when the API fails to save', async () => {
    const user = userEvent.setup()

    renderTransactions([
      listTransactionsMock([EXPENSE_TRANSACTION], 1),
      categoriesMock(),
      {
        request: {
          query: CREATE_TRANSACTION_MUTATION,
          variables: {
            data: {
              description: 'Almoço no restaurante',
              amount: 4550,
              type: 'EXPENSE',
              date: '2026-12-15T15:00:00.000Z',
              categoryId: FOOD_CATEGORY.id,
            },
          },
        },
        error: new Error('network'),
      },
    ])

    expect(
      await screen.findByRole('heading', { name: 'Transações' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Nova transação' }))
    await screen.findByRole('heading', { name: 'Nova transação' })
    await fillCreateForm(user)
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(
      await screen.findByText('Não foi possível concluir a ação. Tente novamente.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Nova transação' }),
    ).toBeInTheDocument()
  })

  it('updates a transaction from the edit dialog', async () => {
    const user = userEvent.setup()

    renderTransactions([
      listTransactionsMock([EXPENSE_TRANSACTION], 1),
      categoriesMock(),
      {
        request: {
          query: UPDATE_TRANSACTION_MUTATION,
          variables: {
            id: EXPENSE_TRANSACTION.id,
            data: {
              description: 'Jantar atualizado',
              amount: EXPENSE_TRANSACTION.amount,
              type: 'EXPENSE',
              date: '2026-12-10T15:00:00.000Z',
              categoryId: FOOD_CATEGORY.id,
            },
          },
        },
        result: { data: { updateTransaction: UPDATED_TRANSACTION } },
      },
      listTransactionsMock([UPDATED_TRANSACTION], 1),
      dashboardRefreshMock(),
    ])

    expect(
      (await screen.findAllByText('Jantar no Restaurante')).length,
    ).toBeGreaterThan(0)

    await user.click(
      screen.getAllByRole('button', {
        name: 'Editar Jantar no Restaurante',
      })[0],
    )

    expect(
      await screen.findByRole('heading', { name: 'Editar transação' }),
    ).toBeInTheDocument()

    const descriptionInput = screen.getByLabelText('Descrição')
    await user.clear(descriptionInput)
    await user.type(descriptionInput, 'Jantar atualizado')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(
      await screen.findByText('Transação atualizada com sucesso.'),
    ).toBeInTheDocument()
    expect(
      (await screen.findAllByText('Jantar atualizado')).length,
    ).toBeGreaterThan(0)
  })

  it('deletes a transaction after confirmation', async () => {
    const user = userEvent.setup()

    renderTransactions([
      listTransactionsMock([EXPENSE_TRANSACTION, INCOME_TRANSACTION], 2),
      categoriesMock(),
      {
        request: {
          query: DELETE_TRANSACTION_MUTATION,
          variables: { id: EXPENSE_TRANSACTION.id },
        },
        result: { data: { deleteTransaction: true } },
      },
      listTransactionsMock([INCOME_TRANSACTION], 1),
      dashboardRefreshMock(),
    ])

    expect(
      (await screen.findAllByText('Jantar no Restaurante')).length,
    ).toBeGreaterThan(0)

    await user.click(
      screen.getAllByRole('button', {
        name: 'Excluir Jantar no Restaurante',
      })[0],
    )
    await user.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(
      await screen.findByText('Transação excluída com sucesso.'),
    ).toBeInTheDocument()
    expect(screen.queryAllByText('Jantar no Restaurante')).toHaveLength(0)
    expect(
      (await screen.findAllByText('Pagamento de Salário')).length,
    ).toBeGreaterThan(0)
  })

  it('keeps the delete dialog open when the API fails to delete', async () => {
    const user = userEvent.setup()

    renderTransactions([
      listTransactionsMock([EXPENSE_TRANSACTION], 1),
      categoriesMock(),
      {
        request: {
          query: DELETE_TRANSACTION_MUTATION,
          variables: { id: EXPENSE_TRANSACTION.id },
        },
        error: new Error('network'),
      },
    ])

    expect(
      (await screen.findAllByText('Jantar no Restaurante')).length,
    ).toBeGreaterThan(0)

    await user.click(
      screen.getAllByRole('button', {
        name: 'Excluir Jantar no Restaurante',
      })[0],
    )
    await user.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(
      await screen.findByText('Não foi possível concluir a ação. Tente novamente.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Excluir transação')).toBeInTheDocument()
  })

  it('paginates the transactions list', async () => {
    const user = userEvent.setup()
    const firstPageItems = buildPageTransactions(PAGE_SIZE)

    renderTransactions([
      listTransactionsMock(firstPageItems, 11),
      categoriesMock(),
      listTransactionsMock([PAGE_TWO_TRANSACTION], 11, PAGE_SIZE),
    ])

    expect(await screen.findByText('1 a 10 | 11 resultados')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Página 2' }))

    expect(
      (await screen.findAllByText('Última da página')).length,
    ).toBeGreaterThan(0)
    expect(screen.getByText('11 a 11 | 11 resultados')).toBeInTheDocument()
  })

  it('returns to the previous page after deleting the last item on the page', async () => {
    const user = userEvent.setup()
    const firstPageItems = buildPageTransactions(PAGE_SIZE)

    renderTransactions([
      listTransactionsMock(firstPageItems, 11),
      categoriesMock(),
      listTransactionsMock([PAGE_TWO_TRANSACTION], 11, PAGE_SIZE),
      {
        request: {
          query: DELETE_TRANSACTION_MUTATION,
          variables: { id: PAGE_TWO_TRANSACTION.id },
        },
        result: { data: { deleteTransaction: true } },
      },
      listTransactionsMock(firstPageItems, 10),
      listTransactionsMock([], 10, PAGE_SIZE),
      dashboardRefreshMock(),
    ])

    expect(await screen.findByText('1 a 10 | 11 resultados')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Página 2' }))
    expect(
      (await screen.findAllByText('Última da página')).length,
    ).toBeGreaterThan(0)

    await user.click(
      screen.getAllByRole('button', {
        name: 'Excluir Última da página',
      })[0],
    )
    await user.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(await screen.findByText('1 a 10 | 10 resultados')).toBeInTheDocument()
    expect(screen.queryAllByText('Última da página')).toHaveLength(0)
    expect(
      screen.queryByText(
        'Crie a primeira transação para começar a organizar suas finanças.',
      ),
    ).not.toBeInTheDocument()
  })

  it('asks the user to create a category before saving a transaction', async () => {
    const user = userEvent.setup()

    renderTransactions([
      listTransactionsMock([], 0),
      {
        request: { query: LIST_CATEGORIES_QUERY },
        result: { data: { listCategories: [] } },
        maxUsageCount: 5,
      },
    ])

    expect(
      await screen.findByText('Nenhuma transação encontrada'),
    ).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Nova transação' })[0])

    expect(
      await screen.findByText('Cadastre uma categoria primeiro'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Ir para categorias' }),
    ).toHaveAttribute('href', '/categorias')
  })
})
