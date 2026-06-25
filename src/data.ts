import { Product, UserProfile, UserRating } from "./types";

export const PRODUCTS: Product[] = [
  // TECH CATEGORY
  {
    id: "tech-1",
    name: "Quantum Sound ANC Headphones",
    category: "Tech",
    price: 19999,
    description: "Premium wireless noise-cancelling over-ear headphones. Features advanced hybrid active noise cancellation, custom acoustic drivers, spatial audio, and 40-hour battery life. Perfect for high-tech audiophiles, programmers, and busy focus sessions.",
    tags: ["wireless", "audio", "anc", "premium", "gadget", "office"],
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "tech-2",
    name: "ErgoFlow Mechanical Keyboard",
    category: "Tech",
    price: 12499,
    description: "Ergonomic split layout mechanical keyboard with hot-swappable tactile brown switches. Dynamic RGB backlighting, custom programmable macro keys, and plush memory foam wrist rest. Designed to reduce fatigue for writers, developers, and power users.",
    tags: ["keyboard", "ergonomic", "mechanical", "office", "developer", "hardware"],
    imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "tech-3",
    name: "Optima 4K Ultra Short Throw Projector",
    category: "Tech",
    price: 109999,
    description: "Smart 4K UHD laser projector with ultra-short throw capability, delivering 120-inch stunning display from inches away. Built-in soundbar, Android TV streaming apps, and high contrast HDR10. Turns any living room into a high-end cinematic experience.",
    tags: ["projector", "cinema", "display", "4k", "smart-home", "luxury"],
    imageUrl: "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=600&q=80"
  },

  // OUTDOORS CATEGORY
  {
    id: "out-1",
    name: "Summit Ridge Ultra-Light Backpack",
    category: "Outdoors",
    price: 14999,
    description: "55-liter ultralight waterproof backpacking pack. Multi-point suspension system distributed load comfortably. Built from ripstop military-grade nylon, hydration bladder compatible, and expandable gear loops. Tailored for heavy hikers and long alpine trails.",
    tags: ["backpack", "hiking", "ultralight", "waterproof", "camping", "adventure"],
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "out-2",
    name: "Pathfinder Double-Layer Camping Tent",
    category: "Outdoors",
    price: 16499,
    description: "A rugged 3-season, 2-person camping tent with double-wall waterproofing, windproof aluminum poles, and easy 5-minute setup. Includes gear loft and footprint. Built for comfort in rugged wilderness, stormy peaks, and forest escapes.",
    tags: ["tent", "camping", "hiking", "waterproof", "outdoor-gear", "shelter"],
    imageUrl: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "out-3",
    name: "ThermalWave Insulated Sleeping Pad",
    category: "Outdoors",
    price: 5999,
    description: "Self-inflating lightweight sleeping pad with an R-value of 4.5 for cold weather insulation. Honeycomb air-cell matrix supports body contouring. Highly compact and durable pack size. Sleep in thermal comfort during freeze-level winter hikes.",
    tags: ["sleeping-pad", "camping", "thermal", "hiking", "packable", "comfort"],
    imageUrl: "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=600&q=80"
  },

  // HOME & KITCHEN CATEGORY
  {
    id: "kit-1",
    name: "Ironclad Cast Iron Skillet Set",
    category: "Home & Kitchen",
    price: 7499,
    description: "Pre-seasoned heavy-duty cast iron skillets (10-inch and 12-inch) with heat-resistant silicone handle covers. Outstanding heat retention and even heating for searing, baking, frying, or grilling. Built to last generations of kitchen and campfire cooking.",
    tags: ["skillet", "cast-iron", "cooking", "kitchen", "bakeware", "durable"],
    imageUrl: "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "kit-2",
    name: "AeroBarista Precision Coffee Grinder",
    category: "Home & Kitchen",
    price: 10999,
    description: "Professional-grade manual coffee burr grinder with 40 micro-stepped precision grind settings. Stainless steel conical burrs deliver perfectly uniform grounds for espresso, pour-over, or French press. Quiet, analog, and incredibly satisfying tactile operation.",
    tags: ["coffee", "grinder", "precision", "brewing", "manual", "kitchen", "espresso"],
    imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "kit-3",
    name: "SousVide Elite Thermal Immersion Circulator",
    category: "Home & Kitchen",
    price: 11999,
    description: "High-precision sous vide water circulator with smart Wi-Fi connectivity and touch screen controls. Keeps water within 0.1°F for restaurant-quality steak, fish, and vegetables. Ultra-quiet motor and sleek stainless steel waterproof design.",
    tags: ["sous-vide", "cooking", "precision-cooking", "smart-kitchen", "gadget", "appliances"],
    imageUrl: "https://images.unsplash.com/photo-1574672280600-4accfa5b6f98?auto=format&fit=crop&w=600&q=80"
  },

  // FASHION CATEGORY
  {
    id: "fas-1",
    name: "MetroFlex Waterproof Trench Coat",
    category: "Fashion",
    price: 12999,
    description: "Sleek, modern minimalist waterproof trench coat for urban commuters. Features windproof breathable membrane, structured collar, hidden zippers, and adjustable cuffs. Blends technical outerwear performance with elegant boardroom fashion.",
    tags: ["trench-coat", "waterproof", "minimalist", "commuting", "apparel", "unisex"],
    imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "fas-2",
    name: "LuxeMerino Crewneck Sweater",
    category: "Fashion",
    price: 8499,
    description: "100% extra-fine Australian Merino wool knit sweater. Lightweight, thermo-regulating, moisture-wicking, and incredibly soft against the skin. Features a classic tailored fit, ribbed collar, and sustainable natural fiber sourcing.",
    tags: ["wool", "sweater", "premium", "classic", "sustainable", "apparel"],
    imageUrl: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "fas-3",
    name: "Vanguard Leather Commuter Pack",
    category: "Fashion",
    price: 15999,
    description: "Handcrafted full-grain water-resistant leather backpack. Features a dedicated 16-inch padded laptop pocket, luggage strap, and hidden anti-theft pocket. Elegant premium styling makes it the ultimate work and travel statement accessory.",
    tags: ["backpack", "leather", "laptop-bag", "office", "premium", "travel"],
    imageUrl: "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=600&q=80"
  },

  // BOOKS CATEGORY
  {
    id: "bok-1",
    name: "The Algorithmic Life: Principles of Code",
    category: "Books",
    price: 1499,
    description: "An deep intellectual dive into how mathematical algorithms and system architectures shape modern society, digital psychology, and computational philosophy. Written for software engineers, designers, and curious tech thinkers.",
    tags: ["algorithm", "philosophy", "tech", "non-fiction", "systems", "intellectual"],
    imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bok-2",
    name: "Wilderness Mindset: Solitude on the Trail",
    category: "Books",
    price: 999,
    description: "A beautifully written memoir and philosophical guide detailing the mental transformations, safety protocols, and spiritual reflections of solo long-distance hiking through the Pacific Northwest. Promotes minimalism, nature reconnection, and survival mindfulness.",
    tags: ["hiking", "memoir", "outdoors", "nature", "mindfulness", "minimalism"],
    imageUrl: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "bok-3",
    name: "The Flavor Synthesis: Science of Taste",
    category: "Books",
    price: 2499,
    description: "A revolutionary cookbook and chemistry study of molecular gastronomy. Explains the science of aroma compounds, taste pairings, and thermal heat kinetics to help home chefs master flavor balancing and menu curation.",
    tags: ["cookbook", "chemistry", "cooking", "gastronomy", "food-science", "non-fiction"],
    imageUrl: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80"
  }
];

