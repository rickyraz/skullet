import {
  createComponent,
  createContext,
  createEffect,
  useContext,
  type Element as SolidElement,
} from "solid-js";
import {
  inlineScriptTag,
  setDebug,
  skulletCSS,
  type RevealMode,
  type SkulletMode,
  type SkulletText,
  type SkulletTheme,
} from "../lib";
import { element } from "./element";

export type SkulletConfig = {
  /** Set on the inline script and stylesheets skullet renders, for a Content Security Policy. */
  nonce?: string;
  theme?: SkulletTheme;
  mode?: SkulletMode;
  /** Set to `false` to store no shapes and draw from none, for everything inside. */
  remember?: boolean;
  /** Where text bars run: from `top` (ascender, cap-height, x-height) down to `bottom` (baseline, descender). */
  text?: SkulletText;
  /** How content replaces its skeleton: `smart` (the default), `together`, `sequence`, `sweep`, or a `RevealSpec` of your own. */
  reveal?: RevealMode;
  /** Outlines every reveal with where its skeleton came from and whether anything moved. */
  debug?: boolean;
};

export const SkulletContext = createContext<SkulletConfig | null>(null);

// Providers, one per server render, whose full inline script has gone out
const booted = new WeakSet<SkulletConfig>();

/** The inline script for a server-rendered skeleton: a stub after a provider's first. `discardable` when Solid can drop it before it's sent. */
export function scriptFor(config: SkulletConfig | null, discardable: boolean) {
  const stub = !!config && booted.has(config);
  if (config && !discardable) booted.add(config);
  return inlineScriptTag(config?.nonce, stub);
}

/** Settings for every skullet component inside — per request on the server, as a nonce must be. */
export function SkulletProvider(
  props: SkulletConfig & { children?: SolidElement },
): SolidElement {
  const outer = useContext(SkulletContext);
  const nonce = () => props.nonce ?? outer?.nonce;
  createEffect(
    () => props.debug,
    (debug) => {
      if (debug !== undefined) setDebug(debug);
    },
  );

  return [
    element("style", {
      get nonce() {
        return nonce();
      },
      get textContent() {
        return skulletCSS(props).replaceAll("</", "<\\/");
      },
    }),
    createComponent(SkulletContext, {
      // Over the props object itself, so components inside read every change
      value: Object.create(props, { nonce: { get: nonce } }) as SkulletConfig,
      get children() {
        return props.children;
      },
    }),
  ];
}
