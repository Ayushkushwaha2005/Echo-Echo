/* The live menus, exactly as GET /vendors/:id/menu returned them on
   2026-10-25 (Chai Garam 67 dishes, Tulips 24). Shared by the photo tests. */
export const LIVE_MENU = [
  /* Chai Garam, 67 dishes */
  ["Cold Coffee", true], ["Cold Mocha Coffee", true], ["Extra Strong Cold Coffee", true], ["Adrak Chai", true],
  ["Chai Garam Special", true], ["Elaichi Chai", true], ["Haldi Chai", true], ["Kali Mirch Chai", true],
  ["Kulhad Tea", true], ["Mini Kulhad", true], ["Tulsi Chai", true], ["Adrak Elaichi", true],
  ["Adrak Tulsi", true], ["Dalchini Adrak", true], ["Gur Elaichi", true], ["Kulhad Double Flavour", true],
  ["Saunf Elaichi", true], ["Black Darjeeling", true], ["Black Darjeeling with Lemon Honey", true], ["Chamomile", true],
  ["Green Tea", true], ["Green Tea with Lemon Honey", true], ["Jasmine Green Tea", true], ["Cheese Corn Pasta", true],
  ["Chicken Mix Pasta", false], ["Chicken Pasta", false], ["Chicken Tandoori Pasta", false], ["Mix Sauce Pasta", true],
  ["Pink Pasta", true], ["Punjabi Pasta", true], ["Tandoori Sauce Pasta", true], ["Veg Corn Pasta", true],
  ["Veg Pasta (White/Red)", true], ["Chicken Wrap", false], ["Egg Wrap", false], ["Paneer Wrap", true],
  ["Tandoori Chicken Wrap", false], ["Tandoori Veg Wrap", true], ["Veg Corn Wrap", true], ["Veg Wrap", true],
  ["Chicken Maggi", false], ["Chilli Garlic Maggi", true], ["Plain Maggi", true], ["Tandoori Maggi", true],
  ["Veg Maggi", true], ["American Corn Sandwich", true], ["Cheese Garlic Sandwich", true], ["Chicken Sandwich", false],
  ["Paneer Sandwich", true], ["Paneer Twister", true], ["Peanut Butter Sandwich", true], ["Tandoori Paneer Sandwich", true],
  ["Tandoori Sandwich", null], ["Tomato Cheese Sandwich", true], ["Veg Sandwich", true], ["Corn Chaat", true],
  ["Hot and Sour Soup", true], ["Masala Oats", true], ["Sweet Corn Soup", true], ["Thick Tomato Soup", true],
  ["Veg Oats", true], ["Cheese Fries", true], ["Chicken Nuggets (5 pcs)", false], ["Classic Fries", true],
  ["Peri Peri Fries", true], ["Veg Fingers (5 pcs)", true], ["Veg Nuggets (5 pcs)", true],
  /* Tulips, 24 dishes */
  ["Blueberry Lassi", null], ["Cold Coffee", null], ["Hazelnut Coffee", null], ["Lemon Ice Tea", null],
  ["Nimbupani Masala", null], ["Peach Ice Tea", null], ["Choco Vanilla Softy", null], ["Chocolate Softy", null],
  ["Vanilla Softy", null], ["Chocolate Sundae", null], ["Mango Sundae", null], ["Strawberry Sundae", null],
  ["Blue Lagoon Slush", null], ["Mojito Green Slush", null], ["Chicken Salami Salad Hot Dog", false], ["Chicken Seekh Kebab Hot Dog", false],
  ["Chilly Paneer Hot Dog", true], ["Pasta Bun Hot Dog", true], ["Batata Vada Sandwich", true], ["Cheese Salad Sandwich", true],
  ["Chicken Afghani Spread Sandwich", false], ["Chicken Ham n Cheese Sandwich", false], ["Chicken Keema Rice Bowl", false], ["Rajma Masala Rice Bowl", true],
];

/* The same dishes with their café's slug: the first 67 are Chai Garam's. */
export const LIVE_MENU_BY_CAFE = LIVE_MENU.map(([name, veg], i) => [i < 67 ? 'chai-garam' : 'tulips', name, veg]);
