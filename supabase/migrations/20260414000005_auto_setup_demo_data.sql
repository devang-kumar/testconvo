-- Automatically add demo data (products, FAQs, offers) to new businesses

-- Create function to add demo data
CREATE OR REPLACE FUNCTION auto_setup_demo_data_for_new_business()
RETURNS TRIGGER AS $$
BEGIN
  -- Add sample products/services
  INSERT INTO products_services (business_id, name, description, price, is_active)
  VALUES
    (NEW.id, 'Premium Service', 'Our flagship premium service offering', 99.99, true),
    (NEW.id, 'Standard Package', 'Perfect for getting started', 49.99, true),
    (NEW.id, 'Consultation', 'One-on-one consultation session', 29.99, true);

  -- Add sample FAQs
  INSERT INTO faqs (business_id, question, answer)
  VALUES
    (NEW.id, 'What are your business hours?', 'We are open Monday to Friday, 9 AM to 6 PM.'),
    (NEW.id, 'Do you offer refunds?', 'Yes, we offer a 30-day money-back guarantee on all services.'),
    (NEW.id, 'How can I contact support?', CONCAT('You can reach us at ', NEW.contact_email, ' or call ', COALESCE(NEW.contact_phone, 'our support line'), '.'));

  -- Add sample offer
  INSERT INTO offers (business_id, title, description, discount_value, is_active)
  VALUES
    (NEW.id, 'Welcome Offer', 'Get 20% off your first purchase!', '20% OFF', true);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to run after inserting a new business
DROP TRIGGER IF EXISTS trigger_auto_setup_demo_data ON businesses;
CREATE TRIGGER trigger_auto_setup_demo_data
  AFTER INSERT ON businesses
  FOR EACH ROW
  EXECUTE FUNCTION auto_setup_demo_data_for_new_business();

COMMENT ON FUNCTION auto_setup_demo_data_for_new_business IS 
  'Automatically creates sample products, FAQs, and offers for new businesses to help them get started quickly.';
