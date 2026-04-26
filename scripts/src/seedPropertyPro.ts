import {
  db,
  recommendationsTable,
  propertiesTable,
} from "@workspace/db";

const recs = [
  {
    title: "Modular Kitchen Upgrade",
    category: "Kitchen",
    shortDescription:
      "Replace dated cabinetry with a modular kitchen using soft-close drawers and a quartz countertop.",
    description:
      "A modular kitchen is one of the highest-impact upgrades for an Indian middle-class home. Modern modular cabinetry uses water-resistant ply with PU finishes, soft-close hinges, dedicated tall units for groceries, and a wipe-clean quartz or sintered top. Buyers consistently rate the kitchen as the single most important interior factor, especially in 2BHK and 3BHK apartments. Plan around the existing plumbing and chimney point to minimize civil work.",
    costMin: 90000,
    costMax: 250000,
    valueUpliftPercent: 6.5,
    difficulty: "moderate",
    timeWeeks: 4,
    propertyTypes: ["apartment", "builder_floor", "independent_house"],
    roiScore: 92,
    imageUrl: "/property-pro/seed/kitchen.png",
    isFeatured: true,
  },
  {
    title: "Smart LED Lighting Plan",
    category: "Lighting",
    shortDescription:
      "Layer warm LED ambient, task and accent lighting room by room for a brighter, more saleable home.",
    description:
      "A thoughtful lighting plan is one of the cheapest, fastest ways to make a flat feel newer and larger. Replace old CFL fittings with warm white LED panels in bedrooms and the living room, add focused task lighting under kitchen overhead cabinets, and use accent strips behind the TV unit and false ceiling cove. Use 3000K to 3500K for a warm, lived-in tone. Indian buyers respond strongly to well-lit homes during evening visits.",
    costMin: 25000,
    costMax: 70000,
    valueUpliftPercent: 2.5,
    difficulty: "easy",
    timeWeeks: 1,
    propertyTypes: ["apartment", "builder_floor", "villa", "independent_house"],
    roiScore: 88,
    imageUrl: "/property-pro/seed/lighting.png",
    isFeatured: true,
  },
  {
    title: "Bathroom Anti-Skid Tiling & Rain Shower",
    category: "Bathroom",
    shortDescription:
      "Re-tile floors with anti-skid finishes, swap CP fittings, and add a glass partition for a hotel-grade bathroom.",
    description:
      "Bathrooms are second only to the kitchen in influencing home value in Indian metros. Replace old anti-skid floor tiles, install a slim glass shower partition to keep the wet area dry, and upgrade to brushed-finish CP fittings with a rain shower head. Keep the existing wall outline to avoid breaking waterproofing. A single bathroom upgrade typically pays back within two resale negotiations.",
    costMin: 60000,
    costMax: 150000,
    valueUpliftPercent: 3.8,
    difficulty: "moderate",
    timeWeeks: 3,
    propertyTypes: ["apartment", "builder_floor", "independent_house", "villa"],
    roiScore: 85,
    imageUrl: "/property-pro/seed/bathroom.png",
    isFeatured: false,
  },
  {
    title: "Vastu-Friendly Living Room Layout",
    category: "Layout",
    shortDescription:
      "Reconfigure the living room to improve flow, light, and Vastu alignment without civil work.",
    description:
      "Many Indian buyers actively look for Vastu-compliant homes. A consultant can re-arrange seating, dining, and the entry threshold to align with cardinal directions, open up sight lines from the door, and free natural light. This is a near-zero-cost upgrade that pays disproportionately during home tours, especially in Bengaluru, Hyderabad, Pune, and NCR markets.",
    costMin: 5000,
    costMax: 25000,
    valueUpliftPercent: 1.5,
    difficulty: "easy",
    timeWeeks: 1,
    propertyTypes: ["apartment", "builder_floor", "independent_house", "villa"],
    roiScore: 78,
    imageUrl: "/property-pro/seed/layout.png",
    isFeatured: false,
  },
  {
    title: "Solar Water Heater Install",
    category: "Energy",
    shortDescription:
      "Install a 100-200 LPD rooftop solar water heater and reduce monthly electricity bills.",
    description:
      "A 100-200 LPD evacuated tube solar water heater works year-round in most of India and pays back in 3-4 years through electricity savings on a typical geyser-heavy household. Listings that mention solar water heating consistently command higher per-sqft asking prices in Pune, Bengaluru, and Ahmedabad. Verify society NOC for terrace installation in apartment buildings.",
    costMin: 28000,
    costMax: 60000,
    valueUpliftPercent: 2.2,
    difficulty: "moderate",
    timeWeeks: 2,
    propertyTypes: ["independent_house", "villa", "builder_floor"],
    roiScore: 81,
    imageUrl: "/property-pro/seed/solar.png",
    isFeatured: false,
  },
  {
    title: "Premium Wall Paint Refresh",
    category: "Painting",
    shortDescription:
      "Repaint the entire home with a curated palette of warm neutrals and one accent wall per room.",
    description:
      "A full repaint is the single most cost-effective improvement before listing. Use premium washable emulsion (Royale, Apex, or equivalent) in warm neutrals like off-white, soft sand, or pale terracotta. Add one accent wall per room in a deeper tone — clay, sage, or muted teal. A fresh repaint is consistently rated as the top reason for first-visit conversion in middle-class Indian housing.",
    costMin: 35000,
    costMax: 90000,
    valueUpliftPercent: 3.0,
    difficulty: "easy",
    timeWeeks: 2,
    propertyTypes: ["apartment", "builder_floor", "villa", "independent_house"],
    roiScore: 90,
    imageUrl: "/property-pro/seed/paint.png",
    isFeatured: true,
  },
  {
    title: "False Ceiling with Cove Lighting",
    category: "Interior",
    shortDescription:
      "Add a slim POP false ceiling with concealed cove LED lighting in living and master bedroom.",
    description:
      "A 2-3 inch POP false ceiling with a concealed LED strip cove instantly modernizes a room and hides air-conditioning ducting and old wiring. Restrict the false ceiling to living and master bedroom to control cost. Ensure ventilation for AC and use moisture-resistant board near the kitchen-living boundary.",
    costMin: 45000,
    costMax: 120000,
    valueUpliftPercent: 2.8,
    difficulty: "moderate",
    timeWeeks: 2,
    propertyTypes: ["apartment", "builder_floor", "villa"],
    roiScore: 79,
    imageUrl: "/property-pro/seed/ceiling.png",
    isFeatured: false,
  },
  {
    title: "Modular Wardrobes for Bedrooms",
    category: "Storage",
    shortDescription:
      "Replace freestanding almirahs with floor-to-ceiling modular wardrobes that maximize storage.",
    description:
      "Built-in modular wardrobes free up usable floor area, improve room proportions, and remove the dated look of standalone steel almirahs. Specify boilling water proof (BWP) plywood with laminate or membrane shutters, soft-close hinges, and a mirror panel on at least one shutter. A 6-foot-wide wardrobe in each bedroom is the sweet spot for Indian 2BHK/3BHK plans.",
    costMin: 55000,
    costMax: 140000,
    valueUpliftPercent: 2.6,
    difficulty: "moderate",
    timeWeeks: 3,
    propertyTypes: ["apartment", "builder_floor", "villa", "independent_house"],
    roiScore: 82,
    imageUrl: "/property-pro/seed/wardrobe.png",
    isFeatured: false,
  },
  {
    title: "Balcony Garden & Seating",
    category: "Outdoor",
    shortDescription:
      "Convert an underused balcony into a planted seating nook with privacy screening and lighting.",
    description:
      "A balcony with a small wooden bench, planters, hanging vines, and warm string lighting is a high-emotion feature in Indian listings — especially for buyers in apartments. Use a wooden composite deck tile floor, a railing planter row, and a privacy bamboo screen against the neighboring balcony. Most balconies can be transformed in a single weekend.",
    costMin: 18000,
    costMax: 60000,
    valueUpliftPercent: 1.8,
    difficulty: "easy",
    timeWeeks: 1,
    propertyTypes: ["apartment", "builder_floor"],
    roiScore: 76,
    imageUrl: "/property-pro/seed/balcony.png",
    isFeatured: false,
  },
  {
    title: "Waterproofing for Terrace & Walls",
    category: "Maintenance",
    shortDescription:
      "Apply professional terrace and wet-wall waterproofing to eliminate seepage stains and protect resale.",
    description:
      "Visible seepage stains are a major red flag for buyers and can cut offers by 5-8 percent on otherwise good homes. Get professional waterproofing for the terrace (in independent homes and top-floor flats), the kitchen and bathroom wet walls, and any external wall facing heavy rain. A 5-7 year warranty system from a reputed brand is worth the small premium.",
    costMin: 30000,
    costMax: 100000,
    valueUpliftPercent: 4.5,
    difficulty: "moderate",
    timeWeeks: 2,
    propertyTypes: ["independent_house", "villa", "builder_floor", "apartment"],
    roiScore: 87,
    imageUrl: "/property-pro/seed/waterproof.png",
    isFeatured: true,
  },
  {
    title: "Wood-Finish Vinyl Flooring Overlay",
    category: "Flooring",
    shortDescription:
      "Lay a click-lock wood-finish vinyl plank overlay over old tiles for a warm, modern floor in days.",
    description:
      "Click-lock SPC or vinyl plank flooring goes directly over existing tile or marble without breaking the floor. It instantly warms the space, removes the dated kota or vitrified-tile look, and is water resistant. Restrict to bedrooms and living for maximum impact-to-cost ratio. Avoid in wet areas like bathrooms.",
    costMin: 70000,
    costMax: 180000,
    valueUpliftPercent: 2.4,
    difficulty: "moderate",
    timeWeeks: 1,
    propertyTypes: ["apartment", "builder_floor", "villa"],
    roiScore: 74,
    imageUrl: null,
    isFeatured: false,
  },
  {
    title: "Smart Door Lock & Video Doorbell",
    category: "Security",
    shortDescription:
      "Install a fingerprint smart lock and a Wi-Fi video doorbell for safety and a modern listing photo.",
    description:
      "A fingerprint or PIN smart lock plus a video doorbell with motion alerts is increasingly expected by younger Indian buyers. Choose locks with mechanical key override and tested anti-tamper sensors. The video doorbell pairs with the resident's phone and works well even with intermittent home Wi-Fi. Together they lift the perceived modernity of the home for under ₹25,000.",
    costMin: 12000,
    costMax: 28000,
    valueUpliftPercent: 1.4,
    difficulty: "easy",
    timeWeeks: 1,
    propertyTypes: ["apartment", "builder_floor", "villa", "independent_house"],
    roiScore: 80,
    imageUrl: null,
    isFeatured: false,
  },
];

