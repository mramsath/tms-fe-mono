import React from 'react';
import useTopicSubscription from '../../hooks/useTopicSubscription';

const WebSocketTest = () => {
  const temp_messages = useTopicSubscription(
    'https://api.core.dev.tms.kainglobe.com/ws',
    '/topic/arrival'
  );
  console.log({ temp_messages });
  return <div>WebSocketTest - {temp_messages}</div>;
};

export default WebSocketTest;
