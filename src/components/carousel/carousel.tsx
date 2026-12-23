"use client";

import type {ButtonProps} from "@heroui/react";
import type {EmblaCarouselType, EmblaOptionsType, EmblaPluginType} from "embla-carousel";
import type {UseEmblaCarouselType} from "embla-carousel-react";
import type {ComponentPropsWithRef, KeyboardEvent, ReactNode, Ref} from "react";
import type {ButtonProps as PlainButtonProps} from "react-aria-components";

import {Button} from "@heroui/react";
import useEmblaCarousel from "embla-carousel-react";
import {createContext, useCallback, useContext, useEffect, useMemo, useState} from "react";
import {Button as PlainButton, useLocale} from "react-aria-components";

import {composeClass, cx} from "../../utils/cx.ts";
import {ChevronLeftIcon, ChevronRightIcon} from "../../utils/icons.tsx";

type CarouselType = "in-place" | "modal" | "miniatures";

/** Embla's own API. */
export type CarouselApi = EmblaCarouselType;

export interface UseCarouselReturn {
  /** There after the first render. */
  api: CarouselApi | undefined;
  selectedIndex: number;
  /** How many positions there are to scroll to. */
  scrollSnapCount: number;
  canScrollPrev: boolean;
  canScrollNext: boolean;
  scrollPrev: () => void;
  scrollNext: () => void;
  scrollTo: (index: number) => void;
}

interface CarouselContextValue extends UseCarouselReturn {
  isVertical: boolean;
  type: CarouselType;
  viewportRef: UseEmblaCarouselType[0];
}

const CarouselContext = createContext<CarouselContextValue | null>(null);

function useCarouselContext() {
  const context = useContext(CarouselContext);

  if (!context) throw new Error("Carousel parts and useCarousel only work inside a Carousel.");

  return context;
}

export function useCarousel(): UseCarouselReturn {
  return useCarouselContext();
}

const START = {canScrollNext: false, canScrollPrev: false, scrollSnapCount: 0, selectedIndex: 0};

function readPosition(api: EmblaCarouselType): typeof START {
  return {
    canScrollNext: api.canScrollNext(),
    canScrollPrev: api.canScrollPrev(),
    scrollSnapCount: api.scrollSnapList().length,
    selectedIndex: api.selectedScrollSnap(),
  };
}

export interface CarouselRootProps extends ComponentPropsWithRef<"div"> {
  /** The options of Embla Carousel, such as `{loop: true}`. */
  opts?: EmblaOptionsType;
  /** The plugins of Embla Carousel, such as autoplay. */
  plugins?: EmblaPluginType[];
  /** Receives Embla's API once it is ready. */
  setApi?: (api: CarouselApi) => void;
  /** Where the arrows are: on the slides, beside them, or beside the thumbnails. @default "in-place" */
  type?: CarouselType;
}

