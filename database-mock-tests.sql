-- mock_tests metadata table
CREATE TABLE IF NOT EXISTS mock_tests (
  test_id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  duration_minutes INT NOT NULL,
  max_attempts_per_question INT DEFAULT 3,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(user_id) ON DELETE SET NULL
);

-- mapping of mock tests to existing programs
CREATE TABLE IF NOT EXISTS mock_test_programs (
  test_id INT,
  prog_id INT,
  PRIMARY KEY (test_id, prog_id),
  FOREIGN KEY (test_id) REFERENCES mock_tests(test_id) ON DELETE CASCADE,
  FOREIGN KEY (prog_id) REFERENCES programs(prog_id) ON DELETE CASCADE
);

-- records overarching mock test sessions for a student
CREATE TABLE IF NOT EXISTS mock_test_submissions (
  test_submission_id INT PRIMARY KEY AUTO_INCREMENT,
  test_id INT,
  user_id INT,
  total_score INT DEFAULT 0,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  FOREIGN KEY (test_id) REFERENCES mock_tests(test_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- tracks per-question answers for a mock test submission
CREATE TABLE IF NOT EXISTS mock_test_answers (
  answer_id INT PRIMARY KEY AUTO_INCREMENT,
  test_submission_id INT,
  prog_id INT,
  code TEXT,
  language VARCHAR(50),
  status VARCHAR(50),
  score INT DEFAULT 0,
  attempts_used INT DEFAULT 1,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (test_submission_id) REFERENCES mock_test_submissions(test_submission_id) ON DELETE CASCADE,
  FOREIGN KEY (prog_id) REFERENCES programs(prog_id) ON DELETE CASCADE
);
