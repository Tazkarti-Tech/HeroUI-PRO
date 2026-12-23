"use client";

import type {ModelSelectorModel} from "./context.ts";
import type {ComponentPropsWithRef, ReactNode} from "react";

import {useContext, useLayoutEffect, useRef, useState} from "react";
import {useLocale} from "react-aria-components";
import {mergeRefs} from "react-aria/mergeRefs";

import {cx} from "../../utils/cx.ts";

import {PopoverContext, useModelSelector} from "./context.ts";

const MAX_RATING = 5;

function Rating({label, value}: {label: string; value: number}) {
  return (
    <div className="model-selector__detail-rating">
      <span>{label}</span>
      <span className="model-selector__detail-dots">
        {Array.from({length: MAX_RATING}, (_, index) => (
          <span
            key={index}
            className="model-selector__detail-dot"
            data-filled={index < value || undefined}
          />
        ))}
      </span>
    </div>
  );
}

function DefaultBody({model}: {model: ModelSelectorModel}) {
  const {labels} = useModelSelector();
  const {locale} = useLocale();
  const {contextWindow, description, icon, intelligence, name, speed} = model;

  return (
    <>
      <div className="model-selector__detail-header">
        <div className="model-selector__detail-title">
          {icon ? <span className="model-selector__detail-icon">{icon}</span> : null}
          <span className="model-selector__detail-name">{name}</span>
        </div>
        {description ? (
          <p className="model-selector__detail-description">{description}</p>
        ) : null}
      </div>
      {intelligence || speed ? (
        <div className="model-selector__detail-ratings">
          {intelligence ? <Rating label={labels.intelligence} value={intelligence} /> : null}
          {speed ? <Rating label={labels.speed} value={speed} /> : null}
        </div>
      ) : null}
      {contextWindow ? (
        <div className="model-selector__detail-context">
          {new Intl.NumberFormat(locale, {notation: "compact"}).format(contextWindow)}{" "}
          {labels.contextWindow}
        </div>
      ) : null}
    </>
  );
}

export interface ModelSelectorDetailRenderProps {
  defaultChildren: ReactNode;
  model: ModelSelectorModel;
}

export interface ModelSelectorDetailProps extends Omit<ComponentPropsWithRef<"div">, "children"> {
  /** Returns the content for a model, or `null` for no card. */
  children?: (values: ModelSelectorDetailRenderProps) => ReactNode;
}

interface Position {
  isGliding: boolean;
  side: "end" | "none" | "start";
  top: number;
}

/** A card beside the list, about the row under the pointer or the keyboard. */
export function ModelSelectorDetail({
  children,
  className,
  onPointerEnter,
  onPointerLeave,
  ref,
  style,
  ...props
}: ModelSelectorDetailProps) {
  const {models} = useModelSelector();
  const {hide, keep, shown} = useContext(PopoverContext);
  const cardRef = useRef<HTMLDivElement>(null);
  const [lastModel, setLastModel] = useState<ModelSelectorModel>();
  const [position, setPosition] = useState<Position>({isGliding: false, side: "end", top: 0});
  const model = models.find(({id}) => id === shown?.id);

  // The card keeps its content while it fades out.
  if (model && model !== lastModel) setLastModel(model);
  const current = model ?? lastModel;
  const hasDetails =
    !!current &&
    !!(
      current.description ||
      current.intelligence ||
      current.speed ||
      current.contextWindow
    );
  const defaultChildren = hasDetails ? <DefaultBody model={current} /> : null;
  const content =
    current && children ? children({defaultChildren, model: current}) : defaultChildren;
  const isVisible = !!model && content != null && content !== false;
  const wasVisible = useRef(false);

  useLayoutEffect(() => {
    const card = cardRef.current;
    const popover = card?.parentElement;

    if (!isVisible || !shown || !card || !popover?.getBoundingClientRect) {
      wasVisible.current = false;

      return;
    }
    const box = popover.getBoundingClientRect();
    const row = shown.element.getBoundingClientRect();
    const styles = getComputedStyle(card);
    // How far the styles lift the card above the row, and the space it keeps from the window.
    const lift = parseFloat(styles.top) || 0;
    const edge = parseFloat(styles.scrollMarginTop) || 0;
    const need = card.offsetWidth + (parseFloat(styles.marginInlineStart) || 0) + edge;
    const rightRoom = innerWidth - box.right;
    const [endRoom, startRoom] =
      styles.direction === "rtl" ? [box.left, rightRoom] : [rightRoom, box.left];
    // The popover is drawn smaller while it opens.
    const scale = box.width / popover.offsetWidth || 1;
    const highest = edge - box.top - lift;
    const lowest = innerHeight - edge - card.offsetHeight - box.top - lift;

    setPosition({
      isGliding: wasVisible.current,
      side: endRoom >= need ? "end" : startRoom >= need ? "start" : "none",
      top: Math.max(highest, Math.min(lowest, (row.top - box.top) / scale)),
    });
    wasVisible.current = true;
  }, [isVisible, shown]);

  return (
    <div
      ref={mergeRefs(cardRef, ref)}
      // Every row already has the same facts as its description.
      aria-hidden="true"
      className={cx("model-selector__detail", className)}
      data-glide={position.isGliding || undefined}
      data-side={position.side}
      data-slot="model-selector-detail"
      data-visible={(isVisible && position.side !== "none") || undefined}
      style={{translate: `0 ${position.top}px`, ...style}}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        keep();
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        hide();
      }}
      {...props}
    >
      <div key={current?.id} className="model-selector__detail-body">
        {content}
      </div>
    </div>
  );
}
ModelSelectorDetail.displayName = "ModelSelector.Detail";
