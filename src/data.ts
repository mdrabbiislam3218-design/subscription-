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
    id: 'chatgpt-plus',
    name: 'ChatGPT Plus 1 Month (Shared / Personal / Ready)',
    category: 'AI Subscriptions',
    price: 450,
    originalPrice: 850,
    rating: 4.9,
    reviewsCount: 184,
    soldCount: 620,
    image: '/assets/products/chatgpt-plus.jpg',
    description:
      'ChatGPT Plus 1 Month Subscription — Shared, Personal ও Ready Account থেকে পছন্দের অপশন বেছে নিন। GPT-4o, DALL-E, Voice Mode ও দ্রুত রেসপন্স সুবিধা সহ ফুল ৩০ দিনের সাবস্ক্রিপশন।',
    badge: 'Best Seller',
    features: [
      'Shared, Personal ও Ready Account অপশন',
      'GPT-4o ও Advanced Data Analysis অ্যাক্সেস',
      'Image Generation ও File Upload সুবিধা',
      'অ্যাডমিন ভেরিফিকেশনের পর অ্যাকাউন্টে ডেলিভারি'
    ],
    inStock: true,
    warranty: '30 Days Replacement Warranty',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'claude-pro-1m',
    name: 'Claude Pro Personal Account - 1 Month',
    category: 'AI Subscriptions',
    price: 2800,
    originalPrice: 3400,
    rating: 5.0,
    reviewsCount: 76,
    soldCount: 215,
    image: '/assets/products/claude-pro-1m.jpg',
    description:
      'Claude Pro Personal Account – 1 Month Subscription with 30 Days Warranty. Includes Claude Code, advanced reasoning AI models, coding assistance, research, and content creation. Ideal for developers and professionals.',
    badge: 'Hot Deal',
    features: [
      'Private Personal Claude Pro Account',
      'Includes Claude Code & Sonnet/Opus models',
      'Priority access during peak usage hours',
      'Full 30 Days Warranty & Support'
    ],
    inStock: true,
    warranty: '30 Days Full Warranty',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'gemini-ai-plus',
    name: 'Google AI Plus / Gemini Pro (6 Months)',
    category: 'AI Subscriptions',
    price: 300,
    originalPrice: 650,
    rating: 4.8,
    reviewsCount: 112,
    soldCount: 410,
    image: '/assets/products/gemini-ai-plus.webp',
    description:
      'Google AI Plus / Gemini Pro 6 মাসের সাবস্ক্রিপশন। নিজের Gmail অথবা Family Sharing Invitation / Ready Account-এর মাধ্যমে অ্যাক্টিভেশন সুবিধা।',
    badge: 'Best Value',
    features: [
      'নিজের Gmail বা Ready Account অ্যাক্টিভেশন',
      'Gemini Advanced ও Google AI ফিচার অ্যাক্সেস',
      'সহজ ও দ্রুত অ্যাক্টিভেশন সাপোর্ট',
      'bKash ভেরিফিকেশনের পর ডেলিভারি'
    ],
    inStock: true,
    warranty: 'Standard Delivery Support',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'chatgpt-go-3m',
    name: 'ChatGPT Go 3 Month - Ready Account',
    category: 'AI Subscriptions',
    price: 1200,
    originalPrice: 1800,
    rating: 4.7,
    reviewsCount: 64,
    soldCount: 190,
    image: '/assets/products/chatgpt-go-3m.webp',
    description:
      '৩ মাসের ChatGPT Go সাবস্ক্রিপশনসহ রেডি অ্যাকাউন্ট কিনুন সাশ্রয়ী মূল্যে। অর্ডার সম্পন্ন হওয়ার পর ইমেইল ও পাসওয়ার্ডের মাধ্যমে অ্যাকাউন্টের লগইন তথ্য প্রদান করা হবে। AI Image Generation Unlimited ও File Upload সুবিধা।',
    badge: '3 Months',
    features: [
      '৩ মাসের ChatGPT Go সাবস্ক্রিপশন',
      'Ready Account (Email & Password ডেলিভারি)',
      'AI Image Generation Unlimited সুবিধা',
      'File Upload ও দ্রুত রেসপন্স সুবিধা'
    ],
    inStock: true,
    warranty: 'Check on Delivery',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'chatgpt-edu-2y',
    name: 'ChatGPT Plus K12 Edu - 2 Years Access',
    category: 'AI Subscriptions',
    price: 900,
    originalPrice: 1600,
    rating: 4.8,
    reviewsCount: 58,
    soldCount: 165,
    image: '/assets/products/chatgpt-edu-2y.png',
    description:
      'ChatGPT Plus K12 Edu অ্যাকাউন্ট। প্রোভাইড করা Email, Password ও 2FA দিয়ে সরাসরি ChatGPT-তে লগইন করে প্রিমিয়াম ফিচার ব্যবহার করতে পারবেন।',
    badge: '2 Years',
    features: [
      'Email, Password ও 2FA লগইন অ্যাক্সেস',
      'দীর্ঘমেয়াদী ২ বছরের অ্যাকাউন্ট অ্যাক্সেস',
      'GPT-4o ও ফাইল অ্যানালাইসিস সুবিধা',
      'অ্যাডমিন ভেরিফাইড ডেলিভারি'
    ],
    inStock: true,
    warranty: 'Login Support Included',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'win-11-pro',
    name: 'Windows 10 / 11 Pro Retail Key (Lifetime)',
    category: 'Windows',
    price: 450,
    originalPrice: 850,
    rating: 4.9,
    reviewsCount: 245,
    soldCount: 890,
    image: '/assets/products/win-11-pro.webp',
    description:
      'Original Windows 10/11 Pro Retail License Key – ১টি PC-এর জন্য Lifetime Activation। Online Activation, 32/64-bit Support, Lifetime Updates এবং অন্য PC-তে Transfer করার সুবিধা।',
    badge: 'Best Seller',
    features: [
      '১টি PC-এর জন্য Lifetime Retail Activation',
      '32-bit এবং 64-bit উভয় সাপোর্ট',
      'Official Microsoft Online Activation ও Updates',
      'অন্য PC-তে License Transfer করার সুবিধা'
    ],
    inStock: true,
    warranty: 'Lifetime Replacement Warranty',
    deliveryType: 'Manual Verification',
    productType: 'key'
  },
  {
    id: 'win-10-ltsc',
    name: 'Windows 10 Enterprise 2021 LTSC Key',
    category: 'Windows',
    price: 4000,
    originalPrice: 5200,
    rating: 4.9,
    reviewsCount: 39,
    soldCount: 95,
    image: '/assets/products/win-10-ltsc.webp',
    description:
      'Microsoft Windows 10 Enterprise 2021 LTSC License Key for business PCs and professional workstations. Consistent Windows interface, reduced update disruptions, and long-term servicing support.',
    badge: 'Enterprise',
    features: [
      'Official LTSC Business & Workstation License',
      'Long-Term Servicing Channel stability',
      'Supports enterprise security policies',
      'Digital license key delivered after verification'
    ],
    inStock: true,
    warranty: 'Lifetime Activation Warranty',
    deliveryType: 'Manual Verification',
    productType: 'key'
  },
  {
    id: 'win-11-edu',
    name: 'Microsoft Windows 11 Education License Key',
    category: 'Windows',
    price: 2200,
    originalPrice: 3000,
    rating: 4.8,
    reviewsCount: 31,
    soldCount: 78,
    image: '/assets/products/win-11-edu.webp',
    description:
      'Microsoft Windows 11 Education হলো শিক্ষাপ্রতিষ্ঠান, শিক্ষার্থী এবং একাডেমিক পরিবেশের জন্য ডিজাইন করা Windows 11-এর একটি উন্নত সংস্করণ, যা শক্তিশালী নিরাপত্তা ও Enterprise ফিচার প্রদান করে।',
    badge: 'Academic',
    features: [
      'Genuine Windows 11 Education Retail Key',
      'BitLocker, Hyper-V ও উন্নত সিকিউরিটি ফিচার',
      'Official Microsoft Update support',
      '1 PC Permanent Activation'
    ],
    inStock: true,
    warranty: 'Lifetime Activation Warranty',
    deliveryType: 'Manual Verification',
    productType: 'key'
  },
  {
    id: 'office-2021',
    name: 'Microsoft Office Pro Plus 2021 LTSC',
    category: 'Microsoft Office',
    price: 400,
    originalPrice: 750,
    rating: 4.9,
    reviewsCount: 280,
    soldCount: 940,
    image: '/assets/products/office-2021.png',
    description:
      'Microsoft Office Pro Plus 2021 LTSC Online Activation Key। Word, Excel, PowerPoint, Outlook, Access এবং Publisher সহ Lifetime PC License, কোনো মাসিক সাবস্ক্রিপশন নেই।',
    badge: 'Popular',
    features: [
      'Word, Excel, PowerPoint, Outlook, Access',
      'Online Activation for 1 Windows PC',
      'Lifetime License — কোনো রিনিউয়াল চার্জ নেই',
      'bKash পেমেন্ট ভেরিফিকেশনের পর কী ডেলিভারি'
    ],
    inStock: true,
    warranty: 'Lifetime Replacement Warranty',
    deliveryType: 'Manual Verification',
    productType: 'key'
  },
  {
    id: 'office-2024',
    name: 'Microsoft Office Pro Plus 2024 LTSC',
    category: 'Microsoft Office',
    price: 400,
    originalPrice: 900,
    rating: 5.0,
    reviewsCount: 162,
    soldCount: 510,
    image: '/assets/products/office-2024.webp',
    description:
      'Microsoft Office Pro Plus 2024 LTSC হলো Microsoft-এর সর্বশেষ Lifetime Productivity Suite, যা একবার Activate করলেই দীর্ঘমেয়াদে ব্যবহার করা যায়। Business, Professional ও Personal কাজের জন্য সেরা।',
    badge: 'Latest 2024',
    features: [
      'সর্বশেষ Office 2024 LTSC ভার্সন',
      'একবার Activate করলে আজীবন ব্যবহারযোগ্য',
      'High-Performance ও Stable Productivity Suite',
      '1 Windows PC Online Activation Key'
    ],
    inStock: true,
    warranty: 'Lifetime Replacement Warranty',
    deliveryType: 'Manual Verification',
    productType: 'key'
  },
  {
    id: 'office-365-5dev',
    name: 'Microsoft Office 365 (5 Devices · 1 Year)',
    category: 'Microsoft Office',
    price: 450,
    originalPrice: 950,
    rating: 4.8,
    reviewsCount: 194,
    soldCount: 680,
    image: '/assets/products/office-365-5dev.webp',
    description:
      'Microsoft Office 365 অ্যাকাউন্ট — একসাথে ৫টি ডিভাইসে (Windows, Mac, Android, iOS) ব্যবহারযোগ্য। ১ বছরের ফ্রি রিপ্লেসমেন্ট ওয়ারেন্টি সহ ভেরিফাইড অ্যাকাউন্ট ডেলিভারি।',
    badge: '5 Devices',
    features: [
      '১ সাথে ৫টি ডিভাইসে অফিস অ্যাপস ব্যবহার',
      'ক্রয়ের তারিখ থেকে ১ বছরের রিপ্লেসমেন্ট ওয়ারেন্টি',
      'Windows, macOS, Android এবং iOS সাপোর্ট',
      'Email & Password ক্রেডেনশিয়াল ডেলিভারি'
    ],
    inStock: true,
    warranty: '1 Year Account Replacement Warranty',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'office-365-1yr',
    name: 'Microsoft Office 365 - 1 Year (1TB OneDrive)',
    category: 'Microsoft Office',
    price: 990,
    originalPrice: 1500,
    rating: 4.9,
    reviewsCount: 118,
    soldCount: 330,
    image: '/assets/products/office-365-1yr.webp',
    description:
      'Microsoft Office 365 1 Year Subscription with Ready Account or Personal Account options. Activate on your own email via Premium Family Invitation with Office apps and 1 TB OneDrive cloud storage.',
    badge: '1TB Cloud',
    features: [
      'নিজের ইমেইলে Premium Family Invitation অপশন',
      '1 TB Private OneDrive Cloud Storage',
      'Word, Excel, PowerPoint, Outlook আপ-টু-ডেট অ্যাপস',
      'Full 1 Year Guaranteed Service'
    ],
    inStock: true,
    warranty: '1 Year Full Warranty',
    deliveryType: 'Manual Verification',
    productType: 'note'
  },
  {
    id: 'office-365-copilot',
    name: 'Office 365 Admin Account with Copilot (1 Year)',
    category: 'Microsoft Office',
    price: 3500,
    originalPrice: 4800,
    rating: 4.9,
    reviewsCount: 42,
    soldCount: 110,
    image: '/assets/products/office-365-copilot.webp',
    description:
      '1-Year Microsoft 365 Admin Account with Copilot AI integration. Add up to 5 Family/Team members with full warranty included and automatic monthly renewal support.',
    badge: 'Copilot AI',
    features: [
      'Microsoft 365 Admin Control + Copilot AI',
      'Add up to 5 Team / Family Members',
      'Full 1-Year Warranty Included',
      'Admin credentials delivered securely'
    ],
    inStock: true,
    warranty: '1 Year Full Warranty',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'canva-pro-admin',
    name: 'Canva Pro Admin Panel (500 Invitations)',
    category: 'Productivity',
    price: 1500,
    originalPrice: 2500,
    rating: 4.9,
    reviewsCount: 128,
    soldCount: 390,
    image: '/assets/products/canva-pro-admin.png',
    description:
      'Verified Canva Pro Admin Panel with full email access and capacity for 500 team invitations. Ideal for agencies, resellers, and design teams to invite clients and manage Brand Kits.',
    badge: 'Agency / B2B',
    features: [
      'Full Email & Admin Panel Access',
      'Invite up to 500 Members to Canva Pro',
      'All Magic Studio AI, Stock Photos & Fonts unlocked',
      'Verified credentials delivered by Admin'
    ],
    inStock: true,
    warranty: 'Verified Setup Support',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'ilovepdf-1yr',
    name: 'iLovePDF Premium - 1 Year Account',
    category: 'Productivity',
    price: 450,
    originalPrice: 800,
    rating: 4.8,
    reviewsCount: 69,
    soldCount: 240,
    image: '/assets/products/ilovepdf-1yr.webp',
    description:
      'iLovePDF Premium 1 Year Account — Unlock unlimited PDF Convert, Merge, Split, Compress, Digital Signatures, and 2,000 AI Credits across Web, Mobile, and Desktop.',
    badge: 'Save 44%',
    features: [
      'PDF Convert, Merge, Split & Compress',
      'Digital Signatures & 2,000 AI Credits',
      'Web, Mobile & Desktop App Access',
      'Email & Password Credentials Delivery'
    ],
    inStock: true,
    warranty: 'Delivery Verification Included',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'notion-plus-12m',
    name: 'Notion Plus Education - 12 Months Account',
    category: 'Productivity',
    price: 550,
    originalPrice: 1200,
    rating: 4.9,
    reviewsCount: 83,
    soldCount: 275,
    image: '/assets/products/notion-plus-12m.png',
    description:
      'Notion Education Plus 12 Months Account with full Outlook email & password login access. Email change allowed after login, unlimited blocks, file uploads, and 30-day page history.',
    badge: '12 Months',
    features: [
      'Notion Education Plus 12 Month Plan',
      'Outlook Mail + Notion Email & Password included',
      'Email change & security reset allowed',
      'Unlimited blocks & file uploads'
    ],
    inStock: true,
    warranty: '12 Months Plan Access',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'duolingo-super-12m',
    name: 'Duolingo Super - 12 Months Personal Activation',
    category: 'Streaming & Social',
    price: 350,
    originalPrice: 900,
    rating: 4.9,
    reviewsCount: 95,
    soldCount: 360,
    image: '/assets/products/duolingo-super-12m.png',
    description:
      'Duolingo Super Plan ১২ মাসের জন্য আপনার নিজের অ্যাকাউন্টে অ্যাক্টিভ করুন। Official Coupon/Invite Link—কোনো কার্ডের প্রয়োজন নেই, কোনো বিজ্ঞাপন ছাড়াই আনলিমিটেড হার্ট ও প্র্যাকটিস।',
    badge: 'Save 61%',
    features: [
      'নিজের Duolingo অ্যাকাউন্টে ১২ মাসের সুপার প্ল্যান',
      'Ad-free learning & Unlimited Hearts',
      'Official Coupon / Activation Link ডেলিভারি',
      'কোনো ব্যাংক কার্ড ছাড়াই সহজ অ্যাক্টিভেশন'
    ],
    inStock: true,
    warranty: '12 Months Plan Warranty',
    deliveryType: 'Manual Verification',
    productType: 'note'
  },
  {
    id: 'prime-video-6m',
    name: 'Amazon Prime Video - 6 Months Subscription',
    category: 'Streaming & Social',
    price: 450,
    originalPrice: 800,
    rating: 4.8,
    reviewsCount: 74,
    soldCount: 265,
    image: '/assets/products/prime-video-6m.png',
    description:
      'Amazon Prime Video 6 Months Subscription — Stream 4K UHD movies, Amazon Originals, and series across Smart TV, Mobile, and Web browser with dedicated login access.',
    badge: '6 Months',
    features: [
      '6 Months Prime Video Streaming Access',
      '4K UHD & HDR Supported Originals',
      'Works on Smart TV, Android, iOS & Web',
      'Account credentials delivered after verification'
    ],
    inStock: true,
    warranty: '6 Months Replacement Support',
    deliveryType: 'Manual Verification',
    productType: 'credentials'
  },
  {
    id: 'hma-vpn',
    name: 'HMA VPN Activation Key (Android & PC · 20–30 Days)',
    category: 'VPN & Security',
    price: 250,
    originalPrice: 450,
    rating: 4.7,
    reviewsCount: 110,
    soldCount: 430,
    image: '/assets/products/hma-vpn.webp',
    description:
      'Official HMA VPN Activation Key compatible with Android and Windows PC for 20–30 days. Fast global servers, IP refresh, and kill switch protection (macOS not supported).',
    badge: 'Budget VPN',
    features: [
      'Official HMA VPN Activation Key',
      'Compatible with Android & Windows PC',
      '20–30 Days high-speed VPN access',
      'Delivered as License Key after verification'
    ],
    inStock: true,
    warranty: 'Full Validity Support',
    deliveryType: 'Manual Verification',
    productType: 'key'
  },
  {
    id: 'visual-studio',
    name: 'Microsoft Visual Studio Enterprise / Pro License',
    category: 'Professional',
    price: 1450,
    originalPrice: 2800,
    rating: 5.0,
    reviewsCount: 48,
    soldCount: 135,
    image: '/assets/products/visual-studio.png',
    description:
      'Original Microsoft Visual Studio License Key for software engineers and .NET/C++ developers. Official online activation key with lifetime IDE usage.',
    badge: 'Developer',
    features: [
      'Genuine Microsoft Visual Studio Retail Key',
      'Full IDE debugging, profiling & IntelliSense',
      'Online activation & official updates',
      'Delivered to your account after bKash check'
    ],
    inStock: true,
    warranty: 'Lifetime Activation Warranty',
    deliveryType: 'Manual Verification',
    productType: 'key'
  },
  {
    id: 'project-2024',
    name: 'Microsoft Project Professional 2024 LTSC (1 PC)',
    category: 'Professional',
    price: 850,
    originalPrice: 1800,
    rating: 4.9,
    reviewsCount: 37,
    soldCount: 112,
    image: '/assets/products/project-2024.png',
    description:
      'Microsoft Project Professional 2024 LTSC for 1 Windows PC. Long-Term Servicing Channel version for project managers, Gantt charts, resource tracking, and enterprise scheduling.',
    badge: '2024 LTSC',
    features: [
      '1 Windows PC Lifetime LTSC License Key',
      'Gantt charts, timelines & resource planning',
      'Consistent offline/online activation stability',
      'Delivered after bKash verification'
    ],
    inStock: true,
    warranty: 'Lifetime Replacement Warranty',
    deliveryType: 'Manual Verification',
    productType: 'key'
  },
  {
    id: 'visio-2024',
    name: 'Microsoft Visio Standard 2024 LTSC (Lifetime)',
    category: 'Professional',
    price: 9400,
    originalPrice: 12000,
    rating: 4.9,
    reviewsCount: 22,
    soldCount: 54,
    image: '/assets/products/visio-2024.webp',
    description:
      'Microsoft Visio Standard 2024 LTSC for Windows PC – Lifetime License. Create professional flowcharts, network diagrams, org charts, and engineering schematics with official LTSC support.',
    badge: 'Enterprise 2024',
    features: [
      'Official Microsoft Visio Standard 2024 LTSC Key',
      'Compatible with Windows 10 & Windows 11 PC',
      'Built-in diagram templates & CAD shapes',
      'Lifetime License — One-time purchase'
    ],
    inStock: true,
    warranty: 'Lifetime Activation Warranty',
    deliveryType: 'Manual Verification',
    productType: 'key'
  }
];

