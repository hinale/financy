export class RootElementNotFoundError extends Error {
  constructor(elementId: string) {
    super(`Root element not found: #${elementId}`)
    this.name = 'RootElementNotFoundError'
  }
}
