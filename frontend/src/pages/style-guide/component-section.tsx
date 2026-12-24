import {
  Inbox,
  Lock,
  Mail,
  Pencil,
  Plus,
  Tag as TagIcon,
  Trash2,
  UserRound,
} from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { toast } from 'sonner'
import { Button, IconButton } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { Pagination } from '@/components/ui/pagination'
import { Select, type SelectOption } from '@/components/ui/select'
import { Tag } from '@/components/ui/tag'
import { TransactionTypeLabel } from '@/components/ui/transaction-type-label'
import { CATEGORY_COLORS } from '@/theme/category-colors'

const SAMPLE_OPTIONS: readonly SelectOption[] = [
  { value: 'option-1', label: 'Option 1' },
  { value: 'option-2', label: 'Option 2' },
  { value: 'option-3', label: 'Option 3' },
]

const SAMPLE_TOTAL_PAGES = 8

type ShowcaseProps = {
  title: string
  children: ReactNode
}

function Showcase({ title, children }: ShowcaseProps) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-medium text-gray-700">{title}</h3>
      <div className="rounded-lg border border-dashed border-purple-base/40 p-4 sm:p-6">
        {children}
      </div>
    </div>
  )
}

function InputShowcase() {
  const [selectedOption, setSelectedOption] = useState<string>(SAMPLE_OPTIONS[0].value)

  return (
    <Showcase title="Input">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input label="Label" icon={Mail} placeholder="Placeholder" helperText="Helper" />
        <Input label="Label" icon={Mail} defaultValue="Text" helperText="Helper" />
        <Input
          label="Label"
          icon={Mail}
          defaultValue="Text"
          errorMessage="Mensagem de erro"
        />
        <Input
          label="Label"
          icon={Mail}
          defaultValue="Text"
          helperText="Helper"
          disabled
        />
        <Select
          label="Label"
          icon={TagIcon}
          options={SAMPLE_OPTIONS}
          value={selectedOption}
          onValueChange={setSelectedOption}
          helperText="Helper"
        />
        <Input label="Senha" icon={Lock} type="password" placeholder="Digite sua senha" />
      </div>
    </Showcase>
  )
}

function ButtonShowcase() {
  return (
    <Showcase title="Label Button">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => toast.success('Botão primário acionado')}>
            <UserRound aria-hidden="true" />
            Label
          </Button>
          <Button variant="outline">
            <UserRound aria-hidden="true" />
            Label
          </Button>
          <Button disabled>
            <UserRound aria-hidden="true" />
            Label
          </Button>
          <Button variant="outline" disabled>
            <UserRound aria-hidden="true" />
            Label
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">
            <UserRound aria-hidden="true" />
            Label
          </Button>
          <Button size="sm" variant="outline">
            <UserRound aria-hidden="true" />
            Label
          </Button>
          <Button size="sm" disabled>
            <UserRound aria-hidden="true" />
            Label
          </Button>
          <Button size="sm" variant="outline" disabled>
            <UserRound aria-hidden="true" />
            Label
          </Button>
        </div>
      </div>
    </Showcase>
  )
}

function IconButtonAndLinkShowcase() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Showcase title="Icon Button">
        <div className="flex flex-wrap items-center gap-3">
          <IconButton label="Editar">
            <Pencil aria-hidden="true" />
          </IconButton>
          <IconButton label="Excluir" tone="danger">
            <Trash2 aria-hidden="true" />
          </IconButton>
          <IconButton label="Editar desabilitado" disabled>
            <Pencil aria-hidden="true" />
          </IconButton>
          <IconButton label="Excluir desabilitado" tone="danger" disabled>
            <Trash2 aria-hidden="true" />
          </IconButton>
        </div>
      </Showcase>
      <Showcase title="Link">
        <div className="flex flex-wrap items-center gap-6">
          <Button variant="link" size="sm">
            Link
          </Button>
          <Button variant="link" size="sm">
            <Plus aria-hidden="true" />
            Nova transação
          </Button>
        </div>
      </Showcase>
    </div>
  )
}

function PaginationShowcase() {
  const [currentPage, setCurrentPage] = useState(1)

  return (
    <Showcase title="Pagination Button">
      <Pagination
        currentPage={currentPage}
        totalPages={SAMPLE_TOTAL_PAGES}
        onPageChange={setCurrentPage}
      />
    </Showcase>
  )
}

function TagAndTypeShowcase() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Showcase title="Tag">
        <div className="flex flex-wrap gap-2">
          <Tag>Label</Tag>
          {CATEGORY_COLORS.map((color) => (
            <Tag key={color.name} color={color.name}>
              {color.label}
            </Tag>
          ))}
        </div>
      </Showcase>
      <Showcase title="Type">
        <div className="flex flex-col gap-3">
          <TransactionTypeLabel type="INCOME" />
          <TransactionTypeLabel type="EXPENSE" />
        </div>
      </Showcase>
    </div>
  )
}

function DialogAndEmptyStateShowcase() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Showcase title="Dialog">
        <Dialog>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus aria-hidden="true" />
              Abrir dialog
            </Button>
          </DialogTrigger>
          <DialogContent
            title="Nova categoria"
            description="Organize suas transações com categorias"
          >
            <Input label="Título" placeholder="Ex. Alimentação" />
            <DialogClose asChild>
              <Button>Salvar</Button>
            </DialogClose>
          </DialogContent>
        </Dialog>
      </Showcase>
      <Showcase title="Empty state">
        <EmptyState
          icon={Inbox}
          title="Nenhuma transação encontrada"
          description="Crie a primeira transação para começar."
          className="py-4"
        />
      </Showcase>
    </div>
  )
}

export function ComponentSection() {
  return (
    <section
      aria-labelledby="components-title"
      className="flex flex-col gap-6 rounded-xl border border-gray-200 bg-white p-6"
    >
      <h2 id="components-title" className="text-xl font-semibold text-gray-800">
        Componentes
      </h2>
      <InputShowcase />
      <ButtonShowcase />
      <IconButtonAndLinkShowcase />
      <PaginationShowcase />
      <TagAndTypeShowcase />
      <DialogAndEmptyStateShowcase />
    </section>
  )
}
