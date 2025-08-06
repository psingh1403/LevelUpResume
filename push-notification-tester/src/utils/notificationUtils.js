// Utility functions for push notifications

// Check if browser supports notifications
export const isNotificationSupported = () => {
  return 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
};

// Request notification permission
export const requestNotificationPermission = async () => {
  if (!isNotificationSupported()) {
    throw new Error('Notifications are not supported in this browser');
  }

  const permission = await Notification.requestPermission();
  return permission;
};

// Register service worker
export const registerServiceWorker = async () => {
  if (!('serviceWorker' in navigator)) {
    throw new Error('Service workers are not supported');
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js');
    console.log('Service Worker registered successfully:', registration);
    return registration;
  } catch (error) {
    console.error('Service Worker registration failed:', error);
    throw error;
  }
};

// Generate VAPID keys (for demo purposes - in production, these should be generated server-side)
export const generateVAPIDKeys = () => {
  // Note: In a real application, VAPID keys should be generated on the server
  // This is just for demonstration purposes
  return {
    publicKey: 'BEl62iUYgUivxIkv69yViEuiBIa40HI0DLLuxN4O6lOkBKtpHrtfn7v7k1Kh4NuWvKdNE7mTQvxfz3jMB3Hl5Ik',
    privateKey: 'this-is-a-demo-private-key-replace-with-real-one'
  };
};

// Convert VAPID key from base64 to Uint8Array
const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

// Subscribe to push notifications
export const subscribeToPush = async (registration, vapidPublicKey) => {
  try {
    const applicationServerKey = urlBase64ToUint8Array(vapidPublicKey);
    
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: applicationServerKey
    });

    console.log('Push subscription successful:', subscription);
    return subscription;
  } catch (error) {
    console.error('Push subscription failed:', error);
    throw error;
  }
};

// Get existing push subscription
export const getExistingSubscription = async (registration) => {
  try {
    const subscription = await registration.pushManager.getSubscription();
    return subscription;
  } catch (error) {
    console.error('Error getting existing subscription:', error);
    return null;
  }
};

// Unsubscribe from push notifications
export const unsubscribeFromPush = async (subscription) => {
  try {
    const result = await subscription.unsubscribe();
    console.log('Unsubscribed from push notifications:', result);
    return result;
  } catch (error) {
    console.error('Error unsubscribing:', error);
    throw error;
  }
};

// Send a test notification (this would typically be done from your server)
export const sendTestNotification = async (subscription, payload) => {
  // In a real application, this would be sent from your server to the push service
  // For testing purposes, we'll simulate it by sending a local notification
  
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    throw new Error('Notifications not permitted');
  }

  // Create a local notification for testing
  const notification = new Notification(payload.title || 'Test Notification', {
    body: payload.body || 'This is a test notification',
    icon: payload.icon || '/logo192.png',
    badge: payload.badge || '/logo192.png',
    tag: payload.tag || 'test-notification',
    data: payload.data || {}
  });

  notification.onclick = () => {
    console.log('Notification clicked');
    notification.close();
    window.focus();
  };

  return notification;
};

// Simulate server-side push notification (for testing)
export const simulateServerPush = async (subscription, payload) => {
  // This simulates what your server would do to send a push notification
  // In reality, your server would send this to the push service (FCM, etc.)
  
  console.log('Simulating server push with payload:', payload);
  console.log('Subscription endpoint:', subscription.endpoint);
  
  // For demonstration, we'll just show a local notification
  // In a real app, you'd send this to your server, which would then send it to the push service
  return sendTestNotification(subscription, payload);
};

// Get notification status
export const getNotificationStatus = () => {
  if (!isNotificationSupported()) {
    return 'not-supported';
  }
  
  return Notification.permission;
};

// Format subscription for server
export const formatSubscriptionForServer = (subscription) => {
  return {
    endpoint: subscription.endpoint,
    keys: {
      p256dh: arrayBufferToBase64(subscription.getKey('p256dh')),
      auth: arrayBufferToBase64(subscription.getKey('auth'))
    }
  };
};

// Helper function to convert ArrayBuffer to base64
const arrayBufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
};