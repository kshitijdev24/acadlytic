import React, { useState } from 'react';

const LectureCalendar = () => {
  // Sample data for calendar events
  const [events, setEvents] = useState([
    { id: 1, title: 'CS101 Lecture', type: 'lecture', date: '2023-06-12', time: '10:00 AM - 11:30 AM', location: 'Hall A-101' },
    { id: 2, title: 'MATH201 Lecture', type: 'lecture', date: '2023-06-12', time: '1:00 PM - 2:30 PM', location: 'Hall B-205' },
    { id: 3, title: 'CS101 Lab Session', type: 'lab', date: '2023-06-13', time: '2:00 PM - 4:00 PM', location: 'Computer Lab 3' },
    { id: 4, title: 'PHYS101 Lecture', type: 'lecture', date: '2023-06-14', time: '9:00 AM - 10:30 AM', location: 'Hall A-102' },
    { id: 5, title: 'ENG101 Discussion', type: 'discussion', date: '2023-06-14', time: '3:00 PM - 4:00 PM', location: 'Room C-110' },
    { id: 6, title: 'Midterm Exam - CS101', type: 'exam', date: '2023-06-15', time: '10:00 AM - 12:00 PM', location: 'Examination Hall' },
    { id: 7, title: 'MATH201 Tutorial', type: 'tutorial', date: '2023-06-15', time: '2:00 PM - 3:00 PM', location: 'Room B-210' },
    { id: 8, title: 'PHYS101 Lab Session', type: 'lab', date: '2023-06-16', time: '1:00 PM - 3:00 PM', location: 'Physics Lab 2' },
  ]);

  // State for current view and date
  const [currentView, setCurrentView] = useState('week');
  const [currentDate, setCurrentDate] = useState(new Date('2023-06-12'));
  
  // Generate days for the week view
  const generateWeekDays = () => {
    const days = [];
    const startDate = new Date(currentDate);
    startDate.setDate(startDate.getDate() - startDate.getDay()); // Start from Sunday
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      days.push(date);
    }
    
    return days;
  };
  
  // Format date as YYYY-MM-DD
  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  // Get events for a specific date
  const getEventsForDate = (date) => {
    const formattedDate = formatDate(date);
    return events.filter(event => event.date === formattedDate);
  };
  
  // Navigate to previous week
  const goToPreviousWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };
  
  // Navigate to next week
  const goToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };
  
  // Get event type color
  const getEventTypeColor = (type) => {
    switch (type) {
      case 'lecture':
        return '#3b82f6'; // blue
      case 'lab':
        return '#10b981'; // green
      case 'discussion':
        return '#8b5cf6'; // purple
      case 'exam':
        return '#ef4444'; // red
      case 'tutorial':
        return '#f59e0b'; // amber
      default:
        return '#6b7280'; // gray
    }
  };
  
  // Format day name
  const formatDayName = (date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };
  
  // Format day number
  const formatDayNumber = (date) => {
    return date.getDate();
  };
  
  // Check if date is today
  const isToday = (date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  };

  return (
    <div className="container">
      <h1 className="page-title">Lecture Calendar</h1>
      
      <div className="calendar-container">
        {/* Calendar Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <button className="btn" onClick={goToPreviousWeek}>&lt; Previous</button>
          </div>
          
          <div style={{ fontWeight: 'bold', fontSize: '1.25rem' }}>
            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </div>
          
          <div>
            <button className="btn" onClick={goToNextWeek}>Next &gt;</button>
          </div>
        </div>
        
        {/* Week View */}
        <div style={{ display: 'flex', marginBottom: '1rem' }}>
          {generateWeekDays().map((day, index) => (
            <div 
              key={index} 
              style={{ 
                flex: 1,
                textAlign: 'center',
                padding: '0.5rem',
                backgroundColor: isToday(day) ? '#dbeafe' : 'transparent',
                borderRadius: '8px'
              }}
            >
              <div style={{ fontWeight: 'bold' }}>{formatDayName(day)}</div>
              <div style={{ 
                display: 'inline-block',
                width: '30px',
                height: '30px',
                lineHeight: '30px',
                borderRadius: '50%',
                backgroundColor: isToday(day) ? '#3b82f6' : 'transparent',
                color: isToday(day) ? 'white' : 'inherit',
                marginTop: '0.25rem'
              }}>
                {formatDayNumber(day)}
              </div>
            </div>
          ))}
        </div>
        
        {/* Events for each day */}
        <div>
          {generateWeekDays().map((day, dayIndex) => {
            const dayEvents = getEventsForDate(day);
            
            return (
              <div key={dayIndex} style={{ marginBottom: '1.5rem' }}>
                <div style={{ 
                  fontWeight: 'bold', 
                  padding: '0.5rem', 
                  backgroundColor: '#f1f5f9',
                  borderRadius: '4px',
                  marginBottom: '0.5rem'
                }}>
                  {day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
                
                {dayEvents.length === 0 ? (
                  <div style={{ padding: '1rem', textAlign: 'center', color: '#6b7280' }}>
                    No events scheduled
                  </div>
                ) : (
                  dayEvents.map(event => (
                    <div 
                      key={event.id} 
                      style={{ 
                        padding: '0.75rem',
                        marginBottom: '0.5rem',
                        backgroundColor: 'white',
                        borderRadius: '4px',
                        borderLeft: `4px solid ${getEventTypeColor(event.type)}`,
                        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ fontWeight: 'bold' }}>{event.title}</div>
                          <div style={{ fontSize: '0.875rem', color: '#4b5563' }}>{event.time}</div>
                        </div>
                        <div>
                          <span style={{ 
                            display: 'inline-block',
                            padding: '0.25rem 0.5rem',
                            backgroundColor: getEventTypeColor(event.type),
                            color: 'white',
                            borderRadius: '9999px',
                            fontSize: '0.75rem',
                            textTransform: 'capitalize'
                          }}>
                            {event.type}
                          </span>
                        </div>
                      </div>
                      <div style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>
                        <span style={{ color: '#4b5563' }}>Location: </span>
                        {event.location}
                      </div>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Legend */}
      <div className="dashboard-card" style={{ marginTop: '1.5rem' }}>
        <h2>Event Types</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.5rem' }}>
          {['lecture', 'lab', 'discussion', 'exam', 'tutorial'].map(type => (
            <div key={type} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ 
                width: '16px', 
                height: '16px', 
                backgroundColor: getEventTypeColor(type),
                borderRadius: '4px',
                marginRight: '0.5rem'
              }}></div>
              <div style={{ textTransform: 'capitalize' }}>{type}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LectureCalendar;