const properties = [
  {
    ownerName: "Rohan Mehta",
    contactEmail: "rohan.mehta@example.com",
    city: "Pune",
    locality: "Baner",
    propertyType: "apartment",
    bhkConfig: "2BHK",
    carpetAreaSqft: 920,
    ageYears: 8,
    currentValueLakhs: 95,
    renovationBudgetLakhs: 6,
    primaryGoal: "resale_value",
    notes: "Planning to list in 6 months. Open to phased work.",
    status: "in_review",
  },
  {
    ownerName: "Anjali Iyer",
    contactEmail: "anjali.iyer@example.com",
    city: "Bengaluru",
    locality: "Whitefield",
    propertyType: "apartment",
    bhkConfig: "3BHK",
    carpetAreaSqft: 1280,
    ageYears: 5,
    currentValueLakhs: 175,
    renovationBudgetLakhs: 12,
    primaryGoal: "rental_yield",
    notes: "Targeting professional tenant family.",
    status: "new",
  },
  {
    ownerName: "Saurabh Khanna",
    contactEmail: "saurabh.khanna@example.com",
    city: "Lucknow",
    locality: "Gomti Nagar",
    propertyType: "independent_house",
    bhkConfig: "3BHK",
    carpetAreaSqft: 1800,
    ageYears: 22,
    currentValueLakhs: 110,
    renovationBudgetLakhs: 9,
    primaryGoal: "comfort_and_aesthetics",
    notes: null,
    status: "new",
  },
];

async function main() {
  const existing = await db.select().from(recommendationsTable).limit(1);
  if (existing.length > 0) {
    console.log("Seed skipped — recommendations already present.");
    process.exit(0);
  }

  await db.insert(recommendationsTable).values(recs);
  console.log(`Inserted ${recs.length} recommendations.`);

  await db.insert(propertiesTable).values(properties);
  console.log(`Inserted ${properties.length} properties.`);

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
