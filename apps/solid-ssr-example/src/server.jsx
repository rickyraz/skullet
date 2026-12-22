import { generateHydrationScript, renderToStream } from "@solidjs/web";
import { App } from "./App.jsx";

export const head = () => generateHydrationScript();
export const stream = () => renderToStream(() => <App />);
