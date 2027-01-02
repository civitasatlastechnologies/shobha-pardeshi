// Seed-equivalent bilingual fallback content. Every public page reads content
// through src/lib/content.ts, which returns these constants whenever Prisma is
// unavailable (no DATABASE_URL, connection error) or the database is still
// empty. prisma/seed.ts imports the same constants, so database rows and
// fallback content always stay identical.

export type Locale = "en" | "mr";

export type MilestoneType = "LOSS" | "WORK" | "WIN" | "ROLE";
export type GalleryItemType = "PHOTO" | "VIDEO";

export interface SiteSettingData {
  key: string;
  valueEn: string;
  valueMr: string;
}

export interface WorkItemData {
  id: string;
  titleEn: string;
  titleMr: string;
  descriptionEn: string;
  descriptionMr: string;
  imageUrl: string | null;
  order: number;
  visible: boolean;
}

export interface JourneyMilestoneData {
  id: string;
  year: string;
  titleEn: string;
  titleMr: string;
  descriptionEn: string;
  descriptionMr: string;
  imageUrl: string | null;
  order: number;
  type: MilestoneType;
}

export interface WorkGalleryMediaData {
  id: string;
  type: GalleryItemType;
  url: string;
  captionEn: string | null;
  captionMr: string | null;
  order: number;
}

export interface WorkGalleryData {
  id: string;
  titleEn: string;
  titleMr: string;
  captionEn: string | null;
  captionMr: string | null;
  descriptionEn: string | null;
  descriptionMr: string | null;
  date: Date | null;
  featured: boolean;
  order: number;
  visible: boolean;
  media: WorkGalleryMediaData[];
}

export interface TestimonialData {
  id: string;
  nameEn: string;
  nameMr: string;
  quoteEn: string;
  quoteMr: string;
  visible: boolean;
  order: number;
  mediaUrl?: string | null;
  mediaType?: string | null;
}

const currentRolesEn =
  "Corporator, Ward 13, Talegaon Dabhade · Deputy Chairperson, Women & Child Welfare Committee, Talegaon Dabhade Municipal Council · Member, Police Dakshata Samiti, Talegaon Dabhade · Member, BJP Municipal Parliamentary Party";
const currentRolesMr =
  "पार्षा, प्रभाग १३, तळेगाव दाभाडे · उपसभापती, महिला व बाल कल्याण समिती, तळेगाव दाभाडे नगरपालिका · सदस्य, पोलीस दक्षता समिती, तळेगाव दाभाडे · सदस्य, भाजप नगरपालिका संसदीय पक्ष";

