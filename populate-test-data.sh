#!/bin/bash
# Test script to populate database with sample data
# Run this after starting the backend: bash populate-test-data.sh

echo "🚀 Populating test data..."

# Admin user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","email":"admin@auction.com","password":"admin123"}'

# Regular users
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"bidder1","email":"bidder1@auction.com","password":"password123"}'

curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"bidder2","email":"bidder2@auction.com","password":"password123"}'

# Get admin token
ADMIN_TOKEN=$(curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@auction.com","password":"admin123"}' \
  | jq -r '.token')

echo "Admin token: $ADMIN_TOKEN"

# Make admin user an admin in database (manual SQL needed)
echo "⚠️  Remember to run this SQL to make admin an admin:"
echo "sqlite3 backend/auction.db"
echo "UPDATE users SET is_admin = 1 WHERE username = 'admin';"

echo "✅ Test data populated!"
echo "Sample credentials:"
echo "- Admin: admin@auction.com / admin123"
echo "- Bidder 1: bidder1@auction.com / password123"
echo "- Bidder 2: bidder2@auction.com / password123"
