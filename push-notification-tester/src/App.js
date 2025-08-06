import React, { useState, useEffect } from 'react';
import './App.css';
import {
  isNotificationSupported,
  requestNotificationPermission,
  registerServiceWorker,
  subscribeToPush,
  getExistingSubscription,
  unsubscribeFromPush,
  sendTestNotification,
  simulateServerPush,
  getNotificationStatus,
  formatSubscriptionForServer,
  generateVAPIDKeys
} from './utils/notificationUtils';

function App() {
  const [notificationStatus, setNotificationStatus] = useState('default');
  const [serviceWorkerRegistration, setServiceWorkerRegistration] = useState(null);
  const [pushSubscription, setPushSubscription] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [vapidKeys] = useState(generateVAPIDKeys());
  
  // Form states for custom notifications
  const [notificationForm, setNotificationForm] = useState({
    title: 'Test Notification',
    body: 'This is a test push notification from your React app!',
    icon: '/logo192.png',
    tag: 'test-notification'
  });

  // Add log entry
  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { message, type, timestamp }]);
  };

  // Initialize on component mount
  useEffect(() => {
    initializeNotifications();
  }, []);

  const initializeNotifications = async () => {
    try {
      addLog('Initializing notification system...');
      
      // Check support
      if (!isNotificationSupported()) {
        addLog('Push notifications are not supported in this browser', 'error');
        return;
      }
      
      // Get current permission status
      const status = getNotificationStatus();
      setNotificationStatus(status);
      addLog(`Current notification permission: ${status}`);
      
      // Register service worker
      const registration = await registerServiceWorker();
      setServiceWorkerRegistration(registration);
      addLog('Service worker registered successfully');
      
      // Check for existing subscription
      const existingSubscription = await getExistingSubscription(registration);
      if (existingSubscription) {
        setPushSubscription(existingSubscription);
        addLog('Found existing push subscription');
      }
      
    } catch (error) {
      addLog(`Initialization error: ${error.message}`, 'error');
    }
  };

  const handleRequestPermission = async () => {
    setIsLoading(true);
    try {
      const permission = await requestNotificationPermission();
      setNotificationStatus(permission);
      addLog(`Permission ${permission === 'granted' ? 'granted' : 'denied'}`);
      
      if (permission === 'granted') {
        addLog('You can now subscribe to push notifications');
      }
    } catch (error) {
      addLog(`Permission request failed: ${error.message}`, 'error');
    }
    setIsLoading(false);
  };

  const handleSubscribe = async () => {
    if (!serviceWorkerRegistration) {
      addLog('Service worker not registered', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const subscription = await subscribeToPush(serviceWorkerRegistration, vapidKeys.publicKey);
      setPushSubscription(subscription);
      addLog('Successfully subscribed to push notifications');
      
      // Log subscription details for server integration
      const formattedSub = formatSubscriptionForServer(subscription);
      addLog('Subscription details (send this to your server):');
      addLog(JSON.stringify(formattedSub, null, 2), 'code');
      
    } catch (error) {
      addLog(`Subscription failed: ${error.message}`, 'error');
    }
    setIsLoading(false);
  };

  const handleUnsubscribe = async () => {
    if (!pushSubscription) {
      addLog('No active subscription found', 'error');
      return;
    }

    setIsLoading(true);
    try {
      await unsubscribeFromPush(pushSubscription);
      setPushSubscription(null);
      addLog('Successfully unsubscribed from push notifications');
    } catch (error) {
      addLog(`Unsubscribe failed: ${error.message}`, 'error');
    }
    setIsLoading(false);
  };

  const handleSendTestNotification = async () => {
    if (!pushSubscription) {
      addLog('No active subscription. Please subscribe first.', 'error');
      return;
    }

    setIsLoading(true);
    try {
      await sendTestNotification(pushSubscription, notificationForm);
      addLog('Test notification sent successfully');
    } catch (error) {
      addLog(`Failed to send notification: ${error.message}`, 'error');
    }
    setIsLoading(false);
  };

  const handleSimulateServerPush = async () => {
    if (!pushSubscription) {
      addLog('No active subscription. Please subscribe first.', 'error');
      return;
    }

    setIsLoading(true);
    try {
      await simulateServerPush(pushSubscription, notificationForm);
      addLog('Server push simulation completed');
    } catch (error) {
      addLog(`Server push simulation failed: ${error.message}`, 'error');
    }
    setIsLoading(false);
  };

  const handleFormChange = (field, value) => {
    setNotificationForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const clearLogs = () => {
    setLogs([]);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'granted': return '#4CAF50';
      case 'denied': return '#f44336';
      case 'not-supported': return '#9E9E9E';
      default: return '#FF9800';
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>🔔 Push Notification Tester</h1>
        <p>Test your in-app push notification APIs</p>
      </header>

      <main className="App-main">
        {/* Status Section */}
        <section className="status-section">
          <h2>Status</h2>
          <div className="status-grid">
            <div className="status-item">
              <span className="status-label">Browser Support:</span>
              <span className={`status-value ${isNotificationSupported() ? 'supported' : 'not-supported'}`}>
                {isNotificationSupported() ? '✅ Supported' : '❌ Not Supported'}
              </span>
            </div>
            <div className="status-item">
              <span className="status-label">Permission:</span>
              <span className="status-value" style={{ color: getStatusColor(notificationStatus) }}>
                {notificationStatus}
              </span>
            </div>
            <div className="status-item">
              <span className="status-label">Service Worker:</span>
              <span className={`status-value ${serviceWorkerRegistration ? 'registered' : 'not-registered'}`}>
                {serviceWorkerRegistration ? '✅ Registered' : '❌ Not Registered'}
              </span>
            </div>
            <div className="status-item">
              <span className="status-label">Push Subscription:</span>
              <span className={`status-value ${pushSubscription ? 'subscribed' : 'not-subscribed'}`}>
                {pushSubscription ? '✅ Subscribed' : '❌ Not Subscribed'}
              </span>
            </div>
          </div>
        </section>

        {/* Controls Section */}
        <section className="controls-section">
          <h2>Controls</h2>
          <div className="button-grid">
            <button 
              onClick={handleRequestPermission}
              disabled={isLoading || notificationStatus === 'granted'}
              className="btn btn-primary"
            >
              {isLoading ? 'Requesting...' : 'Request Permission'}
            </button>
            
            <button 
              onClick={handleSubscribe}
              disabled={isLoading || !serviceWorkerRegistration || notificationStatus !== 'granted' || pushSubscription}
              className="btn btn-success"
            >
              {isLoading ? 'Subscribing...' : 'Subscribe to Push'}
            </button>
            
            <button 
              onClick={handleUnsubscribe}
              disabled={isLoading || !pushSubscription}
              className="btn btn-danger"
            >
              {isLoading ? 'Unsubscribing...' : 'Unsubscribe'}
            </button>
            
            <button 
              onClick={initializeNotifications}
              disabled={isLoading}
              className="btn btn-secondary"
            >
              {isLoading ? 'Reinitializing...' : 'Reinitialize'}
            </button>
          </div>
        </section>

        {/* Notification Form Section */}
        <section className="form-section">
          <h2>Send Test Notification</h2>
          <div className="notification-form">
            <div className="form-group">
              <label htmlFor="title">Title:</label>
              <input
                type="text"
                id="title"
                value={notificationForm.title}
                onChange={(e) => handleFormChange('title', e.target.value)}
                placeholder="Notification title"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="body">Body:</label>
              <textarea
                id="body"
                value={notificationForm.body}
                onChange={(e) => handleFormChange('body', e.target.value)}
                placeholder="Notification body text"
                rows="3"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="icon">Icon URL:</label>
              <input
                type="text"
                id="icon"
                value={notificationForm.icon}
                onChange={(e) => handleFormChange('icon', e.target.value)}
                placeholder="/logo192.png"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="tag">Tag:</label>
              <input
                type="text"
                id="tag"
                value={notificationForm.tag}
                onChange={(e) => handleFormChange('tag', e.target.value)}
                placeholder="notification-tag"
              />
            </div>
            
            <div className="form-buttons">
              <button 
                onClick={handleSendTestNotification}
                disabled={isLoading || !pushSubscription}
                className="btn btn-primary"
              >
                {isLoading ? 'Sending...' : 'Send Local Notification'}
              </button>
              
              <button 
                onClick={handleSimulateServerPush}
                disabled={isLoading || !pushSubscription}
                className="btn btn-info"
              >
                {isLoading ? 'Simulating...' : 'Simulate Server Push'}
              </button>
            </div>
          </div>
        </section>

        {/* VAPID Keys Section */}
        <section className="vapid-section">
          <h2>VAPID Keys (Demo)</h2>
          <p className="vapid-note">
            ⚠️ These are demo keys. In production, generate your own VAPID keys on the server.
          </p>
          <div className="vapid-keys">
            <div className="vapid-key">
              <strong>Public Key:</strong>
              <code>{vapidKeys.publicKey}</code>
            </div>
          </div>
        </section>

        {/* Logs Section */}
        <section className="logs-section">
          <div className="logs-header">
            <h2>Activity Log</h2>
            <button onClick={clearLogs} className="btn btn-small btn-secondary">
              Clear Logs
            </button>
          </div>
          <div className="logs-container">
            {logs.length === 0 ? (
              <p className="no-logs">No activity yet...</p>
            ) : (
              logs.map((log, index) => (
                <div key={index} className={`log-entry log-${log.type}`}>
                  <span className="log-timestamp">[{log.timestamp}]</span>
                  <span className="log-message">{log.message}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
