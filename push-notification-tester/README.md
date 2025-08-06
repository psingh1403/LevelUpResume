# 🔔 Push Notification Tester

A comprehensive React.js application for testing in-app push notification APIs. This tool helps developers test and debug push notification functionality in web browsers with a clean, modern interface.

![Push Notification Tester](https://img.shields.io/badge/React-18.x-blue.svg)
![Service Worker](https://img.shields.io/badge/Service%20Worker-Supported-green.svg)
![Push API](https://img.shields.io/badge/Push%20API-Supported-green.svg)

## ✨ Features

- **🔧 Complete Push Notification Testing Suite**
  - Service Worker registration and management
  - Push subscription handling
  - VAPID key integration
  - Real-time notification testing

- **📱 Browser Compatibility Checking**
  - Automatic detection of push notification support
  - Permission status monitoring
  - Service worker registration status

- **🎛️ Interactive Controls**
  - Request notification permissions
  - Subscribe/unsubscribe from push notifications
  - Send test notifications with custom content
  - Simulate server-side push notifications

- **📝 Real-time Activity Logging**
  - Detailed logs of all notification activities
  - Error tracking and debugging information
  - Subscription details for server integration

- **🎨 Modern, Responsive UI**
  - Clean, professional interface
  - Mobile-friendly design
  - Real-time status indicators

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Modern web browser with push notification support

### Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd push-notification-tester
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Open your browser:**
   Navigate to `http://localhost:3000`

## 🔧 How to Use

### 1. Initial Setup
- Open the application in your browser
- The app will automatically check for browser compatibility
- Service worker will be registered automatically

### 2. Request Permissions
- Click "Request Permission" to ask for notification permissions
- Grant permission when prompted by the browser

### 3. Subscribe to Push Notifications
- After permission is granted, click "Subscribe to Push"
- The app will create a push subscription
- Subscription details will be logged for server integration

### 4. Test Notifications

#### Local Notifications
- Fill in the notification form (title, body, icon, tag)
- Click "Send Local Notification" to test browser notifications

#### Simulate Server Push
- Use "Simulate Server Push" to mimic server-side push notifications
- This demonstrates the complete push notification flow

### 5. Monitor Activity
- Check the Activity Log section for detailed information
- All actions and errors are logged with timestamps
- Use logs for debugging and monitoring

## 📋 API Integration Guide

### Getting Subscription Details

When you subscribe to push notifications, the app logs the subscription details in this format:

```json
{
  "endpoint": "https://fcm.googleapis.com/fcm/send/...",
  "keys": {
    "p256dh": "base64-encoded-key",
    "auth": "base64-encoded-auth"
  }
}
```

### Server-Side Integration

To send push notifications from your server, you'll need to:

1. **Store the subscription details** when a user subscribes
2. **Use a push notification library** (like `web-push` for Node.js)
3. **Send notifications** using the stored subscription data

#### Example with Node.js (web-push library):

```javascript
const webpush = require('web-push');

// Set VAPID details
webpush.setVapidDetails(
  'mailto:your-email@example.com',
  'your-public-vapid-key',
  'your-private-vapid-key'
);

// Send notification
const payload = JSON.stringify({
  title: 'Hello!',
  body: 'This is a push notification',
  icon: '/icon.png'
});

webpush.sendNotification(subscription, payload)
  .then(result => console.log('Sent successfully'))
  .catch(error => console.error('Error:', error));
```

## 🛠️ Technical Details

### Service Worker (`public/sw.js`)
- Handles push events
- Manages notification display
- Handles notification click events
- Supports notification actions (Open, Dismiss)

### Push Notification Utils (`src/utils/notificationUtils.js`)
- Browser compatibility checking
- Service worker registration
- Push subscription management
- VAPID key handling
- Notification sending utilities

### Main App Component (`src/App.js`)
- User interface for testing
- State management for notifications
- Real-time status monitoring
- Activity logging system

## 🔐 VAPID Keys

The app includes demo VAPID keys for testing purposes. **For production use:**

1. Generate your own VAPID keys:
   ```bash
   npx web-push generate-vapid-keys
   ```

2. Replace the demo keys in `src/utils/notificationUtils.js`

3. Use the same keys on your server for sending notifications

## 🌐 Browser Support

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome | ✅ Full | Best support |
| Firefox | ✅ Full | Good support |
| Safari | ⚠️ Limited | iOS 16.4+ only |
| Edge | ✅ Full | Chromium-based |

## 🐛 Troubleshooting

### Common Issues

1. **"Notifications not supported"**
   - Ensure you're using HTTPS (required for push notifications)
   - Check browser compatibility
   - Try a different browser

2. **Permission denied**
   - Check browser notification settings
   - Clear site data and try again
   - Some browsers block notifications on localhost

3. **Service Worker registration failed**
   - Ensure `sw.js` is in the `public` directory
   - Check browser console for errors
   - Verify HTTPS is being used

4. **Subscription failed**
   - Check VAPID keys are correctly formatted
   - Verify internet connection
   - Check browser console for detailed errors

### Development Tips

- Use browser DevTools → Application → Service Workers to debug
- Check Network tab for push service requests
- Use console logs in both main thread and service worker
- Test in incognito mode to avoid cached permissions

## 📁 Project Structure

```
push-notification-tester/
├── public/
│   ├── sw.js                 # Service Worker
│   └── ...                   # Static files
├── src/
│   ├── utils/
│   │   └── notificationUtils.js  # Push notification utilities
│   ├── App.js                # Main application component
│   ├── App.css               # Styles
│   └── ...                   # Other React files
└── package.json
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🆘 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section above
2. Look at browser console errors
3. Review the activity logs in the app
4. Open an issue with detailed information

---

**Happy testing! 🎉**
