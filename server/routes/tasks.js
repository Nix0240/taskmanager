const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Task = require('../models/Task');
const User = require('../models/User');

// @route   GET api/tasks
// @desc    Get all tasks (with pagination)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Users see only their tasks, Admins see all? 
    // Requirement says "Allow users to add and edit tasks". 
    // Usually admins can see everything, but let's stick to:
    // Normal users see their own tasks.
    // Admin users see all tasks (optional, but good for admin dashboard).
    // Let's implement: Users see their own tasks.
    
    let query = { user: req.user.id };
    
    // If admin, maybe we want to see all? The requirement doesn't explicitly say admins manage EVERYONE's tasks, 
    // but "Only Admin users should be able to delete tasks" implies they might see them.
    // For now, let's keep it simple: Everyone sees their own tasks. 
    // Admin privilege is specifically about DELETING.
    // Wait, if Admin can delete tasks, they must be able to SEE them.
    // So if Admin, remove the user filter?
    
    // Let's check the user role from the DB or token
    // req.user.role is available from the token
    
    if (req.user.role === 'admin') {
        query = {}; // Admin sees all tasks
    }

    const tasks = await Task.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username'); // Populate user info for admin view

    const total = await Task.countDocuments(query);

    res.json({
      tasks,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/tasks
// @desc    Create a new task
// @access  Private
router.post('/', auth, async (req, res) => {
  const { title, description, status } = req.body;

  try {
    const newTask = new Task({
      title,
      description,
      status,
      user: req.user.id
    });

    const task = await newTask.save();
    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/tasks/:id
// @desc    Update a task
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { title, description, status } = req.body;

  // Build task object
  const taskFields = {};
  if (title) taskFields.title = title;
  if (description) taskFields.description = description;
  if (status) taskFields.status = status;

  try {
    let task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ msg: 'Task not found' });

    // Make sure user owns task or is admin
    // Requirement: "Allow users to add and edit tasks."
    // Doesn't say admins can edit others' tasks, but usually yes.
    // Let's allow owner OR admin to edit.
    if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: taskFields },
      { new: true }
    );

    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/tasks/:id
// @desc    Delete a task
// @access  Private (Admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ msg: 'Task not found' });

    // Check user role
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admins only.' });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({ msg: 'Task removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
