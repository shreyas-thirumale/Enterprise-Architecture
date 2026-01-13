const express = require("express");
const { maskDatabaseResults } = require("../middleware/dataMasking");
const router = express.Router();

// Mock user database for demonstration
const mockUsers = [
  {
    id: 1,
    email: "john.doe@company.com",
    firstName: "John",
    lastName: "Doe",
    phone: "+1-555-123-4567",
    address: "123 Main St, Anytown, ST 12345",
    creditCard: "4111-1111-1111-1111",
    role: "admin"
  },
  {
    id: 2,
    email: "jane.smith@company.com",
    firstName: "Jane",
    lastName: "Smith",
    phone: "+1-555-987-6543",
    address: "456 Oak Ave, Somewhere, ST 67890",
    creditCard: "5555-5555-5555-4444",
    role: "user"
  },
  {
    id: 3,
    email: "bob.wilson@company.com",
    firstName: "Bob",
    lastName: "Wilson",
    phone: "+1-555-456-7890",
    address: "789 Pine Rd, Elsewhere, ST 11111",
    creditCard: "3782-822463-10005",
    role: "user"
  }
];

// GET /users - List all users (with data masking in non-prod)
router.get("/", (req, res) => {
  try {
    // In a real app, this would be a database query
    let users = [...mockUsers];
    
    // Apply data masking for non-production environments
    users = maskDatabaseResults(users, {
      useSynthetic: process.env.USE_SYNTHETIC_DATA === 'true'
    });
    
    res.json({
      success: true,
      users: users,
      environment: process.env.NODE_ENV || 'development',
      dataMasked: process.env.NODE_ENV !== 'production'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch users",
      message: error.message
    });
  }
});

// GET /users/:id - Get specific user (with data masking in non-prod)
router.get("/:id", (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    let user = mockUsers.find(u => u.id === userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }
    
    // Apply data masking for non-production environments
    user = maskDatabaseResults(user, {
      useSynthetic: process.env.USE_SYNTHETIC_DATA === 'true'
    });
    
    res.json({
      success: true,
      user: user,
      environment: process.env.NODE_ENV || 'development',
      dataMasked: process.env.NODE_ENV !== 'production'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch user",
      message: error.message
    });
  }
});

// POST /users - Create new user (data will be masked in response for non-prod)
router.post("/", (req, res) => {
  try {
    const { email, firstName, lastName, phone, address, role } = req.body;
    
    // Validate required fields
    if (!email || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        error: "Email, firstName, and lastName are required"
      });
    }
    
    // Create new user (in real app, save to database)
    const newUser = {
      id: mockUsers.length + 1,
      email,
      firstName,
      lastName,
      phone: phone || null,
      address: address || null,
      creditCard: null, // Never store credit cards in real apps!
      role: role || "user",
      createdAt: new Date().toISOString()
    };
    
    // Add to mock database
    mockUsers.push(newUser);
    
    // Apply data masking for response in non-production
    const responseUser = maskDatabaseResults(newUser, {
      useSynthetic: process.env.USE_SYNTHETIC_DATA === 'true'
    });
    
    res.status(201).json({
      success: true,
      user: responseUser,
      message: "User created successfully",
      environment: process.env.NODE_ENV || 'development',
      dataMasked: process.env.NODE_ENV !== 'production'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to create user",
      message: error.message
    });
  }
});

module.exports = router;