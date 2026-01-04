import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './TestRunner.css';

const TestRunner = () => {
  const [testResults, setTestResults] = useState(null);
  const [coverage, setCoverage] = useState(null);
  const [availableTests, setAvailableTests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchAvailableTests();
  }, []);

  const fetchAvailableTests = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/tests/available`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAvailableTests(res.data.data);
    } catch (err) {
      console.error('Fetch tests error:', err);
    }
  };

  const runTests = async () => {
    try {
      setLoading(true);
      setError('');
      
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_URL}/tests/run`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setTestResults(res.data.data);
      
      // Fetch coverage after tests run
      setTimeout(() => fetchCoverage(), 500);
      
      setLoading(false);
    } catch (err) {
      console.error('Run tests error:', err);
      setError(err.response?.data?.message || 'Failed to run tests');
      setLoading(false);
    }
  };

  const fetchCoverage = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/tests/coverage`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCoverage(res.data.data);
    } catch (err) {
      console.error('Fetch coverage error:', err);
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'passed') return '✅';
    if (status === 'failed') return '❌';
    return '⏸️';
  };

  const getStatusColor = (status) => {
    if (status === 'passed') return 'success';
    if (status === 'failed') return 'error';
    return 'pending';
  };

  const getCoverageColor = (percent) => {
    if (percent >= 80) return 'success';
    if (percent >= 60) return 'warning';
    return 'error';
  };

  return (
    <div className="test-runner">
      <div className="test-header">
        <div>
          <h2>🧪 Automated Test Runner</h2>
          <p>Run and monitor backend unit tests</p>
        </div>
        <button 
          onClick={runTests} 
          disabled={loading}
          className="run-btn"
        >
          {loading ? '⏳ Running...' : '▶️ Run All Tests'}
        </button>
      </div>

      {error && (
        <div className="error-banner">
          ❌ {error}
        </div>
      )}

      {/* Available Tests */}
      <div className="available-tests">
        <h3>📋 Available Test Suites ({availableTests.length})</h3>
        <div className="test-files">
          {availableTests.map((test, idx) => (
            <div key={idx} className="test-file-chip">
              📄 {test.displayName}
            </div>
          ))}
        </div>
      </div>

      {/* Test Results */}
      {testResults && (
        <div className="results-section">
          {/* Summary Cards */}
          <div className="summary-grid">
            <div className="summary-card">
              <div className="summary-icon">✅</div>
              <div className="summary-content">
                <h3>{testResults.numPassedTests}</h3>
                <p>Passed</p>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-icon">❌</div>
              <div className="summary-content">
                <h3>{testResults.numFailedTests}</h3>
                <p>Failed</p>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-icon">📊</div>
              <div className="summary-content">
                <h3>{testResults.numTotalTests}</h3>
                <p>Total Tests</p>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-icon">⏱️</div>
              <div className="summary-content">
                <h3>{(testResults.duration / 1000).toFixed(2)}s</h3>
                <p>Duration</p>
              </div>
            </div>
          </div>

          {/* Coverage */}
          {coverage && (
            <div className="coverage-card">
              <h3>📈 Test Coverage</h3>
              <div className="coverage-grid">
                <div className="coverage-item">
                  <span className="coverage-label">Lines</span>
                  <span className={`coverage-value ${getCoverageColor(coverage.lines)}`}>
                    {coverage.lines.toFixed(1)}%
                  </span>
                </div>
                <div className="coverage-item">
                  <span className="coverage-label">Statements</span>
                  <span className={`coverage-value ${getCoverageColor(coverage.statements)}`}>
                    {coverage.statements.toFixed(1)}%
                  </span>
                </div>
                <div className="coverage-item">
                  <span className="coverage-label">Functions</span>
                  <span className={`coverage-value ${getCoverageColor(coverage.functions)}`}>
                    {coverage.functions.toFixed(1)}%
                  </span>
                </div>
                <div className="coverage-item">
                  <span className="coverage-label">Branches</span>
                  <span className={`coverage-value ${getCoverageColor(coverage.branches)}`}>
                    {coverage.branches.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Detailed Results */}
          <div className="detailed-results">
            <h3>📝 Detailed Results</h3>
            {testResults.testResults.map((file, idx) => (
              <div key={idx} className="test-file-result">
                <div className="test-file-header">
                  <span className="test-file-name">
                    {getStatusIcon(file.status)} {file.name}
                  </span>
                  <span className="test-file-stats">
                    {file.numPassingTests}/{file.numPassingTests + file.numFailingTests} passed
                    {' • '}
                    {(file.duration / 1000).toFixed(2)}s
                  </span>
                </div>

                <div className="test-list">
                  {file.tests.map((test, testIdx) => (
                    <div key={testIdx} className={`test-item ${getStatusColor(test.status)}`}>
                      <span className="test-icon">{getStatusIcon(test.status)}</span>
                      <span className="test-title">{test.title}</span>
                      <span className="test-duration">{test.duration}ms</span>
                      
                      {test.failureMessages && test.failureMessages.length > 0 && (
                        <div className="test-error">
                          <pre>{test.failureMessages[0]}</pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!testResults && !loading && (
        <div className="empty-state">
          <div className="empty-icon">🧪</div>
          <h3>No Test Results</h3>
          <p>Click "Run All Tests" to start testing</p>
        </div>
      )}
    </div>
  );
};

export default TestRunner;
