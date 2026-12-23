import type {Demo} from "../demo.ts";

import {FloatingToc} from "@tazkarti-tech/ui";
import {useEffect, useRef, useState} from "react";

const SECTIONS = [
  {level: 1, title: "Overview"},
  {level: 1, title: "Tickets"},
  {level: 2, title: "Pricing"},
  {level: 2, title: "Seat maps"},
  {level: 1, title: "Payouts"},
];

function Toc({triggerMode}: {triggerMode?: "hover" | "press"}) {
  const [active, setActive] = useState(0);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = pageRef.current!;
    const onScroll = () => {
      const sections = [...page.querySelectorAll("section")];

      setActive(
        Math.max(
          0,
          sections.findLastIndex((section) => section.offsetTop <= page.scrollTop + 40),
        ),
      );
    };

    page.addEventListener("scroll", onScroll);

    return () => page.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative w-full max-w-2xl">
      <div ref={pageRef} className="relative h-80 overflow-y-auto rounded-2xl bg-surface p-6 pe-16">
        {SECTIONS.map(({title}) => (
          <section key={title} className="h-64">
            <h3 className="font-medium">{title}</h3>
            <p className="mt-2 text-sm text-muted">
              Scroll, or use the bars at the side to jump to another section.
            </p>
          </section>
        ))}
      </div>
      <div className="absolute end-3 top-1/2 -translate-y-1/2">
        <FloatingToc triggerMode={triggerMode}>
          <FloatingToc.Trigger>
            {SECTIONS.map(({level, title}, index) => (
              <FloatingToc.Bar key={title} active={index === active} level={level} />
            ))}
          </FloatingToc.Trigger>
          <FloatingToc.Content>
            {SECTIONS.map(({level, title}, index) => (
              <FloatingToc.Item
                key={title}
                active={index === active}
                level={level}
                onClick={() => {
                  const page = pageRef.current!;

                  page.scrollTo({
                    behavior: "smooth",
                    top: page.querySelectorAll("section")[index]!.offsetTop - 24,
                  });
                }}
              >
                {title}
              </FloatingToc.Item>
            ))}
          </FloatingToc.Content>
        </FloatingToc>
      </div>
    </div>
  );
}

export const demos: Demo[] = [
  {component: () => <Toc />, id: "hover", title: "Opens on hover"},
  {component: () => <Toc triggerMode="press" />, id: "press", title: "Opens on press"},
];
