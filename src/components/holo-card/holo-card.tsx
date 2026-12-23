"use client";

import type {ComponentPropsWithRef, CSSProperties, ReactNode} from "react";
import type {HoloCardSpring} from "./use-tilt.ts";

import {createContext, useContext, useRef} from "react";
import {mergeRefs} from "react-aria/mergeRefs";

import {cx} from "../../utils/cx.ts";
import {useMediaQuery} from "../../utils/use-media-query.ts";
import {useTilt} from "./use-tilt.ts";

export type {HoloCardSpring} from "./use-tilt.ts";

const HoloCardContext = createContext({isActive: true});

export interface HoloCardRootProps extends ComponentPropsWithRef<"div"> {
  /** Any CSS background for the card. */
  gradient?: string;
  /** An image for the texture. */
  patternSrc?: string;
  /** The `background-size` of the texture. */
  patternSize?: string;
  /** Keeps the card a plain image until a mouse is over it. Use this in grids. @default false */
  activateOnHover?: boolean;
  /** Whether fingers tilt the card, which then takes over sideways swipes. @default true */
  tiltOnTouch?: boolean;
  /** @default true */
  isInteractive?: boolean;
  /** @default false */
  isDisabled?: boolean;
  /** The angle at the edge, in degrees. @default 14.29 */
  maxTilt?: number;
  /** @default 1.05 */
  hoverScale?: number;
  /** How strong the light is, from 0 to 1. @default 1 */
  shineOpacity?: number;
  /** How the card follows the pointer. */
  spring?: HoloCardSpring;
  /** How the card goes back to rest. */
  settleSpring?: HoloCardSpring;
  /** How far the content drifts against the tilt, in pixels. @default 10 */
  parallaxStrength?: number;
}

export function HoloCardRoot({
  activateOnHover = false,
  className,
  gradient,
  hoverScale = 1.05,
  isDisabled = false,
  isInteractive = true,
  maxTilt = 14.29,
  onPointerCancel,
  onPointerEnter,
  onPointerLeave,
  onPointerMove,
  parallaxStrength = 10,
  patternSize,
  patternSrc,
  ref,
  settleSpring,
  shineOpacity,
  spring,
  style,
  tiltOnTouch: tiltOnTouchProp = true,
  ...props
}: HoloCardRootProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const prefersLessMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isEnabled = isInteractive && !isDisabled && !prefersLessMotion;
  // The browser decides what a touch does as it lands, before a sleeping card could wake up.
  const tiltOnTouch = isEnabled && tiltOnTouchProp && !activateOnHover;
  const {follow, isActive, settle} = useTilt(rootRef, {
    activateOnHover,
    hoverScale,
    isEnabled,
    maxTilt,
    parallaxStrength,
    settleSpring,
    spring,
    tiltOnTouch,
  });

  const variables = {
    "--holo-card-gradient": gradient,
    "--holo-card-pattern": patternSrc && `url("${patternSrc}")`,
    "--holo-card-pattern-size": patternSize,
    "--holo-card-shine-opacity": shineOpacity,
  };

  return (
    <HoloCardContext value={{isActive}}>
      <div
        ref={mergeRefs(ref, rootRef)}
        className={cx("holo-card", className)}
        data-active={isActive}
        data-slot="holo-card"
        data-tilt-on-touch={tiltOnTouch || undefined}
        style={{...(variables as CSSProperties), ...style}}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          settle();
        }}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          follow(event);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          settle();
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          follow(event);
        }}
        {...props}
      />
    </HoloCardContext>
  );
}
HoloCardRoot.displayName = "HoloCard";

type DivProps = ComponentPropsWithRef<"div">;

export type HoloCardRotatorProps = DivProps;

export function HoloCardRotator({className, ...props}: HoloCardRotatorProps) {
  return (
    <div className={cx("holo-card__rotator", className)} data-slot="holo-card-rotator" {...props} />
  );
}
HoloCardRotator.displayName = "HoloCard.Rotator";

export type HoloCardFrameProps = DivProps;

export function HoloCardFrame({className, ...props}: HoloCardFrameProps) {
  return (
    <div className={cx("holo-card__frame", className)} data-slot="holo-card-frame" {...props} />
  );
}
HoloCardFrame.displayName = "HoloCard.Frame";

export type HoloCardSurfaceProps = DivProps;

export function HoloCardSurface({className, ...props}: HoloCardSurfaceProps) {
  return (
    <div className={cx("holo-card__surface", className)} data-slot="holo-card-surface" {...props} />
  );
}
HoloCardSurface.displayName = "HoloCard.Surface";

export interface HoloCardImageProps extends ComponentPropsWithRef<"img"> {
  /** Empty when the picture is only decoration. */
  alt: string;
}

export function HoloCardImage({alt, className, draggable = false, ...props}: HoloCardImageProps) {
  return (
    <img
      alt={alt}
      className={cx("holo-card__image", className)}
      data-slot="holo-card-image"
      draggable={draggable}
      {...props}
    />
  );
}
HoloCardImage.displayName = "HoloCard.Image";

export type HoloCardInsetProps = DivProps;

export function HoloCardInset({className, ...props}: HoloCardInsetProps) {
  return (
    <div
      aria-hidden
      className={cx("holo-card__inset", className)}
      data-slot="holo-card-inset"
      {...props}
    />
  );
}
HoloCardInset.displayName = "HoloCard.Inset";

export type HoloCardPatternProps = DivProps;

export function HoloCardPattern({className, ...props}: HoloCardPatternProps) {
  return (
    <div
      aria-hidden
      className={cx("holo-card__pattern", className)}
      data-slot="holo-card-pattern"
      {...props}
    />
  );
}
HoloCardPattern.displayName = "HoloCard.Pattern";

export interface HoloCardContentProps extends DivProps {
  /** Whether the layer drifts against the tilt. @default true */
  parallax?: boolean;
}

export function HoloCardContent({className, parallax = true, ...props}: HoloCardContentProps) {
  return (
    <div
      className={cx("holo-card__content", className)}
      data-parallax={parallax || undefined}
      data-slot="holo-card-content"
      {...props}
    />
  );
}
HoloCardContent.displayName = "HoloCard.Content";

export interface HoloCardShineProps extends DivProps {
  /** Replaces the texture that the light brings out. */
  children?: ReactNode;
}

export function HoloCardShine({children, className, ...props}: HoloCardShineProps) {
  const {isActive} = useContext(HoloCardContext);

  // A resting card has no light, and a grid of them should not cost any layers.
  if (!isActive) return null;

  return (
    <div
      aria-hidden
      className={cx("holo-card__shine", className)}
      data-slot="holo-card-shine"
      {...props}
    >
      {children ?? <HoloCardShinePattern />}
    </div>
  );
}
HoloCardShine.displayName = "HoloCard.Shine";

export type HoloCardShinePatternProps = DivProps;

export function HoloCardShinePattern({className, ...props}: HoloCardShinePatternProps) {
  return (
    <div
      aria-hidden
      className={cx("holo-card__shine-pattern", className)}
      data-slot="holo-card-shine-pattern"
      {...props}
    />
  );
}
HoloCardShinePattern.displayName = "HoloCard.ShinePattern";
