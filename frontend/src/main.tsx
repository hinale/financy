import '@fontsource-variable/inter'
import './index.css'
import { ApolloProvider } from '@apollo/client/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { App } from '@/App'
import { RootElementNotFoundError } from '@/errors/root-element-not-found.error'
import { apolloClient } from '@/lib/apollo'

const ROOT_ELEMENT_ID = 'root'

const rootElement = document.getElementById(ROOT_ELEMENT_ID)

if (!rootElement) {
  throw new RootElementNotFoundError(ROOT_ELEMENT_ID)
}

createRoot(rootElement).render(
  <StrictMode>
    <ApolloProvider client={apolloClient}>
      <BrowserRouter>
        <App />
        <Toaster richColors position="top-right" />
      </BrowserRouter>
    </ApolloProvider>
  </StrictMode>,
)
