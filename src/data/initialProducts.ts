import { Product } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  // 1. Casual
  {
    id: 'prod-casual-1',
    name: 'Atelier Relaxed Linen Overshirt',
    category: 'Casual',
    price: 4499,
    originalPrice: 5999,
    description: 'Woven from breathable French flax linen with an unlined relaxed drape, shell buttons, and twin chest patch pockets. An understated staple for breezy days.',
    images: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 24,
    rating: 4.8,
    reviewsCount: 38,
    isBestSeller: true,
    material: '100% Normandy Linen',
    careInstructions: 'Machine wash cold on delicate cycle. Air dry flat.',
    fit: 'Relaxed modern fit. True to size.'
  },
  {
    id: 'prod-casual-2',
    name: 'Washed Heavyweight Slub Tee',
    category: 'Casual',
    price: 1999,
    originalPrice: 2499,
    description: 'Constructed from custom 260 GSM combed slub jersey that softens uniquely with every wash. Cut with a slightly dropped shoulder.',
    images: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    stock: 42,
    rating: 4.9,
    reviewsCount: 64,
    isNewArrival: true,
    material: '100% Organic Cotton (260 GSM)',
    careInstructions: 'Machine wash cold with like colors. Tumble dry low.',
    fit: 'Boxy contemporary cut.'
  },

  // 2. Street Style
  {
    id: 'prod-street-1',
    name: 'Vanguard Boxy Graphic Hoodie',
    category: 'Street Style',
    price: 4999,
    originalPrice: 5999,
    description: 'Ultra-dense 480 GSM loopback cotton fleece with double-layered hood, kangaroo pocket with concealed zip compartment, and subtle tonal embroidery.',
    images: [
      'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 18,
    rating: 4.9,
    reviewsCount: 52,
    isBestSeller: true,
    material: '100% Heavyweight Cotton Fleece (480 GSM)',
    careInstructions: 'Wash inside out in cold water. Hang to dry.',
    fit: 'Oversized streetwear silhouette.'
  },
  {
    id: 'prod-street-2',
    name: 'Modular Utility Cargo Trouser',
    category: 'Street Style',
    price: 4499,
    originalPrice: 5499,
    description: 'High-density cotton ripstop engineered with articulated knee darts, fidlock-inspired webbed side tabs, and 6 tactical utilitarian pockets.',
    images: [
      'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['30', '32', '34', '36'],
    stock: 14,
    rating: 4.7,
    reviewsCount: 29,
    isNewArrival: true,
    material: '100% Cotton Ripstop with DWR Finish',
    careInstructions: 'Machine wash cool. Line dry away from direct sunlight.',
    fit: 'Wide leg with cinchable ankle cuffs.'
  },

  // 3. Smart Casual
  {
    id: 'prod-smart-1',
    name: 'Merino Wool Mil-Knit Cardigan',
    category: 'Smart Casual',
    price: 6499,
    originalPrice: 7999,
    description: 'Spun from extrafine 19.5-micron Italian merino wool with a substantial cardigan rib, horn buttons, and tailored cuffs. Elevates any shirt or tee.',
    images: [
      'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 22,
    rating: 4.8,
    reviewsCount: 41,
    isBestSeller: true,
    material: '100% Italian Extrafine Merino Wool',
    careInstructions: 'Dry clean or gentle hand wash in lukewarm water.',
    fit: 'Tailored regular silhouette.'
  },
  {
    id: 'prod-smart-2',
    name: 'Pleated Tapered Chino Trouser',
    category: 'Smart Casual',
    price: 3999,
    originalPrice: 4999,
    description: 'Double reverse pleats lend refined volume through the thigh that tapers gracefully into a clean break. Cut from washed compact cotton twill.',
    images: [
      'https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['30', '32', '34', '36'],
    stock: 31,
    rating: 4.6,
    reviewsCount: 22,
    material: '98% Cotton, 2% Elastane',
    careInstructions: 'Warm iron if needed. Machine wash gentle.',
    fit: 'Tapered leg with relaxed rise.'
  },

  // 4. Office
  {
    id: 'prod-office-1',
    name: 'Structured Wool-Mohair Blazer',
    category: 'Office',
    price: 11999,
    originalPrice: 14999,
    description: 'Precision cut from a crisp wool-mohair blend that naturally resists creasing during long office hours. Soft shoulder padding and partial cupro lining.',
    images: [
      'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1598808503746-f34c53b9323e?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['38R', '40R', '42R', '44R'],
    stock: 12,
    rating: 4.9,
    reviewsCount: 33,
    isBestSeller: true,
    material: '84% Virgin Wool, 16% Mohair',
    careInstructions: 'Specialist dry clean only.',
    fit: 'Modern tailored fit with natural drape.'
  },
  {
    id: 'prod-office-2',
    name: 'Crisp 120s Twill Executive Shirt',
    category: 'Office',
    price: 3499,
    originalPrice: 4299,
    description: 'Spun from two-ply 120s Egyptian cotton with an easy-iron micro-twill texture, semi-spread collar, and mother-of-pearl buttons.',
    images: [
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: 35,
    rating: 4.8,
    reviewsCount: 47,
    material: '100% Egyptian Giza Cotton',
    careInstructions: 'Machine wash warm. Steam press while damp.',
    fit: 'Slim tailored fit.'
  },

  // 5. Travel
  {
    id: 'prod-travel-1',
    name: 'AeroShield Packable Travel Windbreaker',
    category: 'Travel',
    price: 5499,
    originalPrice: 6999,
    description: 'Ultra-lightweight Japanese micro-ripstop that repels wind and sudden downpours, folding neatly into its own interior chest pocket.',
    images: [
      'https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 19,
    rating: 4.9,
    reviewsCount: 28,
    isNewArrival: true,
    material: '100% Recycled Nylon Micro-Ripstop',
    careInstructions: 'Wipe clean or gentle cold machine wash.',
    fit: 'Regular fit designed for easy layering.'
  },
  {
    id: 'prod-travel-2',
    name: '4-Way Stretch Transit Commuter Pant',
    category: 'Travel',
    price: 3999,
    originalPrice: 4999,
    description: 'Created for long-haul comfort: breathable stretch twill with a hidden passport security zipper, moisture-wicking waistband, and odor-resistant finish.',
    images: [
      'https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['30', '32', '34', '36'],
    stock: 26,
    rating: 4.8,
    reviewsCount: 45,
    material: '62% Cotton, 34% Polyamide, 4% Elastane',
    careInstructions: 'Machine wash cold. Quick drying fabric.',
    fit: 'Streamlined athletic tapered fit.'
  },

  // 6. Date Night
  {
    id: 'prod-date-1',
    name: 'Midnight Silk-Cashmere Turtleneck',
    category: 'Date Night',
    price: 6999,
    originalPrice: 8499,
    description: 'An alluring blend of 70% Inner Mongolian cashmere and 30% Mulberry silk for supreme softness against the skin and a rich, light-catching luster.',
    images: [
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 15,
    rating: 5.0,
    reviewsCount: 56,
    isBestSeller: true,
    material: '70% Cashmere, 30% Mulberry Silk',
    careInstructions: 'Hand wash cold with wool detergent. Dry flat.',
    fit: 'Fitted silhouette.'
  },
  {
    id: 'prod-date-2',
    name: 'Evening Velvet Smoking Jacket',
    category: 'Date Night',
    price: 12999,
    originalPrice: 15999,
    description: 'Deep obsidian velvet with a satin shawl lapel, bound ticket pocket, and single horn closure. The definitive statement for cocktail evenings.',
    images: [
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['38R', '40R', '42R', '44R'],
    stock: 8,
    rating: 4.9,
    reviewsCount: 19,
    isNewArrival: true,
    material: 'Cotton-Silk Velvet with Satin Trim',
    careInstructions: 'Specialist dry clean only.',
    fit: 'Tailored slim evening cut.'
  },

  // 7. Winter
  {
    id: 'prod-winter-1',
    name: 'Double-Breasted Heavy Wool Overcoat',
    category: 'Winter',
    price: 16999,
    originalPrice: 19999,
    description: 'Woven in Prato, Italy from 650 GSM virgin wool melton. Features wide peak lapels, deep welt pockets, and a back vent for unrestrained stride.',
    images: [
      'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['38R', '40R', '42R', '44R'],
    stock: 11,
    rating: 4.9,
    reviewsCount: 62,
    isBestSeller: true,
    material: '100% Virgin Wool Melton (650 GSM)',
    careInstructions: 'Professional dry clean only.',
    fit: 'Generous tailored overcoat cut.'
  },
  {
    id: 'prod-winter-2',
    name: 'Chunky Ribbed Fisherman Sweater',
    category: 'Winter',
    price: 5499,
    originalPrice: 6499,
    description: 'Heavyweight 5-gauge pure Shetland wool with traditional honeycomb and cable motifs. Delivers supreme thermal insulation during sub-zero drops.',
    images: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 20,
    rating: 4.7,
    reviewsCount: 39,
    material: '100% Pure Shetland Wool',
    careInstructions: 'Hand wash cold. Lay flat on towel to dry.',
    fit: 'Cozy regular fit.'
  },

  // 8. Summer
  {
    id: 'prod-summer-1',
    name: 'Capri Camp-Collar Resort Shirt',
    category: 'Summer',
    price: 2999,
    originalPrice: 3799,
    description: 'Airy open-weave cotton gauze featuring a relaxed cuban collar, straight hem, and side slits designed to be worn untucked by the coast.',
    images: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1527719327859-c6ce80353573?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 30,
    rating: 4.8,
    reviewsCount: 31,
    isBestSeller: true,
    material: '100% Breathable Open-Weave Cotton',
    careInstructions: 'Machine wash delicate cold. Hang dry.',
    fit: 'Relaxed boxy resort cut.'
  },
  {
    id: 'prod-summer-2',
    name: 'Riviera Linen Drawstring Short',
    category: 'Summer',
    price: 2499,
    originalPrice: 3299,
    description: 'Pre-washed pure linen short with an elasticated waistband, braided cotton drawstring, and 6-inch inseam for effortless warm-weather leisure.',
    images: [
      'https://images.unsplash.com/photo-1527719327859-c6ce80353573?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 25,
    rating: 4.6,
    reviewsCount: 27,
    material: '100% Pre-Washed European Linen',
    careInstructions: 'Cold machine wash. Air dry.',
    fit: '6" Inseam casual comfortable fit.'
  },

  // 9. Gym
  {
    id: 'prod-gym-1',
    name: 'Pro-Matrix Seamless Training Top',
    category: 'Gym',
    price: 1999,
    originalPrice: 2499,
    description: 'Engineered with zoned body-mapped ventilation panels, 4-way active stretch, and anti-chafing flatlock seams for high-output conditioning.',
    images: [
      'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 36,
    rating: 4.9,
    reviewsCount: 44,
    isNewArrival: true,
    material: '88% Polyamide, 12% Elastane with Silver Ionic Finish',
    careInstructions: 'Machine wash cold. Do not use fabric softeners.',
    fit: 'Athletic muscle contour.'
  },
  {
    id: 'prod-gym-2',
    name: 'Kinetic 7" 2-in-1 Lined Short',
    category: 'Gym',
    price: 2499,
    originalPrice: 2999,
    description: 'Featherlight shell with a supportive compression liner, bounce-free phone pocket, towel loop, and concealed zippered key pocket.',
    images: [
      'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 28,
    rating: 4.8,
    reviewsCount: 37,
    material: 'Recycled Poly-Spandex QuickDry Shell',
    careInstructions: 'Machine wash cool. Air dry fast.',
    fit: '7" Inseam athletic standard fit.'
  },

  // 10. Denim
  {
    id: 'prod-denim-1',
    name: '14oz Kurabo Selvedge Denim Jacket',
    category: 'Denim',
    price: 7999,
    originalPrice: 9499,
    description: 'Woven on vintage shuttle looms in Okayama, Japan using rope-dyed indigo yarns. Red-line selvedge ID visible along interior placket and cuff facing.',
    images: [
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 14,
    rating: 5.0,
    reviewsCount: 58,
    isBestSeller: true,
    material: '100% Japanese Kurabo Cotton Selvedge (14oz)',
    careInstructions: 'Cold soak inside out. Wear raw for custom fades.',
    fit: 'Classic Type III trucker fit.'
  },
  {
    id: 'prod-denim-2',
    name: 'Vintage Wash Straight Selvedge Jeans',
    category: 'Denim',
    price: 5999,
    originalPrice: 6999,
    description: 'Crafted with authentic hand-applied whiskers and honeycomb fading, button fly, copper rivets, and a mid-rise straight leg cut.',
    images: [
      'https://images.unsplash.com/photo-1542272604-780c96856592?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['30', '32', '34', '36'],
    stock: 21,
    rating: 4.8,
    reviewsCount: 42,
    material: '100% Ring-Spun Cotton Denim (13.5oz)',
    careInstructions: 'Wash sparingly inside out with cold water.',
    fit: 'Mid-rise classic straight leg.'
  },

  // 11. Formal
  {
    id: 'prod-formal-1',
    name: 'Savile Bespoke-Cut Tuxedo Suit',
    category: 'Formal',
    price: 24999,
    originalPrice: 29999,
    description: 'Black tie perfection. Tailored from Super 150s Australian Merino wool with grosgrain silk peak lapels, covered silk buttons, and side adjusters.',
    images: [
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['38R', '40R', '42R', '44R'],
    stock: 7,
    rating: 5.0,
    reviewsCount: 26,
    isBestSeller: true,
    material: 'Super 150s Merino Wool with Pure Silk Facing',
    careInstructions: 'Strictly professional dry clean only.',
    fit: 'Precision British formal silhouette.'
  },
  {
    id: 'prod-formal-2',
    name: 'Fine Herringbone Navy 2-Piece Suit',
    category: 'Formal',
    price: 18999,
    originalPrice: 22999,
    description: 'Subtle micro-herringbone weave woven by Vitale Barberis Canonico. Full canvas construction that molds comfortably to your body over time.',
    images: [
      'https://images.unsplash.com/photo-1592878904946-b3cd8ae243d0?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['38R', '40R', '42R', '44R'],
    stock: 9,
    rating: 4.9,
    reviewsCount: 30,
    isNewArrival: true,
    material: '100% Fine Italian Wool (VBC Mill)',
    careInstructions: 'Specialist dry clean only.',
    fit: 'Contemporary drop 7 tailored fit.'
  },

  // 12. Everyday
  {
    id: 'prod-everyday-1',
    name: 'Everyday Pima Crewneck 3-Pack',
    category: 'Everyday',
    price: 2999,
    originalPrice: 3999,
    description: 'Three essential t-shirts crafted from Peruvian long-staple Pima cotton. Unmatched silky hand-feel, reinforced collar rib, and zero shrinkage.',
    images: [
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: 50,
    rating: 4.9,
    reviewsCount: 88,
    isBestSeller: true,
    material: '100% Peruvian Long-Staple Pima Cotton',
    careInstructions: 'Machine wash warm with colors. Tumble dry normal.',
    fit: 'Classic regular fit.'
  },
  {
    id: 'prod-everyday-2',
    name: 'All-Day Performance Stretch Chino',
    category: 'Everyday',
    price: 3499,
    originalPrice: 4499,
    description: 'The foundation for your weekly rotation. Soft washed brushed cotton twill infused with subtle stretch for effortless movement from dawn till dusk.',
    images: [
      'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=80'
    ],
    sizes: ['30', '32', '34', '36'],
    stock: 33,
    rating: 4.7,
    reviewsCount: 51,
    material: '97% Brushed Cotton, 3% Spandex',
    careInstructions: 'Machine wash cold. Tumble dry low.',
    fit: 'Slim straight comfort fit.'
  }
];