export function CarouselRoot({
  className,
  onKeyDown,
  opts,
  plugins,
  setApi,
  type = "in-place",
  ...props
}: CarouselRootProps) {
  const {direction} = useLocale();
  const [viewportRef, api] = useEmblaCarousel({direction, ...opts}, plugins);
  const [position, setPosition] = useState(START);
  const isVertical = opts?.axis === "y";

  useEffect(() => {
    if (!api) return;
    const update = () => setPosition(readPosition(api));

    update();
    api.on("select", update).on("reInit", update);

    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);

  useEffect(() => {
    if (api) setApi?.(api);
  }, [api, setApi]);

  const scrollPrev = useCallback(() => api?.scrollPrev(), [api]);
  const scrollNext = useCallback(() => api?.scrollNext(), [api]);
  const scrollTo = useCallback((index: number) => api?.scrollTo(index), [api]);

  const context = useMemo<CarouselContextValue>(
    () => ({...position, api, isVertical, scrollNext, scrollPrev, scrollTo, type, viewportRef}),
    [api, isVertical, position, scrollNext, scrollPrev, scrollTo, type, viewportRef],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    const target = event.target as HTMLElement;

    // Arrow keys belong to the text when a slide has a field in it.
    if (event.defaultPrevented || target.closest("input, textarea, select, [contenteditable]")) {
      return;
    }
    const isRtl = direction === "rtl";
    const previous = isVertical ? "ArrowUp" : isRtl ? "ArrowRight" : "ArrowLeft";
    const next = isVertical ? "ArrowDown" : isRtl ? "ArrowLeft" : "ArrowRight";

    if (event.key !== previous && event.key !== next) return;
    event.preventDefault();
    if (event.key === previous) scrollPrev();
    else scrollNext();
  };

  return (
    <CarouselContext value={context}>
      <div
        aria-label={props["aria-labelledby"] ? undefined : "Slides"}
        aria-roledescription="carousel"
        className={cx("carousel", `carousel--${type}`, className)}
        data-orientation={isVertical ? "vertical" : "horizontal"}
        data-slot="carousel"
        role="region"
        onKeyDown={handleKeyDown}
        {...props}
      />
    </CarouselContext>
  );
}
CarouselRoot.displayName = "Carousel";

export type CarouselContentProps = ComponentPropsWithRef<"div">;

export function CarouselContent({className, ...props}: CarouselContentProps) {
  const {viewportRef} = useCarouselContext();

  return (
    <div className="carousel__viewport-wrapper" data-slot="carousel-viewport-wrapper">
      <div ref={viewportRef} className="carousel__viewport" data-slot="carousel-viewport">
        <div
          className={cx("carousel__content", className)}
          data-slot="carousel-content"
          {...props}
        />
      </div>
    </div>
  );
}
CarouselContent.displayName = "Carousel.Content";

export type CarouselItemProps = ComponentPropsWithRef<"div">;

export function CarouselItem({className, ...props}: CarouselItemProps) {
  return (
    <div
      aria-roledescription="slide"
      className={cx("carousel__item", className)}
      data-slot="carousel-item"
      role="group"
      {...props}
    />
  );
}
CarouselItem.displayName = "Carousel.Item";

export interface CarouselButtonProps extends Omit<ButtonProps, "children"> {
  /** Replaces the chevron. */
  icon?: ReactNode;
}

interface CarouselArrowProps extends CarouselButtonProps {
  canScroll: boolean;
  label: string;
  part: "previous" | "next";
  scroll: () => void;
}

function CarouselArrow({
  canScroll,
  className,
  icon,
  label,
  part,
  onPress,
  scroll,
  ...props
}: CarouselArrowProps) {
  const {type} = useCarouselContext();

  return (
    <Button
      isIconOnly
      aria-label={label}
      className={composeClass(className, `carousel__${part}`, `carousel__${part}--${type}`)}
      data-slot={`carousel-${part}`}
      // Not `isDisabled`: that would take the focus away on the way to the last slide.
      render={(button) => <button {...button} aria-disabled={canScroll ? undefined : "true"} />}
      size="sm"
      variant="tertiary"
      onPress={(event) => {
        onPress?.(event);
        if (canScroll) scroll();
      }}
      {...props}
    >
      {icon}
    </Button>
  );
}

export function CarouselPrevious({icon, ...props}: CarouselButtonProps) {
  const {canScrollPrev, scrollPrev} = useCarouselContext();

  return (
    <CarouselArrow
      canScroll={canScrollPrev}
      icon={icon ?? <ChevronLeftIcon />}
      label="Previous slide"
      part="previous"
      scroll={scrollPrev}
      {...props}
    />
  );
}
CarouselPrevious.displayName = "Carousel.Previous";

export function CarouselNext({icon, ...props}: CarouselButtonProps) {
  const {canScrollNext, scrollNext} = useCarouselContext();

  return (
    <CarouselArrow
      canScroll={canScrollNext}
      icon={icon ?? <ChevronRightIcon />}
      label="Next slide"
      part="next"
      scroll={scrollNext}
      {...props}
    />
  );
}
CarouselNext.displayName = "Carousel.Next";

export interface CarouselDotsProps extends Omit<ComponentPropsWithRef<"div">, "children"> {
  renderDot?: (props: {index: number; isSelected: boolean}) => ReactNode;
}

export function CarouselDots({className, renderDot, ...props}: CarouselDotsProps) {
  const {scrollSnapCount, scrollTo, selectedIndex} = useCarouselContext();

  if (scrollSnapCount < 2) return null;

  return (
    <div
      aria-label={props["aria-labelledby"] ? undefined : "Choose a slide"}
      className={cx("carousel__dots", className)}
      data-slot="carousel-dots"
      role="group"
      {...props}
    >
      {Array.from({length: scrollSnapCount}, (_, index) => {
        const isSelected = index === selectedIndex;

        return (
          <PlainButton
            key={index}
            aria-label={`Slide ${index + 1}`}
            className={renderDot ? "carousel__dot-button" : "carousel__dot"}
            data-selected={isSelected || undefined}
            data-slot="carousel-dot"
            render={(button) => (
              <button {...button} aria-current={isSelected ? "true" : undefined} />
            )}
            onPress={() => scrollTo(index)}
          >
            {renderDot?.({index, isSelected})}
          </PlainButton>
        );
      })}
    </div>
  );
}
CarouselDots.displayName = "Carousel.Dots";

export type CarouselThumbnailsProps = ComponentPropsWithRef<"div">;

export function CarouselThumbnails({className, onKeyDown, ...props}: CarouselThumbnailsProps) {
  const {type} = useCarouselContext();

  return (
    <div
      aria-label={props["aria-labelledby"] ? undefined : "Choose a slide"}
      className={cx("carousel__thumbnails", `carousel__thumbnails--${type}`, className)}
      data-slot="carousel-thumbnails"
      role="tablist"
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const tabs = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')];
        const current = tabs.indexOf(event.target as HTMLElement);
        const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const steps: Record<string, number> = {
          ArrowLeft: current + (isRtl ? 1 : -1),
          ArrowRight: current + (isRtl ? -1 : 1),
          End: tabs.length - 1,
          Home: 0,
        };
        const next = steps[event.key];

        if (event.defaultPrevented || current < 0 || next === undefined) return;
        event.preventDefault();
        const tab = tabs[(next + tabs.length) % tabs.length];

        // The slide follows the focus, as with other tabs.
        tab?.focus();
        tab?.click();
      }}
      {...props}
    />
  );
}
CarouselThumbnails.displayName = "Carousel.Thumbnails";

