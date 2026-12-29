import { MockedProvider } from '@apollo/client/testing/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { DASHBOARD_QUERY } from '@/graphql/queries/dashboard'
import { LIST_CATEGORIES_QUERY } from '@/graphql/queries/list-categories'
import { DashboardPage } from '@/pages/dashboard'
import { ROUTE_PATH } from '@/routes/paths'

function normalizeSpaces(value: string): string {
  return value.replace(/\u00a0/g, ' ')
}

function getByNormalizedText(expectedText: string) {
  return screen.getByText(
    (_, element) => {
      const textContent = element?.textContent ?? ''
      return normalizeSpaces(textContent) === expectedText
    },
    { selector: 'span' },
  )
}

const FILLED_DASHBOARD = {
  dashboard: {
    __typename: 'DashboardSummary',
    balance: 350370,
    monthIncome: 505000,
    monthExpense: 120000,
    recentTransactions: [
      {
        __typename: 'TransactionModel',
        id: 'tx-1',
        description: 'Pagamento de Salário',
        amount: 425000,
        type: 'INCOME' as const,
        date: '2026-12-01T12:00:00.000Z',
        category: {
          __typename: 'CategoryModel',
          id: 'cat-1',
          name: 'Receita',
          description: null,
          icon: 'briefcase',
          color: '#16A34A',
          itemsCount: 2,
        },
      },
    ],
    categorySummaries: [
      {
        __typename: 'CategorySummary',
        itemsCount: 1,
        total: -8950,
        category: {
          __typename: 'CategoryModel',
          id: 'cat-2',
          name: 'Alimentação',
          description: null,
          icon: 'utensils',
          color: '#2563EB',
          itemsCount: 1,
        },
      },
    ],
  },
}

const EMPTY_DASHBOARD = {
  dashboard: {
    __typename: 'DashboardSummary',
    balance: 0,
    monthIncome: 0,
    monthExpense: 0,
    recentTransactions: [],
    categorySummaries: [],
  },
}

function renderDashboard(
  mocks: NonNullable<ComponentProps<typeof MockedProvider>['mocks']>,
) {
  return render(
    <MockedProvider mocks={mocks}>
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    </MockedProvider>,
  )
}

describe('DashboardPage', () => {
  it('shows the loading skeleton while the query is in flight', () => {
    renderDashboard([
      {
        request: { query: DASHBOARD_QUERY },
        delay: 50,
        result: { data: FILLED_DASHBOARD },
      },
    ])

    expect(screen.getByRole('status')).toHaveTextContent('Carregando dashboard…')
  })

  it('shows the first-access empty state when the account has no data', async () => {
    renderDashboard([
      {
        request: { query: DASHBOARD_QUERY },
        result: { data: EMPTY_DASHBOARD },
      },
    ])

    expect(
      await screen.findByText('Comece a organizar suas finanças'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Criar categoria' })).toHaveAttribute(
      'href',
      ROUTE_PATH.CATEGORIES,
    )
  })

  it('renders cards, recent transactions and signed category totals', async () => {
    renderDashboard([
      {
        request: { query: DASHBOARD_QUERY },
        result: { data: FILLED_DASHBOARD },
      },
    ])

    expect(await screen.findByText('Pagamento de Salário')).toBeInTheDocument()
    expect(screen.getByText('01/12/2026')).toBeInTheDocument()
    expect(getByNormalizedText('+R$ 4.250,00')).toBeInTheDocument()
    expect(getByNormalizedText('-R$ 89,50')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver todas' })).toHaveAttribute(
      'href',
      ROUTE_PATH.TRANSACTIONS,
    )
    expect(screen.getByRole('link', { name: 'Gerenciar' })).toHaveAttribute(
      'href',
      ROUTE_PATH.CATEGORIES,
    )
  })

  it('opens the transaction dialog from the dashboard shortcut', async () => {
    const user = userEvent.setup()

    renderDashboard([
      {
        request: { query: DASHBOARD_QUERY },
        result: { data: FILLED_DASHBOARD },
      },
      {
        request: { query: LIST_CATEGORIES_QUERY },
        result: {
          data: {
            listCategories: [
              {
                __typename: 'CategoryModel',
                id: 'cat-1',
                name: 'Receita',
                description: null,
                icon: 'briefcase',
                color: '#16A34A',
                itemsCount: 2,
              },
            ],
          },
        },
      },
    ])

    expect(await screen.findByText('Pagamento de Salário')).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Nova transação' })[0])

    expect(
      await screen.findByRole('heading', { name: 'Nova transação' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Registre sua despesa ou receita'),
    ).toBeInTheDocument()
  })

  it('shows a retry action when categories fail to load in the dialog', async () => {
    const user = userEvent.setup()

    renderDashboard([
      {
        request: { query: DASHBOARD_QUERY },
        result: { data: FILLED_DASHBOARD },
      },
      {
        request: { query: LIST_CATEGORIES_QUERY },
        error: new Error('network'),
      },
      {
        request: { query: LIST_CATEGORIES_QUERY },
        result: {
          data: {
            listCategories: [
              {
                __typename: 'CategoryModel',
                id: 'cat-1',
                name: 'Receita',
                description: null,
                icon: 'briefcase',
                color: '#16A34A',
                itemsCount: 2,
              },
            ],
          },
        },
      },
    ])

    expect(await screen.findByText('Pagamento de Salário')).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Nova transação' })[0])

    expect(
      await screen.findByText(
        'Não foi possível carregar as categorias. Tente novamente.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('Cadastre uma categoria primeiro'),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByLabelText('Categoria')).toBeInTheDocument()
  })

  it('retries the query after a load error', async () => {
    const user = userEvent.setup()

    renderDashboard([
      {
        request: { query: DASHBOARD_QUERY },
        error: new Error('network'),
      },
      {
        request: { query: DASHBOARD_QUERY },
        result: { data: FILLED_DASHBOARD },
      },
    ])

    expect(
      await screen.findByText(
        'Não foi possível carregar o dashboard. Tente novamente.',
      ),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByText('Pagamento de Salário')).toBeInTheDocument()
  })
})
