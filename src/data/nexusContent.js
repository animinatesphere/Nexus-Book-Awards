import { IMAGES } from "./images";

export const SITE_INFO = {
  name: "Nexus Book Awards",
  tagline: "Celebrating Literary Excellence",
  email: "submission@nexusbookawards.com",
  entryFee: "$53.40",
  paymentGateway: "Flutterwave",
  finalDeadline: "November 30, 2027",
  nextDeadlineShort: "February 28, 2027",
  copyrightRange: "2017–2027",
  magazineName: "Alákọ̀wé Magazine",
  podcastName: "Alákọ̀wé Book Show",
  // Official social profiles. Add more here (facebook, x, tiktok…) as they go live.
  socials: {
    instagram: "https://www.instagram.com/nexusbookawards",
    facebook: "https://www.facebook.com/share/1CMPKZruZD/",
  },
};

export const DEADLINES = [
  {
    edition: "March Magazine Publication",
    deadline: "February 28, 2027",
    fee: "$53.40 per entry",
    status: "Open Now",
    highlight: true,
  },
  {
    edition: "June Magazine Publication",
    deadline: "May 30, 2027",
    fee: "$53.40 per entry",
    status: "Upcoming",
    highlight: false,
  },
  {
    edition: "September Magazine Publication",
    deadline: "August 31, 2027",
    fee: "$53.40 per entry",
    status: "Upcoming",
    highlight: false,
  },
  {
    edition: "December Magazine Publication",
    deadline: "November 30, 2027",
    fee: "$53.40 per entry",
    status: "Final Entry Deadline",
    highlight: false,
  },
];

export const MODUS_OPERANDI_BENEFITS = [
  {
    id: "podcast",
    title: "An Exclusive Author Spotlight Interview",
    subtitle: "Alákọ̀wé Book Show",
    description:
      "A featured interview on the Alákọ̀wé book show, having conversation about the awarded book and the author's writing journey. Each book show episode will be published on YouTube, Spotify, Apple Podcasts, Amazon and other major streaming platforms.",
  },
  {
    id: "magazine",
    title: "Magazine Feature",
    subtitle: "Alákọ̀wé Quarterly Publication",
    description:
      "Every book deserves the opportunity to reach new readers, and every literary achievement deserves to be celebrated. Through Alákọ̀wé Magazine, selected books and award-winning authors receive an exclusive multi-page feature in our quarterly publication. Our editorial team will work with you to create a professionally written feature that reflects what you would like to share with readers—whether celebrating award recognition, announcing a newly published book, introducing your literary journey, or highlighting an upcoming project.",
  },
  {
    id: "webpage",
    title: "Author and Book Webpage",
    subtitle: "Permanent Digital Showcase",
    description:
      "A permanent book and author webpage on the Nexus Book Award website, featuring the book synopsis, author biography, book purchase links, author website & blog and relevant contact details.",
  },
  {
    id: "reviews",
    title: "Publication of Reviews & Editorial Coverage",
    subtitle: "Official Goodreads Feature",
    description:
      "We believe readers should have the opportunity to discover books worth their time. As part of our commitment to bringing deserving titles to a wider audience, award-winning books will receive a professionally written review published on our official Goodreads page.",
  },
  {
    id: "medallion",
    title: "Medallion and Certificates",
    subtitle: "Gold, Silver & Bronze Recognition",
    description:
      "A gold, silver, or bronze medallion issued for use on the front cover of the awarded book as a mark of recognition, accompanied by a personalized award certificate and high-resolution seal artwork.",
  },
];

export const SUBMISSION_STEPS = [
  {
    step: "01",
    title: "Submit Your Book",
    description:
      "Complete the online entry form on our website with your book details, high-definition cover, author image, and digital manuscript (PDF & ePub) or audiobook gift code.",
  },
  {
    step: "02",
    title: "Your Book Will Be Checked In",
    description:
      "Our team processes entries manually, so please allow a few business days for processing. You will receive a confirmation email once it is complete.",
  },
  {
    step: "03",
    title: "Initial Screening",
    description:
      "Each submission undergoes an initial screening to confirm minimum standards for quality, originality, and content—including sample chapters via Amazon/retailers or submitted eBook portions. Full refund if declined at screening.",
  },
  {
    step: "04",
    title: "Judging Starts",
    description:
      "A few days after submission, the book is assigned to our panel of judges for assessment based on content, originality, design, production quality, and reader engagement (3 to 4 weeks review period).",
  },
  {
    step: "05",
    title: "Medalists Announced",
    description:
      "Gold, Silver, and Bronze winners are notified via email with a summary report featuring ratings and three selected judge comments, and announced on our website and social media pages.",
  },
  {
    step: "06",
    title: "Podcast Invitation",
    description:
      "The podcast host reaches out to winners to invite them for an exclusive author spotlight interview on the Alákọ̀wé Book Show across YouTube, Spotify, Apple Podcasts, and Amazon.",
  },
  {
    step: "07",
    title: "Magazine Feature",
    description:
      "Our editorial team curates and compiles a professionally written multi-page featured article in Alákọ̀wé Magazine for all selected titles and award-winning authors.",
  },
];

