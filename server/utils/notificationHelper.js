const Notification = require('../models/Notification');

/**
 * Create a notification for a user
 * @param {Object} notificationData - Notification data
 * @param {String} notificationData.recipient - User ID of the recipient
 * @param {String} notificationData.title - Notification title
 * @param {String} notificationData.message - Notification message
 * @param {String} notificationData.type - Notification type
 * @param {Object} notificationData.relatedResource - Related resource information
 * @returns {Promise<Object>} Created notification
 */
exports.createNotification = async (notificationData) => {
  try {
    const notification = await Notification.create(notificationData);
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
};

/**
 * Create assignment notifications for students
 * @param {Object} assignment - Assignment object
 * @param {Array} studentIds - Array of student IDs
 * @param {String} action - Action type (created, updated, etc.)
 * @returns {Promise<Array>} Array of created notifications
 */
exports.createAssignmentNotifications = async (assignment, studentIds, action = 'created') => {
  try {
    const notifications = [];
    const title = `New Assignment ${action}: ${assignment.title}`;
    const message = `A new assignment has been ${action} for your course: ${assignment.title}. Due date: ${new Date(assignment.dueDate).toLocaleDateString()}`;

    for (const studentId of studentIds) {
      const notificationData = {
        recipient: studentId,
        title,
        message,
        type: 'assignment',
        relatedResource: {
          resourceType: 'assignment',
          resourceId: assignment._id
        }
      };

      const notification = await Notification.create(notificationData);
      notifications.push(notification);
    }

    return notifications;
  } catch (error) {
    console.error('Error creating assignment notifications:', error);
    return [];
  }
};

/**
 * Create grade notification for a student
 * @param {Object} grade - Grade object
 * @param {String} studentId - Student ID
 * @returns {Promise<Object>} Created notification
 */
exports.createGradeNotification = async (grade, studentId) => {
  try {
    const notificationData = {
      recipient: studentId,
      title: 'New Grade Posted',
      message: `A new grade has been posted for your course: ${grade.course.code || 'Course'}. Grade: ${grade.letterGrade}`,
      type: 'grade',
      relatedResource: {
        resourceType: 'grade',
        resourceId: grade._id
      }
    };

    const notification = await Notification.create(notificationData);
    return notification;
  } catch (error) {
    console.error('Error creating grade notification:', error);
    return null;
  }
};

/**
 * Create announcement notification for users
 * @param {Object} announcement - Announcement object
 * @param {Array} recipientIds - Array of recipient IDs
 * @returns {Promise<Array>} Array of created notifications
 */
exports.createAnnouncementNotifications = async (announcement, recipientIds) => {
  try {
    const notifications = [];
    const title = `New Announcement: ${announcement.title}`;
    const message = announcement.content.substring(0, 100) + (announcement.content.length > 100 ? '...' : '');

    for (const recipientId of recipientIds) {
      const notificationData = {
        recipient: recipientId,
        title,
        message,
        type: 'announcement',
        relatedResource: {
          resourceType: 'announcement',
          resourceId: announcement._id
        }
      };

      const notification = await Notification.create(notificationData);
      notifications.push(notification);
    }

    return notifications;
  } catch (error) {
    console.error('Error creating announcement notifications:', error);
    return [];
  }
};

/**
 * Create course enrollment notification
 * @param {Object} course - Course object
 * @param {String} studentId - Student ID
 * @returns {Promise<Object>} Created notification
 */
exports.createEnrollmentNotification = async (course, studentId) => {
  try {
    const notificationData = {
      recipient: studentId,
      title: 'Course Enrollment',
      message: `You have been enrolled in the course: ${course.title} (${course.code})`,
      type: 'course',
      relatedResource: {
        resourceType: 'course',
        resourceId: course._id
      }
    };

    const notification = await Notification.create(notificationData);
    return notification;
  } catch (error) {
    console.error('Error creating enrollment notification:', error);
    return null;
  }
};