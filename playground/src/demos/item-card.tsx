import type {Demo} from "../demo.ts";

import {Bell, CreditCard, Globe, Lock} from "@gravity-ui/icons";
import {Button, Switch} from "@heroui/react";
import {ItemCard, ItemCardGroup} from "@tazkarti-tech/ui";

const SETTINGS = [
  {description: "Goals, refunds and gate changes", icon: Bell, title: "Match alerts"},
  {description: "Visa ending in 4242", icon: CreditCard, title: "Payment method"},
  {description: "English (Egypt)", icon: Globe, title: "Language"},
  {description: "Two-step verification is on", icon: Lock, title: "Security"},
];

const Items = () =>
  SETTINGS.map(({description, icon: Icon, title}, index) => (
    <ItemCard key={title}>
      <ItemCard.Icon>
        <Icon />
      </ItemCard.Icon>
      <ItemCard.Content>
        <ItemCard.Title>{title}</ItemCard.Title>
        <ItemCard.Description>{description}</ItemCard.Description>
      </ItemCard.Content>
      <ItemCard.Action>
        {index === 0 ? (
          <Switch defaultSelected aria-label={title}>
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
            </Switch.Content>
          </Switch>
        ) : (
          <Button size="sm" variant="tertiary">
            Edit
          </Button>
        )}
      </ItemCard.Action>
    </ItemCard>
  ));

const ItemCards = () => (
  <div className="flex w-full max-w-3xl flex-col gap-8">
    <ItemCardGroup>
      <ItemCardGroup.Header>
        <ItemCardGroup.Title>Preferences</ItemCardGroup.Title>
        <ItemCardGroup.Description>For your Tazkarti account</ItemCardGroup.Description>
      </ItemCardGroup.Header>
      <Items />
    </ItemCardGroup>
    <ItemCardGroup columns={2} layout="grid" variant="outline">
      <Items />
    </ItemCardGroup>
    <div className="grid gap-3 sm:grid-cols-2">
      {(["default", "secondary", "tertiary", "outline", "transparent"] as const).map((variant) => (
        <ItemCard key={variant} variant={variant}>
          <ItemCard.Content>
            <ItemCard.Title>{variant}</ItemCard.Title>
          </ItemCard.Content>
        </ItemCard>
      ))}
    </div>
  </div>
);

export const demos: Demo[] = [
  {component: ItemCards, id: "groups", title: "List, grid and variants"},
];
