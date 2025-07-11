/*
  # Sample Data for Development

  1. Sample Users
    - Create sample patients and doctors
  
  2. Sample Doctors
    - Add doctor profiles with specialties
  
  3. Sample Appointments
    - Create some test appointments
*/

-- Insert sample users (patients)
INSERT INTO users (id, email, first_name, last_name, role, phone) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'patient1@example.com', 'أحمد', 'محمد', 'patient', '+966501234567'),
  ('550e8400-e29b-41d4-a716-446655440002', 'patient2@example.com', 'فاطمة', 'علي', 'patient', '+966501234568'),
  ('550e8400-e29b-41d4-a716-446655440003', 'patient3@example.com', 'محمد', 'السعيد', 'patient', '+966501234569')
ON CONFLICT (id) DO NOTHING;

-- Insert sample users (doctors)
INSERT INTO users (id, email, first_name, last_name, role, phone) VALUES
  ('550e8400-e29b-41d4-a716-446655440011', 'dr.olivia@example.com', 'Olivia', 'Turner', 'doctor', '+966501234570'),
  ('550e8400-e29b-41d4-a716-446655440012', 'dr.alexander@example.com', 'Alexander', 'Bennett', 'doctor', '+966501234571'),
  ('550e8400-e29b-41d4-a716-446655440013', 'dr.sophia@example.com', 'Sophia', 'Martinez', 'doctor', '+966501234572'),
  ('550e8400-e29b-41d4-a716-446655440014', 'dr.michael@example.com', 'Michael', 'Davidson', 'doctor', '+966501234573')
ON CONFLICT (id) DO NOTHING;

-- Insert sample doctors
INSERT INTO doctors (id, user_id, specialty, experience_years, rating, review_count, price_per_session, bio, location, education, languages) VALUES
  (
    '660e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440011',
    'Dermato-Endocrinology',
    8,
    5.0,
    60,
    150.00,
    'Specialist in skin conditions related to hormonal changes and endocrine disorders.',
    'Downtown Medical Center',
    ARRAY['MD from Harvard Medical School', 'Residency at Johns Hopkins'],
    ARRAY['English', 'Arabic', 'Spanish']
  ),
  (
    '660e8400-e29b-41d4-a716-446655440002',
    '550e8400-e29b-41d4-a716-446655440012',
    'Dermato-Genetics',
    6,
    4.5,
    40,
    120.00,
    'Expert in genetic skin disorders and hereditary dermatological conditions.',
    'City Health Plaza',
    ARRAY['PhD in Genetics', 'MD from Stanford University'],
    ARRAY['English', 'French']
  ),
  (
    '660e8400-e29b-41d4-a716-446655440003',
    '550e8400-e29b-41d4-a716-446655440013',
    'Cosmetic Bioengineering',
    10,
    5.0,
    150,
    200.00,
    'Leading expert in cosmetic procedures and bioengineering applications in dermatology.',
    'Premium Wellness Center',
    ARRAY['PhD in Bioengineering', 'MD from MIT'],
    ARRAY['English', 'German', 'Arabic']
  ),
  (
    '660e8400-e29b-41d4-a716-446655440004',
    '550e8400-e29b-41d4-a716-446655440014',
    'Solar Dermatology',
    5,
    4.8,
    90,
    100.00,
    'Specialist in sun damage prevention and treatment of UV-related skin conditions.',
    'Coastal Medical Institute',
    ARRAY['MD from UCLA', 'Fellowship in Dermatology'],
    ARRAY['English', 'Spanish']
  )
ON CONFLICT (id) DO NOTHING;

-- Insert sample appointments
INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status, type, price, notes) VALUES
  (
    '550e8400-e29b-41d4-a716-446655440001',
    '660e8400-e29b-41d4-a716-446655440001',
    CURRENT_DATE + INTERVAL '1 day',
    '09:00:00',
    'confirmed',
    'video',
    150.00,
    'Follow-up consultation for skin treatment'
  ),
  (
    '550e8400-e29b-41d4-a716-446655440001',
    '660e8400-e29b-41d4-a716-446655440002',
    CURRENT_DATE + INTERVAL '1 day',
    '11:00:00',
    'scheduled',
    'video',
    120.00,
    'Initial consultation for genetic skin analysis'
  ),
  (
    '550e8400-e29b-41d4-a716-446655440002',
    '660e8400-e29b-41d4-a716-446655440003',
    CURRENT_DATE + INTERVAL '2 days',
    '14:00:00',
    'confirmed',
    'in-person',
    200.00,
    'Cosmetic consultation'
  )
ON CONFLICT DO NOTHING;

-- Insert sample messages
INSERT INTO messages (sender_id, receiver_id, message, message_type) VALUES
  (
    '550e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440011',
    'مرحباً دكتور، كيف حال النتائج؟',
    'text'
  ),
  (
    '550e8400-e29b-41d4-a716-446655440011',
    '550e8400-e29b-41d4-a716-446655440001',
    'مرحباً، النتائج جيدة جداً. لا توجد مشاكل',
    'text'
  ),
  (
    '550e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440011',
    'هذا رائع! متى الموعد القادم؟',
    'text'
  )
ON CONFLICT DO NOTHING;

-- Insert sample notifications
INSERT INTO notifications (user_id, title, message, type) VALUES
  (
    '550e8400-e29b-41d4-a716-446655440001',
    'Scheduled Appointment',
    'Your appointment with Dr. Olivia Turner is confirmed for tomorrow at 9:00 AM',
    'appointment'
  ),
  (
    '550e8400-e29b-41d4-a716-446655440001',
    'New Message',
    'You have a new message from Dr. Olivia Turner',
    'message'
  )
ON CONFLICT DO NOTHING;