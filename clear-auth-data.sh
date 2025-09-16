#!/bin/bash

# Script to clear authentication data and switch to Keycloak

echo "🧹 Clearing authentication data..."
echo "=================================="

# Clear localStorage data
echo "📱 Clearing browser localStorage data..."
echo "Please open your browser's developer console and run:"
echo "localStorage.clear();"
echo ""

# Clear any cached authentication tokens
echo "🔑 Clearing cached tokens..."
rm -f /tmp/authToken
rm -f /tmp/tenantId
rm -f /tmp/userId

# Clear any Keycloak session data
echo "🔐 Clearing Keycloak session data..."
echo "Please also clear your browser's cookies for the Keycloak domain:"
echo "https://kc.tms.kainglobe.com"
echo ""

echo "✅ Authentication data cleared!"
echo ""
echo "🚀 Next steps:"
echo "1. Restart the host app: nx serve host"
echo "2. Open http://localhost:5173 in your browser"
echo "3. You should now see the Keycloak login page"
echo "4. Login with your Keycloak credentials"
echo "5. The logout button should now work properly"
echo ""
echo "🔧 If you still see debug user, try:"
echo "- Hard refresh the browser (Ctrl+F5 or Cmd+Shift+R)"
echo "- Clear browser cache and cookies"
echo "- Open in incognito/private mode"

