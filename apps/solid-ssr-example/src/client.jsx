import { hydrate } from "@solidjs/web";
import { App } from "./App.jsx";

hydrate(() => <App />, document.getElementById("app"));