export const USER_PROFILES: UserProfile[] = [
  {
    id: "user-1",
    name: "Aarav Mehta",
    avatar: "👨‍💻",
    persona: "High-Tech Software Engineer",
    preferredCategories: ["Tech", "Books"],
    bio: "Aarav is a lead software engineer in Bengaluru who loves modular mechanical keyboards, premium active noise cancelling audio gear, and reading deep computational systems books. He appreciates high productivity gadgets."
  },
  {
    id: "user-2",
    name: "Kabir Sharma",
    avatar: "🏕️",
    persona: "Himalayan Outdoor Adventurer",
    preferredCategories: ["Outdoors", "Books"],
    bio: "Kabir is a mountain expedition leader who lives for backpacking trails, Himalayan campouts, and deep forest survival. He prefers highly durable gear, lightweight packs, and memoirs written by long-distance trail hikers."
  },
  {
    id: "user-3",
    name: "Diya Iyer",
    avatar: "👠",
    persona: "Urban Fashion Designer",
    preferredCategories: ["Fashion", "Tech"],
    bio: "Diya is a high-fashion designer based in Mumbai. She values sleek, functional commuting apparel, fine leather bags, and premium minimalist tech items that look as beautiful as they perform."
  },
  {
    id: "user-4",
    name: "Rohan Patel",
    avatar: "👨‍🍳",
    persona: "Gourmet Chef & Culinary Scientist",
    preferredCategories: ["Home & Kitchen", "Books"],
    bio: "Rohan is obsessed with molecular gastronomy, cast iron seasoning durability, and hand-grinding single-origin coffee with micrometric precision. He reads chemistry cookery books."
  },
  {
    id: "user-5",
    name: "Ananya Rao",
    avatar: "📚",
    persona: "Minimalist Research Academic",
    preferredCategories: ["Books", "Fashion", "Home & Kitchen"],
    bio: "Ananya is a literary scholar who values warm organic fibers, slow-brewed artisan pour-over, and physical books. She prefers clean, durable craftsmanship and quiet living over high-octane modern digital devices."
  }
];