export const fallbackSettings: SiteSettingData[] = [
  {
    key: "site.title",
    valueEn:
      "Shobha Sunil Pardeshi | Corporator, Ward 13, Talegaon Dabhade",
    valueMr: "शोभा सुनील परदेशी | पार्षा, प्रभाग १३, तळेगाव दाभाडे",
  },
  {
    key: "site.description",
    valueEn:
      "Official website of Shobha Sunil Pardeshi, BJP Corporator of Ward 13, Talegaon Dabhade — key works, journey, gallery and office contact.",
    valueMr:
      "शोभा सुनील परदेशी यांचे अधिकृत संकेतस्थळ — भाजप पार्षा, प्रभाग १३, तळेगाव दाभाडे. प्रमुख कामे, प्रवास, गॅलरी आणि कार्यालय संपर्क.",
  },
  {
    key: "hero.name",
    valueEn: "Shobha Sunil Pardeshi",
    valueMr: "शोभा सुनील परदेशी",
  },
  { key: "hero.imageUrl", valueEn: "/hero-photo.jpg", valueMr: "/hero-photo.jpg" },
  { key: "hero.logoUrl", valueEn: "/shobha-logo.jpg", valueMr: "/shobha-logo.jpg" },
  {
    key: "hero.title",
    valueEn: "Corporator, Ward 13 · Deputy Chairperson, Women & Child Welfare Committee",
    valueMr: "प्रभाग १३ · उपसभापती, महिला व बाल कल्याण समिती",
  },
  {
    key: "hero.party",
    valueEn: "Bharatiya Janata Party",
    valueMr: "भारतीय जनता पक्ष",
  },
  { key: "stats.ward", valueEn: "13", valueMr: "१३" },
  { key: "stats.yearElected", valueEn: "2025", valueMr: "२०२५" },
  { key: "stats.worksCompleted", valueEn: "120+", valueMr: "१२०+" },
  {
    key: "contact.address",
    valueEn: "Bhoi Ali, Near Amar Khadkeshwar Mandir, Talegaon Dabhade, Pune 410506\n(Shobha Sunil Pardeshi's Residence)",
    valueMr: "भोई आळी, अमर खडकेश्वर मंदिराजवळ, तळेगाव दाभाडे, पुणे ४१०५०६\n(शोभा सुनील परदेशी यांचे निवासस्थान)",
  },
  {
    key: "contact.phone",
    valueEn: "+91 77759 50957",
    valueMr: "+९१ ७७७५९ ५०९५७",
  },
  {
    key: "contact.whatsapp",
    valueEn: "917775950957",
    valueMr: "917775950957",
  },
  {
    key: "contact.officeHours",
    valueEn: "Monday to Saturday\n10:00 AM – 6:00 PM",
    valueMr: "सोमवार ते शनिवार\nसकाळी १०:०० – सायंकाळी ६:००",
  },
  {
    key: "social.facebook",
    valueEn: "https://www.facebook.com/shoba.pardeshi",
    valueMr: "https://www.facebook.com/shoba.pardeshi",
  },
  {
    key: "social.instagram",
    valueEn: "https://www.instagram.com/shobha_pardeshi/",
    valueMr: "https://www.instagram.com/shobha_pardeshi/",
  },
  {
    key: "social.whatsappGroup",
    valueEn: "PLACEHOLDER_WHATSAPP_GROUP",
    valueMr: "PLACEHOLDER_WHATSAPP_GROUP",
  },
  {
    key: "embeds.instagram",
    valueEn: "https://www.instagram.com/shobha_pardeshi/embed",
    valueMr: "https://www.instagram.com/shobha_pardeshi/embed",
  },
  {
    key: "embeds.facebook",
    valueEn: "https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Fshoba.pardeshi&tabs=timeline&width=500&height=500&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true&appid=",
    valueMr: "https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Fshoba.pardeshi&tabs=timeline&width=500&height=500&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true&appid=",
  },
  {
    // Exact location from https://maps.app.goo.gl/8ikrGv8pztz4uAiPA
    // Coordinates: 18.718726, 73.688250 — Bhoi Ali, near Amar Khadkeshwar Mandir, Talegaon Dabhade
    key: "embeds.map",
    valueEn:
      "https://maps.google.com/maps?q=18.718726,73.688250&output=embed&z=17&hl=en",
    valueMr:
      "https://maps.google.com/maps?q=18.718726,73.688250&output=embed&z=17&hl=mr",
  },
  {
    // Rendered below the journey timeline; editable through Admin settings.
    key: "currentRoles",
    valueEn: currentRolesEn,
    valueMr: currentRolesMr,
  },
];

