import { MockedProvider } from '@apollo/client/testing/react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GraphQLError } from 'graphql'
import type { ComponentProps } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { describe, expect, it } from 'vitest'
import {
  CREATE_CATEGORY_MUTATION,
  DELETE_CATEGORY_MUTATION,
  UPDATE_CATEGORY_MUTATION,
} from '@/graphql/mutations/category'
import { DASHBOARD_QUERY } from '@/graphql/queries/dashboard'
import { LIST_CATEGORIES_QUERY } from '@/graphql/queries/list-categories'
import { CategoriesPage } from '@/pages/categories'

const FOOD_CATEGORY = {
  __typename: 'CategoryModel' as const,
  id: 'cat-food',
  name: 'Alimentação',
  description: 'Restaurantes, delivery e refeições',
  icon: 'utensils',
  color: '#EA580C',
  itemsCount: 6,
}

const WORK_CATEGORY = {
  __typename: 'CategoryModel' as const,
  id: 'cat-work',
  name: 'Trabalho',
  description: 'Salário e bonificações',
  icon: 'briefcase',
  color: '#2563EB',
  itemsCount: 9,
}

const UNUSED_CATEGORY = {
  __typename: 'CategoryModel' as const,
  id: 'cat-gift',
  name: 'Presentes',
  description: null,
  icon: 'gift',
  color: '#DB2777',
  itemsCount: 0,
}

const CREATED_CATEGORY = {
  __typename: 'CategoryModel' as const,
  id: 'cat-new',
  name: 'Pets',
  description: 'Cuidados com animais',
  icon: 'briefcase',
  color: '#2563EB',
  itemsCount: 0,
}

const UPDATED_FOOD_CATEGORY = {
  ...FOOD_CATEGORY,
  name: 'Alimentação fora',
  description: 'Restaurantes',
}

