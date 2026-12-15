'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export const ShadcnDemos = () => (
  <section className="flex gap-3">
    <Dialog>
      <DialogTrigger asChild>
        <Button id="open-shadcn-dialog" variant="outline">
          shadcn Dialog
        </Button>
      </DialogTrigger>
      <DialogContent data-testid="content" aria-describedby={undefined}>
        <DialogTitle>shadcn</DialogTitle>
        <input data-testid="field" className="border p-2" aria-label="Nombre" />
        <p data-testid="target">Texto dentro del diálogo de shadcn</p>
      </DialogContent>
    </Dialog>
    <Popover>
      <PopoverTrigger asChild>
        <Button id="open-shadcn-popover" variant="outline">
          shadcn Popover
        </Button>
      </PopoverTrigger>
      <PopoverContent data-testid="content">
        <input data-testid="field" className="border p-2" aria-label="Nombre" />
        <p data-testid="target">Texto dentro del popover de shadcn</p>
      </PopoverContent>
    </Popover>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button id="open-shadcn-menu" variant="outline">
          shadcn Menu
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem data-testid="content">
          <span data-testid="target">Opción del menú de shadcn</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </section>
);