export const fallbackWorks: WorkItemData[] = [
  {
    id: "work-road-repair",
    titleEn: "Road Repairs & Ward Infrastructure",
    titleMr: "रस्ते दुरुस्ती व प्रभागातील पायाभूत सुविधा",
    descriptionEn:
      "Followed up with the municipal engineering department to get internal ward roads patched and resurfaced, including pothole repairs before the monsoon.",
    descriptionMr:
      "नगरपालिकेच्या अभियांत्रिकी विभागाशी समन्वय साधून प्रभागातील अंतर्गत रस्त्यांची दुरुस्ती आणि पावसाळ्यापूर्वी खड्डे भरून काढण्याचे काम पूर्ण करवून घेतले.",
    imageUrl: null,
    order: 1,
    visible: true,
  },
  {
    id: "work-water-supply",
    titleEn: "Water Supply Improvements",
    titleMr: "पाणवापु सुधारणा",
    descriptionEn:
      "Worked with the water department to fix leaking pipelines and extend tap connections to lanes that had irregular supply.",
    descriptionMr:
      "पाणी विभागाच्या सहकार्याने सुटलेल्या पाईपलाईन दुरुस्त केल्या आणि अनियमित पुरवठा असलेल्या गल्ल्यांपर्यंत नळजोडण्या वाढवून घेतल्या.",
    imageUrl: null,
    order: 2,
    visible: true,
  },
  {
    id: "work-elderly-help",
    titleEn: "Support for Senior Citizens",
    titleMr: "ज्येष्ठ नागरिकांना मदत",
    descriptionEn:
      "Helped elderly residents with pension paperwork, hospital visits, ration cards and doorstep follow-ups on their civic complaints.",
    descriptionMr:
      "वृद्ध नागरिकांची निवृत्तीवेतन कागदपत्रे, दवाखान्यातील भेटी, रेशन कार्ड आणि त्यांच्या स्थानिक तक्रारींची पाठपुरावा सेवा पुरवली.",
    imageUrl: null,
    order: 3,
    visible: true,
  },
  {
    id: "work-cleanliness-drive",
    titleEn: "Cleanliness Drives",
    titleMr: "स्वच्छता मोहीम",
    descriptionEn:
      "Organised ward-level cleanliness campaigns with residents and ensured regular garbage collection across housing clusters.",
    descriptionMr:
      "नागरिकांच्या सहभागाने प्रभागस्तरीय स्वच्छता मोहीम आयोजित केल्या आणि वस्तींमध्ये नियमित कचरा गोळा करणे सुनिश्चित केले.",
    imageUrl: null,
    order: 4,
    visible: true,
  },
  {
    id: "work-street-lights",
    titleEn: "Street Lighting",
    titleMr: "रस्त्यांवरील प्रकाश व्यवस्था",
    descriptionEn:
      "Got faulty street lights replaced and new poles sanctioned for dark stretches and school routes in the ward.",
    descriptionMr:
      "खराब स्ट्रीटलाइट्स बदलवून घेतल्या आणि प्रभागातील अंधारी भागांसाठी व शाळेच्या मार्गांसाठी नवीन खांब मंजूर करवून घेतले.",
    imageUrl: null,
    order: 5,
    visible: true,
  },
  {
    id: "work-community-events",
    titleEn: "Community & Cultural Events",
    titleMr: "सामाजिक व सांस्कृतिक कार्यक्रम",
    descriptionEn:
      "Hosted ward gatherings, women's workshops and festival celebrations that keep residents connected with the office.",
    descriptionMr:
      "प्रभाग सभा, महिलांसाठीचे कार्यशाळा आणि सणासुटीचे कार्यक्रम आयोजित केले, ज्यामुळे नागरिक आणि कार्यालय यांच्यातील संवाद वाढला.",
    imageUrl: null,
    order: 6,
    visible: true,
  },
];

