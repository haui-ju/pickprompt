'use client';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Popover from '@mui/material/Popover';
import TextField from '@mui/material/TextField';
import { useState } from 'react';

export const MuiDemos = () => {
  const [dialog, setDialog] = useState(false);
  const [popover, setPopover] = useState<HTMLElement | null>(null);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  return (
    <section className="flex gap-3">
      <Button id="open-mui-dialog" variant="outlined" onClick={() => setDialog(true)}>
        MUI Dialog
      </Button>
      <Button id="open-mui-popover" variant="outlined" onClick={event => setPopover(event.currentTarget)}>
        MUI Popover
      </Button>
      <Button id="open-mui-menu" variant="outlined" onClick={event => setMenu(event.currentTarget)}>
        MUI Menu
      </Button>
      <Dialog open={dialog} onClose={() => setDialog(false)} style={{ zIndex: '99999999999' }}>
        <DialogContent data-testid="content">
          <TextField data-testid="field" label="Nombre" />
          <p data-testid="target">Texto dentro del diálogo de MUI</p>
        </DialogContent>
      </Dialog>
      <Popover open={Boolean(popover)} anchorEl={popover} onClose={() => setPopover(null)}>
        <div data-testid="content" className="flex flex-col gap-2 p-6">
          <TextField data-testid="field" label="Nombre" />
          <p data-testid="target">Texto dentro del popover de MUI</p>
        </div>
      </Popover>
      <Menu open={Boolean(menu)} anchorEl={menu} onClose={() => setMenu(null)}>
        <MenuItem data-testid="content">
          <span data-testid="target">Opción del menú de MUI</span>
        </MenuItem>
      </Menu>
    </section>
  );
};
