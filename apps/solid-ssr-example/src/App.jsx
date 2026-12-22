import { affects, createMemo, refresh } from "solid-js";
import { Skeleton, SkulletProvider } from "skullet/solid";

const LOCHIE = { name: "Lochie Axon", role: "Design engineer" };
const ADA = { name: "Ada Lovelace", role: "Mathematician" };

const getUser = (user, delay) =>
  new Promise((resolve) => setTimeout(() => resolve(user), delay));

const Card = (props) => (
  <div class="card">
    <div class="avatar" />
    <div>
      <div class="name">{props.user.name}</div>
      <div class="role">{props.user.role}</div>
    </div>
  </div>
);

export function App() {
  // Streamed in behind its skeleton
  const user = createMemo(() => getUser(LOCHIE, 1500));
  const reload = () => {
    affects(user);
    refresh(user);
  };

  return (
    <SkulletProvider>
      <div class="container">
        <Skeleton id="ready" data={ADA}>
          {(user) => <Card user={user()} />}
        </Skeleton>
        <Skeleton id="user" data={user()} sample={ADA}>
          {(user) => <Card user={user()} />}
        </Skeleton>
        <button onClick={reload}>Reload</button>
      </div>
    </SkulletProvider>
  );
}