export const fallbackMilestones: JourneyMilestoneData[] = [
  {
    id: "milestone-early-life",
    // PLACEHOLDER year — set the exact year through the admin panel.
    year: "PLACEHOLDER",
    titleEn: "Early Life & Joining the BJP",
    titleMr: "प्रारंभिक जीवन आणि भाजपमध्ये सहभाग",
    descriptionEn:
      "Raised in a family rooted in Talegaon Dabhade, drawn to social service early on and began working with the local Bharatiya Janata Party organisation.",
    descriptionMr:
      "तळेगाव दाभाडेतील कुटुंबात वाढताना समाजसेवेची ओढ निर्माण झाली आणि भारतीय जनता पक्षाच्या स्थानिक संघटनेशी काम करायला सुरुवात केली.",
    imageUrl: null,
    order: 1,
    type: "ROLE",
  },
  {
    id: "milestone-2020-loss",
    year: "2020",
    titleEn: "First Election — Contested and Lost",
    titleMr: "पहिली निवडणूक — लढली, मात्र यश आले नाही",
    descriptionEn:
      "Contested her first municipal election from Ward 13 and lost, but accepted the result gracefully and stayed with the ward's residents instead of stepping back.",
    descriptionMr:
      "प्रभाग १३ मधून पहिली नगरपालिका निवडणूक लढली आणि पराभव झाला; परंतु परिणाम शांतपणे स्वीकारत प्रभागातील नागरिकांच्या सोबत सेवेचे काम सुरूच ठेवले.",
    imageUrl: null,
    order: 2,
    type: "LOSS",
  },
  {
    id: "milestone-social-work",
    year: "2020–2024",
    titleEn: "Years of Social Work",
    titleMr: "सामाजिक कार्याची वर्षे",
    descriptionEn:
      "Spent the years after the defeat solving everyday ward problems — helping senior citizens with paperwork, pushing road, water and street-light repairs, and running cleanliness drives.",
    descriptionMr:
      "पराभवानंतरची वर्षे प्रभागातील रोजच्या समस्या सोडवण्यात घालवली — ज्येष्ठ नागरिकांच्या कागदपत्रांत मदत, रस्ते, पाणवापु आणि दिवांच्या दुरुस्तीचा पाठपुरावा आणि स्वच्छता मोहीम.",
    imageUrl: null,
    order: 3,
    type: "WORK",
  },
  {
    id: "milestone-recognition",
    year: "2024–2025",
    titleEn: "Recognition & Party Trust",
    titleMr: "मान्यता आणि पक्षाचा विश्वास",
    descriptionEn:
      "Consistent ward-level work earned the trust of residents and the party, leading to her candidature being finalised for the next municipal term.",
    descriptionMr:
      "सातत्याने झालेल्या प्रभागस्तरीय कामामुळे नागरिकांचा आणि पक्षाचा विश्वास संपादन झाला आणि पुढील नगरपालिका कार्यकाळासाठी उमेदवारी निश्चित झाली.",
    imageUrl: null,
    order: 4,
    type: "WORK",
  },
  {
    id: "milestone-2025-win",
    year: "2025",
    titleEn: "Elected Corporator, Ward 13",
    titleMr: "पार्षा म्हणून निवड — प्रभाग १३",
    descriptionEn:
      "Elected as Corporator of Ward 13, Talegaon Dabhade, unopposed, and now represents the ward in the municipal council as a BJP member.",
    descriptionMr:
      "प्रभाग १३, तळेगाव दाभाडे या प्रभागाच्या पार्षा पदावर विरोधाभावाने निवड झाली आणि सध्या भाजपच्या तिकिटावर नगरपालिकेत प्रभागाचे प्रतिनिधित्व करत आहेत.",
    imageUrl: null,
    order: 5,
    type: "WIN",
  },
];

export const fallbackGalleryWorks: WorkGalleryData[] = [
  {
    id: "gallery-photo-1",
    titleEn: "Ward work site visit",
    titleMr: "प्रभाग कामाच्या ठिकाणी स्थळाभेट",
    captionEn: "Ward work site visit (PLACEHOLDER photo)",
    captionMr: "प्रभाग कामाच्या ठिकाणी स्थळाभेट (प्लेसहोल्डर फोटो)",
    descriptionEn: null,
    descriptionMr: null,
    date: null,
    featured: false,
    order: 1,
    visible: true,
    media: [
      {
        id: "gallery-photo-1-m1",
        type: "PHOTO",
        // PLACEHOLDER — replace with a Cloudinary upload or image URL in Admin.
        url: "PLACEHOLDER_PHOTO_1",
        captionEn: "Ward work site visit (PLACEHOLDER photo)",
        captionMr: "प्रभाग कामाच्या ठिकाणी स्थळाभेट (प्लेसहोल्डर फोटो)",
        order: 0,
      },
    ],
  },
  {
    id: "gallery-photo-2",
    titleEn: "Cleanliness drive with residents",
    titleMr: "नागरिकांसोबत स्वच्छता मोहीम",
    captionEn: "Cleanliness drive with residents (PLACEHOLDER photo)",
    captionMr: "नागरिकांसोबत स्वच्छता मोहीम (प्लेसहोल्डर फोटो)",
    descriptionEn: null,
    descriptionMr: null,
    date: null,
    featured: false,
    order: 2,
    visible: true,
    media: [
      {
        id: "gallery-photo-2-m1",
        type: "PHOTO",
        // PLACEHOLDER — replace with a Cloudinary upload or image URL in Admin.
        url: "PLACEHOLDER_PHOTO_2",
        captionEn: "Cleanliness drive with residents (PLACEHOLDER photo)",
        captionMr: "नागरिकांसोबत स्वच्छता मोहीम (प्लेसहोल्डर फोटो)",
        order: 0,
      },
    ],
  },
  {
    id: "gallery-video-1",
    titleEn: "Ward update address",
    titleMr: "प्रभागातील कामांचा आढावा",
    captionEn: "Ward update address (PLACEHOLDER video)",
    captionMr: "प्रभागातील कामांचा आढावा (प्लेसहोल्डर व्हिडिओ)",
    descriptionEn: null,
    descriptionMr: null,
    date: null,
    featured: false,
    order: 3,
    visible: true,
    media: [
      {
        id: "gallery-video-1-m1",
        type: "VIDEO",
        // PLACEHOLDER — replace with an embeddable video URL in Admin.
        url: "PLACEHOLDER_VIDEO_1",
        captionEn: "Ward update address (PLACEHOLDER video)",
        captionMr: "प्रभागातील कामांचा आढावा (प्लेसहोल्डर व्हिडिओ)",
        order: 0,
      },
    ],
  },
];

