# HRM API - TypeScript Version

This is the TypeScript version of the HRM (Human Resource Management) API project.

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MySQL database
- TypeScript knowledge

## Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env` file in the root directory with the following variables:
```
DATABASE_NAME=your_database_name
DATABASE_USER=your_database_user
DATABASE_PASSWORD=your_database_password
JWT_SECRET=your_jwt_secret
AWS_REGION=your_aws_region
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
UPLOAD_URL=your_upload_url
PORT=5000
NODE_ENV=development
```

## Available Scripts

- `npm run build` - Compile TypeScript to JavaScript
- `npm run start` - Start the production server (requires build)
- `npm run dev` - Start development server with TypeScript
- `npm run server` - Start development server with nodemon and TypeScript
- `npm run type-check` - Check TypeScript types without compilation

## Development

To start the development server:
```bash
npm run dev
```

To start with auto-reload:
```bash
npm run server
```

## Production

To build and start the production server:
```bash
npm run build
npm start
```

## Project Structure

```
hrm_api/
├── config/          # Database and AWS configuration
├── controllers/     # Request handlers
├── cron/           # Scheduled jobs
├── middlewares/    # Custom middleware
├── models/         # Database models
├── routes/         # API routes
├── services/       # Business logic services
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
├── validators/     # Input validation schemas
├── server.ts       # Main server file
└── tsconfig.json   # TypeScript configuration
```

## Key Features

- **Type Safety**: Full TypeScript support with strict type checking
- **Database Models**: Sequelize models with TypeScript interfaces
- **Input Validation**: Joi schemas with TypeScript types
- **Authentication**: JWT-based authentication with middleware
- **File Upload**: Multer integration for file handling
- **Email Service**: Nodemailer for sending emails
- **PDF Generation**: Puppeteer for generating salary slips
- **AWS Integration**: S3 file upload capabilities

## API Endpoints

### Users
- `POST /api/users/registerUser` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users` - Get all users (with pagination)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/update/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Salary
- `POST /api/salary/upload/excel` - Upload salary Excel file
- `GET /api/salary` - Get salary data
- `POST /api/salary/add/:id` - Add salary for employee
- `GET /api/salary/view/:id` - View employee salary

### Salary Slips
- `POST /api/salary-slip/generate-slip` - Generate salary slip

### Media
- `POST /api/media/upload` - Upload media files

## TypeScript Benefits

1. **Type Safety**: Catch errors at compile time
2. **Better IDE Support**: Enhanced autocomplete and refactoring
3. **Self-Documenting Code**: Types serve as documentation
4. **Easier Refactoring**: Safe code changes with type checking
5. **Better Team Collaboration**: Clear interfaces and contracts

## Migration Notes

This project was migrated from JavaScript to TypeScript. Key changes include:

- All `.js` files converted to `.ts`
- Added type definitions in `/types` directory
- Updated imports to use `.js` extensions (ESM requirement)
- Added strict TypeScript configuration
- Enhanced error handling with typed errors

## Troubleshooting

### Common Issues

1. **Import Errors**: Make sure to use `.js` extensions in imports even for `.ts` files
2. **Type Errors**: Check that all interfaces are properly defined in `/types`
3. **Build Errors**: Run `npm run type-check` to identify type issues
4. **Module Resolution**: Ensure `tsconfig.json` paths are correctly configured

### Getting Help

If you encounter issues:
1. Check the TypeScript compiler output
2. Verify all dependencies are installed
3. Ensure environment variables are set correctly
4. Check database connection settings
