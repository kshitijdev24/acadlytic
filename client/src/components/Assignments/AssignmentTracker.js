import React, { useState } from 'react';

const AssignmentTracker = () => {
  // Sample data for assignments
  const [assignments, setAssignments] = useState([
    { 
      id: 1, 
      title: 'Programming Assignment 3', 
      course: 'CS101', 
      dueDate: '2023-06-15', 
      status: 'pending',
      description: 'Implement a binary search tree with insertion, deletion, and traversal operations.',
      weight: '15%'
    },
    { 
      id: 2, 
      title: 'Lab Report 2', 
      course: 'PHYS101', 
      dueDate: '2023-06-10', 
      status: 'completed',
      description: 'Write a report on the pendulum experiment conducted in lab session 5.',
      weight: '10%'
    },
    { 
      id: 3, 
      title: 'Research Paper Outline', 
      course: 'ENG101', 
      dueDate: '2023-06-20', 
      status: 'pending',
      description: 'Create a detailed outline for your final research paper including thesis statement and sources.',
      weight: '5%'
    },
    { 
      id: 4, 
      title: 'Calculus Problem Set 4', 
      course: 'MATH201', 
      dueDate: '2023-06-12', 
      status: 'pending',
      description: 'Complete problems 15-30 in Chapter 5 on integration techniques.',
      weight: '8%'
    },
  ]);

  // State for filter options
  const [statusFilter, setStatusFilter] = useState('all');
  const [courseFilter, setCourseFilter] = useState('all');
  const [sortBy, setSortBy] = useState('dueDate');

  // Get unique courses for filter dropdown
  const courses = [...new Set(assignments.map(assignment => assignment.course))];

  // Filter and sort assignments
  const filteredAssignments = assignments
    .filter(assignment => statusFilter === 'all' || assignment.status === statusFilter)
    .filter(assignment => courseFilter === 'all' || assignment.course === courseFilter)
    .sort((a, b) => {
      if (sortBy === 'dueDate') {
        return new Date(a.dueDate) - new Date(b.dueDate);
      } else if (sortBy === 'course') {
        return a.course.localeCompare(b.course);
      } else if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });

  // Toggle assignment status
  const toggleStatus = (id) => {
    setAssignments(assignments.map(assignment => 
      assignment.id === id 
        ? { ...assignment, status: assignment.status === 'completed' ? 'pending' : 'completed' } 
        : assignment
    ));
  };

  // Calculate days remaining
  const getDaysRemaining = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="container">
      <h1 className="page-title">Assignment Tracker</h1>
      
      <div className="dashboard-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2>My Assignments</h2>
          <div>
            <button className="btn btn-primary">Add Assignment</button>
          </div>
        </div>
        
        {/* Filter and Sort Controls */}
        <div style={{ display: 'flex', marginBottom: '1.5rem', gap: '1rem' }}>
          <div>
            <label htmlFor="statusFilter" style={{ display: 'block', marginBottom: '0.5rem' }}>Status:</label>
            <select 
              id="statusFilter"
              className="form-control" 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          
          <div>
            <label htmlFor="courseFilter" style={{ display: 'block', marginBottom: '0.5rem' }}>Course:</label>
            <select 
              id="courseFilter"
              className="form-control" 
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
            >
              <option value="all">All Courses</option>
              {courses.map(course => (
                <option key={course} value={course}>{course}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label htmlFor="sortBy" style={{ display: 'block', marginBottom: '0.5rem' }}>Sort By:</label>
            <select 
              id="sortBy"
              className="form-control" 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="dueDate">Due Date</option>
              <option value="course">Course</option>
              <option value="title">Title</option>
            </select>
          </div>
        </div>
        
        {/* Assignment List */}
        {filteredAssignments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
            <p>No assignments match your current filters.</p>
          </div>
        ) : (
          filteredAssignments.map(assignment => {
            const daysRemaining = getDaysRemaining(assignment.dueDate);
            let urgencyColor = '#16a34a'; // green for not urgent
            
            if (assignment.status === 'completed') {
              urgencyColor = '#6b7280'; // gray for completed
            } else if (daysRemaining < 0) {
              urgencyColor = '#dc2626'; // red for overdue
            } else if (daysRemaining <= 3) {
              urgencyColor = '#ea580c'; // orange for soon
            } else if (daysRemaining <= 7) {
              urgencyColor = '#eab308'; // yellow for this week
            }
            
            return (
              <div 
                key={assignment.id} 
                style={{ 
                  padding: '1rem',
                  marginBottom: '1rem',
                  borderRadius: '8px',
                  backgroundColor: 'white',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                  borderLeft: `4px solid ${urgencyColor}`,
                  opacity: assignment.status === 'completed' ? 0.7 : 1
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input 
                        type="checkbox" 
                        checked={assignment.status === 'completed'}
                        onChange={() => toggleStatus(assignment.id)}
                        style={{ transform: 'scale(1.2)' }}
                      />
                      <h3 style={{ 
                        margin: 0, 
                        textDecoration: assignment.status === 'completed' ? 'line-through' : 'none'
                      }}>
                        {assignment.title}
                      </h3>
                    </div>
                    <div style={{ marginTop: '0.5rem' }}>
                      <span style={{ 
                        display: 'inline-block', 
                        backgroundColor: '#e2e8f0', 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '4px',
                        marginRight: '0.5rem',
                        fontSize: '0.875rem'
                      }}>
                        {assignment.course}
                      </span>
                      <span style={{ 
                        display: 'inline-block', 
                        backgroundColor: '#e2e8f0', 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '4px',
                        fontSize: '0.875rem'
                      }}>
                        Weight: {assignment.weight}
                      </span>
                    </div>
                    <p style={{ margin: '0.5rem 0 0 0' }}>{assignment.description}</p>
                  </div>
                  
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ 
                      fontWeight: 'bold', 
                      color: urgencyColor
                    }}>
                      {assignment.status === 'completed' ? (
                        'Completed'
                      ) : daysRemaining < 0 ? (
                        `Overdue by ${Math.abs(daysRemaining)} days`
                      ) : daysRemaining === 0 ? (
                        'Due Today'
                      ) : (
                        `${daysRemaining} days remaining`
                      )}
                    </div>
                    <div style={{ marginTop: '0.25rem' }}>Due: {assignment.dueDate}</div>
                    <div style={{ marginTop: '0.5rem' }}>
                      <button className="btn" style={{ marginRight: '0.5rem' }}>Edit</button>
                      <button className="btn">Details</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
      
      {/* Assignment Statistics */}
      <div className="dashboard-card">
        <h2>Assignment Statistics</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: '1', minWidth: '200px', padding: '1rem', backgroundColor: '#f1f5f9', borderRadius: '8px' }}>
            <h3>Completion Rate</h3>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
              {Math.round((assignments.filter(a => a.status === 'completed').length / assignments.length) * 100)}%
            </div>
          </div>
          
          <div style={{ flex: '1', minWidth: '200px', padding: '1rem', backgroundColor: '#f1f5f9', borderRadius: '8px' }}>
            <h3>Upcoming Due</h3>
            <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
              {assignments
                .filter(a => a.status === 'pending' && getDaysRemaining(a.dueDate) >= 0)
                .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0]?.title || 'None'}
            </div>
            <div>
              {assignments
                .filter(a => a.status === 'pending' && getDaysRemaining(a.dueDate) >= 0)
                .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0]?.dueDate || ''}
            </div>
          </div>
          
          <div style={{ flex: '1', minWidth: '200px', padding: '1rem', backgroundColor: '#f1f5f9', borderRadius: '8px' }}>
            <h3>Overdue</h3>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#dc2626' }}>
              {assignments.filter(a => a.status === 'pending' && getDaysRemaining(a.dueDate) < 0).length}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentTracker;