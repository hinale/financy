import { useApolloClient, useMutation } from '@apollo/client/react'
import { LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import type { TransactionFields } from '@/graphql/fragments/transaction'
import { DELETE_TRANSACTION_MUTATION } from '@/graphql/mutations/transaction'
import { refreshFinanceQueries } from '@/lib/finance-queries'
import { REQUEST_FAILED_MESSAGE } from '@/lib/graphql-error'

const DELETE_SUCCESS_MESSAGE = 'Transação excluída com sucesso.'
const REFRESH_AFTER_DELETE_FAILED_MESSAGE =
  'A transação foi excluída, mas não foi possível atualizar a lista.'

type DeleteTransactionDialogProps = {
  transaction: TransactionFields | null
  onOpenChange: (open: boolean) => void
  onDeleted: () => void
}

export function DeleteTransactionDialog({
  transaction,
  onOpenChange,
  onDeleted,
}: DeleteTransactionDialogProps) {
  const apolloClient = useApolloClient()
  const [deleteTransaction, { loading }] = useMutation(DELETE_TRANSACTION_MUTATION)
  const isOpen = transaction !== null

  async function handleDelete() {
    if (!transaction) {
      return
    }

    try {
      const { data } = await deleteTransaction({
        variables: { id: transaction.id },
      })

      if (!data?.deleteTransaction) {
        toast.error(REQUEST_FAILED_MESSAGE)
        return
      }
    } catch {
      toast.error(REQUEST_FAILED_MESSAGE)
      return
    }

    toast.success(DELETE_SUCCESS_MESSAGE)
    onDeleted()
    onOpenChange(false)

    try {
      await refreshFinanceQueries(apolloClient)
    } catch {
      toast.error(REFRESH_AFTER_DELETE_FAILED_MESSAGE)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        title="Excluir transação"
        description="Essa ação não pode ser desfeita."
      >
        <p className="text-sm text-gray-600">
          Tem certeza que deseja excluir{' '}
          <span className="font-medium text-gray-800">
            {transaction?.description}
          </span>
          ?
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <DialogClose asChild>
            <Button variant="outline" disabled={loading}>
              Cancelar
            </Button>
          </DialogClose>
          <Button onClick={() => void handleDelete()} disabled={loading}>
            {loading && (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            )}
            Excluir
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
