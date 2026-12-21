const CLOUDINARY_CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";

// Builds a Cloudinary delivery URL. Falls back to the original Unsplash URL when
// the Cloudinary cloud name is not configured yet.
export const cdnImage = (publicId, fallback, opts = "f_auto,q_auto,w_1400,c_fill") =>
  CLOUDINARY_CLOUD
    ? `https://res.cloudinary.com/${CLOUDINARY_CLOUD}/image/upload/${opts}/${publicId}`
    : fallback;

/** Shared clinic / store photos (all essential visuals in one place). */
export const clinicImages = {
  hero: cdnImage(
    "shah-clinic/hero-consultation",
    "https://images.unsplash.com/photo-1666214280557-f1b5022eb634?q=80&w=1400&auto=format&fit=crop"
  ),
  clinic: cdnImage(
    "shah-clinic/clinic-doctor",
    "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1400&auto=format&fit=crop"
  ),
  store: cdnImage(
    "shah-clinic/medical-store",
    "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?q=80&w=1400&auto=format&fit=crop"
  ),
  about: cdnImage(
    "shah-clinic/about-story",
    "https://images.unsplash.com/photo-1584515933487-779824d29309?q=80&w=1400&auto=format&fit=crop"
  ),
  contact: cdnImage(
    "shah-clinic/contact-medicines",
    "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?q=80&w=1200&auto=format&fit=crop",
    "f_auto,q_auto,w_1200,c_fill"
  ),
};

export const site = {
  name: "Shah Clinic",
  storeName: "Shah Medical Store",
  tagline: "Clinic & Medical Store",
  phone: "+92 300 1234567",
  phoneHref: "tel:+923001234567",
  emergency: "+92 300 1234567",
  email: "care@shahclinic.pk",
  emailHref: "mailto:care@shahclinic.pk",
  address: "12, Main Market Road, Near City Chowk",
  city: "Your City, Pakistan",
  hours: [
    { days: "Monday — Saturday", time: "9:00 AM – 9:00 PM" },
    { days: "Sunday", time: "10:00 AM – 2:00 PM" },
    { days: "Medical Store", time: "Open all days · 8 AM – 10 PM" },
  ],
};

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/account", label: "My Account" },
  { href: "/dashboard", label: "Dashboard" },
];

export const clinicServices = [
  {
    icon: "stethoscope",
    title: "General Medicine",
    desc: "Fever, infections, BP, diabetes, thyroid and everyday health problems — diagnosed and treated under one roof.",
    color: "bg-teal-600",
  },
  {
    icon: "baby",
    title: "Child Care (Pediatrics)",
    desc: "Gentle care for children — fever, cough, growth checks, nutrition guidance and vaccination on schedule.",
    color: "bg-rose-500",
  },
  {
    icon: "heart",
    title: "Heart & BP Screening",
    desc: "Blood pressure monitoring, ECG, cholesterol checks and lifestyle counselling to keep your heart healthy.",
    color: "bg-red-500",
  },
  {
    icon: "syringe",
    title: "Vaccination",
    desc: "All routine vaccines for children and adults, stored safely with proper cold-chain so every dose works.",
    color: "bg-violet-600",
  },
  {
    icon: "flask",
    title: "Lab Tests & Reports",
    desc: "Blood tests, sugar (HbA1c), urine and infection panels with same-day reports on WhatsApp and in clinic.",
    color: "bg-sky-600",
  },
  {
    icon: "shield",
    title: "Preventive Health Checks",
    desc: "Complete body check-up packages for men and women — early detection that prevents big problems later.",
    color: "bg-emerald-600",
  },
];

