import React, { useState } from 'react';

const DoubtSupport = () => {
  // Sample data for questions and answers
  const [questions, setQuestions] = useState([
    { 
      id: 1, 
      title: 'How do I implement a binary search tree in Java?',
      course: 'CS101',
      student: 'John Doe',
      date: '2023-06-05',
      content: 'I am struggling with implementing a binary search tree for our assignment. Specifically, I am having trouble with the delete operation. Can someone explain the algorithm for deleting a node with two children?',
      status: 'answered',
      answers: [
        {
          id: 1,
          author: 'Dr. Smith (Instructor)',
          date: '2023-06-06',
          content: 'When deleting a node with two children, you need to find either the largest element in the left subtree (predecessor) or the smallest element in the right subtree (successor). Then replace the node to be deleted with that element, and delete the predecessor/successor from its original position. I recommend checking the lecture slides from week 5 for a detailed explanation with diagrams.',
          isInstructor: true
        },
        {
          id: 2,
          author: 'Jane Smith',
          date: '2023-06-06',
          content: 'I had the same issue. What helped me was drawing out the tree on paper and tracing through the algorithm step by step. Also, there\'s a good visualization tool at visualgo.net that shows how BST operations work.',
          isInstructor: false
        }
      ]
    },
    { 
      id: 2, 
      title: 'Confusion about integration by parts formula',
      course: 'MATH201',
      student: 'Emily Brown',
      date: '2023-06-08',
      content: 'I\'m confused about when to use integration by parts versus substitution. For the problem ∫x*ln(x)dx, I tried substitution first but got stuck. Can someone explain why integration by parts is the right approach here?',
      status: 'pending',
      answers: []
    },
    { 
      id: 3, 
      title: 'Error in physics lab calculation',
      course: 'PHYS101',
      student: 'Michael Johnson',
      date: '2023-06-10',
      content: 'In our pendulum lab, my calculated value for g (gravitational acceleration) is coming out to 8.2 m/s², which seems too low compared to the expected 9.8 m/s². I\'ve double-checked my measurements and formulas but can\'t find the error. Any suggestions?',
      status: 'answered',
      answers: [
        {
          id: 3,
          author: 'Prof. Williams (Instructor)',
          date: '2023-06-11',
          content: 'Check if you\'re accounting for the small angle approximation correctly. For larger swing angles, the simple pendulum formula becomes less accurate. Also, make sure you\'re measuring the length to the center of mass of the bob, not to its edge or attachment point.',
          isInstructor: true
        }
      ]
    },
  ]);

  // State for new question form
  const [newQuestion, setNewQuestion] = useState({
    title: '',
    course: '',
    content: ''
  });

  // State for new answer
  const [newAnswer, setNewAnswer] = useState('');
  
  // State for selected question
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  
  // State for filter
  const [filter, setFilter] = useState('all');

  // Handle input change for new question form
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewQuestion(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle new question submission
  const handleQuestionSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!newQuestion.title || !newQuestion.course || !newQuestion.content) {
      alert('Please fill in all fields');
      return;
    }
    
    const question = {
      id: questions.length + 1,
      title: newQuestion.title,
      course: newQuestion.course,
      student: 'You', // Assuming current user
      date: new Date().toISOString().split('T')[0],
      content: newQuestion.content,
      status: 'pending',
      answers: []
    };
    
    setQuestions([question, ...questions]);
    setNewQuestion({ title: '', course: '', content: '' });
    // Close form or show success message
  };

  // Handle answer submission
  const handleAnswerSubmit = (questionId) => {
    if (!newAnswer.trim()) {
      alert('Please enter an answer');
      return;
    }
    
    const answer = {
      id: Math.max(...questions.find(q => q.id === questionId).answers.map(a => a.id), 0) + 1,
      author: 'You', // Assuming current user
      date: new Date().toISOString().split('T')[0],
      content: newAnswer,
      isInstructor: false // Assuming student role
    };
    
    const updatedQuestions = questions.map(question => {
      if (question.id === questionId) {
        return {
          ...question,
          answers: [...question.answers, answer],
          status: 'answered'
        };
      }
      return question;
    });
    
    setQuestions(updatedQuestions);
    setNewAnswer('');
  };

  // Filter questions based on status
  const filteredQuestions = filter === 'all' 
    ? questions 
    : questions.filter(q => q.status === filter);

  // Toggle question selection
  const toggleQuestionSelection = (questionId) => {
    if (selectedQuestion === questionId) {
      setSelectedQuestion(null);
    } else {
      setSelectedQuestion(questionId);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title">Doubt Support System</h1>
      
      <div style={{ display: 'flex', gap: '1.5rem', flexDirection: 'column' }}>
        {/* Ask Question Form */}
        <div className="dashboard-card">
          <h2>Ask a Question</h2>
          <form onSubmit={handleQuestionSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="title" style={{ display: 'block', marginBottom: '0.5rem' }}>Question Title:</label>
              <input
                type="text"
                id="title"
                name="title"
                className="form-control"
                value={newQuestion.title}
                onChange={handleInputChange}
                placeholder="Enter a clear, specific title for your question"
              />
            </div>
            
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="course" style={{ display: 'block', marginBottom: '0.5rem' }}>Related Course:</label>
              <select
                id="course"
                name="course"
                className="form-control"
                value={newQuestion.course}
                onChange={handleInputChange}
              >
                <option value="">Select a course</option>
                <option value="CS101">CS101 - Introduction to Computer Science</option>
                <option value="MATH201">MATH201 - Calculus I</option>
                <option value="PHYS101">PHYS101 - Physics for Engineers</option>
                <option value="ENG101">ENG101 - Academic Writing</option>
              </select>
            </div>
            
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="content" style={{ display: 'block', marginBottom: '0.5rem' }}>Question Details:</label>
              <textarea
                id="content"
                name="content"
                className="form-control"
                value={newQuestion.content}
                onChange={handleInputChange}
                rows="4"
                placeholder="Describe your question in detail. Include what you've tried so far and where you're stuck."
              ></textarea>
            </div>
            
            <button type="submit" className="btn btn-primary">Submit Question</button>
          </form>
        </div>
        
        {/* Questions List */}
        <div className="dashboard-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2>Browse Questions</h2>
            <div>
              <select
                className="form-control"
                style={{ width: 'auto', display: 'inline-block' }}
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Questions</option>
                <option value="pending">Unanswered</option>
                <option value="answered">Answered</option>
              </select>
            </div>
          </div>
          
          {filteredQuestions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
              <p>No questions found matching your filter.</p>
            </div>
          ) : (
            <div>
              {filteredQuestions.map(question => (
                <div key={question.id} style={{ marginBottom: '1rem' }}>
                  <div 
                    style={{ 
                      padding: '1rem',
                      backgroundColor: 'white',
                      borderRadius: '8px',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                      cursor: 'pointer'
                    }}
                    onClick={() => toggleQuestionSelection(question.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <h3 style={{ margin: '0 0 0.5rem 0' }}>{question.title}</h3>
                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                          <span style={{ 
                            backgroundColor: '#e2e8f0', 
                            padding: '0.25rem 0.5rem', 
                            borderRadius: '4px',
                            fontSize: '0.875rem'
                          }}>
                            {question.course}
                          </span>
                          <span style={{ 
                            backgroundColor: question.status === 'answered' ? '#dcfce7' : '#fef3c7', 
                            color: question.status === 'answered' ? '#166534' : '#92400e',
                            padding: '0.25rem 0.5rem', 
                            borderRadius: '4px',
                            fontSize: '0.875rem',
                            textTransform: 'capitalize'
                          }}>
                            {question.status}
                          </span>
                        </div>
                      </div>
                      <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                        <div>Posted by: {question.student}</div>
                        <div>Date: {question.date}</div>
                      </div>
                    </div>
                    
                    {selectedQuestion === question.id && (
                      <div style={{ marginTop: '1rem' }}>
                        <div style={{ 
                          padding: '1rem', 
                          backgroundColor: '#f8fafc', 
                          borderRadius: '8px',
                          marginBottom: '1rem'
                        }}>
                          <p style={{ margin: '0 0 0.5rem 0', whiteSpace: 'pre-line' }}>{question.content}</p>
                        </div>
                        
                        {/* Answers */}
                        {question.answers.length > 0 && (
                          <div style={{ marginBottom: '1rem' }}>
                            <h4 style={{ marginBottom: '0.5rem' }}>Answers ({question.answers.length})</h4>
                            {question.answers.map(answer => (
                              <div 
                                key={answer.id} 
                                style={{ 
                                  padding: '0.75rem',
                                  backgroundColor: answer.isInstructor ? '#f0f9ff' : '#f8fafc',
                                  borderRadius: '8px',
                                  marginBottom: '0.75rem',
                                  borderLeft: answer.isInstructor ? '3px solid #0ea5e9' : '1px solid #e2e8f0'
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                  <div style={{ 
                                    fontWeight: answer.isInstructor ? 'bold' : 'normal',
                                    color: answer.isInstructor ? '#0369a1' : '#4b5563'
                                  }}>
                                    {answer.author}
                                  </div>
                                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>{answer.date}</div>
                                </div>
                                <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{answer.content}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {/* Add Answer Form */}
                        <div>
                          <h4 style={{ marginBottom: '0.5rem' }}>Add Your Answer</h4>
                          <textarea
                            className="form-control"
                            value={newAnswer}
                            onChange={(e) => setNewAnswer(e.target.value)}
                            rows="3"
                            placeholder="Type your answer here..."
                          ></textarea>
                          <div style={{ marginTop: '0.5rem' }}>
                            <button 
                              className="btn btn-primary"
                              onClick={() => handleAnswerSubmit(question.id)}
                            >
                              Submit Answer
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Quick Tips */}
        <div className="dashboard-card">
          <h2>Tips for Effective Questions</h2>
          <ul style={{ paddingLeft: '1.5rem' }}>
            <li>Be specific about what you're trying to accomplish</li>
            <li>Include relevant code snippets or equations when applicable</li>
            <li>Describe what you've already tried</li>
            <li>Check if your question has already been asked</li>
            <li>Use proper formatting to make your question readable</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DoubtSupport;