export interface CarouselThumbnailProps extends Omit<PlainButtonProps, "children"> {
  ref?: Ref<HTMLButtonElement>;
  /** The slide it leads to, starting at 0. */
  index: number;
  src?: string;
  /** @default "" */
  alt?: string;
  /** Instead of an image. */
  children?: ReactNode;
}

export function CarouselThumbnail({
  alt = "",
  children,
  className,
  index,
  onPress,
  src,
  ...props
}: CarouselThumbnailProps) {
  const {api, scrollTo, selectedIndex} = useCarouselContext();
  const isSelected = index === selectedIndex;

  // Keeps the current thumbnail in view when the row is wider than the carousel.
  const [button, setButton] = useState<HTMLButtonElement | null>(null);

  useEffect(() => {
    const row = button?.parentElement;

    if (!api || !isSelected || !button || !row) return;
    row.scrollTo?.({
      behavior: "smooth",
      left: button.offsetLeft - row.offsetLeft - (row.clientWidth - button.offsetWidth) / 2,
    });
  }, [api, button, isSelected]);

  return (
    <PlainButton
      ref={setButton}
      aria-label={alt || `Slide ${index + 1}`}
      className={composeClass(className, "carousel__thumbnail")}
      data-selected={isSelected || undefined}
      data-slot="carousel-thumbnail"
      excludeFromTabOrder={!isSelected}
      render={(button) => <button {...button} aria-selected={isSelected} role="tab" />}
      onPress={(event) => {
        onPress?.(event);
        scrollTo(index);
      }}
      {...props}
    >
      {children ?? <img alt="" draggable={false} src={src} />}
    </PlainButton>
  );
}
CarouselThumbnail.displayName = "Carousel.Thumbnail";
