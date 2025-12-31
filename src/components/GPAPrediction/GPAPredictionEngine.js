import React, { useState } from 'react';

const GPAPredictionEngine = () => {
  // Sample current courses data
  const currentCourses = [
    { id: 1, code: 'CS101', name: 'Introduction to Computer Science', credits: 3, currentGrade: 'B+' },
    { id: 2, code: 'MATH201', name: 'Calculus I', credits: 4, currentGrade: 'A-' },
    { id: 3, code: 'PHYS101', name: 'Physics for Engineers', credits: 4, currentGrade: 'B' },
    { id: 4, code: 'ENG101', name: 'Academic Writing', credits: 3, currentGrade: 'B+' },
  ];

  // State for predicted grades
  const [predictedGrades, setPredictedGrades] = useState(
    currentCourses.map(course => ({
      ...course,
      predictedGrade: course.currentGrade
    }))
  );

  // State for current and predicted GPA
  const [currentGPA, setCurrentGPA] = useState(3.42);
  const [predictedGPA, setPredictedGPA] = useState(3.42);

  // Grade point values
  const gradePoints = {
    'A+': 4.0, 'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D+': 1.3, 'D': 1.0, 'D-': 0.7,
    'F': 0.0
  };

  // Handle grade change
  const handleGradeChange = (id, newGrade) => {
    const updatedGrades = predictedGrades.map(course => 
      course.id === id ? { ...course, predictedGrade: newGrade } : course
    );
    
    setPredictedGrades(updatedGrades);
    calculatePredictedGPA(updatedGrades);
  };

  // Calculate predicted GPA
  const calculatePredictedGPA = (courses) => {
    let totalPoints = 0;
    let totalCredits = 0;

    courses.forEach(course => {
      totalPoints += gradePoints[course.predictedGrade] * course.credits;
      totalCredits += course.credits;
    });

    const newGPA = (totalPoints / totalCredits).toFixed(2);
    setPredictedGPA(newGPA);
  };

  // Reset predictions to current grades
  const resetPredictions = () => {
    const resetGrades = predictedGrades.map(course => ({
      ...course,
      predictedGrade: course.currentGrade
    }));
    
    setPredictedGrades(resetGrades);
    setPredictedGPA(currentGPA);
  };

  return (
    <div className="container">
      <h1 className="page-title">GPA Prediction Engine</h1>
      
      <div className="dashboard-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>Predict Your Semester GPA</h2>
          <button className="btn btn-primary" onClick={resetPredictions}>Reset Predictions</button>
        </div>
        
        <div style={{ display: 'flex', marginBottom: '2rem' }}>
          <div style={{ flex: 1, padding: '1rem', textAlign: 'center', borderRight: '1px solid #e2e8f0' }}>
            <h3>Current GPA</h3>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#3b82f6' }}>{currentGPA}</div>
          </div>
          <div style={{ flex: 1, padding: '1rem', textAlign: 'center' }}>
            <h3>Predicted GPA</h3>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: predictedGPA > currentGPA ? '#16a34a' : predictedGPA < currentGPA ? '#dc2626' : '#3b82f6' }}>
              {predictedGPA}
            </div>
          </div>
        </div>
        
        <table className="data-table">
          <thead>
            <tr>
              <th>Course Code</th>
              <th>Course Name</th>
              <th>Credits</th>
              <th>Current Grade</th>
              <th>Predicted Grade</th>
            </tr>
          </thead>
          <tbody>
            {predictedGrades.map(course => (
              <tr key={course.id}>
                <td>{course.code}</td>
                <td>{course.name}</td>
                <td>{course.credits}</td>
                <td>{course.currentGrade}</td>
                <td>
                  <select 
                    className="form-control" 
                    value={course.predictedGrade}
                    onChange={(e) => handleGradeChange(course.id, e.target.value)}
                  >
                    {Object.keys(gradePoints).map(grade => (
                      <option key={grade} value={grade}>{grade}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="dashboard-card">
        <h2>GPA Insights</h2>
        <p>Based on your current performance and predicted grades, here are some insights:</p>
        
        <div style={{ marginTop: '1rem' }}>
          {predictedGPA > currentGPA ? (
            <div style={{ padding: '1rem', backgroundColor: '#dcfce7', borderRadius: '8px', marginBottom: '1rem' }}>
              <h3 style={{ color: '#166534' }}>Positive Trend</h3>
              <p>Your predicted GPA of {predictedGPA} shows improvement over your current GPA of {currentGPA}.</p>
              <p>Keep up the good work in your courses!</p>
            </div>
          ) : predictedGPA < currentGPA ? (
            <div style={{ padding: '1rem', backgroundColor: '#fee2e2', borderRadius: '8px', marginBottom: '1rem' }}>
              <h3 style={{ color: '#b91c1c' }}>Attention Needed</h3>
              <p>Your predicted GPA of {predictedGPA} is lower than your current GPA of {currentGPA}.</p>
              <p>Consider focusing more on courses where your grades might be slipping.</p>
            </div>
          ) : (
            <div style={{ padding: '1rem', backgroundColor: '#dbeafe', borderRadius: '8px', marginBottom: '1rem' }}>
              <h3 style={{ color: '#1e40af' }}>Stable Performance</h3>
              <p>Your predicted GPA of {predictedGPA} is maintaining your current academic standing.</p>
              <p>Consider setting higher goals for specific courses to improve your overall GPA.</p>
            </div>
          )}
          
          <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <h3>Recommendations</h3>
            <ul>
              <li>Focus on improving your grade in {predictedGrades.sort((a, b) => gradePoints[a.predictedGrade] - gradePoints[b.predictedGrade])[0].code} to boost your GPA.</li>
              <li>Maintain your strong performance in {predictedGrades.sort((a, b) => gradePoints[b.predictedGrade] - gradePoints[a.predictedGrade])[0].code}.</li>
              <li>Consider the impact of each course's credit hours on your overall GPA.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GPAPredictionEngine;