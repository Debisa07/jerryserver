# SheRise Backend API

Backend API for SheRise - A digital platform empowering women entrepreneurs through mentorship, funding access, skill development, and community support.

## 🎯 Problem Statement

Women entrepreneurs face significantly higher failure rates compared to men due to:
- **Limited access to funding** (women receive only 2% of venture capital)
- **Lack of mentorship** and professional networks
- **Skills gaps** in business management and digital tools
- **Isolation** and lack of peer support

## 💡 Our Solution

SheRise provides a comprehensive digital ecosystem that addresses these challenges through:

1. **Expert Mentorship** - Connect with successful women entrepreneurs and industry experts
2. **Funding Access** - Discover grants, loans, and investment opportunities
3. **SkillUp Courses** - Master essential business skills through free courses
4. **Community Forum** - Join a supportive network of women entrepreneurs
5. **Business Analytics** - Track progress with data-driven insights

## 🚀 Features

### Authentication & User Management
- User registration and login with JWT authentication
- Role-based access control (Entrepreneur, Mentor, Investor)
- Profile management with business information

### Mentorship System
- Request mentorship sessions with expert mentors
- Schedule and manage sessions
- Provide feedback and ratings
- Track action items and progress

### Funding Opportunities
- Browse grants, loans, and investment opportunities
- Filter by type, industry, and eligibility
- Apply for funding with document uploads
- Track application status

### Course Platform
- Access free business courses
- Track learning progress
- Rate and review courses
- Get certificates upon completion

### Community Forum
- Create and share posts
- Comment and engage with community
- Like and save posts
- Search and filter by category

### Analytics Dashboard
- Track course completion
- Monitor mentorship sessions
- View funding applications
- Measure community engagement

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (v6 or higher)
- npm or yarn