export const CORE_LITERARY_AWARDS = [
  {
    title: "Author of the Year",
    description:
      "Honoring a writer whose voice, craft, and literary impact stand out across the international publishing landscape.",
  },
  {
    title: "Book of the Year",
    description:
      "Our premier overarching distinction celebrating the single most compelling and accomplished book entered across all genres.",
  },
  {
    title: "Novel of the Year",
    description:
      "Recognizing extraordinary storytelling, character depth, and narrative mastery in long-form fiction.",
  },
  {
    title: "Cover of the Year",
    description:
      "Celebrating visual artistry, typography, and cover design that captivates readers at first glance.",
  },
];

export const CATEGORY_GROUPS = [
  {
    id: "art",
    name: "Art Category",
    range: "Categories 1 – 5",
    items: [
      { num: 1, title: "Best Fine Art Book" },
      { num: 2, title: "Best Performing Arts Book (Music/Dance/Cinema/Theater)" },
      { num: 3, title: "Best Photography Book" },
      { num: 4, title: "Best Architecture Book" },
      { num: 5, title: "Best Coffee Table Book" },
    ],
  },
  {
    id: "fiction",
    name: "Fiction Category",
    range: "Categories 6 – 32",
    items: [
      { num: 6, title: "Best Popular Fiction Book" },
      { num: 7, title: "Best Literary Fiction Book" },
      { num: 8, title: "Best Short Story Fiction" },
      { num: 9, title: "Best Poetry Collection – Standard" },
      { num: 10, title: "Best Poetry Collection – Specialty" },
      { num: 11, title: "Best Anthology" },
      { num: 12, title: "Best Novella/Short Fiction" },
      { num: 13, title: "Best Young Adult Fiction – General" },
      { num: 14, title: "Best Young Adult Fiction – Fantasy" },
      { num: 15, title: "Best Fantasy Book" },
      { num: 16, title: "Best Science Fiction Book" },
      { num: 17, title: "Best LGBTQ+ Fiction" },
      { num: 18, title: "Best Historical Fiction – Romance" },
      { num: 19, title: "Best Historical Fiction Book" },
      { num: 20, title: "Best Military/Wartime Fiction" },
      { num: 21, title: "Best Multicultural Fiction" },
      { num: 22, title: "Best Multicultural Fiction – Juv-Young Adult" },
      { num: 23, title: "Best Horror Book" },
      { num: 24, title: "Best Mystery Book" },
      { num: 25, title: "Best Suspense/Thriller" },
      { num: 26, title: "Best Political Thriller Book" },
      { num: 27, title: "Best Romance Book" },
      { num: 28, title: "Best Spicy Romance" },
      { num: 29, title: "Best New Age Fiction" },
      { num: 30, title: "Best Religious Fiction" },
      { num: 31, title: "Best Graphic Novel/Drawn Book" },
      { num: 32, title: "Best Humor Book" },
    ],
  },
  {
    id: "childrens",
    name: "Children’s Book Category",
    range: "Categories 33 – 37",
    items: [
      { num: 33, title: "Best Children’s Picture Books (7 & Under)" },
      { num: 34, title: "Best Children’s Picture Books (All Ages)" },
      { num: 35, title: "Children’s Interactive" },
      { num: 36, title: "Best Middle Grade Fiction" },
      { num: 37, title: "Best Juvenile-Young Adult Non-Fiction" },
    ],
  },
  {
    id: "nonfiction",
    name: "Non-Fiction Category",
    range: "Categories 38 – 80",
    items: [
      { num: 38, title: "Best Multicultural Non-Fiction – Adult" },
      { num: 39, title: "Best Multicultural Non-Fiction – Juv-Young Adult" },
      { num: 40, title: "Best Essay in an Edited Collection" },
      { num: 41, title: "Best Creative Non-Fiction" },
      { num: 42, title: "Best Autobiography/Memoir (Celebrity/Political/Romance)" },
      { num: 43, title: "Best Autobiography/Memoir (Coming of Age/Family Legacy)" },
      { num: 44, title: "Best Autobiography/Memoir (Personal Struggle/Health Issues)" },
      { num: 45, title: "Best Autobiography/Memoir (Inspirational/Spiritual)" },
      { num: 46, title: "Best Biography Book" },
      { num: 47, title: "Best Autobiography/Memoir (Business/Career/Sales)" },
      { num: 48, title: "Best Autobiography/Memoir (Grief/Death/Dying)" },
      { num: 49, title: "Best Cookbook" },
      { num: 50, title: "Best General Nonfiction (Political/Economic/Foreign Affairs)" },
      { num: 51, title: "Best General Nonfiction (Social Issues/Humanitarian)" },
      { num: 52, title: "Best Educational Book (Workbook/Resources)" },
      { num: 53, title: "Best Educational Book (Commentary/Theory)" },
      { num: 54, title: "Best Nature & Environment Book" },
      { num: 55, title: "Environment/Ecology" },
      { num: 56, title: "Finance/Investment/Economics" },
      { num: 57, title: "Best LGBTQ+ Non-Fiction" },
      { num: 58, title: "Gift/Specialty/Journal" },
      { num: 59, title: "Best Holiday/Seasonal Book" },
      { num: 60, title: "Health/Medicine" },
      { num: 61, title: "Best Historical Book (US)" },
      { num: 62, title: "Best Historical Book (World)" },
      { num: 63, title: "Best Historical Book (Military/Wartime)" },
      { num: 64, title: "Best Inspirational/Spiritual Book" },
      { num: 65, title: "New Age / Mind-Body-Spirit" },
      { num: 66, title: "Best Parenting Book" },
      { num: 67, title: "Best Popular Culture Book" },
      { num: 68, title: "Best Psychology/Mental Health Book" },
      { num: 69, title: "Sports/Fitness/Recreation" },
      { num: 70, title: "Best True Crime Book" },
      { num: 71, title: "Religion (Eastern/Western)" },
      { num: 72, title: "Best Science & Technology Book" },
      { num: 73, title: "Best Self Help Book" },
      { num: 74, title: "Best Lifestyle Book" },
      { num: 75, title: "Transportation (Auto/Aviation/Railroad)" },
      { num: 76, title: "Travel – Essay" },
      { num: 77, title: "Travel – Guidebook" },
      { num: 78, title: "Women’s Issues" },
      { num: 79, title: "Writing/Publishing" },
      { num: 80, title: "Animals/Pets" },
    ],
  },
  {
    id: "cover-series-audio",
    name: "Cover Design, Debut, Series & Audiobook Categories",
    range: "Categories 81 – 95",
    items: [
      { num: 81, title: "Best Cover Design – Fiction" },
      { num: 82, title: "Best Cover Design – Non-Fiction" },
      { num: 83, title: "Best Cover Design – Children’s Fiction" },
      { num: 84, title: "Best First Book – Fiction" },
      { num: 85, title: "Best First Book – Juv/YA" },
      { num: 86, title: "Best First Book – Non-Fiction" },
      { num: 87, title: "Best Book Series – Fiction" },
      { num: 88, title: "Best Book Series – Non-Fiction" },
      { num: 89, title: "Best Audiobook Narration – Fiction" },
      { num: 90, title: "Best Audiobook Narration – Mystery/Thriller" },
      { num: 91, title: "Best Audiobook Narration – Romance" },
      { num: 92, title: "Best Audiobook Narration – Fiction – Multicast" },
      { num: 93, title: "Best Audiobook Narration – Juvenile/Young Adult" },
      { num: 94, title: "Best Audiobook Narration – Non-Fiction – Personal" },
      { num: 95, title: "Best Audiobook Narration – Non-Fiction Informational" },
      { num: 96, title: "Best Indigenous Book" },
    ],
  },
];

