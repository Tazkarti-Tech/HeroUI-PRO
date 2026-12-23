import type {Demo} from "../demo.ts";
import type {EmptyStateProps} from "@tazkarti-tech/ui";

import {Bell, Magnifier, Plus, Ticket} from "@gravity-ui/icons";
import {Avatar, AvatarGroup, Button} from "@heroui/react";
import {EmptyState} from "@tazkarti-tech/ui";

const outline = "rounded-3xl border border-dashed border-border";

const Tickets = (props: EmptyStateProps) => (
  <EmptyState {...props}>
    <EmptyState.Header>
      <EmptyState.Media variant="icon">
        <Ticket />
      </EmptyState.Media>
      <EmptyState.Title>No tickets yet</EmptyState.Title>
      <EmptyState.Description>
        Tickets you buy show up here, also when you are offline.
      </EmptyState.Description>
    </EmptyState.Header>
    <EmptyState.Content>
      <Button size="sm">Find a match</Button>
      <Button size="sm" variant="outline">
        Add a code
      </Button>
    </EmptyState.Content>
  </EmptyState>
);

export const demos: Demo[] = [
  {component: () => <Tickets className={outline} />, id: "outline", title: "Outline"},
  {
    component: () => (
      <div className="grid w-full items-start gap-4 lg:grid-cols-3">
        <Tickets className={outline} size="sm" />
        <Tickets className={outline} size="md" />
        <Tickets className={outline} size="lg" />
      </div>
    ),
    id: "sizes",
    title: "Sizes",
  },
  {
    component: () => (
      <EmptyState className="w-full max-w-md rounded-3xl bg-default/60">
        <EmptyState.Header>
          <EmptyState.Media className="bg-surface shadow-surface" variant="icon">
            <Bell />
          </EmptyState.Media>
          <EmptyState.Title>You are all caught up</EmptyState.Title>
          <EmptyState.Description>New alerts about your matches appear here.</EmptyState.Description>
        </EmptyState.Header>
      </EmptyState>
    ),
    id: "background",
    title: "With a background",
  },
  {
    component: () => (
      <EmptyState>
        <EmptyState.Header>
          <EmptyState.Media>
            <AvatarGroup>
              {["MA", "SK", "OY"].map((initials) => (
                <Avatar key={initials}>
                  <Avatar.Fallback>{initials}</Avatar.Fallback>
                </Avatar>
              ))}
            </AvatarGroup>
          </EmptyState.Media>
          <EmptyState.Title>Go together</EmptyState.Title>
          <EmptyState.Description>Invite friends and sit next to each other.</EmptyState.Description>
        </EmptyState.Header>
        <EmptyState.Content>
          <Button size="sm">
            <Plus />
            Invite friends
          </Button>
        </EmptyState.Content>
      </EmptyState>
    ),
    id: "avatars",
    title: "With avatars",
  },
  {
    component: () => (
      <EmptyState className={`h-96 w-full ${outline}`}>
        <EmptyState.Header>
          <EmptyState.Media variant="icon">
            <Magnifier />
          </EmptyState.Media>
          <EmptyState.Title>No results</EmptyState.Title>
          <EmptyState.Description>Try another team, city or date.</EmptyState.Description>
        </EmptyState.Header>
      </EmptyState>
    ),
    id: "full-height",
    title: "Full height",
  },
];
