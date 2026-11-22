import { Product, BlogPost, Review } from './types';

export const CATEGORIES = [
  'All Products',
  'Windows',
  'Microsoft Office',
  'AI Subscriptions',
  'VPN & Security',
  'Streaming & Social',
  'Productivity',
  'Professional'
];

export const PRODUCTS: Product[] = [
  {
    id: 'win-11-pro',
    name: 'Windows 11 Pro Genuine Retail License',
    category: 'Windows',
    price: 350,
    originalPrice: 650,
    rating: 4.9,
    reviewsCount: 142,
    soldCount: 380,
    image: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=800&q=80',
    description: '100% genuine Microsoft Windows 11 Professional lifetime activation key. Supports online updates, Microsoft account linking, and official support.',
    badge: 'Best Seller',
    features: [
      'Lifetime activation for 1 PC',
      'Supports both 32-bit and 64-bit',
      'Official Microsoft online verification',
      'Instant automated delivery on screen & email'
    ],
    inStock: true,
    warranty: 'Lifetime Replacement Warranty',
    deliveryType: 'Manual Verification',
    productType: 'key'
  },
  {
    id: 'office-2021',
    name: 'Microsoft Office Pro Plus 2021 LTSC',
    category: 'Microsoft Office',
    price: 340,
    originalPrice: 450,
    rating: 4.8,
    reviewsCount: 215,
    soldCount: 520,
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    description: 'Word, Excel, PowerPoint, Outlook, OneNote, Access, and Publisher for Windows. Permanent activation, no monthly subscription.',
    badge: 'Popular',
    features: [
      'Includes Word, Excel, PPT, Outlook',
      'Lifetime license for 1 Windows PC',
      'Multi-language support',
      'Delivered after bKash verification'
    ],
    inStock: true,
    warranty: 'Lifetime Warranty',
    deliveryType: 'Manual Verification',
    productType: 'key'
  },
  {
    id: 'chatgpt-plus',
    name: 'ChatGPT Plus - 1 Month Private Account',
    category: 'AI Subscriptions',
    price: 1650,
    originalPrice: 2200,
    rating: 5.0,
    reviewsCount: 94,
    soldCount: 290,
    image: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80',
    description: 'Full access to GPT-4o, Advanced Data Analysis, DALL-E 3, custom GPTs, and high-speed priority response times.',
    badge: 'Hot Deal',
    features: [
      'Private email & password credentials provided',
      'Access to GPT-4o & o1 models',
      'Voice mode & Vision capabilities enabled',
      'Full 30 days validity guarantee'
    ],
    inStock: true,
    warranty: '30 Days Full Replacement Warranty',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'telegram-premium',
    name: 'Telegram Premium - 12 Months',
    category: 'Streaming & Social',
    price: 1999,
    originalPrice: 2999,
    rating: 4.9,
    reviewsCount: 82,
    soldCount: 195,
    image: 'https://images.unsplash.com/photo-1611605698335-8b1569810432?auto=format&fit=crop&w=800&q=80',
    description: 'Unlock doubled limits, 4GB file uploads, faster downloads, exclusive stickers, voice-to-text conversion, and no ads.',
    badge: 'Save 33%',
    features: [
      'Delivered via official Telegram gift link',
      'Full 1 year official subscription',
      'Activation in 1 click after verification',
      'Verified badge compatibility'
    ],
    inStock: true,
    warranty: '1 Year Full Warranty',
    deliveryType: 'Manual Verification',
    productType: 'note'
  },
  {
    id: 'proton-vpn',
    name: 'Proton VPN - 3 Months Premium',
    category: 'VPN & Security',
    price: 350,
    originalPrice: 600,
    rating: 4.7,
    reviewsCount: 142,
    soldCount: 310,
    image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
    description: 'High-speed Swiss secure VPN with 10Gbps servers, strict no-logs policy, NetShield ad-blocker, and P2P support.',
    badge: 'Best Value',
    features: [
      'High speed servers in 110+ countries',
      'Connect up to 10 devices simultaneously',
      'Secure Core architecture',
      'Email & password credentials delivered by admin'
    ],
    inStock: true,
    warranty: '3 Months Replacement Guarantee',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'google-ai-advanced',
    name: 'Google AI Pro / Gemini Advanced (1 Month)',
    category: 'AI Subscriptions',
    price: 2999,
    originalPrice: 4000,
    rating: 4.9,
    reviewsCount: 67,
    soldCount: 145,
    image: 'https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?auto=format&fit=crop&w=800&q=80',
    description: 'Access Gemini 1.5 Pro with 2 million context window, 2TB Google One storage included, and Gemini in Docs & Gmail.',
    badge: 'New & Trending',
    features: [
      'Includes 2TB Google Cloud storage',
      'Advanced multimodal reasoning',
      'Integrated with Google Workspace',
      'Account credentials / upgrade delivered within 15 mins'
    ],
    inStock: true,
    warranty: '30 Days Warranty',
    deliveryType: 'Within 15 Mins',
    productType: 'credentials'
  },
  {
    id: 'google-one-2tb',
    name: 'Google One 2TB Cloud Storage - 1 Year',
    category: 'Productivity',
    price: 1850,
    originalPrice: 2500,
    rating: 4.8,
    reviewsCount: 110,
    soldCount: 260,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    description: 'Upgrade your personal Google account with 2TB storage shared across Google Drive, Gmail, and Google Photos.',
    badge: 'Official Upgrade',
    features: [
      'Applied directly to your personal email',
      'Secure private cloud storage',
      'Automatic phone backup & photo preservation',
      '12 months uninterrupted service'
    ],
    inStock: true,
    warranty: '1 Year Full Warranty',
    deliveryType: 'Within 15 Mins',
    productType: 'note'
  },
  {
    id: 'linkedin-premium',
    name: 'LinkedIn Career Premium - 6 Months',
    category: 'Professional',
    price: 2350,
    originalPrice: 3500,
    rating: 4.9,
    reviewsCount: 53,
    soldCount: 120,
    image: 'https://images.unsplash.com/photo-1616469829941-c7200edec809?auto=format&fit=crop&w=800&q=80',
    description: 'See who viewed your profile, message any recruiter directly, get featured applicant status, and access LinkedIn Learning courses.',
    badge: 'Top Rated',
    features: [
      'Direct upgrade on your own account',
      'InMail credits & Applicant insights',
      'Full 6 months validity',
      'Career growth accelerator'
    ],
    inStock: true,
    warranty: '6 Months Warranty',
    deliveryType: 'Within 15 Mins',
    productType: 'note'
  },
  {
    id: 'canva-pro-1yr',
    name: 'Canva Pro - 1 Year Individual Access',
    category: 'Productivity',
    price: 590,
    originalPrice: 1200,
    rating: 5.0,
    reviewsCount: 312,
    soldCount: 890,
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=800&q=80',
    description: 'Unlock 100+ million premium stock photos, videos, audio, fonts, Brand Kit, Magic Studio AI tools, and 1TB cloud storage.',
    badge: 'Best Seller',
    features: [
      'Invitation link sent to your account',
      'Private workspace & designs',
      'Full 12 months access',
      'Verified admin delivery'
    ],
    inStock: true,
    warranty: '1 Year Replacement Warranty',
    deliveryType: 'Manual Verification',
    productType: 'note'
  },
  {
    id: 'adobe-cc-1mo',
    name: 'Adobe Creative Cloud All Apps - 1 Month',
    category: 'Professional',
    price: 850,
    originalPrice: 1500,
    rating: 4.8,
    reviewsCount: 78,
    soldCount: 210,
    image: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=800&q=80',
    description: 'Photoshop, Premiere Pro, Illustrator, After Effects, Lightroom, and 20+ creative desktop apps with 100GB cloud storage.',
    badge: 'Popular',
    features: [
      'Official Adobe cloud license',
      'All apps latest versions supported',
      'Windows & Mac compatible',
      'Email & password credentials delivered'
    ],
    inStock: true,
    warranty: '30 Days Warranty',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'nordvpn-1yr',
    name: 'NordVPN - 1 Year Dedicated Account',
    category: 'VPN & Security',
    price: 950,
    originalPrice: 1800,
    rating: 4.9,
    reviewsCount: 105,
    soldCount: 340,
    image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
    description: 'Lightning-fast VPN with Threat Protection, Meshnet, Onion Over VPN, and audited zero-logs privacy policy.',
    badge: 'Secure Choice',
    features: [
      'Private account credentials',
      'Connect up to 6 devices',
      'High speed NordLynx protocol',
      'Verified admin delivery'
    ],
    inStock: true,
    warranty: '1 Year Full Warranty',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'm365-family',
    name: 'Microsoft 365 Family - 1 Year (5 Users)',
    category: 'Microsoft Office',
    price: 1250,
    originalPrice: 2000,
    rating: 4.8,
    reviewsCount: 89,
    soldCount: 245,
    image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80',
    description: 'Share with up to 5 family members. Premium Office apps, 1TB OneDrive cloud storage per person for PC, Mac, iOS, and Android.',
    badge: 'Best Value',
    features: [
      'Official Microsoft invite link',
      '1TB OneDrive for each of 5 users',
      'Word, Excel, PowerPoint, Outlook',
      'Delivered after bKash verification'
    ],
    inStock: true,
    warranty: '1 Year Warranty',
    deliveryType: 'Manual Verification',
    productType: 'note'
  }
];

