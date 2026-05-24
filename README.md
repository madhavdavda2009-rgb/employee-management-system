# Employee Management System (EMS)

A modern, professional full-stack Employee Management System web application with a clean corporate dashboard interface.

## 🎯 Features

### Frontend
- ✅ **Modern UI**: Clean, professional corporate design with blue & white color scheme
- ✅ **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- ✅ **Secure Login**: Email-based authentication with JWT tokens
- ✅ **Dynamic Dashboard**: Real-time statistics with interactive charts
- ✅ **Employee Management**: Add, edit, delete, and view employee records
- ✅ **Search & Filter**: Search by name/email/role and filter by department/status
- ✅ **Attendance Tracking**: Toggle employee present/absent status
- ✅ **Data Visualization**: Department distribution and attendance charts using Chart.js
- ✅ **Form Validation**: Comprehensive client-side validation

### Backend
- ✅ **RESTful API**: Complete CRUD operations for employees
- ✅ **Authentication**: JWT-based secure authentication
- ✅ **Data Persistence**: JSON file storage (easily switchable to database)
- ✅ **Error Handling**: Comprehensive error handling and validation
- ✅ **CORS Support**: Frontend-backend communication

## 📁 Project Structure

```
employee-management-system/
├── frontend/
│   ├── index.html                 # Login page
│   ├── dashboard.html             # Main dashboard
│   ├── employees.html             # Employee list
│   ├── add-employee.html          # Add/Edit employee form
│   ├── employee-profile.html      # Employee detail view
│   ├── css/
│   │   └── styles.css             # Main stylesheet (responsive)
│   └── js/
│       ├── api.js                 # API communication
│       ├── auth.js                # Authentication logic
│       ├── utils.js               # Utility functions
│       ├── charts.js              # Chart initialization
│       ├── dashboard.js           # Dashboard logic
│       ├── employees.js           # Employee list logic
│       ├── add-employee.js        # Add/Edit form logic
│       └── employee-profile.js    # Profile page logic
├── backend/
│   ├── server.js                  # Express server setup
│   ├── package.json               # Node dependencies
│   ├── .env                       # Environment variables
│   ├── routes/
│   │   ├── auth.js                # Authentication routes
│   │   └── employees.js           # Employee API routes
│   ├── controllers/
│   │   ├── authController.js      # Login/Auth logic
│   │   └── employeeController.js  # Employee CRUD logic
│   ├── middleware/
│   │   └── auth.js                # JWT verification middleware
│   └── data/
│       └── employees.json         # Employee data storage
└── README.md                      # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)
- A modern web browser

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd employee-management-system/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```
   
   The server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd employee-management-system/frontend
   ```

2. **Start a simple HTTP server** (choose one method):

   **Option A: Using Python**
   ```bash
   # Python 3
   python -m http.server 3000
   
   # Python 2
   python -m SimpleHTTPServer 3000
   ```

   **Option B: Using Node.js**
   ```bash
   npm install -g http-server
   http-server . -p 3000
   ```

   **Option C: Using Visual Studio Code**
   - Install "Live Server" extension
   - Right-click on `index.html` and select "Open with Live Server"

3. **Access the application**
   - Open your browser and navigate to `http://localhost:3000`

## 🔐 Default Login Credentials

```
Email: admin@company.com
Password: password123
```

## 📋 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
  - Body: `{ email, password }`
  - Returns: JWT token

### Employees (All require Bearer token in Authorization header)
- `GET /api/employees` - Get all employees
- `GET /api/employees/:id` - Get specific employee
- `POST /api/employees` - Create new employee
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee
- `PUT /api/employees/:id/attendance` - Update attendance status
- `GET /api/employees/stats/departments` - Get department statistics

## 🎨 Design Highlights

### Color Scheme
- **Primary Blue**: #2563eb (corporate professional)
- **Dark Blue**: #1e40af (sidebar gradient)
- **White**: #ffffff (clean background)
- **Light Gray**: #f3f4f6 (subtle backgrounds)
- **Accent Colors**: Green (success), Red (danger)

### Responsive Breakpoints
- **Desktop**: Full sidebar + content view
- **Tablet**: Collapsed sidebar with icons
- **Mobile**: Bottom navigation with responsive layout

## 💾 Employee Data Structure

