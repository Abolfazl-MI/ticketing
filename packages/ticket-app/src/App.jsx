// App.jsx
import { useState } from "react";
import { getUser, getToken } from "./lib/auth";
import AuthPage from "./pages/AuthPage";
import AppPage from "./pages/AppPage";
import { SocketProvider } from "./context/SocketContext";

export default function App() {
  const [user, setUser] = useState(() => getUser());
  const [token, setToken] = useState(() => getToken());

  function onAuth() {
    setUser(getUser());
    setToken(getToken());
  }

  function onLogout() {
    setUser(null);
    setToken(null);
  }

  if (!user) return <AuthPage onAuth={onAuth} />;

  return (
    // Wrap only the authenticated part with SocketProvider
    <SocketProvider token={token} user={user}>
      <AppPage user={user} onLogout={onLogout} />
    </SocketProvider>
  );
}