export const REVIEWS: Review[] = [
  {
    id: 'rev-1',
    author: 'Tanvir Ahmed',
    location: 'Dhaka',
    rating: 5,
    date: '2 hours ago',
    comment: 'Awesome service! Got my Windows 11 Pro license key instantly on screen after paying via bKash. Activated successfully on first try.',
    productName: 'Windows 11 Pro Genuine Retail License'
  },
  {
    id: 'rev-2',
    author: 'Nazmul Hossain',
    location: 'Chittagong',
    rating: 5,
    date: 'Yesterday',
    comment: 'ChatGPT Plus account was delivered within 2 minutes. Very reliable and trusted seller in Bangladesh. Will buy again!',
    productName: 'ChatGPT Plus - 1 Month Private Account'
  },
  {
    id: 'rev-3',
    author: 'Rakibul Islam',
    location: 'Sylhet',
    rating: 5,
    date: '3 days ago',
    comment: 'Microsoft Office 2021 activated smoothly. Customer support on WhatsApp is super helpful and responsive.',
    productName: 'Microsoft Office Pro Plus 2021 LTSC'
  },
  {
    id: 'rev-4',
    author: 'Farhana Jesmin',
    location: 'Rajshahi',
    rating: 5,
    date: '4 days ago',
    comment: 'Canva Pro working perfectly! Super fast bKash checkout and instant delivery. Recommended to all my designer friends.',
    productName: 'Canva Pro - 1 Year Individual Access'
  }
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'How to Activate Windows 11 Pro with Genuine Product Key',
    excerpt: 'Step-by-step tutorial on how to enter your digital retail key in Windows settings for permanent activation.',
    category: 'Activation Guide',
    readTime: '3 min read',
    date: 'Nov 18, 2026',
    content: `Activating your Windows 11 Pro with a genuine retail key is very simple and takes less than 2 minutes.\n\n1. Open Settings on your Windows PC (Press Windows + I).\n2. Navigate to System > Activation.\n3. Click on "Change product key" and enter the 25-character key you received from SubStore BD.\n4. Click Next and Activate. Your PC is now permanently activated with official Microsoft online authorization!`,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'blog-2',
    title: 'Why ChatGPT Plus is Essential for Professionals in Bangladesh',
    excerpt: 'Discover how GPT-4o, Advanced Data Analysis, and custom GPTs can boost your productivity 10x.',
    category: 'AI & Tech',
    readTime: '4 min read',
    date: 'Nov 15, 2026',
    content: `ChatGPT Plus gives you uninterrupted priority access to OpenAI's most advanced reasoning models.\n\nWhether you are writing code, generating marketing copy, analyzing complex CSV datasets, or building custom GPT assistants for your business, ChatGPT Plus saves hours of manual work every single day. Get instant private access in Bangladesh through bKash or Nagad.`,
    image: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'blog-3',
    title: 'B2B Reseller Program: Start Your Own Digital Store in Bangladesh',
    excerpt: 'Join SubStore BD Reseller Portal and get wholesale discounted pricing on software licenses and subscription keys.',
    category: 'Business',
    readTime: '5 min read',
    date: 'Nov 10, 2026',
    content: `Are you a student or freelancer looking to start a profitable digital reselling business in Bangladesh?\n\nSubStore BD offers a dedicated B2B Reseller Portal with special wholesale rates, instant API / dashboard access, and 24/7 dedicated support. Sign up today and get started with minimum capital!`,
    image: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=800&q=80'
  }
];
