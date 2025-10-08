import React from 'react';

function WalletConnection({ isConnected, account, onConnect, onDisconnect }) {
  return (
    <div className="card">
      <h2>Wallet Connection</h2>
      {!isConnected ? (
        <div>
          <p>Connect your wallet to interact with the insurance contracts</p>
          <button className="button" onClick={onConnect}>
            Connect MetaMask
          </button>
        </div>
      ) : (
        <div>
          <p><strong>Connected Account:</strong></p>
          <p style={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
            {account}
          </p>
          <button className="button" onClick={onDisconnect}>
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}

export default WalletConnection;