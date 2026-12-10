import { useState } from "react";
import Videollamada from "./Videollamada";

export default function App() {
  const [inCall, setInCall] = useState(false);
  const [userId, setUserId] = useState("usuario-1");
  const [callId, setCallId] = useState("sala-prueba");

  if (inCall) {
    return (
      <main className="video-page">
        <Videollamada
          userId={userId}
          callId={callId}
          onSalir={() => setInCall(false)}
        />
      </main>
    );
  }

  return (
    <main className="join-page">
      <section className="join-card">
        <h1>Videollamada</h1>
        <label>
          Usuario
          <input value={userId} onChange={(event) => setUserId(event.target.value)} />
        </label>
        <label>
          Sala
          <input value={callId} onChange={(event) => setCallId(event.target.value)} />
        </label>
        <button type="button" onClick={() => setInCall(true)} disabled={!userId || !callId}>
          Unirse
        </button>
      </section>
    </main>
  );
}
