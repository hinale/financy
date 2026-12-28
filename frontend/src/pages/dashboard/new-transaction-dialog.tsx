import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'

type NewTransactionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NewTransactionDialog({
  open,
  onOpenChange,
}: NewTransactionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Nova transação"
        description="Registre uma despesa ou receita"
      >
        <p className="text-sm text-gray-600">
          O cadastro de transações estará disponível em breve.
        </p>
        <DialogClose asChild>
          <Button className="w-full">Entendi</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