export const REVIEWS: Review[] = [
  {
    id: 'rev-1',
    author: 'Tanvir Ahmed',
    location: 'Dhaka',
    rating: 5,
    date: '2 hours ago',
    comment: 'Awesome service! Got my Windows 11 Pro license key after bKash payment verification. Activated successfully on first try.',
    productName: 'Windows 10 / 11 Pro Retail Key (Lifetime)'
  },
  {
    id: 'rev-2',
    author: 'Nazmul Hossain',
    location: 'Chittagong',
    rating: 5,
    date: 'Yesterday',
    comment: 'ChatGPT Plus account was delivered right after TrxID verification. Very reliable and trusted seller in Bangladesh. Will buy again!',
    productName: 'ChatGPT Plus 1 Month (Shared / Personal / Ready)'
  },
  {
    id: 'rev-3',
    author: 'Rakibul Islam',
    location: 'Sylhet',
    rating: 5,
    date: '3 days ago',
    comment: 'Microsoft Office 2024 LTSC activated smoothly. Customer support on WhatsApp (01307789447) is super helpful and responsive.',
    productName: 'Microsoft Office Pro Plus 2024 LTSC'
  },
  {
    id: 'rev-4',
    author: 'Farhana Jesmin',
    location: 'Rajshahi',
    rating: 5,
    date: '4 days ago',
    comment: 'Claude Pro and Canva Pro working perfectly! Smooth bKash checkout and clear account delivery. Recommended to all my designer friends.',
    productName: 'Claude Pro Personal Account - 1 Month'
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
    content: `Activating your Windows 11 Pro with a genuine retail key is very simple and takes less than 2 minutes.\n\n1. Open Settings on your Windows PC (Press Windows + I).\n2. Navigate to System > Activation.\n3. Click on "Change product key" and enter the 25-character key you received from Net Zen Bd.\n4. Click Next and Activate. Your PC is now permanently activated with official Microsoft online authorization!`,
    image: '/assets/products/win-11-pro.webp'
  },
  {
    id: 'blog-2',
    title: 'Why ChatGPT Plus & Claude Pro are Essential for Professionals in Bangladesh',
    excerpt: 'Discover how GPT-4o, Claude Code, and Advanced Data Analysis can boost your productivity 10x.',
    category: 'AI & Tech',
    readTime: '4 min read',
    date: 'Nov 15, 2026',
    content: `ChatGPT Plus and Claude Pro give you uninterrupted priority access to the most advanced AI reasoning and coding models.\n\nWhether you are writing code, generating marketing copy, analyzing datasets, or building workflows, AI subscriptions save hours of manual work every day. Get verified access in Bangladesh through bKash Personal (01307789447).`,
    image: '/assets/products/chatgpt-plus.jpg'
  },
  {
    id: 'blog-3',
    title: 'B2B Reseller Program: Start Your Own Digital Store in Bangladesh',
    excerpt: 'Join Net Zen Bd Reseller Portal and get wholesale discounted pricing on software licenses and subscription keys.',
    category: 'Business',
    readTime: '5 min read',
    date: 'Nov 10, 2026',
    content: `Are you a student or freelancer looking to start a profitable digital reselling business in Bangladesh?\n\nNet Zen Bd offers a dedicated B2B Reseller Portal with special wholesale rates, Canva Pro Admin panels, and 24/7 WhatsApp support (01307789447). Sign up today and get started with minimum capital!`,
    image: '/assets/products/canva-pro-admin.png'
  }
];
