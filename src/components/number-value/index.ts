import {NumberValuePrefix, NumberValueRoot, NumberValueSuffix} from "./number-value.tsx";

export * from "./number-value.tsx";

// Put together outside the client files, so that the parts also work in server components.
export const NumberValue = Object.assign(NumberValueRoot, {
  Prefix: NumberValuePrefix,
  Root: NumberValueRoot,
  Suffix: NumberValueSuffix,
});
