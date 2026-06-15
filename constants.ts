import { JourneyMapData, Template, EmotionType } from './types';

export const ECOMMERCE_TEMPLATE: JourneyMapData = {
  title: "E-commerce Purchase Journey",
  description: "A standard customer flow from product discovery to post-purchase delivery.",
  stages: [
    {
      id: '1',
      name: 'Discovery',
      description: 'Customer sees an ad on social media or searches on Google.',
      touchpoints: ['Instagram Ad', 'Google Search', 'Influencer Post'],
      emotion: EmotionType.NEUTRAL,
      painPoints: [],
      opportunities: ['Personalized ad targeting', 'SEO optimization']
    },
    {
      id: '2',
      name: 'Consideration',
      description: 'Browsing the product page, reading reviews, checking specs.',
      touchpoints: ['Product Page', 'Reviews Section', 'Comparison Tool'],
      emotion: EmotionType.EXCITED,
      painPoints: ['Slow page load', 'Unclear sizing chart'],
      opportunities: ['Add video reviews', 'Fit finder tool']
    },
    {
      id: '3',
      name: 'Purchase',
      description: 'Adding to cart and completing the checkout process.',
      touchpoints: ['Cart', 'Checkout Flow', 'Payment Gateway'],
      emotion: EmotionType.HAPPY,
      painPoints: ['Too many form fields', 'Hidden shipping costs'],
      opportunities: ['Apple Pay integration', 'One-click checkout']
    },
    {
      id: '4',
      name: 'Delivery',
      description: 'Waiting for the package and receiving it.',
      touchpoints: ['Tracking Email', 'Courier SMS', 'Unboxing'],
      emotion: EmotionType.EXCITED,
      painPoints: ['Delayed delivery', 'Damaged box'],
      opportunities: ['Real-time map tracking', 'Eco-friendly packaging']
    }
  ]
};

export const RETAIL_TEMPLATE: JourneyMapData = {
  title: "Retail Store Visit",
  description: "In-person shopping experience at a clothing boutique.",
  stages: [
    {
      id: '1',
      name: 'Entry',
      description: 'Customer walks into the store.',
      touchpoints: ['Storefront', 'Window Display', 'Greeter'],
      emotion: EmotionType.HAPPY,
      painPoints: [],
      opportunities: ['Digital signage', 'Scent marketing']
    },
    {
      id: '2',
      name: 'Browsing',
      description: 'Looking through racks and finding items.',
      touchpoints: ['Racks', 'Mannequins', 'Signage'],
      emotion: EmotionType.NEUTRAL,
      painPoints: ['Messy shelves', 'Items out of reach'],
      opportunities: ['Interactive kiosks', 'Smart mirrors']
    },
    {
      id: '3',
      name: 'Fitting Room',
      description: 'Trying on selected clothes.',
      touchpoints: ['Fitting Room', 'Mirror', 'Lighting'],
      emotion: EmotionType.FRUSTRATED,
      painPoints: ['Bad lighting', 'Long queue', 'Curtains generally allow gaps'],
      opportunities: ['Call button for assistance', 'Adjustable lighting']
    },
    {
      id: '4',
      name: 'Checkout',
      description: 'Paying for the items at the counter.',
      touchpoints: ['Cash Register', 'POS Terminal', 'Receipt'],
      emotion: EmotionType.HAPPY,
      painPoints: ['Long line', 'Slow system'],
      opportunities: ['Mobile POS', 'Self-checkout']
    }
  ]
};

export const HOTEL_TEMPLATE: JourneyMapData = {
  title: "Hotel Guest Experience",
  description: "End-to-end guest journey from booking to checkout.",
  stages: [
    {
      id: '1',
      name: 'Booking',
      description: 'Researching and booking a room online.',
      touchpoints: ['OTA Website', 'Hotel Site', 'Confirmation Email'],
      emotion: EmotionType.NEUTRAL,
      painPoints: ['Price disparity', 'Confusing cancellation policy'],
      opportunities: ['Best price guarantee', 'Virtual room tour']
    },
    {
      id: '2',
      name: 'Check-in',
      description: 'Arriving at the hotel and getting room keys.',
      touchpoints: ['Lobby', 'Front Desk', 'Key Card'],
      emotion: EmotionType.HAPPY,
      painPoints: ['Room not ready', 'Paperwork heavy'],
      opportunities: ['Mobile check-in', 'Digital key']
    },
    {
      id: '3',
      name: 'Stay',
      description: 'Using the room and amenities.',
      touchpoints: ['Room', 'Wi-Fi', 'Room Service'],
      emotion: EmotionType.EXCITED,
      painPoints: ['Slow Wi-Fi', 'Noisy neighbors'],
      opportunities: ['Smart room controls', 'Personalized welcome gift']
    },
    {
      id: '4',
      name: 'Checkout',
      description: 'Leaving the hotel and settling the bill.',
      touchpoints: ['Front Desk', 'Bill', 'Taxi Stand'],
      emotion: EmotionType.NEUTRAL,
      painPoints: ['Hidden fees', 'Wait time'],
      opportunities: ['Express video checkout', 'Automatic invoice email']
    }
  ]
};

export const TEMPLATES: Template[] = [
  {
    id: 'retail',
    name: 'Retail Store',
    description: 'Physical shopping experience',
    icon: 'Store',
    data: RETAIL_TEMPLATE
  },
  {
    id: 'ecommerce',
    name: 'E-commerce Purchase',
    description: 'Discovery to conversion',
    icon: 'ShoppingCart',
    data: ECOMMERCE_TEMPLATE
  },
  {
    id: 'hotel',
    name: 'Hotel Stay',
    description: 'Guest experience lifecycle',
    icon: 'Hotel',
    data: HOTEL_TEMPLATE
  }
];
