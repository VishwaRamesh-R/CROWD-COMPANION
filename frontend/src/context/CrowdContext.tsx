import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { Zone, QueueEntry, Alert } from '../types';

interface CrowdContextValue {
  zones: Zone[];
  queues: QueueEntry[];
  alerts: Alert[];
  connected: boolean;
  socket: Socket | null;
}

const CrowdContext = createContext<CrowdContextValue>({
  zones: [], queues: [], alerts: [], connected: false, socket: null,
});

export function CrowdProvider({ children }: { children: ReactNode }) {
  const [zones, setZones] = useState<Zone[]>([]);
  const [queues, setQueues] = useState<QueueEntry[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const socket = io(BACKEND_URL, { transports: ['polling', 'websocket'] });
    socketRef.current = socket;

    socket.on('connect',    () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('crowd:update', (data: Zone[])       => setZones(data));
    socket.on('queue:update', (data: QueueEntry[]) => setQueues(data));
    socket.on('alerts:init',  (data: Alert[])      => setAlerts(data));
    socket.on('alert:new',    (a: Alert)            => setAlerts(prev => [a, ...prev].slice(0, 30)));

    return () => { socket.disconnect(); };
  }, []);

  return (
    <CrowdContext.Provider value={{ zones, queues, alerts, connected, socket: socketRef.current }}>
      {children}
    </CrowdContext.Provider>
  );
}

export const useCrowd = () => useContext(CrowdContext);
