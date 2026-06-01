import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const SERVER_URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:4000';

export function useSocket(roomId) {
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SERVER_URL, { transports: ['websocket'] });
    socketRef.current = socket;

    if (roomId) {
      socket.emit('join:room', roomId);
    }

    return () => {
      socket.disconnect();
    };
  }, [roomId]);

  return socketRef;
}
