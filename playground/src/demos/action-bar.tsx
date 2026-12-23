import type {Demo} from "../demo.ts";

import {Archive, Copy, TrashBin, Xmark} from "@gravity-ui/icons";
import {Button, Chip, Separator, Switch} from "@heroui/react";
import {ActionBar} from "@tazkarti-tech/ui";
import {useState} from "react";

function Actions() {
  const [isOpen, setOpen] = useState(true);

  return (
    <>
      <Switch isSelected={isOpen} onChange={setOpen}>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Switch.Content>3 rows selected</Switch.Content>
      </Switch>
      <ActionBar aria-label="Bulk actions" isOpen={isOpen}>
        <ActionBar.Prefix>
          <Chip size="sm">3 selected</Chip>
        </ActionBar.Prefix>
        <Separator orientation="vertical" />
        <ActionBar.Content>
          <Button size="sm" variant="ghost">
            <Copy />
            <span className="action-bar__label">Copy</span>
          </Button>
          <Button size="sm" variant="ghost">
            <Archive />
            <span className="action-bar__label">Archive</span>
          </Button>
          <Button size="sm" variant="ghost">
            <TrashBin />
            <span className="action-bar__label">Delete</span>
          </Button>
        </ActionBar.Content>
        <Separator orientation="vertical" />
        <ActionBar.Suffix>
          <Button
            isIconOnly
            aria-label="Clear selection"
            size="sm"
            variant="ghost"
            onPress={() => setOpen(false)}
          >
            <Xmark />
          </Button>
        </ActionBar.Suffix>
      </ActionBar>
    </>
  );
}

export const demos: Demo[] = [
  {component: Actions, id: "selection", isFramed: true, title: "Actions for selected rows"},
];
