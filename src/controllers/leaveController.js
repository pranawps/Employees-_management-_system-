const Leave = require('../models/Leave');

const getLeaves = async (_req, res) => {
  const leaves = await Leave.find().populate('employee').sort({ createdAt: -1 });
  return res.json(leaves);
};

const requestLeave = async (req, res) => {
  const leave = await Leave.create(req.body);
  const populated = await leave.populate('employee');
  return res.status(201).json(populated);
};

const updateLeaveStatus = async (req, res) => {
  const { status } = req.body;
  if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  const leave = await Leave.findByIdAndUpdate(
    req.params.id,
    {
      status,
      reviewedAt: new Date(),
      reviewedBy: req.admin?.email,
    },
    { new: true }
  ).populate('employee');

  if (!leave) {
    return res.status(404).json({ message: 'Leave request not found' });
  }

  return res.json(leave);
};

module.exports = { getLeaves, requestLeave, updateLeaveStatus };
