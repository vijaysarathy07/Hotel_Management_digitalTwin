-- Seed rooms: 3 floors, 5 rooms each
INSERT INTO rooms (room_number, floor, type, status) VALUES
  ('101', 1, 'standard', 'vacant'),
  ('102', 1, 'standard', 'vacant'),
  ('103', 1, 'deluxe',   'vacant'),
  ('104', 1, 'deluxe',   'vacant'),
  ('105', 1, 'suite',    'vacant'),
  ('201', 2, 'standard', 'vacant'),
  ('202', 2, 'standard', 'vacant'),
  ('203', 2, 'deluxe',   'vacant'),
  ('204', 2, 'deluxe',   'vacant'),
  ('205', 2, 'suite',    'vacant'),
  ('301', 3, 'standard', 'vacant'),
  ('302', 3, 'standard', 'vacant'),
  ('303', 3, 'deluxe',   'vacant'),
  ('304', 3, 'deluxe',   'vacant'),
  ('305', 3, 'suite',    'vacant')
ON CONFLICT (room_number) DO NOTHING;

-- Seed menu items (image_url stores the food emoji)
INSERT INTO menu_items (name, category, price, description, image_url) VALUES

  -- BREAKFAST
  ('Continental Breakfast',        'breakfast', 14.99, 'Freshly baked croissant, sourdough toast, butter, assorted jams, sliced seasonal fruit, and a glass of chilled orange juice', '🥐'),
  ('Full English Breakfast',       'breakfast', 19.99, 'Two free-range eggs (your choice), back bacon, Cumberland sausage, grilled tomato, baked beans, sautéed mushrooms, and wholemeal toast', '🍳'),
  ('Eggs Benedict',                'breakfast', 17.99, 'Toasted English muffin topped with Canadian ham, poached eggs, and classic hollandaise sauce', '🫕'),
  ('Avocado & Poached Egg Toast',  'breakfast', 15.99, 'Thick-cut sourdough with smashed avocado, two poached eggs, chilli flakes, and micro herbs', '🥑'),
  ('Fluffy Pancake Stack',         'breakfast', 13.99, 'Stack of three buttermilk pancakes with maple syrup, whipped butter, and fresh berries', '🥞'),
  ('Masala Omelette',              'breakfast', 14.99, 'Three-egg omelette with onion, tomato, green chilli, coriander, and a side of buttered toast', '🍳'),
  ('Overnight Oats',               'breakfast', 10.99, 'Rolled oats soaked in oat milk with chia seeds, topped with honey, banana, and granola', '🥣'),
  ('Smoked Salmon Bagel',          'breakfast', 18.99, 'Toasted sesame bagel with cream cheese, Scottish smoked salmon, capers, red onion, and dill', '🥯'),

  -- LUNCH
  ('Club Sandwich',                'lunch', 16.99, 'Triple-decker with roasted chicken, crispy bacon, fried egg, lettuce, tomato, and garlic aioli on toasted white bread, served with fries', '🥪'),
  ('Caesar Salad',                 'lunch', 14.99, 'Crisp romaine hearts, sourdough croutons, shaved parmesan, and house Caesar dressing — add grilled chicken +£3', '🥗'),
  ('Margherita Pizza',             'lunch', 17.99, '10-inch thin-crust pizza with San Marzano tomato sauce, fresh mozzarella, and basil', '🍕'),
  ('Chicken & Avocado Wrap',       'lunch', 15.99, 'Grilled chicken breast, avocado, roasted peppers, mixed leaves, and chipotle mayo in a toasted tortilla, served with sweet potato crisps', '🌯'),
  ('Mushroom Risotto',             'lunch', 18.99, 'Arborio rice slowly cooked with wild mushrooms, white wine, parmesan, and truffle oil', '🍚'),
  ('Prawn Tacos',                  'lunch', 19.99, 'Three soft corn tortillas with chilli-lime prawns, mango salsa, pickled red cabbage, and sriracha cream', '🌮'),
  ('Tomato Basil Soup',            'lunch',  9.99, 'Slow-roasted plum tomato soup with fresh basil oil, crème fraîche, and artisan bread roll', '🍲'),
  ('Beef Burger',                  'lunch', 21.99, '200g dry-aged beef patty, aged cheddar, caramelised onion, baby gem, tomato, and house sauce in a brioche bun, served with fries', '🍔'),

  -- DINNER
  ('Grilled Atlantic Salmon',      'dinner', 29.99, 'Pan-seared salmon fillet with crushed new potatoes, wilted spinach, and lemon beurre blanc', '🐟'),
  ('Beef Tenderloin',              'dinner', 44.99, '220g prime beef fillet cooked to your liking, with dauphinoise potato, tenderstem broccoli, and red wine jus', '🥩'),
  ('Lamb Rack',                    'dinner', 38.99, 'Two-bone herb-crusted rack of lamb with rosemary fondant potato, roasted root vegetables, and mint jus', '🍖'),
  ('Lobster Thermidor',            'dinner', 54.99, 'Half Atlantic lobster in a creamy cognac and mustard sauce, gratin glazed, served with saffron rice and salad', '🦞'),
  ('Pasta Carbonara',              'dinner', 21.99, 'Hand-rolled spaghetti with guanciale, egg yolk, aged pecorino, and black pepper', '🍝'),
  ('Paneer Tikka Masala',          'dinner', 19.99, 'Cottage cheese in a rich, smoky tomato-based curry with pilau rice, garlic naan, and cucumber raita', '🍛'),
  ('Vegetable Tasting Plate',      'dinner', 22.99, 'Seasonal vegetables five ways — roasted, puréed, pickled, raw, and crisped — with tahini dressing and pomegranate', '🥦'),
  ('Sea Bass en Papillote',        'dinner', 32.99, 'Whole sea bass fillet steamed in parchment with cherry tomatoes, olives, capers, and lemon, served with herbed couscous', '🐠'),

  -- BEVERAGES
  ('Still Water (500ml)',           'beverages',  2.99, 'Chilled still mineral water', '💧'),
  ('Sparkling Water (500ml)',       'beverages',  3.49, 'Chilled sparkling mineral water', '🫧'),
  ('Freshly Squeezed Orange Juice', 'beverages',  6.99, 'Pressed to order from Valencia oranges', '🍊'),
  ('Green Detox Juice',             'beverages',  7.99, 'Cold-pressed cucumber, spinach, apple, ginger, and lemon', '🥤'),
  ('Mango Lassi',                   'beverages',  5.99, 'Chilled blend of Alphonso mango, yoghurt, and a hint of cardamom', '🥭'),
  ('Cappuccino',                    'beverages',  4.99, 'Double espresso with steamed milk and a thick foam cap', '☕'),
  ('Flat White',                    'beverages',  4.49, 'Ristretto shots with velvety micro-foam steamed milk', '☕'),
  ('English Breakfast Tea',         'beverages',  3.99, 'Premium Darjeeling loose-leaf tea served with milk and sugar', '🫖'),
  ('Masala Chai',                   'beverages',  4.49, 'Spiced tea brewed with ginger, cardamom, cinnamon, and full-cream milk', '🫖'),
  ('Soft Drink (can)',              'beverages',  2.99, 'Cola, Diet Cola, Lemonade, or Ginger Ale — please specify', '🥤'),
  ('Sparkling Lemonade',            'beverages',  4.99, 'House-made with fresh lemon, mint, and sparkling water', '🍋'),

  -- SNACKS
  ('Truffle Parmesan Fries',        'snacks',  9.99, 'Crispy shoestring fries tossed in truffle oil and grated parmesan with aioli', '🍟'),
  ('Nachos with Dips',              'snacks', 11.99, 'Corn tortilla chips with guacamole, salsa, sour cream, and jalapeños', '🧀'),
  ('Cheese & Charcuterie Board',    'snacks', 18.99, 'Three artisan cheeses, cured meats, grapes, walnuts, quince paste, and crackers', '🧆'),
  ('Chicken Wings',                 'snacks', 14.99, 'Six crispy wings in your choice of buffalo, BBQ, or honey-garlic glaze, with ranch dip', '🍗'),
  ('Edamame',                       'snacks',  5.99, 'Steamed salted edamame — simple and satisfying', '🫘'),
  ('Warm Chocolate Fondant',        'snacks', 10.99, 'Gooey chocolate centre cake with vanilla bean ice cream and raspberry coulis', '🍫'),
  ('Fruit Platter',                 'snacks',  9.99, 'Seasonal fresh fruit — melon, strawberries, pineapple, grapes, and kiwi', '🍓'),
  ('Masala Papad',                  'snacks',  6.99, 'Three crispy papads with mint chutney, tamarind chutney, and onion-tomato salad', '🫓')

ON CONFLICT DO NOTHING;
