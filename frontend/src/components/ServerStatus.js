// components/ServerStatus.js
import React from 'react';

const ServerStatus = ({ serverOnline, loading }) => {
  if (loading) {
    return (
      <div className="server-status loading">
        Checking server status...
      </div>
    );
  }

  return (
    <div className={`server-status ${serverOnline ? 'online' : 'offline'}`}>
      <span className="status-indicator"></span>
      Server: {serverOnline ? 'Online' : 'Offline'}
    </div>
  );
};

export default ServerStatus;