import { MockedProvider } from '@apollo/client/testing/react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { beforeEach, describe, expect, it } from 'vitest'
import { UPDATE_PROFILE_MUTATION } from '@/graphql/mutations/auth'
import { ProfilePage } from '@/pages/profile'
import { ROUTE_PATH } from '@/routes/paths'
import { useAuthStore } from '@/stores/auth'

const SESSION_USER = {
  id: 'user-1',
  name: 'Conta Teste',
  email: 'teste@financy.test',
}

const UPDATED_USER = {
  __typename: 'UserModel' as const,
  id: SESSION_USER.id,
  name: 'Conta Atualizada',
  email: SESSION_USER.email,
}

function renderProfile(
  mocks: ComponentProps<typeof MockedProvider>['mocks'] = [],
) {
  return render(
    <MockedProvider mocks={mocks}>
      <MemoryRouter initialEntries={[ROUTE_PATH.PROFILE]}>
        <Routes>
          <Route path={ROUTE_PATH.PROFILE} element={<ProfilePage />} />
          <Route path={ROUTE_PATH.ROOT} element={<p>Login</p>} />
        </Routes>
        <Toaster />
      </MemoryRouter>
    </MockedProvider>,
  )
}

describe('ProfilePage', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession()
    useAuthStore.getState().startSession({
      token: 'token-teste',
      user: SESSION_USER,
      rememberMe: false,
    })
  })

  it('shows the avatar, name, email and locked email field', () => {
    renderProfile()

    expect(screen.getByRole('heading', { name: 'Conta Teste' })).toBeInTheDocument()
    expect(screen.getAllByText('teste@financy.test').length).toBeGreaterThan(0)
    expect(screen.getByLabelText('Nome completo')).toHaveValue('Conta Teste')
    expect(screen.getByLabelText('E-mail')).toBeDisabled()
    expect(screen.getByLabelText('E-mail')).toHaveValue('teste@financy.test')
    expect(
      screen.getByText('O e-mail não pode ser alterado'),
    ).toBeInTheDocument()
  })

  it('requires a name before saving the profile', async () => {
    const user = userEvent.setup()

    renderProfile()

    await user.clear(screen.getByLabelText('Nome completo'))
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(
      await screen.findByText('Informe seu nome completo'),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('Nome atualizado com sucesso.'),
    ).not.toBeInTheDocument()
    expect(useAuthStore.getState().user?.name).toBe('Conta Teste')
  })

  it('saves the edited name and updates the session user', async () => {
    const user = userEvent.setup()

    renderProfile([
      {
        request: {
          query: UPDATE_PROFILE_MUTATION,
          variables: { data: { name: 'Conta Atualizada' } },
        },
        result: { data: { updateProfile: UPDATED_USER } },
      },
    ])

    const nameInput = screen.getByLabelText('Nome completo')
    await user.clear(nameInput)
    await user.type(nameInput, 'Conta Atualizada')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(
      await screen.findByText('Nome atualizado com sucesso.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Conta Atualizada' }),
    ).toBeInTheDocument()
    expect(useAuthStore.getState().user?.name).toBe('Conta Atualizada')
  })

  it('keeps the form open when saving the profile fails', async () => {
    const user = userEvent.setup()

    renderProfile([
      {
        request: {
          query: UPDATE_PROFILE_MUTATION,
          variables: { data: { name: 'Conta Atualizada' } },
        },
        error: new Error('network'),
      },
    ])

    const nameInput = screen.getByLabelText('Nome completo')
    await user.clear(nameInput)
    await user.type(nameInput, 'Conta Atualizada')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(
      await screen.findByText('Não foi possível concluir a ação. Tente novamente.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Nome completo')).toHaveValue('Conta Atualizada')
    expect(useAuthStore.getState().user?.name).toBe('Conta Teste')
  })

  it('signs out and returns to the login route', async () => {
    const user = userEvent.setup()

    renderProfile()

    await user.click(screen.getByRole('button', { name: 'Sair da conta' }))

    await waitFor(() => {
      expect(screen.getByText('Login')).toBeInTheDocument()
    })
    expect(useAuthStore.getState().user).toBeNull()
  })
})