export const fallbackTestimonials: TestimonialData[] = [
  {
    id: "testimonial-1",
    nameEn: "Resident, Ward 13",
    nameMr: "प्रभाग १३ मधील नागरिक",
    quoteEn:
      "She personally followed up until our lane's water problem was fixed. We always know we can reach her office.",
    quoteMr:
      "आमच्या गल्लीतील पाण्याची समस्या सोडवेपर्यंत त्यांनी स्वतः पाठपुरावा केला. कार्यालयात कधीही संपर्क करता येतो.",
    visible: true,
    order: 1,
    mediaUrl: null,
    mediaType: null,
  },
  {
    id: "testimonial-2",
    nameEn: "Senior Citizen, Talegaon Dabhade",
    nameMr: "ज्येष्ठ नागरिक, तळेगाव दाभाडे",
    quoteEn:
      "My pension paperwork was stuck for months. She and her team completed it sitting with me at the office.",
    quoteMr:
      "माझी वृद्धापेतनाची कागदपत्रे महिन्यांची अडकून होती. त्यांनी कार्यालयात माझ्यासोबत बसून पूर्ण करून दिली.",
    visible: true,
    order: 2,
    mediaUrl: null,
    mediaType: null,
  },
  {
    id: "testimonial-3",
    nameEn: "Local Shopkeeper",
    nameMr: "स्थानिक दुकानदार",
    quoteEn:
      "Street lights on our stretch were dead for a season. One complaint to the ward office and they were replaced.",
    quoteMr:
      "आमच्या रस्त्यावरील दिवे एका हंगामात पूर्ण बंद होते. कार्यालयात एक तक्रार केली आणि दिवे बदलण्यात आले.",
    visible: true,
    order: 3,
    mediaUrl: null,
    mediaType: null,
  },
];

// Kept for reference/admin tooling; the journey page reads the same text via
// the "currentRoles" SiteSettings key above.
export const currentRoles: Record<Locale, string> = {
  en: currentRolesEn,
  mr: currentRolesMr,
};

export interface PressReleaseData {
  id: string;
  titleEn: string;
  titleMr: string;
  summaryEn: string;
  summaryMr: string;
  contentEn: string;
  contentMr: string;
  imageUrl: string | null;
  sourceUrl: string | null;
  publishedAt: Date;
  visible: boolean;
  order: number;
}

