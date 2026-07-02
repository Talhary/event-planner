export interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number; // 0 for free
  date: string;
  time: string;
  location: string;
  attendeesCount: number;
  seatsLeft?: number;
  organizer: {
    name: string;
    avatar: string;
    role: string;
  };
  image: string;
  rating?: number;
  reviewsCount?: number;
  reviews?: {
    id: string;
    name: string;
    avatar: string;
    rating: number;
    comment: string;
    date: string;
  }[];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
}

export interface Ticket {
  id: string;
  ticketNumber: string;
  event: Event;
  status: 'active' | 'used' | 'cancelled';
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  type: 'alert' | 'confirm' | 'location' | 'friend' | 'update' | 'cancel';
}

export const CATEGORIES: Category[] = [
  { id: 'music', name: 'Music', icon: 'music', count: 48 },
  { id: 'tech', name: 'Technology', icon: 'cpu', count: 32 },
  { id: 'sports', name: 'Sports', icon: 'trophy', count: 27 },
  { id: 'food', name: 'Food & Drink', icon: 'food-fork-drink', count: 41 },
  { id: 'art', name: 'Art', icon: 'palette', count: 19 },
  { id: 'outdoors', name: 'Outdoors', icon: 'tree', count: 23 },
  { id: 'gaming', name: 'Gaming', icon: 'gamepad-variant', count: 15 },
  { id: 'education', name: 'Education', icon: 'book-open-variant', count: 30 },
  { id: 'business', name: 'Business', icon: 'briefcase', count: 22 },
  { id: 'community', name: 'Community', icon: 'account-group', count: 17 },
  { id: 'charity', name: 'Charity', icon: 'heart', count: 11 },
  { id: 'workshops', name: 'Workshops', icon: 'wrench', count: 25 },
];