const CATEGORIES_RESULT = {
  listCategories: [FOOD_CATEGORY, WORK_CATEGORY],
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

type CategoryMock = {
  __typename: 'CategoryModel'
  id: string
  name: string
  description: string | null
  icon: string
  color: string
  itemsCount: number
}

function categoriesMock(
  listCategories: readonly CategoryMock[] = CATEGORIES_RESULT.listCategories,
  maxUsageCount = 1,
) {
  return {
    request: { query: LIST_CATEGORIES_QUERY },
    result: { data: { listCategories } },
    maxUsageCount,
  }
}

function dashboardRefreshMock() {
  return {
    request: { query: DASHBOARD_QUERY },
    result: { data: EMPTY_DASHBOARD_RESULT },
    maxUsageCount: 5,
  }
}

function renderCategories(
  mocks: NonNullable<ComponentProps<typeof MockedProvider>['mocks']>,
) {
  return render(
    <MockedProvider mocks={mocks}>
      <MemoryRouter>
        <CategoriesPage />
        <Toaster />
      </MemoryRouter>
    </MockedProvider>,
  )
}

describe('CategoriesPage', () => {
  it('shows the loading skeleton while the query is in flight', () => {
    renderCategories([
      {
        request: { query: LIST_CATEGORIES_QUERY },
        delay: 50,
        result: { data: CATEGORIES_RESULT },
      },
    ])

    expect(screen.getByRole('status')).toHaveTextContent('Carregando categorias…')
  })

  it('lists the user categories with totals and most used category', async () => {
    renderCategories([categoriesMock()])

    expect(
      await screen.findByRole('heading', { name: 'Categorias' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Organize suas transações por categorias'),
    ).toBeInTheDocument()
    expect(screen.getByText('Total de categorias')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByText('Total de transações')).toBeInTheDocument()
    expect(screen.getByText('15')).toBeInTheDocument()
    expect(screen.getByText('Categoria mais utilizada')).toBeInTheDocument()
    expect(screen.getAllByText('Trabalho').length).toBeGreaterThan(0)
    expect(screen.getByText('Restaurantes, delivery e refeições')).toBeInTheDocument()
    expect(screen.getByText('6 itens')).toBeInTheDocument()
    expect(screen.getByText('9 itens')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Editar Alimentação' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Excluir Alimentação' }),
    ).toBeInTheDocument()
  })

  it('shows the empty state when the user has no categories', async () => {
    renderCategories([categoriesMock([])])

    expect(await screen.findByText('Nenhuma categoria ainda')).toBeInTheDocument()
    expect(
      screen.getByText('Crie categorias para organizar suas transações.'),
    ).toBeInTheDocument()
    expect(screen.getAllByText('0')).toHaveLength(2)
    expect(screen.getByText('—')).toBeInTheDocument()
  })

  it('retries the query after a load error', async () => {
    const user = userEvent.setup()

    renderCategories([
      {
        request: { query: LIST_CATEGORIES_QUERY },
        error: new Error('network'),
      },
      categoriesMock([FOOD_CATEGORY]),
    ])

    expect(
      await screen.findByText(
        'Não foi possível carregar as categorias. Tente novamente.',
      ),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(
      await screen.findByRole('button', { name: 'Editar Alimentação' }),
    ).toBeInTheDocument()
  })

  it('creates a category from the dialog', async () => {
    const user = userEvent.setup()

    renderCategories([
      categoriesMock([]),
      {
        request: {
          query: CREATE_CATEGORY_MUTATION,
          variables: {
            data: {
              name: 'Pets',
              description: 'Cuidados com animais',
              icon: 'briefcase',
              color: '#2563EB',
            },
          },
        },
        result: { data: { createCategory: CREATED_CATEGORY } },
      },
      categoriesMock([CREATED_CATEGORY], 2),
      dashboardRefreshMock(),
    ])

    expect(await screen.findByText('Nenhuma categoria ainda')).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Nova categoria' })[0])
    expect(
      await screen.findByRole('heading', { name: 'Nova categoria' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Organize suas transações com categorias'),
    ).toBeInTheDocument()

    await user.type(screen.getByLabelText('Título'), 'Pets')
    await user.type(screen.getByLabelText('Descrição'), 'Cuidados com animais')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(
      await screen.findByText('Categoria criada com sucesso.'),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('button', { name: 'Editar Pets' }),
    ).toBeInTheDocument()
  })

  it('shows a form error when the category name already exists', async () => {
    const user = userEvent.setup()

    renderCategories([
      categoriesMock([FOOD_CATEGORY]),
      {
        request: {
          query: CREATE_CATEGORY_MUTATION,
          variables: {
            data: {
              name: 'Alimentação',
              description: null,
              icon: 'briefcase',
              color: '#2563EB',
            },
          },
        },
        result: {
          errors: [
            new GraphQLError('Category name already exists for this user', {
              extensions: { code: 'CONFLICT' },
            }),
          ],
        },
      },
    ])

    expect(
      await screen.findByRole('button', { name: 'Editar Alimentação' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Nova categoria' }))
    await screen.findByRole('heading', { name: 'Nova categoria' })
    await user.type(screen.getByLabelText('Título'), 'Alimentação')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(
      await screen.findByText('Já existe uma categoria com este nome.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Nova categoria' }),
    ).toBeInTheDocument()
  })

  it('keeps the create dialog open when the API fails to save', async () => {
    const user = userEvent.setup()

    renderCategories([
      categoriesMock([]),
      {
        request: {
          query: CREATE_CATEGORY_MUTATION,
          variables: {
            data: {
              name: 'Pets',
              description: null,
              icon: 'briefcase',
              color: '#2563EB',
            },
          },
        },
        error: new Error('network'),
      },
    ])

    expect(await screen.findByText('Nenhuma categoria ainda')).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Nova categoria' })[0])
    await screen.findByRole('heading', { name: 'Nova categoria' })
    await user.type(screen.getByLabelText('Título'), 'Pets')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(
      await screen.findByText('Não foi possível concluir a ação. Tente novamente.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Nova categoria' }),
    ).toBeInTheDocument()
  })

  it('updates a category from the edit dialog', async () => {
    const user = userEvent.setup()

    renderCategories([
      categoriesMock([FOOD_CATEGORY]),
      {
        request: {
          query: UPDATE_CATEGORY_MUTATION,
          variables: {
            id: FOOD_CATEGORY.id,
            data: {
              name: 'Alimentação fora',
              description: 'Restaurantes',
              icon: 'utensils',
              color: '#EA580C',
            },
          },
        },
        result: { data: { updateCategory: UPDATED_FOOD_CATEGORY } },
      },
      categoriesMock([UPDATED_FOOD_CATEGORY], 2),
      dashboardRefreshMock(),
    ])

    expect(
      await screen.findByRole('button', { name: 'Editar Alimentação' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Editar Alimentação' }))
    expect(
      await screen.findByRole('heading', { name: 'Editar categoria' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Título')).toHaveValue('Alimentação')
    expect(screen.getByLabelText('Descrição')).toHaveValue(
      'Restaurantes, delivery e refeições',
    )
    expect(screen.getByRole('button', { name: 'Ícone Talheres' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Cor Laranja' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    const titleInput = screen.getByLabelText('Título')
    await user.clear(titleInput)
    await user.type(titleInput, 'Alimentação fora')

    const descriptionInput = screen.getByLabelText('Descrição')
    await user.clear(descriptionInput)
    await user.type(descriptionInput, 'Restaurantes')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(
      await screen.findByText('Categoria atualizada com sucesso.'),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('button', { name: 'Editar Alimentação fora' }),
    ).toBeInTheDocument()
  })

  it('deletes a category after confirmation', async () => {
    const user = userEvent.setup()

    renderCategories([
      categoriesMock([FOOD_CATEGORY, UNUSED_CATEGORY]),
      {
        request: {
          query: DELETE_CATEGORY_MUTATION,
          variables: { id: UNUSED_CATEGORY.id },
        },
        result: { data: { deleteCategory: true } },
      },
      categoriesMock([FOOD_CATEGORY], 2),
      dashboardRefreshMock(),
    ])

    expect(
      await screen.findByRole('button', { name: 'Excluir Presentes' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Excluir Presentes' }))
    await user.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(
      await screen.findByText('Categoria excluída com sucesso.'),
    ).toBeInTheDocument()
    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Excluir Presentes' }),
      ).not.toBeInTheDocument()
    })
    expect(
      screen.getByRole('button', { name: 'Editar Alimentação' }),
    ).toBeInTheDocument()
  })

  it('keeps the category on the grid when deletion is blocked by transactions', async () => {
    const user = userEvent.setup()

    renderCategories([
      categoriesMock([FOOD_CATEGORY]),
      {
        request: {
          query: DELETE_CATEGORY_MUTATION,
          variables: { id: FOOD_CATEGORY.id },
        },
        result: {
          errors: [
            new GraphQLError('Cannot delete a category that has transactions', {
              extensions: { code: 'CONFLICT' },
            }),
          ],
        },
      },
    ])

    expect(
      await screen.findByRole('button', { name: 'Excluir Alimentação' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Excluir Alimentação' }))
    await user.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(
      await screen.findByText(
        'Não é possível excluir uma categoria com transações vinculadas.',
      ),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(
      screen.getByRole('button', { name: 'Editar Alimentação' }),
    ).toBeInTheDocument()
  })

  it('requires a title before saving a category', async () => {
    const user = userEvent.setup()

    renderCategories([categoriesMock([])])

    expect(await screen.findByText('Nenhuma categoria ainda')).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Nova categoria' })[0])
    await screen.findByRole('heading', { name: 'Nova categoria' })
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(await screen.findByText('Informe o título')).toBeInTheDocument()
  })
})
