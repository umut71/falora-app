-- Seed default pricing table (base prices in USD-equivalent local currency).
-- Business rule: 15% store/platform commission + 20% tax (default) deducted
-- from gross revenue to compute net profit; country rows may override tax.

INSERT INTO pricing_table (tier, country, currency, base_price, tax_rate, commission_rate) VALUES
('STARTER', 'US', 'USD', 4.99,  0.20, 0.15),
('PREMIUM', 'US', 'USD', 9.99,  0.20, 0.15),
('VIP',     'US', 'USD', 19.99, 0.20, 0.15),

('STARTER', 'TR', 'TRY', 89.99,  0.20, 0.15),
('PREMIUM', 'TR', 'TRY', 179.99, 0.20, 0.15),
('VIP',     'TR', 'TRY', 349.99, 0.20, 0.15),

('STARTER', 'DE', 'EUR', 4.49,  0.19, 0.15),
('PREMIUM', 'DE', 'EUR', 8.99,  0.19, 0.15),
('VIP',     'DE', 'EUR', 17.99, 0.19, 0.15),

('STARTER', 'GB', 'GBP', 3.99,  0.20, 0.15),
('PREMIUM', 'GB', 'GBP', 7.99,  0.20, 0.15),
('VIP',     'GB', 'GBP', 15.99, 0.20, 0.15)
ON CONFLICT (tier, country) DO NOTHING;

