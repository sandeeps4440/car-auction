#!/bin/bash
# Unix/Linux script to make a user admin
# Usage: ./make-admin.sh username

if [ -z "$1" ]; then
    echo "Error: Usage: ./make-admin.sh username"
    echo "Example: ./make-admin.sh admin"
    exit 1
fi

cd "$(dirname "$0")/backend"

echo "Updating user '$1' to admin..."
sqlite3 auction.db "UPDATE users SET is_admin = 1 WHERE username = '$1';"

if [ $? -eq 0 ]; then
    echo "✓ User '$1' is now an admin!"
else
    echo "✗ Error updating user. Make sure the username exists."
fi
