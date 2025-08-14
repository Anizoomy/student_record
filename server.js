const express = require('express');
const mysql = require('mysql2');
const { v4: uuid } = require('uuid');
const PORT = 3030

const database = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'olayemihabeebolawale',
  database: 'students_record'
});

database.connect((error) => {
  if (error) {
    console.log('Errorconnecting to database', error.message);

  } else {
    console.log('Database connected successfully');

  }
});

database.query('CREATE TABLE IF NOT EXISTS students(student_id VARCHAR(100) PRIMARY KEY NOT NULL, fullName VARCHAR(100) NOT NULL, stack VARCHAR(100) NOT NULL, email VARCHAR(100) NOT NULL )', (error) => {
  if (error) {
    console.log('Error creating table: ', error.message);

  } else {
    console.log('Table created successfully  or Exists');

  }
});

database.query(`CREATE TABLE IF NOT EXISTS scores(score_id VARCHAR(100) PRIMARY KEY NOT NULL, student_id VARCHAR(100) NOT NULL, punctuality_score INT NOT NULL, assignment_score INT NOT NULL, total_score INT,
FOREIGN KEY (student_id) REFERENCES students(student_id))`, (error) => {
  if (error) {
    console.log('Error creating table: ', error.message);

  } else {
    console.log('Table created successfully  or Exists');

  }
})



const app = express()
app.use(express.json());


app.post('/students', (req, res) => {
  const { fullName, stack, email, punctuality_score, assignment_score } = req.body;

  const student_id = uuid();
  const score_id = uuid();
  const total_score = punctuality_score + assignment_score;

  database.query(
    `INSERT INTO students (student_id, fullName, stack, email) VALUES (?, ?, ?, ?)`,
    [student_id, fullName, stack, email],
    (err) => {
      if (err) {
         res.status(500).json({ message: 'Error adding student', error: err.message });
      }

      database.query(
        `INSERT INTO scores (score_id, student_id, punctuality_score, assignment_score, total_score) VALUES (?, ?, ?, ?, ?)`,
        [score_id, student_id, punctuality_score, assignment_score, total_score],
        (err) => {
          if (err) {
             res.status(500).json({ message: 'Error adding score', error: err.message });
          } else { res.status(201).json({
            message: 'Student and score added successfully',
            student_id,
            score_id
          })
        }
        }
      );
    }
  );
});


app.patch('/students/:id', (req, res) => {
  const id = req.params.id;           
  const { stack, fullName } = req.body;        
  database.query(
    `UPDATE students SET stack = ?, fullName = ? WHERE student_id = ?`,
    [stack, fullName, id],
    (error, result) => {
      if (error) {
        return res.status(500).json({
          message: 'Error updating student',
          error: error.message
        });
      } else if (result.affectedRows === 0) {
        return res.status(404).json({
          message: `Student with ID: ${id} not found`
        });
      } else { res.status(200).json({
        message: 'Student updated successfully',
        affectedRows: result.affectedRows
      });
    }
  }
  );
});

app.delete('/students/:id', (req, res) => { 
  const { id } = req.params;

  database.query('DELETE FROM scores WHERE student_id = ?', [id], (error) => {
    if (error) {
       res.status(500).json({
        message: 'Error deleting student scores',
        error: error.message
      });
    }

  
    database.query('DELETE FROM students WHERE student_id = ?', [id], (error, result) => {
      if (error) {
        return res.status(500).json({
          message: 'Error deleting student', 
          error: error.message
        });
      } else if (result.affectedRows === 0) {
         res.status(404).json({
          message: `Student with ID: ${id} not found`
        });
      } else {
       res.status(200).json({
        message: 'Student and scores deleted successfully'
      })
    }
    });
  });
});


app.get('/students-scores', (req, res) => {
    database.query(
        "SELECT students.student_id, students.fullName, students.stack, scores.punctuality_score, scores.assignment_score, scores.total_score FROM students LEFT JOIN scores ON students.student_id = scores.student_id",
        (err, results) => {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json(results);
            }
        }
    );
});

app.get('/scores-students', (req, res) => {
    database.query(
        "SELECT scores.score_id, scores.student_id, scores.punctuality_score, scores.assignment_score, scores.total_score, students.full_name, students.stack FROM scores LEFT JOIN students ON scores.student_id = students.student_id",
        (error, results) => {
            if (error) {
                return res.status(500).json({
                    message: 'Error retrieving scores and students',
                    error: error.message
                });
            }
            res.status(200).json(results);
        }
    );
});





app.listen(PORT, () => {
  console.log(`Server is running on Port: ${PORT}`);

});