export const storeCategories = [
  {
    icon: "pill",
    title: "Prescription Medicines",
    desc: "Genuine medicines from authorised distributors, checked by our registered pharmacist on every bill.",
  },
  {
    icon: "vitamin",
    title: "Vitamins & Supplements",
    desc: "Multivitamins, calcium, iron, protein and immunity boosters for the whole family.",
  },
  {
    icon: "baby",
    title: "Baby & Mother Care",
    desc: "Diapers, baby food, lactation essentials and mother-care products from trusted brands.",
  },
  {
    icon: "device",
    title: "Devices & Surgical",
    desc: "BP monitors, glucometers, thermometers, bandages, gloves and first-aid supplies.",
  },
];

export const products = [
  { id: 1, name: "Paracetamol 650 mg (15 tabs)", category: "Medicines", price: 42, mrp: 54, tag: "Bestseller", rx: false },
  { id: 2, name: "Vitamin D3 60K IU (4 sachets)", category: "Supplements", price: 180, mrp: 240, tag: "25% OFF", rx: false },
  { id: 3, name: "Digital BP Monitor — Arm type", category: "Devices", price: 1499, mrp: 2199, tag: "1yr warranty", rx: false },
  { id: 4, name: "Accu-Chek Glucometer Kit", category: "Devices", price: 999, mrp: 1599, tag: "Popular", rx: false },
  { id: 5, name: "Baby Diapers — Medium (42 pc)", category: "Baby Care", price: 499, mrp: 649, tag: "Bestseller", rx: false },
  { id: 6, name: "Cetirizine 10 mg (10 tabs)", category: "Medicines", price: 28, mrp: 36, tag: "", rx: false },
  { id: 7, name: "Omega-3 Fish Oil (60 caps)", category: "Supplements", price: 549, mrp: 799, tag: "25% OFF", rx: false },
  { id: 8, name: "Antiseptic First-Aid Kit", category: "Devices", price: 349, mrp: 499, tag: "Essential", rx: false },
  { id: 9, name: "Infant Formula Stage-1 (400g)", category: "Baby Care", price: 565, mrp: 620, tag: "", rx: false },
];

export const doctors = [
  {
    name: "Dr. A. Rahman Shah",
    role: "Founder · General Physician",
    exp: "25+ years experience",
    img: cdnImage(
      "shah-clinic/doctor-rahman-shah",
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=800&auto=format&fit=crop",
      "f_auto,q_auto,w_400,h_400,c_fill,g_face"
    ),
    desc: "MBBS, MD (Medicine). Known for patient-first advice and clear, honest treatment plans.",
  },
  {
    name: "Dr. Sara Khan",
    role: "Pediatrics & Child Health",
    exp: "12+ years experience",
    img: cdnImage(
      "shah-clinic/doctor-sara-khan",
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=800&auto=format&fit=crop",
      "f_auto,q_auto,w_400,h_400,c_fill,g_face"
    ),
    desc: "MBBS, MD (Pediatrics). Gentle with children, thorough with parents — every worry answered patiently.",
  },
  {
    name: "Dr. Imran Sheikh",
    role: "Diabetes & Lifestyle Care",
    exp: "15+ years experience",
    img: cdnImage(
      "shah-clinic/doctor-imran-sheikh",
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=800&auto=format&fit=crop",
      "f_auto,q_auto,w_400,h_400,c_fill,g_face"
    ),
    desc: "MBBS, MD. Special interest in diabetes, BP and thyroid care with practical diet guidance.",
  },
];

export const testimonials = [
  {
    name: "Mohammed Farhan",
    text: "Doctor explained everything in simple words, no unnecessary tests. My BP is finally under control in 3 months.",
    meta: "Regular patient · 4 years",
    initials: "MF",
  },
  {
    name: "Priya Sharma",
    text: "Best part of Shah Clinic is the medical store next door — prescription filled in 5 minutes, genuine bills every time.",
    meta: "Patient & store customer",
    initials: "PS",
  },
  {
    name: "Rukhsana Begum",
    text: "They treated my daughter at 10 PM when everyone else had closed. Kind staff, honest medicines, reasonable fees.",
    meta: "Mother of pediatric patient",
    initials: "RB",
  },
];