export const EVENTS: Event[] = [
  {
    id: 'neon-nights',
    title: 'Neon Nights Music Festival',
    description:
      'Join us for an unforgettable night of live music, stunning neon art installations, and world-class DJs. Featuring 3 stages, craft cocktails, and a rooftop experience unlike anything in Brooklyn.',
    category: 'Music',
    price: 0,
    date: 'Sat, Jun 14',
    time: '8:00 PM - 2:00 AM',
    location: 'The Venue, 301 Wythe Ave, Brooklyn',
    attendeesCount: 142,
    seatsLeft: 58,
    image:
      'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=60',
    organizer: {
      name: 'Sofia Rivera Events',
      avatar:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=60',
      role: 'Organizer',
    },
    rating: 4.8,
    reviewsCount: 214,
    reviews: [
      {
        id: 'r1',
        name: 'Mia Chen',
        avatar:
          'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60',
        rating: 5,
        comment: 'Absolutely incredible atmosphere. Best event this year!',
        date: '2d ago',
      },
      {
        id: 'r2',
        name: 'Luca Rossi',
        avatar:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=60',
        rating: 4,
        comment: 'Great lineup, venue was a bit crowded but overall fun.',
        date: '3d ago',
      },
    ],
  },
  {
    id: 'future-work',
    title: 'AI & Future of Work Summit',
    description:
      'A global summit bringing together industry leaders, researchers, and builders to discuss the transition of jobs, productivity, and tools in the era of artificial intelligence.',
    category: 'Technology',
    price: 25,
    date: 'Sun, Jun 15',
    time: '10:00 AM - 5:00 PM',
    location: 'Javits Center, NYC',
    attendeesCount: 89,
    seatsLeft: 120,
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60',
    organizer: {
      name: 'TechFuture Group',
      avatar:
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=60',
      role: 'Organizer',
    },
  },
  {
    id: 'react-workshop',
    title: 'React Workshop 2025',
    description:
      'Master React 19, Server Components, and native compiler integrations in this hands-on workshop tailored for intermediate and advanced developers.',
    category: 'Technology',
    price: 12,
    date: 'Mon, Jun 16',
    time: '2:00 PM - 6:00 PM',
    location: 'TechHub, Manhattan',
    attendeesCount: 34,
    image:
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=60',
    organizer: {
      name: 'CodeCraft Academy',
      avatar:
        'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&auto=format&fit=crop&q=60',
      role: 'Organizer',
    },
  },
  {
    id: 'street-food',
    title: 'Street Food Carnival',
    description:
      'Taste the best street foods NYC has to offer! Over 50 vendors serving global cuisines, with live music and local crafts markets.',
    category: 'Food & Drink',
    price: 0,
    date: 'Tue, Jun 17',
    time: '12:00 PM - 9:00 PM',
    location: 'Prospect Park, Brooklyn',
    attendeesCount: 512,
    image:
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=60',
    organizer: {
      name: 'Brooklyn Food Council',
      avatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60',
      role: 'Organizer',
    },
  },
  {
    id: 'sketching-walk',
    title: 'Urban Sketching Walk',
    description:
      'Bring your sketchbooks, pens, and watercolors! We will walk around SoHo and capture the cast-iron architecture, lively street life, and cobblestone alleys.',
    category: 'Art',
    price: 0,
    date: 'Wed, Jun 18',
    time: '10:00 AM - 1:00 PM',
    location: 'SoHo, Manhattan',
    attendeesCount: 15,
    image:
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&auto=format&fit=crop&q=60',
    organizer: {
      name: 'NYC Art Circle',
      avatar:
        'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop&q=60',
      role: 'Organizer',
    },
  },
  {
    id: 'jazz-night',
    title: 'Jazz Night at Rooftop Bar',
    description:
      'Enjoy a relaxing evening of smooth jazz, cocktails, and panoramic views of the city skyline.',
    category: 'Music',
    price: 18,
    date: 'Fri, Jun 13',
    time: '7:00 PM - 11:00 PM',
    location: 'Rooftop 230, Midtown',
    attendeesCount: 65,
    image:
      'https://images.unsplash.com/photo-1486591978090-58e619d37fe7?w=800&auto=format&fit=crop&q=60',
    organizer: {
      name: 'Midtown Sounds',
      avatar:
        'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=100&auto=format&fit=crop&q=60',
      role: 'Organizer',
    },
  },
  {
    id: 'ai-ml-bootcamp',
    title: 'AI & ML Bootcamp',
    description:
      'An intensive bootcamp teaching deep learning, transformer models, and deployment strategies.',
    category: 'Technology',
    price: 0,
    date: 'Sat, Jun 14',
    time: '9:00 AM - 4:00 PM',
    location: 'Online',
    attendeesCount: 230,
    image:
      'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=800&auto=format&fit=crop&q=60',
    organizer: {
      name: 'Global ML Network',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=60',
      role: 'Organizer',
    },
  },
  {
    id: 'brooklyn-5k',
    title: 'Brooklyn 5K Run',
    description:
      'A morning 5K run through Prospect Park to raise funds for local sports infrastructure.',
    category: 'Sports',
    price: 0,
    date: 'Sun, Jun 15',
    time: '7:30 AM - 10:00 AM',
    location: 'Prospect Park, Brooklyn',
    attendeesCount: 345,
    image:
      'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800&auto=format&fit=crop&q=60',
    organizer: {
      name: 'Prospect Park Runners',
      avatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60',
      role: 'Organizer',
    },
  },
  {
    id: 'ramen-festival',
    title: 'Ramen Festival NYC',
    description: 'Warm up with delicious ramen from the top noodle bars in New York City.',
    category: 'Food & Drink',
    price: 10,
    date: 'Mon, Jun 16',
    time: '11:00 AM - 8:00 PM',
    location: 'Flushing, Queens',
    attendeesCount: 420,
    image:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=60',
    organizer: {
      name: 'Ramen Masters',
      avatar:
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=60',
      role: 'Organizer',
    },
  },
  {
    id: 'graffiti-walk',
    title: 'Graffiti Art Walk',
    description:
      'Explore the amazing street art and murals of Bushwick on a walking tour with a local street artist.',
    category: 'Art',
    price: 0,
    date: 'Tue, Jun 17',
    time: '2:00 PM - 4:00 PM',
    location: 'Bushwick, Brooklyn',
    attendeesCount: 22,
    image:
      'https://images.unsplash.com/photo-1561055657-b9e0bf0fa360?w=800&auto=format&fit=crop&q=60',
    organizer: {
      name: 'Bushwick Collective',
      avatar:
        'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop&q=60',
      role: 'Organizer',
    },
  },
];

