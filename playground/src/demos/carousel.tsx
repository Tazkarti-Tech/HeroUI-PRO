import type {Demo} from "../demo.ts";
import type {CarouselApi} from "@tazkarti-tech/ui/carousel";
import type {ReactNode} from "react";

import {Button, Card} from "@heroui/react";
import {Carousel, useCarousel} from "@tazkarti-tech/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import {useState} from "react";

const SLIDES = [
  {color: "from-sky-500 to-blue-700", title: "Zamalek vs Al Ahly"},
  {color: "from-emerald-500 to-green-800", title: "Pyramids vs Smouha"},
  {color: "from-amber-400 to-orange-700", title: "Ismaily vs Al Masry"},
  {color: "from-rose-500 to-red-800", title: "Egypt vs Morocco"},
  {color: "from-violet-500 to-purple-800", title: "Super Cup final"},
];

function Poster({index}: {index: number}) {
  const {color, title} = SLIDES[index]!;

  return (
    <div
      className={`flex h-56 items-end rounded-3xl bg-linear-to-br p-5 text-lg font-semibold text-white ${color}`}
    >
      {title}
    </div>
  );
}

function Posters({className}: {className?: string}) {
  return (
    <Carousel.Content className="-ms-3">
      {SLIDES.map(({title}, index) => (
        <Carousel.Item key={title} aria-label={title} className={`ps-3 ${className ?? ""}`}>
          <Poster index={index} />
        </Carousel.Item>
      ))}
    </Carousel.Content>
  );
}

function Thumbnails() {
  return (
    <Carousel.Thumbnails>
      {SLIDES.map(({color, title}, index) => (
        <Carousel.Thumbnail key={title} alt={title} index={index}>
          <span className={`size-full bg-linear-to-br ${color}`} />
        </Carousel.Thumbnail>
      ))}
    </Carousel.Thumbnails>
  );
}

function Counter() {
  const {scrollSnapCount, selectedIndex} = useCarousel();

  return (
    <p className="mt-3 text-center text-sm text-muted tabular-nums">
      Slide {selectedIndex + 1} of {scrollSnapCount}
    </p>
  );
}

function OutsideControl() {
  const [api, setApi] = useState<CarouselApi>();

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Carousel aria-label="Matches" setApi={setApi}>
        <Posters />
        <Counter />
      </Carousel>
      <Button className="self-center" size="sm" variant="secondary" onPress={() => api?.scrollTo(3)}>
        Go to Egypt vs Morocco
      </Button>
    </div>
  );
}

function Autoplaying() {
  const [plugins] = useState(() => [Autoplay({delay: 2500, stopOnInteraction: true})]);

  return (
    <Carousel aria-label="Matches" className="max-w-md" opts={{loop: true}} plugins={plugins}>
      <Posters />
      <Carousel.Dots />
    </Carousel>
  );
}

const Box = ({children}: {children: ReactNode}) => (
  <Card className="flex h-32 items-center justify-center text-2xl font-semibold">{children}</Card>
);

export const demos: Demo[] = [
  {
    component: () => (
      <Carousel aria-label="Matches" className="max-w-md">
        <Posters />
        <Carousel.Previous />
        <Carousel.Next />
        <Carousel.Dots />
      </Carousel>
    ),
    id: "default",
    title: "Arrows and dots",
  },
  {
    component: () => (
      <Carousel aria-label="Matches" className="max-w-md" type="miniatures">
        <Posters />
        <Carousel.Previous />
        <Thumbnails />
        <Carousel.Next />
      </Carousel>
    ),
    id: "miniatures",
    title: "Thumbnails",
  },
  {
    component: () => (
      <div className="w-full max-w-xl px-14">
        <Carousel aria-label="Matches" type="modal">
          <Posters />
          <Carousel.Previous />
          <Carousel.Next />
          <Thumbnails />
        </Carousel>
      </div>
    ),
    id: "modal",
    title: "Arrows beside the slides",
  },
  {
    component: () => (
      <Carousel aria-label="Gates" className="max-w-xl" opts={{align: "start"}}>
        <Carousel.Content className="-ms-3 py-1">
          {Array.from({length: 9}, (_, index) => (
            <Carousel.Item key={index} className="basis-1/3 ps-3">
              <Box>{index + 1}</Box>
            </Carousel.Item>
          ))}
        </Carousel.Content>
        <Carousel.Previous />
        <Carousel.Next />
      </Carousel>
    ),
    id: "multiple",
    title: "Three at a time",
  },
  {component: Autoplaying, id: "autoplay", title: "Endless, and moves by itself"},
  {component: OutsideControl, id: "api", title: "Controlled from the outside"},
];
