-- Run this once, after schema.sql, on empty tables
INSERT INTO customers (name, phone, address) VALUES
  ('Ana Santos', '09123456789', 'Near campus gate'),
  ('Ben Cruz', '09987654321', 'Dorm 7'),
  ('Carla Reyes', '09171234567', 'Dorm 5');

INSERT INTO laundries (customerId, serviceType, weightKg, pricePerKg, totalPrice, status, isPaid) VALUES
  (1, 'Wash & Fold', 4, 35, 140, 'Received', FALSE),
  (1, 'Wash & Iron', 2, 50, 100, 'Ready', TRUE),
  (2, 'Wash & Fold', 3, 35, 105, 'Washing', FALSE);