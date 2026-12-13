export const rows = text => text.split(';').map(r => r.split('|'))

export const menu = [
  { id: 'burger', title: 'Burgers', shout: 'Fresh & juicy!', color: '#ff5a14', items: rows('Classic Burger|4.90|Beef patty, cheddar cheese, salad, tomato, special sauce;BBQ Bacon|5.50|Beef patty, bacon, cheddar cheese, BBQ sauce, tomato;Chicken Burger|4.50|Fried chicken, lettuce, salad, marinara sauce;Spicy Burger|5.20|Beef patty, spicy sauce, salad') },
  { id: 'wrap', title: 'Shawarma', shout: 'Hot and tasty', color: '#17452f', items: rows('Classic Shawarma|3.60|Chicken, fresh vegetables, special sauce;Spicy Shawarma|3.90|Chicken, onion, vegetables, spicy sauce;Extra Shawarma|3.80|Chicken, onion, crispy sauce;Beef Shawarma|4.20|Beef, onion, sauce') },
  { id: 'pizza', title: 'Pizza', shout: 'Pizza time', color: '#f2b33d', items: rows('Margherita|5.50|Tomato sauce, mozzarella, basil;Pepperoni|6.20|Tomato sauce, mozzarella, pepperoni;Four Cheese|6.90|Mozzarella, cheddar, parmesan;Meat Lovers|6.00|Tomato sauce, bacon, sausage, mushrooms, cheese') },
  { id: 'rolls', title: 'Rolls', shout: 'Roll with love', color: '#ff5a14', items: rows('Philadelphia|8.00|Salmon, cream cheese, cucumber;California|5.50|Crab, avocado, cucumber, crab stick;Spicy Tuna|5.20|Salmon, spicy sauce;Avocado|4.30|Cucumber, avocado, tomato, sauce') },
  { id: 'soda', title: 'Drinks', shout: 'Segarnya!', color: '#17452f', items: rows('Lemonade (0.4 L)|1.80;Mineral Water|2.00;Coke / Sprite (0.5 L)|1.50;Iced Tea|1.20;Coffee|1.50') }
]

export const addons = rows('French Fries|2.00;Chicken Nuggets (6 pcs)|2.20;Chicken Wings (4 pcs)|2.50;Extra Sauce|2.00;Soft Drink|0.60')

