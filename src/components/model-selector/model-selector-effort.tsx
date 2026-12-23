"use client";

import type {SliderRootProps} from "@heroui/react";
import type {CSSProperties, ReactNode} from "react";

import {Slider} from "@heroui/react";
import {useContext, useId, useLayoutEffect, useRef} from "react";
import {SliderTrack} from "react-aria-components";

import {composeClass} from "../../utils/cx.ts";
import {InfoIcon} from "../../utils/icons.tsx";

import {PopoverContext, useModelSelector} from "./context.ts";

/** Always the same numbers for the same place, so that server and browser agree. */
const noise = (seed: number) => {
  const value = Math.sin(seed * 127.1) * 43758.5453;

  return value - Math.floor(value);
};

const spark = (index: number, layer: "inner" | "outer") => {
  const seed = index + (layer === "inner" ? 1 : 101);

  return {
    isStar: index % 4 === 0,
    style: {
      "--spark-delay": `${(-noise(seed * 3) * 5).toFixed(2)}s`,
      "--spark-duration": `${(3 + noise(seed * 5) * 3).toFixed(2)}s`,
      "--spark-x": `${(noise(seed) * 100).toFixed(1)}%`,
      "--spark-y": noise(seed * 7).toFixed(2),
    } as CSSProperties,
  };
};

const INNER = Array.from({length: 12}, (_, index) => spark(index, "inner"));
const OUTER = Array.from({length: 14}, (_, index) => spark(index, "outer"));

function Sparks({layer}: {layer: "inner" | "outer"}) {
  return (
    <span className="model-selector__effort-sparks" data-layer={layer}>
      {(layer === "inner" ? INNER : OUTER).map(({isStar, style}, index) => (
        <span
          key={index}
          className="model-selector__effort-spark"
          data-side={layer === "outer" ? (index % 2 ? "below" : "above") : undefined}
          data-star={isStar || undefined}
          style={style}
        />
      ))}
    </span>
  );
}

/** What a screen reader says for a level. */
const readingOf = (label: string, description: string | undefined) => {
  if (!description) return label;

  return description.toLowerCase().includes(label.toLowerCase())
    ? description
    : `${label}, ${description}`;
};

export interface ModelSelectorEffortProps extends Omit<
  SliderRootProps,
  | "children"
  | "defaultValue"
  | "formatOptions"
  | "maxValue"
  | "minValue"
  | "onChange"
  | "onChangeEnd"
  | "orientation"
  | "step"
  | "value"
> {
  /** Used in place of "Faster" and "Smarter". `null` removes them. */
  children?: ReactNode;
  /** The particles around the track on `ultra` levels. @default true */
  showOuterSparks?: boolean;
}

/** Steps through the levels of the selected model. */
export function ModelSelectorEffort({
  children,
  className,
  showOuterSparks = true,
  ...props
}: ModelSelectorEffortProps) {
  const {effort, isDisabled, labels, model, pickEffort} = useModelSelector();
  const {hide} = useContext(PopoverContext);
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const levels = model?.efforts ?? [];
  const index = Math.max(
    0,
    levels.findIndex((level) => level.id === effort?.id),
  );
  const reading = effort ? readingOf(effort.label, effort.description) : "";
  const hasEnds = children !== null;

  // React Aria only knows numbers here, and "2" says nothing about a level.
  useLayoutEffect(() => {
    inputRef.current?.setAttribute?.("aria-valuetext", reading);
  });

  if (levels.length < 2 || !effort) return null;

  return (
    <Slider
      aria-describedby={hasEnds ? `${id}-ends` : undefined}
      aria-labelledby={`${id}-label`}
      className={composeClass(className, "model-selector__effort")}
      data-effort={effort.id}
      data-slot="model-selector-effort"
      data-tone={effort.tone}
      isDisabled={isDisabled}
      maxValue={levels.length - 1}
      minValue={0}
      step={1}
      style={{"--model-selector-effort-value": index / (levels.length - 1)} as CSSProperties}
      value={index}
      onChange={(value) => {
        const level = levels[Array.isArray(value) ? value[0]! : value];

        if (level && level.id !== effort.id) pickEffort(level.id);
      }}
      {...props}
    >
      <div className="model-selector__effort-header" onPointerEnter={() => hide()}>
        <span className="model-selector__effort-label" id={`${id}-label`}>
          {labels.effort}
        </span>
        <span aria-hidden="true" className="model-selector__effort-value">
          {effort.label}
        </span>
      </div>
      <div className="model-selector__effort-body">
        <div className="model-selector__effort-track">
          {effort.tone === "ultra" ? <span className="model-selector__effort-glow" /> : null}
          <span className="model-selector__effort-fill">
            {effort.tone ? <span className="model-selector__effort-sheen" /> : null}
            {effort.tone === "ultra" ? <Sparks layer="inner" /> : null}
          </span>
          {effort.tone === "ultra" && showOuterSparks ? <Sparks layer="outer" /> : null}
          <SliderTrack className="model-selector__effort-rail">
            <span aria-hidden="true" className="model-selector__effort-ticks">
              {levels.map((level, i) => (
                <span
                  key={level.id}
                  className="slider__step"
                  data-filled={i <= index || undefined}
                  style={{insetInlineStart: `${(i / (levels.length - 1)) * 100}%`}}
                />
              ))}
            </span>
            <Slider.Thumb
              aria-describedby={hasEnds ? `${id}-ends` : undefined}
              aria-labelledby={`${id}-label`}
              className="model-selector__effort-thumb"
              inputRef={inputRef}
            />
          </SliderTrack>
        </div>
        {hasEnds ? (
          <div className="model-selector__effort-ends" id={`${id}-ends`}>
            {children ?? (
              <>
                <span>{labels.faster}</span> <span>{labels.smarter}</span>
              </>
            )}
          </div>
        ) : null}
      </div>
      <div
        aria-hidden="true"
        className="model-selector__effort-hint"
        data-empty={!effort.description || undefined}
      >
        <div className="model-selector__effort-hint-content">
          <div className="model-selector__effort-hint-body">
            <InfoIcon className="model-selector__effort-hint-icon" />
            <span className="model-selector__effort-hint-stack">
              {levels.map(({description, id: levelId}) =>
                description ? (
                  <span
                    key={levelId}
                    className="model-selector__effort-hint-text"
                    data-active={levelId === effort.id || undefined}
                  >
                    {description}
                  </span>
                ) : null,
              )}
            </span>
          </div>
        </div>
      </div>
    </Slider>
  );
}
ModelSelectorEffort.displayName = "ModelSelector.Effort";
