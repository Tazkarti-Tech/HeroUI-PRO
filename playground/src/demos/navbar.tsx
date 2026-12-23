import type {Demo} from "../demo.ts";

import {Button} from "@heroui/react";
import {Navbar} from "@tazkarti-tech/ui";

const LINKS = ["Matches", "Concerts", "Theatre"];

function Site() {
  return (
    <>
      <Navbar hideOnScroll aria-label="Site" maxWidth="xl">
        <Navbar.Header>
          <Navbar.MenuToggle className="md:hidden" />
          <Navbar.Brand>Tazkarti</Navbar.Brand>
          <Navbar.Content className="hidden md:flex">
            {LINKS.map((label, index) => (
              <Navbar.Item key={label} href="#/navbar/site" isCurrent={index === 0}>
                {label}
              </Navbar.Item>
            ))}
            <Navbar.Separator />
            <Navbar.Item href="https://example.com">Help</Navbar.Item>
          </Navbar.Content>
          <Navbar.Spacer />
          <Button size="sm">Sign in</Button>
        </Navbar.Header>
        <Navbar.Menu>
          {LINKS.map((label, index) => (
            <Navbar.MenuItem key={label} href="#/navbar/site" isCurrent={index === 0}>
              {label}
            </Navbar.MenuItem>
          ))}
        </Navbar.Menu>
      </Navbar>
      <div className="mx-auto flex h-[200vh] max-w-3xl flex-col gap-4 p-8 text-sm text-muted">
        <p>Scroll down to hide the bar, and up to bring it back.</p>
      </div>
    </>
  );
}

export const demos: Demo[] = [
  {component: Site, id: "site", isFullPage: true, title: "Site with mobile menu"},
];
