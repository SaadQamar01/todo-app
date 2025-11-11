# Todo Application

A modern, full-featured Todo application built with Angular 19, featuring user authentication, task management, drag-and-drop functionality, and state management with NgRx.

## 🚀 Features

### Core Functionality
- **User Authentication**: Secure login with JWT token management
- **Task Management**: Full CRUD operations (Create, Read, Update, Delete)
- **Drag and Drop**: Change task status by dragging between columns
- **Task Filtering**: Search tasks by title or description
- **Task Sorting**: Sort by title, date, priority, or due date
- **Task Details**: View comprehensive task information
- **Priority Management**: Set task priorities (low, medium, high)
- **Due Dates**: Set and track task due dates

### Technical Features
- **State Management**: NgRx for predictable state management
- **Responsive Design**: Mobile-friendly and accessible UI
- **Angular Material**: Modern, polished UI components
- **TypeScript**: Strong typing with interfaces and enums
- **API Integration**: Integration with dummyjson.com API with localStorage fallback
- **Route Guards**: Protected routes based on authentication
- **Error Handling**: Graceful error handling with user-friendly messages

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **npm** (v9 or higher) or **yarn**
- **Angular CLI** (v20 or higher)

## 🛠️ Installation

1. **Clone the repository** (or navigate to the project directory):
```bash
   cd todo-application
   ```

2. **Install dependencies**:
```bash
   npm install
```

## 🏃 Running the Application

### Development Server

Start the development server:
```bash
npm start
# or
ng serve
```

Navigate to `http://localhost:4200/` in your browser. The application will automatically reload when you make changes.

### Production Build

Build the application for production:
```bash
npm run build
# or
ng build
```

The build artifacts will be stored in the `dist/` directory.

## 🧪 Testing

### Unit Tests

Run unit tests with Karma:
```bash
npm test
# or
ng test
```

### Code Coverage

Generate code coverage report:
```bash
ng test --code-coverage
```

## 📁 Project Structure

```
src/
├── app/
│   ├── components/          # Feature components
│   │   ├── login/           # Login component
│   │   ├── task-list/       # Task list with drag-and-drop
│   │   ├── task-details/    # Task details view
│   │   └── task-form/       # Task creation/editing form
│   ├── guards/              # Route guards
│   │   └── auth.guard.ts   # Authentication guard
│   ├── interceptors/       # HTTP interceptors
│   │   └── auth.interceptor.ts  # JWT token interceptor
│   ├── models/             # TypeScript interfaces and enums
│   │   ├── task.model.ts   # Task data models
│   │   └── user.model.ts   # User data models
│   ├── services/           # Application services
│   │   ├── auth.service.ts # Authentication service
│   │   └── task.service.ts # Task management service
│   ├── store/              # NgRx state management
│   │   ├── auth/           # Auth state (actions, reducers, effects, selectors)
│   │   └── tasks/          # Tasks state (actions, reducers, effects, selectors)
│   ├── app.config.ts       # Application configuration
│   └── app.routes.ts       # Route configuration
├── styles.css              # Global styles
└── index.html              # Main HTML file
```

## 🔐 Authentication

### Login

The application supports authentication via:
- **API Authentication**: Uses dummyjson.com API for authentication
- **Demo Mode**: Falls back to demo mode if API authentication fails
  - Use any valid email address (e.g., `user@example.com`)
  - Use any password
  - The app will create a demo session automatically

### JWT Token Management

- Tokens are stored securely in localStorage
- Tokens are automatically attached to API requests via HTTP interceptor
- Route guards protect authenticated routes

## 📝 Task Management

### Creating Tasks

1. Click the "New Task" button in the header
2. Fill in the task details:
   - **Task Description** (required): The main task title
   - **Detailed Description** (optional): Additional details
   - **Priority** (optional): Set task priority (low, medium, high)
   - **Due Date** (optional): Set a due date for the task
   - **Status**: Toggle between "To Do" and "Completed"
3. Click "Create Task"

### Editing Tasks

1. Navigate to a task's details page
2. Click the "Edit" button
3. Modify the task details
4. Click "Update Task"

### Deleting Tasks

1. Navigate to a task's details page, or
2. Click the delete icon on a task card
3. Confirm the deletion

### Drag and Drop

- Drag tasks between "To Do" and "Completed" columns to change their status
- The drag handle appears on hover
- Visual feedback is provided during dragging

### Filtering and Sorting

- **Search**: Use the search bar to filter tasks by title or description
- **Sort**: Click sort buttons to sort by:
  - Title (alphabetical)
  - Date (creation date)
  - Priority (high, medium, low)

## 🎨 UI/UX Features

### Responsive Design
- Mobile-friendly layout
- Adaptive grid system
- Touch-friendly drag and drop
- Responsive navigation

### Accessibility
- ARIA labels for screen readers
- Keyboard navigation support
- High contrast mode support
- Focus indicators

### Material Design
- Angular Material components
- Consistent theming
- Smooth animations
- Loading indicators

## 🏗️ Architecture

### State Management (NgRx)

The application uses NgRx for state management:

- **Actions**: Define all state-changing events
- **Reducers**: Pure functions that update state
- **Effects**: Handle side effects (API calls, localStorage)
- **Selectors**: Memoized functions for efficient data access

### Services

- **AuthService**: Manages authentication state and operations
- **TaskService**: Provides task management operations and state access

### Components

All components are standalone and use:
- Angular Signals for reactive state
- Computed signals for derived state
- OnPush change detection strategy (where applicable)

## 🔒 Security Features

- **XSS Protection**: Angular's built-in sanitization
- **Input Validation**: Form validation for all inputs
- **Route Protection**: Guards prevent unauthorized access
- **Secure Token Storage**: JWT tokens stored in localStorage
- **HTTP Interceptor**: Automatically attaches tokens to requests

## 🌐 API Integration

### API Endpoints

The application integrates with [dummyjson.com](https://dummyjson.com):

- **Authentication**: `POST /auth/login`
- **Tasks**: `GET /todos`, `POST /todos/add`, `PUT /todos/:id`, `DELETE /todos/:id`

### Fallback Mechanism

If API calls fail, the application:
- Falls back to localStorage for data persistence
- Maintains full functionality offline
- Syncs with API when available

## 🚀 Performance Optimizations

- **Lazy Loading**: Routes are lazy-loaded for better initial load time
- **Memoized Selectors**: NgRx selectors prevent unnecessary recalculations
- **OnPush Change Detection**: Reduces change detection cycles
- **Virtual Scrolling**: (Can be added for large lists)
- **Code Splitting**: Automatic code splitting with Angular CLI

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🐛 Troubleshooting

### Common Issues

1. **Login not working**
   - Ensure you're using a valid email format
   - Check browser console for errors
   - Try clearing localStorage and refreshing

2. **Tasks not loading**
   - Check network connection
   - Verify API endpoint is accessible
   - Check browser console for errors

3. **Build errors**
   - Run `npm install` to ensure all dependencies are installed
   - Clear `node_modules` and reinstall if needed

## 📚 Additional Resources

- [Angular Documentation](https://angular.dev)
- [NgRx Documentation](https://ngrx.io)
- [Angular Material](https://material.angular.io)
- [TypeScript Documentation](https://www.typescriptlang.org)

## 📄 License

This project is licensed under the MIT License.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues and questions, please open an issue on the repository.

---

**Built with ❤️ using Angular 19**
