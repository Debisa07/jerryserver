import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Course from '../models/Course.js';
import FundingOpportunity from '../models/FundingOpportunity.js';
import CommunityPost from '../models/CommunityPost.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sherise');
    console.log('📦 Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    await FundingOpportunity.deleteMany({});
    await CommunityPost.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create Users
    const users = await User.create([
      {
        firstName: 'Sarah',
        lastName: 'Johnson',
        email: 'sarah@example.com',
        password: 'password123',
        role: 'entrepreneur',
        businessName: 'TechStyle Boutique',
        industry: 'Fashion & Technology',
        location: 'New York, USA',
        businessStage: 'growing',
        bio: 'Founder of TechStyle, merging fashion with sustainable technology.',
        skills: ['E-commerce', 'Marketing', 'Product Design'],
        isVerified: true
      },
      {
        firstName: 'Dr. Maria',
        lastName: 'Rodriguez',
        email: 'maria@example.com',
        password: 'password123',
        role: 'mentor',
        industry: 'Business Consulting',
        location: 'San Francisco, USA',
        expertise: ['Business Strategy', 'Financial Planning', 'Leadership'],
        yearsOfExperience: 15,
        bio: 'Business consultant with 15+ years helping women entrepreneurs scale their businesses.',
        isVerified: true
      },
      {
        firstName: 'Jennifer',
        lastName: 'Chen',
        email: 'jennifer@example.com',
        password: 'password123',
        role: 'investor',
        industry: 'Venture Capital',
        location: 'London, UK',
        investmentRange: { min: 50000, max: 500000 },
        investmentFocus: ['Technology', 'Healthcare', 'Education'],
        bio: 'Angel investor focused on women-led startups in tech and healthcare.',
        isVerified: true
      },
      {
        firstName: 'Amara',
        lastName: 'Okafor',
        email: 'amara@example.com',
        password: 'password123',
        role: 'entrepreneur',
        businessName: 'EduTech Africa',
        industry: 'Education Technology',
        location: 'Lagos, Nigeria',
        businessStage: 'startup',
        bio: 'Building accessible education technology for African communities.',
        skills: ['EdTech', 'Mobile Development', 'Community Building'],
        isVerified: true
      },
      {
        firstName: 'Lisa',
        lastName: 'Thompson',
        email: 'lisa@example.com',
        password: 'password123',
        role: 'mentor',
        industry: 'Digital Marketing',
        location: 'Toronto, Canada',
        expertise: ['Digital Marketing', 'Social Media', 'Brand Strategy'],
        yearsOfExperience: 10,
        bio: 'Digital marketing expert specializing in helping women entrepreneurs build their online presence.',
        isVerified: true
      }
    ]);

    console.log('✅ Created users');

    // Create Courses
    const courses = await Course.create([
      {
        title: 'Financial Planning for Women Entrepreneurs',
        description: 'Master the fundamentals of business finance, budgeting, and financial planning to ensure your business thrives.',
        instructor: users[1]._id,
        category: 'finance',
        level: 'beginner',
        duration: 8,
        price: 0,
        thumbnail: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f',
        lessons: [
          {
            title: 'Understanding Business Finances',
            description: 'Learn the basics of business accounting and financial statements',
            duration: 45,
            order: 1
          },
          {
            title: 'Creating a Budget',
            description: 'How to create and maintain an effective business budget',
            duration: 60,
            order: 2
          },
          {
            title: 'Cash Flow Management',
            description: 'Master cash flow forecasting and management',
            duration: 50,
            order: 3
          }
        ],
        tags: ['finance', 'budgeting', 'accounting'],
        isPublished: true,
        publishedAt: new Date()
      },
      {
        title: 'Digital Marketing Mastery',
        description: 'Learn how to market your business effectively online, from social media to email marketing.',
        instructor: users[4]._id,
        category: 'marketing',
        level: 'intermediate',
        duration: 10,
        price: 0,
        thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f',
        lessons: [
          {
            title: 'Social Media Strategy',
            description: 'Build an effective social media presence',
            duration: 55,
            order: 1
          },
          {
            title: 'Content Marketing',
            description: 'Create compelling content that converts',
            duration: 60,
            order: 2
          },
          {
            title: 'Email Marketing',
            description: 'Build and nurture your email list',
            duration: 45,
            order: 3
          }
        ],
        tags: ['marketing', 'social media', 'digital'],
        isPublished: true,
        publishedAt: new Date()
      },
      {
        title: 'Leadership Skills for Women in Business',
        description: 'Develop essential leadership skills to inspire your team and grow your business.',
        instructor: users[1]._id,
        category: 'leadership',
        level: 'advanced',
        duration: 12,
        price: 0,
        thumbnail: 'https://images.unsplash.com/photo-1552664730-d307ca884978',
        lessons: [
          {
            title: 'Leadership Fundamentals',
            description: 'Core principles of effective leadership',
            duration: 50,
            order: 1
          },
          {
            title: 'Team Building',
            description: 'How to build and manage high-performing teams',
            duration: 60,
            order: 2
          }
        ],
        tags: ['leadership', 'management', 'team building'],
        isPublished: true,
        publishedAt: new Date()
      }
    ]);

    console.log('✅ Created courses');

    // Create Funding Opportunities
    const funding = await FundingOpportunity.create([
      {
        title: 'Women Entrepreneurs Seed Fund 2025',
        description: 'Seed funding for early-stage women-led startups in technology and innovation sectors.',
        type: 'grant',
        provider: {
          name: 'Global Women Ventures',
          website: 'https://globalwomenventures.com',
          contact: 'funding@gwv.com'
        },
        amount: {
          min: 10000,
          max: 50000,
          currency: 'USD'
        },
        eligibility: {
          businessStage: ['idea', 'startup'],
          industries: ['Technology', 'Healthcare', 'Education'],
          womenOwned: true
        },
        applicationDeadline: new Date('2025-12-31'),
        requirements: [
          'Business plan',
          'Financial projections',
          'Pitch deck',
          'Team information'
        ],
        status: 'open',
        tags: ['seed', 'technology', 'grant'],
        featured: true
      },
      {
        title: 'Microfinance Loan Program',
        description: 'Low-interest loans for women entrepreneurs in developing markets.',
        type: 'microfinance',
        provider: {
          name: 'Women Empowerment Fund',
          website: 'https://wefund.org',
          contact: 'loans@wefund.org'
        },
        amount: {
          min: 1000,
          max: 10000,
          currency: 'USD'
        },
        eligibility: {
          businessStage: ['startup', 'growing'],
          womenOwned: true
        },
        applicationDeadline: new Date('2025-11-30'),
        requirements: [
          'Business registration',
          'ID verification',
          'Business plan'
        ],
        status: 'open',
        tags: ['microfinance', 'loan', 'developing markets']
      },
      {
        title: 'Innovation Challenge 2025',
        description: 'Pitch competition for innovative women-led businesses. Winner receives $100,000.',
        type: 'competition',
        provider: {
          name: 'SheInnovates Foundation',
          website: 'https://sheinnovates.org',
          contact: 'challenge@sheinnovates.org'
        },
        amount: {
          min: 25000,
          max: 100000,
          currency: 'USD'
        },
        eligibility: {
          businessStage: ['startup', 'growing', 'established'],
          industries: ['Technology', 'Sustainability', 'Social Impact'],
          womenOwned: true
        },
        applicationDeadline: new Date('2025-10-31'),
        requirements: [
          'Video pitch (3 minutes)',
          'Business model canvas',
          'Impact metrics'
        ],
        status: 'open',
        tags: ['competition', 'innovation', 'pitch'],
        featured: true
      }
    ]);

    console.log('✅ Created funding opportunities');

    // Create Community Posts
    const posts = await CommunityPost.create([
      {
        author: users[0]._id,
        title: 'How I Scaled My Business to $1M Revenue',
        content: 'Sharing my journey from a small online boutique to a million-dollar business. Key lessons: focus on customer experience, invest in marketing, and never stop learning. Happy to answer questions!',
        category: 'success_story',
        tags: ['success', 'scaling', 'e-commerce'],
        likes: [users[1]._id, users[3]._id, users[4]._id]
      },
      {
        author: users[3]._id,
        title: 'Looking for Advice: First-Time Fundraising',
        content: 'I\'m preparing to raise my first round of funding. What should I include in my pitch deck? Any tips for first-time founders?',
        category: 'question',
        tags: ['fundraising', 'pitch', 'advice'],
        comments: [
          {
            user: users[1]._id,
            content: 'Focus on your problem-solution fit and market opportunity. Show traction if you have any!'
          },
          {
            user: users[2]._id,
            content: 'As an investor, I look for clear financials and a strong team. Happy to review your deck!'
          }
        ]
      },
      {
        author: users[4]._id,
        title: 'Free Webinar: Social Media Marketing for Beginners',
        content: 'Hosting a free webinar next week on building your social media presence. Topics include content strategy, engagement tactics, and analytics. Register link in comments!',
        category: 'event',
        tags: ['webinar', 'marketing', 'free'],
        likes: [users[0]._id, users[3]._id],
        isPinned: true
      }
    ]);

    console.log('✅ Created community posts');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📝 Test Accounts:');
    console.log('Entrepreneur: sarah@example.com / password123');
    console.log('Mentor: maria@example.com / password123');
    console.log('Investor: jennifer@example.com / password123');
    console.log('Entrepreneur 2: amara@example.com / password123');
    console.log('Mentor 2: lisa@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
