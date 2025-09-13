# Host App Services

This directory contains API service modules for the host application.

## Services

### NotificationService.js
Handles all notification-related API calls including:
- Fetching notifications with pagination
- Getting unread notification count
- Marking notifications as read
- Creating and deleting notifications

**API Endpoints:**
- `GET /notifications` - Get all notifications
- `GET /notifications/unread-count` - Get unread count
- `PATCH /notifications/:id/read` - Mark as read
- `PATCH /notifications/mark-all-read` - Mark all as read
- `POST /notifications` - Create notification
- `DELETE /notifications/:id` - Delete notification

### MessageService.js
Handles all message-related API calls including:
- Fetching messages with pagination
- Getting unread message count
- Marking messages as read
- Sending and replying to messages
- Managing conversations

**API Endpoints:**
- `GET /messages` - Get all messages
- `GET /messages/unread-count` - Get unread count
- `PATCH /messages/:id/read` - Mark as read
- `PATCH /messages/mark-all-read` - Mark all as read
- `POST /messages` - Send message
- `POST /messages/:id/reply` - Reply to message
- `DELETE /messages/:id` - Delete message
- `GET /messages/conversations/:id` - Get conversation

## Usage

Both services use the shared `apiClient` from `@tms/shared` which automatically handles:
- Authentication headers
- Base URL configuration
- Request/response interceptors
- Error handling

## Integration with Topbar Component

The Topbar component now uses these services to:
- Display real-time notification and message counts
- Show loading states while fetching data
- Handle error states gracefully
- Mark items as read when clicked
- Refresh data when menus are opened

## Data Structure

### Notification Object
```javascript
{
  id: string,
  title: string,
  message: string,
  isRead: boolean,
  createdAt: string,
  // ... other fields
}
```

### Message Object
```javascript
{
  id: string,
  sender: string,
  from: string,
  content: string,
  message: string,
  isRead: boolean,
  createdAt: string,
  time: string,
  // ... other fields
}
```

