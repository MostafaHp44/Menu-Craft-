// Server-side template sample menus for Phase 3 import
// Extracted from frontend/src/templates/designs/<name>/data.ts (sampleMenu arrays)
// Stock templates: genz + aurum-lounge.

function makeItem(id, name, description, price, image, extra = {}) {
  return { id, name, description, price, compareAt: null, image, featured: false, popular: false, available: true, ...extra };
}
function makeCategory(id, name, note, items) {
  return { id, name, note, items };
}

const TEMPLATE_SAMPLES = {
  genz: [
    makeCategory('cat-gz-1', 'Sandwiches and Burgers', 'Hand-pressed daily', [
      makeItem('item-gz-1', 'Classic Cheeseburger', 'Beef patty, cheddar, lettuce, tomato, house sauce', 11.5, '/images/food/food-18.jpg', { popular: true }),
      makeItem('item-gz-2', 'Double Smash Burger', 'Two smashed patties, double cheddar, pickles, burger sauce', 12.95, '/images/food/food-19.jpg', { popular: true }),
      makeItem('item-gz-3', 'Crispy Chicken Sandwich', 'Buttermilk chicken, slaw, spicy mayo, brioche bun', 11.95, '/images/food/food-42.jpg'),
      makeItem('item-gz-4', 'BBQ Bacon Burger', 'Beef patty, streaky bacon, BBQ glaze, crispy onions', 13.5, '/images/food/food-47.jpg'),
    ]),
    makeCategory('cat-gz-2', 'BBQ Meals', 'Smoked low & slow', [
      makeItem('item-gz-5', 'BBQ Beef Ribs', 'Slow-cooked beef ribs, smoky BBQ glaze, corn', 16.95, '/images/food/food-36.jpg', { popular: true }),
      makeItem('item-gz-6', 'Smokehouse Platter', 'Ribs, grilled chicken, brisket and two sides', 18.5, '/images/food/food-35.jpg'),
      makeItem('item-gz-7', 'Sliced Steak Plate', 'Chargrilled steak, herb butter, house seasoning', 17.95, '/images/food/food-17.jpg'),
      makeItem('item-gz-8', 'Herb Pork Chop', 'Herb-crusted pork chop, roast potatoes', 15.5, '/images/food/food-49.jpg'),
    ]),
    makeCategory('cat-gz-3', 'Sides', 'Perfect on the side', [
      makeItem('item-gz-9', 'Loaded Cheese Fries', 'Skin-on fries, melted cheese, chives', 5.5, '/images/food/food-13.jpg', { popular: true }),
      makeItem('item-gz-10', 'Garden Salad', 'Leaves, tomato, cucumber, house dressing', 4.95, '/images/food/food-15.jpg'),
      makeItem('item-gz-11', 'Soup of the Day', 'Ask your server — served with bread', 4.5, '/images/food/food-48.jpg'),
      makeItem('item-gz-12', 'Garlic Bread', 'Toasted sourdough, garlic butter, herbs', 3.95, '/images/food/food-27.jpg'),
    ]),
  ],
};

function getTemplateSampleMenu(templateId) {
  return TEMPLATE_SAMPLES[templateId] || TEMPLATE_SAMPLES.genz;
}

module.exports = { TEMPLATE_SAMPLES, getTemplateSampleMenu };
