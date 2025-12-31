import React, { createContext, useState, useContext, useEffect } from 'react';
import { notificationService } from '../services/api';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchNotifications = async () => {
    // Skip if not authenticated
    if (!localStorage.getItem('token')) return;
    
    try {
      setLoading(true);
      const response = await notificationService.getNotifications({ limit: 10 });
      setNotifications(response.data);
      setUnreadCount(response.unreadCount);
      setError(null);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      // Update local state
      setNotifications(notifications.map(notification => 
        notification._id === id ? { ...notification, isRead: true } : notification
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
      return true;
    } catch (err) {
      console.error('Error marking notification as read:', err);
      return false;
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      // Update local state
      setNotifications(notifications.map(notification => ({ ...notification, isRead: true })));
      setUnreadCount(0);
      return true;
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      return false;
    }
  };

  const deleteNotification = async (id) => {
    try {
      await notificationService.deleteNotification(id);
      // Update local state
      const updatedNotifications = notifications.filter(notification => notification._id !== id);
      setNotifications(updatedNotifications);
      // Recalculate unread count
      const newUnreadCount = updatedNotifications.filter(notification => !notification.isRead).length;
      setUnreadCount(newUnreadCount);
      return true;
    } catch (err) {
      console.error('Error deleting notification:', err);
      return false;
    }
  };

  const deleteReadNotifications = async () => {
    try {
      await notificationService.deleteReadNotifications();
      // Update local state
      const updatedNotifications = notifications.filter(notification => !notification.isRead);
      setNotifications(updatedNotifications);
      return true;
    } catch (err) {
      console.error('Error deleting read notifications:', err);
      return false;
    }
  };

  // Initial fetch and set up polling
  useEffect(() => {
    // Only fetch if user is authenticated
    if (localStorage.getItem('token')) {
      fetchNotifications();
      
      // Set up polling for new notifications every 60 seconds
      const interval = setInterval(() => {
        fetchNotifications();
      }, 60000);
      
      return () => clearInterval(interval);
    }
  }, []);

  // Listen for authentication changes
  useEffect(() => {
    const handleStorageChange = () => {
      if (localStorage.getItem('token')) {
        fetchNotifications();
      } else {
        // Clear notifications if user logs out
        setNotifications([]);
        setUnreadCount(0);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const value = {
    notifications,
    unreadCount,
    loading,
    error,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteReadNotifications
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};