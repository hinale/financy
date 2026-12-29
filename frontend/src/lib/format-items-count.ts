const SINGLE_ITEM_COUNT = 1

export function formatItemsCount(itemsCount: number): string {
  if (itemsCount === SINGLE_ITEM_COUNT) {
    return '1 item'
  }

  return `${itemsCount} itens`
}