Each employee record contains:
```json
{
  "id": 1,
  "name": "John Anderson",
  "email": "john.anderson@company.com",
  "role": "Senior Developer",
  "department": "Engineering",
  "salary": 120000,
  "joiningDate": "2021-03-15",
  "status": "Present",
  "phone": "+1-555-0101",
  "address": "123 Main St, New York, NY 10001"
}
```

## 🔧 Customization

### Change API URL
If your backend runs on a different URL, update in `frontend/js/api.js`:
```javascript
const API_BASE_URL = 'http://your-server:port/api';
```

### Change Login Credentials
Update in `backend/controllers/authController.js`:
```javascript
const ADMIN_EMAIL = 'your-email@company.com';
const ADMIN_PASSWORD = 'your-password';
```

### Change Port
Update in `backend/.env`:
```
PORT=5000
```

### Add More Employees
Edit `backend/data/employees.json` and add more entries to the array.

## 🎓 Sample Workflow

1. **Login** with demo credentials
2. **View Dashboard** - See employee statistics and charts
3. **Browse Employees** - View all employees with search/filter
4. **Add Employee** - Create new employee records
5. **View Profile** - Check detailed employee information
6. **Edit Employee** - Update employee details
7. **Manage Attendance** - Toggle present/absent status
8. **Delete Employee** - Remove employee from system

## 📈 Dashboard Features

- **Total Employees Card**: Shows total employee count
- **Departments Card**: Shows number of departments
- **Present Today Card**: Live attendance count
- **Average Salary Card**: Calculated from all employees
- **Department Chart**: Bar chart showing employees per department
- **Attendance Chart**: Doughnut chart showing present vs absent
- **Recent Employees**: Table of 5 most recently added employees

## ✨ Advanced Features

### Search & Filter
- Search by employee name, email, or role
- Filter by department
- Filter by attendance status
- Real-time filtering updates

### Form Validation
- Required field validation
- Email format validation
- Salary number validation
- Error message display

### Attendance Management
- Toggle present/absent status
- Visual status indicators
- Real-time updates
- Attendance chart updates

### Charts & Analytics
- Interactive bar chart for departments
- Interactive doughnut chart for attendance
- Chart.js integration for responsiveness

## 🐛 Troubleshooting

### Backend won't start
- Check if port 5000 is already in use
- Install all dependencies: `npm install`
- Verify Node.js is installed: `node --version`

### Frontend can't connect to backend
- Ensure backend is running on port 5000
- Check CORS is enabled in `backend/server.js`
- Verify API_BASE_URL in `frontend/js/api.js`

### Login fails
- Use exact credentials: `admin@company.com` / `password123`
- Clear browser localStorage and try again
- Check browser console for error messages

### Charts not displaying
- Ensure Chart.js CDN is accessible
- Check browser console for JavaScript errors

## 📱 Browser Compatibility

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🔒 Security Notes

This is a demo application. For production:
1. Use proper database (MongoDB, PostgreSQL, etc.)
2. Hash passwords with bcryptjs
3. Use environment variables for sensitive data
4. Implement refresh tokens
5. Add rate limiting
6. Use HTTPS
7. Validate all inputs on backend

## 📝 Future Enhancements

- Database integration (MongoDB/PostgreSQL)
- User role-based access control
- Department management
- Salary history tracking
- Leave management
- Performance reviews
- Email notifications
- Export to CSV/PDF
- Advanced filtering and sorting
- Bulk operations
- Audit logs

## 📄 License

This project is open source and available under the MIT License.

## 💬 Support

For issues or questions:
- Check the GitHub issues section
- Review the code comments
- Check browser console for errors
- Verify backend is running

## 👨‍💻 Development

### Running in Development Mode

Backend:
```bash
cd backend
npm install
npm run dev  # Uses nodemon for auto-restart
```

Frontend:
- Use Live Server in VS Code for hot reload
- Or use: `http-server . -c-1` (no cache)

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [JavaScript Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [Chart.js Documentation](https://www.chartjs.org/)
- [REST API Best Practices](https://restfulapi.net/)

---

**Created for:** Learning Full-Stack Development  
**Difficulty Level:** Intermediate  
**Time to Complete:** 2-3 hours for understanding and customization

Happy coding! 🎉
