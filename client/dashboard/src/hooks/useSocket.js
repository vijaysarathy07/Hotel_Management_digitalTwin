import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const SERVER_URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:4000';

export function useSocket() {
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SERVER_URL, { transports: ['websocket'] });
    socketRef.current = socket;
    socket.emit('join:dashboard');
    return () => socket.disconnect();
  }, []);

  return socketRef;
}
