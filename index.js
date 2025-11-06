
// Import required modules
const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
// Initialize app
const app = express();
app.use(express.json());
// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB connected successfully"))
.catch((err) => console.log(" Database connection error:",
err.message));
// Define Schemas (Database Structure)
const { Schema } = mongoose;
// Company Schema - One company can have many employees
const companySchema = new Schema({
name: String,
industry: String,
employees: [{ type: Schema.Types.ObjectId, ref: 'Employee'
}] // Reference to Employee collection
});
// Employee Schema - Each employee belongs to one company
const employeeSchema = new Schema({
name: String,
position: String,
salary: Number,
company: { type: Schema.Types.ObjectId, ref: 'Company' }
 // Reference back to Company
});
// Create Models
const Company = mongoose.model('Company', companySchema);
const Employee = mongoose.model('Employee', employeeSchema);
// ROUTES (APIs)
// Create a Company
app.post('/companies', async (req, res) => {
try {
const company = await Company.create(req.body);
res.json(company);
} catch (err) {
res.status(500).json({ error: err.message });
}
});
// Add Employee to a Company
app.post('/employees', async (req, res) => {
try {
const employee = await Employee.create(req.body);
// Add the employee ID to the company's employee list
await Company.findByIdAndUpdate(employee.company, {
$push: { employees: employee._id },
});
res.json(employee);
} catch (err) {
res.status(500).json({ error: err.message });
}
})
// Get All Employees of a Company
app.get('/companies/:id/employees', async (req, res) => {
try {
const company = await
Company.findById(req.params.id).populate('employees');
res.json(company);
} catch (err) {
res.status(500).json({ error: err.message });
}
});
//Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(` Server running on
http://localhost:${PORT}`));
