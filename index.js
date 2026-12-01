const express = require('express')
const pool= require('./db');

const app = express();
const PORT = 3003;
const cors = require('cors');
app.use(cors());
app.use(express.json())

app.post('/api/students',async (req,res) =>{
    const {name, email, studentId, course, mealPlan} = req.body;
    if(!name || !email || !studentId || !course || !mealPlan) {
        return res.status(400).json({error: "All fields are required"});
    }
    try {
        const result = await pool.query(
        'INSERT INTO student_account (name, student_email, student_id, student_course, meal_plan) VALUES ($1, $2, $3, $4, $5) RETURNING *;',
        [name, email, studentId, course, mealPlan]
    );
    res.status(201).json({
        message: "Student registered successfully!!",
        student: result.rows[0] 
    });
} catch (error) {
    if(error.code === '23505') {
        return res.status(409).json({error: "email or studentId already exists"

        });
    }   
    console.error('Error registering student:', error);
    return res.status(500).json({error: "Internal server error"});
}
  

});

app.get('/api/students', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                name,
                student_email AS email,
                student_id,
                student_course AS course,
                meal_plan
            FROM student_account
        `);
        res.status(200).json({ students: result.rows });
    } catch (error) {
        console.error('error:', error);
        res.status(500).json({ error: 'Internal server error' })
    }
});

app.put('/api/students/:studentId', async (req, res) => {
    const { studentId } = req.params;
    const { name, email, course, mealPlan } = req.body;
    try {
        const result = await pool.query(
            'UPDATE student_account SET name = $1, student_email = $2, student_course = $3, meal_plan = $4 WHERE student_id = $5 RETURNING *;',
            [name, email, course, mealPlan, studentId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.status(200).json({
            message: 'Student information updated successfully!!',
            student: result.rows[0]
        });
    } catch (error) {
        console.error('Error updating student information:', error);
        res.status(500).json({ error: 'Internal server error' });
    }   

});

app.delete('/api/students/:studentId', async (req, res) => {
    const { studentId } = req.params;
    try {
        const result = await pool.query(
            'DELETE FROM student_account WHERE student_id = $1 RETURNING *;',
            [studentId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.status(200).json({
            message: 'Student deleted successfully!!',
            student: result.rows[0]
        });
    } catch (error) {
        console.error('Error deleting student:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});


const server = app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

