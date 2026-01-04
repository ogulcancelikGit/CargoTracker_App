/**
 * Test Controller
 * Runs automated tests and returns results
 */

const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

// Run all tests
exports.runAllTests = async (req, res) => {
  try {
    console.log('🧪 Running all tests...');
    
    const testCommand = 'npx jest --json --coverage --testLocationInResults';
    
    exec(testCommand, { cwd: path.join(__dirname, '..') }, (error, stdout, stderr) => {
      try {
        // Parse Jest JSON output
        const lines = stdout.split('\n');
        const jsonLine = lines.find(line => line.trim().startsWith('{'));
        
        if (!jsonLine) {
          return res.status(500).json({
            success: false,
            message: 'Failed to parse test results',
            output: stdout
          });
        }

        const results = JSON.parse(jsonLine);
        
        // Format results
        const formatted = {
          success: results.success,
          numTotalTests: results.numTotalTests,
          numPassedTests: results.numPassedTests,
          numFailedTests: results.numFailedTests,
          numPendingTests: results.numPendingTests,
          testResults: results.testResults.map(file => ({
            name: path.basename(file.name, '.test.js'),
            status: file.status,
            numPassingTests: file.numPassingTests,
            numFailingTests: file.numFailingTests,
            duration: file.perfStats?.runtime || 0,
            tests: file.assertionResults.map(test => ({
              title: test.title,
              status: test.status,
              duration: test.duration,
              failureMessages: test.failureMessages
            }))
          })),
          startTime: results.startTime,
          endTime: new Date().getTime(),
          duration: results.testResults.reduce((acc, file) => 
            acc + (file.perfStats?.runtime || 0), 0
          )
        };

        res.json({
          success: true,
          data: formatted
        });
      } catch (parseError) {
        console.error('Parse error:', parseError);
        res.status(500).json({
          success: false,
          message: 'Failed to parse test results',
          error: parseError.message,
          output: stdout.substring(0, 1000)
        });
      }
    });
  } catch (error) {
    console.error('Test execution error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to run tests',
      error: error.message
    });
  }
};

// Get test coverage
exports.getCoverage = async (req, res) => {
  try {
    const coveragePath = path.join(__dirname, '..', 'coverage', 'coverage-summary.json');
    
    if (!fs.existsSync(coveragePath)) {
      return res.status(404).json({
        success: false,
        message: 'Coverage data not found. Run tests first.'
      });
    }

    const coverageData = JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
    
    const summary = {
      lines: coverageData.total.lines.pct,
      statements: coverageData.total.statements.pct,
      functions: coverageData.total.functions.pct,
      branches: coverageData.total.branches.pct
    };

    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Coverage error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get coverage data',
      error: error.message
    });
  }
};

// Get available tests
exports.getAvailableTests = async (req, res) => {
  try {
    const testsDir = path.join(__dirname, '..', 'tests');
    const testFiles = fs.readdirSync(testsDir)
      .filter(file => file.endsWith('.test.js'))
      .map(file => ({
        name: file,
        displayName: file.replace('.test.js', ''),
        path: path.join(testsDir, file)
      }));

    res.json({
      success: true,
      data: testFiles
    });
  } catch (error) {
    console.error('Get tests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get test files',
      error: error.message
    });
  }
};

module.exports = exports;
