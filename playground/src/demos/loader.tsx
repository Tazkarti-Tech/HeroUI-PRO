import type {Demo} from "../demo.ts";

import {ChatLoader, Loader, LOADER_VARIANTS} from "@tazkarti-tech/ui";

export const demos: Demo[] = [
  {
    component: () => (
      <div className="grid grid-cols-4 gap-x-10 gap-y-8 sm:grid-cols-7">
        {LOADER_VARIANTS.map((variant) => (
          <div key={variant} className="flex flex-col items-center gap-3">
            <Loader size="lg" variant={variant} />
            <span className="text-xs text-muted">{variant}</span>
          </div>
        ))}
      </div>
    ),
    id: "variants",
    title: "Variants",
  },
  {
    component: () => (
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-6">
          <Loader size="sm" />
          <Loader />
          <Loader size="lg" />
          <Loader style={{"--loader-size": "40px"} as React.CSSProperties} variant="helix" />
        </div>
        <div className="flex items-center gap-6">
          <Loader color="current" variant="classic" />
          <Loader color="success" variant="dots" />
          <Loader color="warning" variant="grid" />
          <Loader color="danger" variant="wave" />
        </div>
        <Loader label="Loading tickets" variant="dots" />
      </div>
    ),
    id: "sizes",
    title: "Sizes, colours and label",
  },
  {
    component: () => (
      <div className="w-96">
        <ChatLoader.Skeleton label="Loading messages" />
      </div>
    ),
    id: "chat",
    title: "Chat skeleton",
  },
];