export const FEATURED_MEDALISTS = [
  {
    title: "Echoes Across the Meridian",
    coverImg: IMAGES.sunReading,
    author: "Amara Okafor",
    category: "Novel of the Year & Best Literary Fiction Book",
    medal: "Gold Medalist",
    year: "2026",
    synopsis:
      "A sweeping multi-generational chronicle exploring memory, migration, and belonging across three continents.",
    coverBg: "from-[#0B1C2D] via-[#1B3654] to-[#0E2439]",
  },
  {
    title: "The Architecture of Quiet",
    coverImg: IMAGES.libraryAisle,
    author: "Henrik Lindqvist",
    category: "Best Architecture Book",
    medal: "Gold Medalist",
    year: "2026",
    synopsis:
      "An illustrated meditation on sustainable timber sanctuaries, natural light, and human-centered design.",
    coverBg: "from-[#2C241D] via-[#4A3B2C] to-[#1F1914]",
  },
  {
    title: "Letters Before Dawn",
    coverImg: IMAGES.writingHand,
    author: "Elena Rostova",
    category: "Best Autobiography/Memoir (Family Legacy)",
    medal: "Silver Medalist",
    year: "2026",
    synopsis:
      "Recovered correspondence unveils a family's resilience and devotion to art through turbulent decades.",
    coverBg: "from-[#3A1D28] via-[#592B3B] to-[#261219]",
  },
  {
    title: "Little Lanterns in the Banyan Tree",
    coverImg: IMAGES.childReading,
    author: "Chidinma & Tunde Adeyemi",
    category: "Best Children’s Picture Books (7 & Under)",
    medal: "Gold Medalist",
    year: "2026",
    synopsis:
      "Luminous watercolor illustrations follow young siblings discovering evening stories under an ancient tree.",
    coverBg: "from-[#14362B] via-[#1E5241] to-[#0D241C]",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "Receiving the Nexus Book Award Medallion and appearing on the Alákọ̀wé Book Show opened doors to international readers and independent bookstores I never imagined reaching.",
    author: "Amara Okafor",
    book: "Echoes Across the Meridian",
    badge: "Gold Medalist • Literary Fiction",
  },
  {
    quote:
      "The multi-page feature in Alákọ̀wé Magazine and the permanent author webpage gave my book lasting credibility. The judges' summary report was thoughtful, fair, and deeply encouraging.",
    author: "Henrik Lindqvist",
    book: "The Architecture of Quiet",
    badge: "Gold Medalist • Architecture",
  },
  {
    quote:
      "As a self-published author, finding an international award that treats indie and traditional books on equal footing—and backs it with real editorial coverage—made all the difference.",
    author: "Elena Rostova",
    book: "Letters Before Dawn",
    badge: "Silver Medalist • Memoir",
  },
];