## 🛠️ Installation

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and configure:
   - `MONGODB_URI` - Your MongoDB connection string
   - `JWT_SECRET` - A secure random string for JWT tokens
   - `PORT` - Server port (default: 5000)

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   
   # Or use MongoDB Atlas (cloud)
   # Update MONGODB_URI in .env with your Atlas connection string
   ```

5. **Seed the database (optional)**
   ```bash
   npm run seed
   ```
   
   This creates demo data including:
   - 5 test users (entrepreneurs, mentors, investors)
   - 3 sample courses
   - 3 funding opportunities
   - Community posts

6. **Start the server**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

The API will be available at `http://localhost:5000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "Jane",
  "lastName": "Doe",
  "email": "jane@example.com",
  "password": "password123",
  "role": "entrepreneur",
  "businessName": "Jane's Bakery",
  "industry": "Food & Beverage"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "jane@example.com",
  "password": "password123"
}
```

Response includes JWT token:
```json
{
  "status": "success",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### User Endpoints

#### Get All Users
```http
GET /api/users?role=mentor&industry=Technology
Authorization: Bearer <token>
```

#### Get User by ID
```http
GET /api/users/:id
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /api/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "bio": "Updated bio",
  "skills": ["Marketing", "Sales"],
  "website": "https://example.com"
}
```

### Mentorship Endpoints

#### Request Mentorship
```http
POST /api/mentorship/request
Authorization: Bearer <token>
Content-Type: application/json

{
  "mentorId": "user_id",
  "title": "Help with Marketing Strategy",
  "description": "Need guidance on digital marketing",
  "topics": ["Marketing", "Social Media"],
  "goals": ["Increase online presence", "Build brand"],
  "scheduledDate": "2025-11-01T10:00:00Z"
}
```

#### Get My Sessions
```http
GET /api/mentorship/sessions?status=pending
Authorization: Bearer <token>
```

#### Update Session
```http
PUT /api/mentorship/sessions/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "accepted",
  "meetingLink": "https://zoom.us/j/123456"
}
```

### Funding Endpoints

#### Get Funding Opportunities
```http
GET /api/funding?type=grant&status=open
```

#### Apply for Funding
```http
POST /api/funding/:id/apply
Authorization: Bearer <token>
Content-Type: application/json

{
  "documents": [
    {
      "name": "Business Plan",
      "url": "https://..."
    }
  ],
  "notes": "Additional information"
}
```

#### Get My Applications
```http
GET /api/funding/my/applications
Authorization: Bearer <token>
```

### Course Endpoints

#### Get All Courses
```http
GET /api/courses?category=finance&level=beginner
```

#### Enroll in Course
```http
POST /api/courses/:id/enroll
Authorization: Bearer <token>
```

#### Update Progress
```http
PUT /api/courses/:id/progress
Authorization: Bearer <token>
Content-Type: application/json

{
  "lessonNumber": 1,
  "completed": true
}
```

#### Rate Course
```http
POST /api/courses/:id/rate
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 5,
  "review": "Excellent course!"
}
```

### Community Endpoints

#### Get Posts
```http
GET /api/community/posts?category=question&sort=popular
```

#### Create Post
```http
POST /api/community/posts
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "My Success Story",
  "content": "Here's how I grew my business...",
  "category": "success_story",
  "tags": ["success", "growth"]
}
```

#### Like Post
```http
POST /api/community/posts/:id/like
Authorization: Bearer <token>
```

#### Add Comment
```http
POST /api/community/posts/:id/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Great post! Thanks for sharing."
}
```

### Analytics Endpoints

#### Get Dashboard Stats
```http
GET /api/analytics/dashboard
Authorization: Bearer <token>
```

#### Get Platform Stats
```http
GET /api/analytics/platform
```

## 🧪 Test Accounts

After running `npm run seed`, use these accounts:

| Email | Password | Role |
|-------|----------|------|
| sarah@example.com | password123 | Entrepreneur |
| maria@example.com | password123 | Mentor |
| jennifer@example.com | password123 | Investor |
| amara@example.com | password123 | Entrepreneur |
| lisa@example.com | password123 | Mentor |

## 🗄️ Database Schema

### User Model
- Authentication (email, password)
- Profile (name, bio, avatar)
- Role-specific fields (entrepreneur, mentor, investor)
- Skills, interests, social links
- Platform activity tracking

### Course Model
- Course information (title, description, category)
- Lessons with video content
- Student enrollments with progress tracking
- Ratings and reviews

### MentorshipSession Model
- Mentor and mentee references
- Session details (title, description, date)
- Status tracking (pending, accepted, completed)
- Feedback from both parties
- Action items and follow-ups

### FundingOpportunity Model
- Funding details (type, amount, provider)
- Eligibility criteria
- Application tracking
- Success stories

### CommunityPost Model
- Post content (title, content, category)
- Author reference
- Likes and comments
- Tags for searchability

## 🔒 Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Role-based authorization
- Input validation
- CORS protection
- Environment variable configuration

## 🚀 Deployment

### Deploy to Heroku

1. Create Heroku app
   ```bash
   heroku create sherise-api
   ```

2. Add MongoDB Atlas addon or set MONGODB_URI
   ```bash
   heroku config:set MONGODB_URI=your_mongodb_uri
   heroku config:set JWT_SECRET=your_secret
   ```

3. Deploy
   ```bash
   git push heroku main
   ```

### Deploy to Railway/Render

1. Connect your GitHub repository
2. Set environment variables in dashboard
3. Deploy automatically on push

## 📊 API Response Format

### Success Response
```json
{
  "status": "success",
  "data": {
    "user": { ... }
  }
}
```

### Error Response
```json
{
  "status": "error",
  "message": "Error description"
}
```

### List Response
```json
{
  "status": "success",
  "results": 10,
  "data": {
    "items": [ ... ]
  }
}
```

## 🤝 Contributing

This is a hackathon project. For improvements:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

MIT License - feel free to use this project for your own purposes.

## 🆘 Support

For issues or questions:
- Check the API documentation above
- Review the code comments
- Test with the provided seed data

## 🎯 Impact Metrics

This platform aims to:
- **Reduce failure rates** of women-led businesses by 40%
- **Increase funding access** for women entrepreneurs by 3x
- **Provide free education** to 10,000+ women entrepreneurs
- **Build a community** of 50,000+ supportive members

---

Built with ❤️ for women entrepreneurs worldwide