// Seed initial Sparse Ratings to construct distinct clustering behavior for CF/SVD
export const INITIAL_RATINGS: UserRating[] = [
  // Aarav Mehta (Techie)
  { userId: "user-1", productId: "tech-1", rating: 5, timestamp: "2026-06-20T10:00:00Z" }, // ANC Headphones
  { userId: "user-1", productId: "tech-2", rating: 5, timestamp: "2026-06-20T10:30:00Z" }, // Ergo Keyboard
  { userId: "user-1", productId: "bok-1", rating: 5, timestamp: "2026-06-20T11:00:00Z" }, // Algorithmic Life book
  { userId: "user-1", productId: "kit-1", rating: 2, timestamp: "2026-06-21T09:00:00Z" }, // Skillet (too analog)
  { userId: "user-1", productId: "out-1", rating: 1, timestamp: "2026-06-21T09:30:00Z" }, // Backpack (dislikes hiking)

  // Kabir Sharma (Outdoorsman)
  { userId: "user-2", productId: "out-1", rating: 5, timestamp: "2026-06-19T08:00:00Z" }, // Summit Backpack
  { userId: "user-2", productId: "out-2", rating: 5, timestamp: "2026-06-19T08:30:00Z" }, // Camping Tent
  { userId: "user-2", productId: "bok-2", rating: 5, timestamp: "2026-06-19T09:00:00Z" }, // Wilderness Mindset book
  { userId: "user-2", productId: "tech-1", rating: 1, timestamp: "2026-06-19T14:00:00Z" }, // Noise cancelling (not natural)
  { userId: "user-2", productId: "fas-1", rating: 2, timestamp: "2026-06-20T12:00:00Z" }, // City trench coat (impractical)

  // Diya Iyer (Fashion Designer)
  { userId: "user-3", productId: "fas-1", rating: 5, timestamp: "2026-06-22T15:00:00Z" }, // Trench coat
  { userId: "user-3", productId: "fas-3", rating: 5, timestamp: "2026-06-22T15:30:00Z" }, // Leather backpack
  { userId: "user-3", productId: "tech-1", rating: 4, timestamp: "2026-06-22T16:00:00Z" }, // ANC headphones (sleek)
  { userId: "user-3", productId: "out-2", rating: 1, timestamp: "2026-06-23T10:00:00Z" }, // Rough camping tent

  // Rohan Patel (Chef)
  { userId: "user-4", productId: "kit-1", rating: 5, timestamp: "2026-06-18T11:00:00Z" }, // Cast Iron Skillet
  { userId: "user-4", productId: "kit-2", rating: 5, timestamp: "2026-06-18T11:15:00Z" }, // Precision Coffee Grinder
  { userId: "user-4", productId: "bok-3", rating: 5, timestamp: "2026-06-18T11:45:00Z" }, // Flavor Synthesis book
  { userId: "user-4", productId: "tech-2", rating: 2, timestamp: "2026-06-19T10:00:00Z" }, // Ergo Keyboard (prefers cooking)

  // Ananya Rao (Academic Minimalist)
  { userId: "user-5", productId: "bok-1", rating: 4, timestamp: "2026-06-24T14:00:00Z" }, // Algorithmic life
  { userId: "user-5", productId: "bok-2", rating: 5, timestamp: "2026-06-24T14:15:00Z" }, // Wilderness book
  { userId: "user-5", productId: "kit-2", rating: 4, timestamp: "2026-06-24T14:30:00Z" }, // Precision hand grinder
  { userId: "user-5", productId: "fas-2", rating: 4, timestamp: "2026-06-24T14:45:00Z" }, // Cozy merino wool sweater
  { userId: "user-5", productId: "tech-3", rating: 1, timestamp: "2026-06-24T15:00:00Z" }, // Giant 4K laser projector
];