export const TICKETS: Ticket[] = [
  {
    id: 't1',
    ticketNumber: '#TK-00421',
    event: EVENTS[0], // Neon Nights
    status: 'active',
  },
  {
    id: 't2',
    ticketNumber: '#TK-00389',
    event: EVENTS[6], // AI & ML Bootcamp
    status: 'active',
  },
  {
    id: 't3',
    ticketNumber: '#TK-00271',
    event: EVENTS[3], // Street Food Carnival
    status: 'used',
  },
];

export const NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    title: 'Event starts in 2 hours',
    message: 'Neon Nights Music Festival is tonight at 8 PM',
    time: '2h ago',
    unread: true,
    type: 'alert',
  },
  {
    id: 'n2',
    title: 'RSVP Confirmed!',
    message: "You're going to AI & ML Bootcamp on Jun 14",
    time: '5h ago',
    unread: true,
    type: 'confirm',
  },
  {
    id: 'n3',
    title: 'New event nearby',
    message: 'Street Food Carnival is happening 0.8 mi from you',
    time: '1d ago',
    unread: true,
    type: 'location',
  },
  {
    id: 'n4',
    title: 'Alex joined an event',
    message: 'Your friend joined Brooklyn 5K Run',
    time: '2d ago',
    unread: false,
    type: 'friend',
  },
  {
    id: 'n5',
    title: 'Event updated',
    message: 'React Workshop changed location to TechHub Floor 3',
    time: '3d ago',
    unread: false,
    type: 'update',
  },
  {
    id: 'n6',
    title: 'Event cancelled',
    message: 'Sunday Yoga in the Park has been cancelled',
    time: '4d ago',
    unread: false,
    type: 'cancel',
  },
];

export const USER_PROFILE = {
  name: 'Alex Johnson',
  email: 'alex@email.com',
  city: 'New York City',
  avatar:
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  bio: 'Event enthusiast & community builder. Always exploring the best NYC has to offer',
  stats: {
    eventsCount: 24,
    organizedCount: 9,
    followingCount: 138,
  },
  interests: ['Music', 'Tech', 'Food', 'Art', 'Outdoors'],
};

export const ADMIN_STATS = {
  totalUsers: '12.4K',
  totalUsersGrowth: '+8%',
  eventsCreated: '3,210',
  eventsCreatedGrowth: '+14%',
  activeOrganizers: '98',
  activeOrganizersGrowth: '+5%',
  revenue: '$48K',
  revenueGrowth: '+21%',
  popularCategories: [
    { name: 'Music', percentage: 78 },
    { name: 'Technology', percentage: 64 },
    { name: 'Food & Drink', percentage: 55 },
    { name: 'Sports', percentage: 42 },
    { name: 'Art', percentage: 31 },
  ],
  recentUsers: [
    {
      id: 'u1',
      name: 'Mia Chen',
      avatar:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60',
      role: 'User',
      date: 'Joined Jun 12',
    },
    {
      id: 'u2',
      name: 'Luca Rossi',
      avatar:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=60',
      role: 'Organizer',
      date: 'Joined Jun 11',
    },
    {
      id: 'u3',
      name: 'Sofia Rivera',
      avatar:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=60',
      role: 'Organizer',
      date: 'Joined Jun 10',
    },
    {
      id: 'u4',
      name: 'Marcus Webb',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=60',
      role: 'User',
      date: 'Joined Jun 9',
    },
  ],
};

export const ORGANIZER_STATS = {
  totalEvents: '9',
  totalEventsGrowth: '+3',
  registrations: '847',
  registrationsGrowth: '+18%',
  views: '4.2K',
  viewsGrowth: '+31%',
  revenue: '$2,340',
  revenueGrowth: '+22%',
  recentAttendees: [
    {
      id: 'a1',
      name: 'Mia Chen',
      avatar:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60',
      status: 'Confirmed',
      date: 'Joined Jun 10',
    },
    {
      id: 'a2',
      name: 'Luca Rossi',
      avatar:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=60',
      status: 'Confirmed',
      date: 'Joined Jun 11',
    },
    {
      id: 'a3',
      name: 'Priya Patel',
      avatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60',
      status: 'Waitlisted',
      date: 'Joined Jun 12',
    },
    {
      id: 'a4',
      name: 'Marcus Webb',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=60',
      status: 'Confirmed',
      date: 'Joined Jun 13',
    },
  ],
};