export const LATEST_STORIES = [
  {
    tag: "Alákọ̀wé Magazine",
    image: IMAGES.magazineBook,
    title: "How a Quarterly Magazine Feature Extends the Lifespan of Your Book",
    excerpt:
      "Discover how our editorial team collaborates with awarded authors to craft multi-page features that connect with discerning readers worldwide.",
    date: "Quarterly Spotlight",
  },
  {
    tag: "Alákọ̀wé Book Show",
    image: IMAGES.podcastMic,
    title: "Behind the Mic: Preparing for Your Author Spotlight Podcast Interview",
    excerpt:
      "From YouTube to Spotify and Apple Podcasts, learn how winners share their creative journey with a global audience.",
    date: "Podcast Series",
  },
  {
    tag: "Submission Tips",
    image: IMAGES.studyBooks,
    title: "5 Hallmarks Our Judges Look For During Initial Screening & Evaluation",
    excerpt:
      "Insights from our panel of editors, librarians, reviewers, and filmmakers on narrative craft, originality, and book design.",
    date: "Author Guide",
  },
];

export const FAQS = [
  {
    q: "Who can enter the Nexus Book Awards?",
    a: "Authors and publishers of traditionally published, independently published and self-published books worldwide. Books with a copyright date from 2017 to 2027 are eligible, including ARCs, eBooks and audiobooks.",
  },
  {
    q: "How much does it cost to enter?",
    a: "The processing fee is {fee} per category entry, paid securely online. It supports the promotional, administrative and operational work of the awards, including the media coverage awarded books receive.",
  },
  {
    q: "Can I enter one book in more than one category?",
    a: "Yes. You can nominate the same title in as many categories as fit it. Each category is a separate entry with its own processing fee.",
  },
  {
    q: "What happens if my book doesn't pass initial screening?",
    a: "Every entry is screened for minimum standards of quality, originality and content. If a book is declined at this stage you are notified by email and the processing fee is refunded in full.",
  },
  {
    q: "How long does judging take?",
    a: "Reviews can take up to four weeks, though we aim to finish within three. You'll receive an email with the final decision and a summary report with ratings and three selected judge comments.",
  },
  {
    q: "Are AI-written books accepted?",
    a: "No. Nexus Book Awards celebrates human creativity. Books written by AI are not eligible, and entrants confirm their work is human-authored when they submit.",
  },
];
