import { useEffect, useState } from "react";
import {
  Call,
  CallingState,
  CallControls,
  SpeakerLayout,
  StreamCall,
  StreamTheme,
  StreamVideo,
  StreamVideoClient,
} from "@stream-io/video-react-sdk";
import "@stream-io/video-react-sdk/dist/css/styles.css";

const apiKey = import.meta.env.VITE_STREAM_API_KEY;

type Props = { userId: string; callId: string; onSalir: () => void };

export default function Videollamada({ userId, callId, onSalir }: Props) {
  const [client, setClient] = useState<StreamVideoClient>();
  const [call, setCall] = useState<Call>();
  const [error, setError] = useState("");

  useEffect(() => {
    if (!apiKey) {
      setError("Falta configurar VITE_STREAM_API_KEY.");
      return;
    }

    let disposed = false;
    const c = StreamVideoClient.getOrCreateInstance({
      apiKey,
      user: { id: userId },
      tokenProvider: async () => {
        const res = await fetch(`/api/token?userId=${encodeURIComponent(userId)}`);
        if (!res.ok) {
          throw new Error("No se pudo obtener el token de Stream.");
        }
        const data = (await res.json()) as { token: string };
        return data.token;
      },
    });
    const myCall = c.call("default", callId);

    myCall.join({ create: true }).catch((joinError: unknown) => {
      if (!disposed) {
        setError(joinError instanceof Error ? joinError.message : "No se pudo iniciar la llamada.");
      }
    });

    setClient(c);
    setCall(myCall);

    return () => {
      disposed = true;
      const salir =
        myCall.state.callingState === CallingState.LEFT
          ? Promise.resolve()
          : myCall.leave();
      salir.then(() => c.disconnectUser()).catch(console.error);
      setClient(undefined);
      setCall(undefined);
    };
  }, [userId, callId]);

  if (error) return <p className="call-status call-error">{error}</p>;
  if (!client || !call) return <p className="call-status">Conectando...</p>;

  return (
    <StreamVideo client={client}>
      <StreamCall call={call}>
        <StreamTheme>
          <SpeakerLayout participantsBarPosition="right" />
          <CallControls onLeave={onSalir} />
        </StreamTheme>
      </StreamCall>
    </StreamVideo>
  );
}
