import React from 'react';
import { Badge, Button, Dropdown, ListGroup, Spinner } from 'react-bootstrap';
import { Bell, Check, Trash } from 'react-bootstrap-icons';
import { useNotifications } from '../../context/NotificationContext';
import './NotificationCenter.css';

const NotificationCenter = () => {
  const { 
    notifications, 
    unreadCount, 
    loading, 
    error, 
    fetchNotifications,
    markAsRead: handleMarkAsRead,
    markAllAsRead: handleMarkAllAsRead,
    deleteNotification: handleDeleteNotification,
    deleteReadNotifications: handleDeleteReadNotifications
  } = useNotifications();

  const getNotificationTypeClass = (type) => {
    switch (type) {
      case 'success': return 'success';
      case 'warning': return 'warning';
      case 'error': return 'danger';
      case 'assignment': return 'primary';
      case 'grade': return 'info';
      case 'announcement': return 'secondary';
      case 'course': return 'dark';
      default: return 'light';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSecs < 60) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
  };

  return (
    <Dropdown align="end">
      <Dropdown.Toggle variant="light" id="notification-dropdown" className="notification-bell">
        <Bell size={20} />
        {unreadCount > 0 && (
          <Badge bg="danger" pill className="notification-badge">
            {unreadCount}
          </Badge>
        )}
      </Dropdown.Toggle>

      <Dropdown.Menu className="notification-menu">
        <div className="notification-header">
          <h6 className="mb-0">Notifications</h6>
          <div>
            {unreadCount > 0 && (
              <Button variant="link" size="sm" onClick={handleMarkAllAsRead} title="Mark all as read">
                <Check size={16} />
              </Button>
            )}
            <Button variant="link" size="sm" onClick={handleDeleteReadNotifications} title="Clear read notifications">
              <Trash size={16} />
            </Button>
          </div>
        </div>

        <Dropdown.Divider />

        {loading ? (
          <div className="text-center p-3">
            <Spinner animation="border" size="sm" />
          </div>
        ) : error ? (
          <div className="text-center p-3 text-danger">{error}</div>
        ) : notifications.length === 0 ? (
          <div className="text-center p-3">No notifications</div>
        ) : (
          <ListGroup variant="flush" className="notification-list">
            {notifications.map(notification => (
              <ListGroup.Item 
                key={notification._id} 
                className={`notification-item ${!notification.isRead ? 'unread' : ''}`}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <Badge bg={getNotificationTypeClass(notification.type)} className="mb-1">
                      {notification.type}
                    </Badge>
                    <div className="notification-title">{notification.title}</div>
                    <div className="notification-message">{notification.message}</div>
                    <small className="text-muted">{formatDate(notification.createdAt)}</small>
                  </div>
                  <div className="notification-actions">
                    {!notification.isRead && (
                      <Button 
                        variant="outline-primary" 
                        size="sm" 
                        className="me-1"
                        onClick={() => handleMarkAsRead(notification._id)}
                      >
                        <Check size={14} />
                      </Button>
                    )}
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => handleDeleteNotification(notification._id)}
                    >
                      <Trash size={14} />
                    </Button>
                  </div>
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default NotificationCenter;