export const fallbackPressReleases: PressReleaseData[] = [
  {
    id: 'pr-road-work',
    titleEn: 'Road Repairs Completed in Ward 13',
    titleMr: 'प्रभाग १३ मधील रस्ते दुरुस्ती पूर्ण',
    summaryEn: 'All major road repairs in Ward 13 have been completed ahead of the monsoon season.',
    summaryMr: 'पावसाळ्यापूर्वी प्रभाग १३ मधील सर्व प्रमुख रस्त्यांची दुरुस्ती पूर्ण करण्यात आली आहे.',
    contentEn: 'Corporator Shobha Sunil Pardeshi is pleased to announce that all major road repair works in Ward 13, Talegaon Dabhade have been completed. The work included resurfacing of internal roads and pothole repairs on key routes. (PLACEHOLDER — edit in admin)',
    contentMr: 'पार्षा शोभा सुनील परदेशी यांनी घोषित केले की प्रभाग १३, तळेगाव दाभाडे येथील सर्व प्रमुख रस्ते दुरुस्तीचे काम पूर्ण झाले आहे. (प्लेसहोल्डर — अ‍ॅडमिनमध्ये संपादित करा)',
    imageUrl: null,
    sourceUrl: null,
    publishedAt: new Date('2025-04-01'),
    visible: true,
    order: 1,
  },
  {
    id: 'pr-women-committee',
    titleEn: 'Deputy Chairperson of Women & Child Welfare Committee',
    titleMr: 'महिला व बाल कल्याण समितीच्या उपसभापती',
    summaryEn: 'Shobha Sunil Pardeshi appointed as Deputy Chairperson of the Women & Child Welfare Committee.',
    summaryMr: 'शोभा सुनील परदेशी यांची महिला व बाल कल्याण समितीच्या उपसभापती म्हणून नियुक्ती.',
    contentEn: 'We are proud to announce that Corporator Shobha Sunil Pardeshi has been appointed as Deputy Chairperson of the Women & Child Welfare Committee of Talegaon Dabhade Municipal Council. (PLACEHOLDER — edit in admin)',
    contentMr: 'पार्षा शोभा सुनील परदेशी यांची तळेगाव दाभाडे नगरपालिकेच्या महिला व बाल कल्याण समितीच्या उपसभापती म्हणून नियुक्ती झाल्याचे आम्हाला अभिमानाने सांगायचे आहे. (प्लेसहोल्डर — अ‍ॅडमिनमध्ये संपादित करा)',
    imageUrl: null,
    sourceUrl: null,
    publishedAt: new Date('2025-03-15'),
    visible: true,
    order: 2,
  },
  {
    id: 'pr-elected-unopposed',
    titleEn: 'Elected Corporator Unopposed — Ward 13',
    titleMr: 'प्रभाग १३ मधून बिनविरोध निवड',
    summaryEn: 'Shobha Sunil Pardeshi elected unopposed as BJP Corporator of Ward 13, Talegaon Dabhade Municipal Council, 2025.',
    summaryMr: 'शोभा सुनील परदेशी यांची भाजप पार्षा म्हणून प्रभाग १३, तळेगाव दाभाडे नगरपालिका, २०२५ मधून बिनविरोध निवड.',
    contentEn: 'The people and party of Ward 13, Talegaon Dabhade have reposed their trust in Corporator Shobha Sunil Pardeshi by electing her unopposed to the Talegaon Dabhade Municipal Council in 2025. (PLACEHOLDER — edit in admin)',
    contentMr: 'तळेगाव दाभाडे, प्रभाग १३ च्या नागरिकांनी व पक्षाने पार्षा शोभा सुनील परदेशी यांच्यावर विश्वास ठेवत त्यांना २०२५ मध्ये तळेगाव दाभाडे नगरपालिकेसाठी बिनविरोध निवडले. (प्लेसहोल्डर — अ‍ॅडमिनमध्ये संपादित करा)',
    imageUrl: null,
    sourceUrl: null,
    publishedAt: new Date('2025-02-01'),
    visible: true,
    order: 3,
  },
];

export function getFallbackSetting(key: string, locale: Locale): string {
  const setting = fallbackSettings.find((entry) => entry.key === key);
  if (!setting) return "";
  return locale === "mr" ? setting.valueMr : setting.valueEn;
}

export function pickLocale<T>(locale: Locale, en: T, mr: T): T {
  return locale === "mr" ? mr : en;
}
