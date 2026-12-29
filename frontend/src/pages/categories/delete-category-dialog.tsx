import { useApolloClient, useMutation } from '@apollo/client/react'
import { LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import type { CategoryFields } from '@/graphql/fragments/category'
import { DELETE_CATEGORY_MUTATION } from '@/graphql/mutations/category'
import { resolveCategoryMutationErrorMessage } from '@/lib/category-error'
import { refreshFinanceQueries } from '@/lib/finance-queries'
import { REQUEST_FAILED_MESSAGE } from '@/lib/graphql-error'

const DELETE_SUCCESS_MESSAGE = 'Categoria excluída com sucesso.'
const REFRESH_AFTER_DELETE_FAILED_MESSAGE =
  'A categoria foi excluída, mas não foi possível atualizar a lista.'

type DeleteCategoryDialogProps = {
  category: CategoryFields | null
  onOpenChange: (open: boolean) => void
}

export function DeleteCategoryDialog({
  category,
  onOpenChange,
}: DeleteCategoryDialogProps) {
  const apolloClient = useApolloClient()
  const [deleteCategory, { loading }] = useMutation(DELETE_CATEGORY_MUTATION)
  const isOpen = category !== null

  async function handleDelete() {
    if (!category) {
      return
    }

    try {
      const { data } = await deleteCategory({
        variables: { id: category.id },
      })

      if (!data?.deleteCategory) {
        toast.error(REQUEST_FAILED_MESSAGE)
        return
      }
    } catch (error: unknown) {
      toast.error(resolveCategoryMutationErrorMessage(error))
      return
    }

    toast.success(DELETE_SUCCESS_MESSAGE)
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
        title="Excluir categoria"
        description="Essa ação não pode ser desfeita."
      >
        <p className="text-sm text-gray-600">
          Tem certeza que deseja excluir{' '}
          <span className="font-medium text-gray-800">{category?.name}</span>?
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
