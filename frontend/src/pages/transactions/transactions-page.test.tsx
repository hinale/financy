import { MockedProvider } from '@apollo/client/testing/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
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

function renderTransactions(
  mocks: NonNullable<ComponentProps<typeof MockedProvider>['mocks']>,
) {
  return render(
    <MockedProvider mocks={mocks}>
      <MemoryRouter>
        <TransactionsPage />
      </MemoryRouter>
    </MockedProvider>,
  )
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
})
