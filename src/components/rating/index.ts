import {RatingItem, RatingRoot} from "./rating.tsx";

export * from "./rating.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const Rating = Object.assign(RatingRoot, {
  Item: RatingItem,
  Root: RatingRoot,
});
