import requests
import sys
import json
from datetime import datetime, timedelta

class SmartKisanAPITester:
    def __init__(self, base_url="https://kisan-price-help.preview.emergentagent.com"):
        self.base_url = base_url
        self.farmer_token = None
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, token=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if token:
            test_headers['Authorization'] = f'Bearer {token}'
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                self.failed_tests.append({
                    'test': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:200]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'test': name,
                'error': str(e)
            })
            return False, {}

    def test_farmer_auth(self):
        """Test farmer authentication flow"""
        print("\n📱 Testing Farmer Authentication...")
        
        # Send OTP
        success, response = self.run_test(
            "Send OTP for Farmer",
            "POST",
            "auth/send-otp",
            200,
            data={"mobile": "9876543210"}
        )
        if not success:
            return False

        # Verify OTP and login
        success, response = self.run_test(
            "Verify OTP and Login Farmer",
            "POST",
            "auth/verify-otp",
            200,
            data={
                "mobile": "9876543210",
                "otp": "1234",
                "role": "farmer",
                "name": "Test Farmer",
                "language": "en"
            }
        )
        if success and 'token' in response:
            self.farmer_token = response['token']
            print(f"✅ Farmer token obtained")
            return True
        return False

    def test_admin_auth(self):
        """Test admin authentication flow"""
        print("\n👨‍💼 Testing Admin Authentication...")
        
        # Send OTP
        success, response = self.run_test(
            "Send OTP for Admin",
            "POST",
            "auth/send-otp",
            200,
            data={"mobile": "9999999999"}
        )
        if not success:
            return False

        # Verify OTP and login
        success, response = self.run_test(
            "Verify OTP and Login Admin",
            "POST",
            "auth/verify-otp",
            200,
            data={
                "mobile": "9999999999",
                "otp": "1234",
                "role": "admin",
                "name": "Test Admin",
                "language": "en"
            }
        )
        if success and 'token' in response:
            self.admin_token = response['token']
            print(f"✅ Admin token obtained")
            return True
        return False

    def test_crops_api(self):
        """Test crops related endpoints"""
        print("\n🌾 Testing Crops API...")
        
        if not self.farmer_token:
            print("❌ No farmer token available")
            return False

        # Get all crops
        success, crops = self.run_test(
            "Get All Crops",
            "GET",
            "crops",
            200,
            token=self.farmer_token
        )
        if not success or not crops:
            return False

        # Search crops
        success, _ = self.run_test(
            "Search Crops",
            "GET",
            "crops?search=wheat",
            200,
            token=self.farmer_token
        )
        if not success:
            return False

        # Get crop prices (using first crop)
        if crops and len(crops) > 0:
            crop_id = crops[0]['id']
            success, _ = self.run_test(
                "Get Crop Prices",
                "GET",
                f"crops/{crop_id}/prices?days=30",
                200,
                token=self.farmer_token
            )
            return success
        return True

    def test_mandis_api(self):
        """Test mandis related endpoints"""
        print("\n🏪 Testing Mandis API...")
        
        if not self.farmer_token:
            print("❌ No farmer token available")
            return False

        # Get all mandis
        success, mandis = self.run_test(
            "Get All Mandis",
            "GET",
            "mandis",
            200,
            token=self.farmer_token
        )
        if not success:
            return False

        # Get mandis by state
        success, _ = self.run_test(
            "Get Mandis by State",
            "GET",
            "mandis?state=Punjab",
            200,
            token=self.farmer_token
        )
        return success

    def test_price_comparison(self):
        """Test price comparison endpoint"""
        print("\n📊 Testing Price Comparison...")
        
        if not self.farmer_token:
            print("❌ No farmer token available")
            return False

        # Get crops and mandis first
        _, crops = self.run_test("Get Crops for Comparison", "GET", "crops", 200, token=self.farmer_token)
        _, mandis = self.run_test("Get Mandis for Comparison", "GET", "mandis", 200, token=self.farmer_token)
        
        if crops and mandis and len(crops) > 0 and len(mandis) >= 2:
            crop_id = crops[0]['id']
            mandi_ids = f"{mandis[0]['id']},{mandis[1]['id']}"
            
            success, _ = self.run_test(
                "Compare Prices",
                "GET",
                f"prices/compare?crop_id={crop_id}&mandi_ids={mandi_ids}",
                200,
                token=self.farmer_token
            )
            return success
        return True

    def test_recommendations(self):
        """Test recommendations endpoint"""
        print("\n💡 Testing Recommendations...")
        
        if not self.farmer_token:
            print("❌ No farmer token available")
            return False

        # Get crops and mandis first
        _, crops = self.run_test("Get Crops for Recommendation", "GET", "crops", 200, token=self.farmer_token)
        _, mandis = self.run_test("Get Mandis for Recommendation", "GET", "mandis", 200, token=self.farmer_token)
        
        if crops and mandis and len(crops) > 0 and len(mandis) > 0:
            crop_id = crops[0]['id']
            mandi_id = mandis[0]['id']
            
            success, _ = self.run_test(
                "Get Recommendation",
                "GET",
                f"recommendations/{crop_id}?mandi_id={mandi_id}",
                200,
                token=self.farmer_token
            )
            return success
        return True

    def test_alerts_api(self):
        """Test price alerts endpoints"""
        print("\n🔔 Testing Price Alerts...")
        
        if not self.farmer_token:
            print("❌ No farmer token available")
            return False

        # Get existing alerts
        success, alerts = self.run_test(
            "Get Existing Alerts",
            "GET",
            "alerts",
            200,
            token=self.farmer_token
        )
        if not success:
            return False

        # Get crops for creating alert
        _, crops = self.run_test("Get Crops for Alert", "GET", "crops", 200, token=self.farmer_token)
        
        if crops and len(crops) > 0:
            # Create new alert
            success, alert = self.run_test(
                "Create Price Alert",
                "POST",
                "alerts",
                200,
                data={
                    "crop_id": crops[0]['id'],
                    "target_price": 2500.0,
                    "alert_type": "above"
                },
                token=self.farmer_token
            )
            
            if success and alert and 'id' in alert:
                # Delete the alert
                success, _ = self.run_test(
                    "Delete Price Alert",
                    "DELETE",
                    f"alerts/{alert['id']}",
                    200,
                    token=self.farmer_token
                )
                return success
        return True

    def test_transport_calculator(self):
        """Test transport calculator endpoint"""
        print("\n🚛 Testing Transport Calculator...")
        
        if not self.farmer_token:
            print("❌ No farmer token available")
            return False

        success, _ = self.run_test(
            "Calculate Transport Cost",
            "POST",
            "transport/calculate?distance_km=50&transport_cost_per_km=10&quantity_quintal=100&price_at_source=2000&price_at_destination=2500",
            200,
            token=self.farmer_token
        )
        return success

    def test_admin_apis(self):
        """Test admin specific endpoints"""
        print("\n👨‍💼 Testing Admin APIs...")
        
        if not self.admin_token:
            print("❌ No admin token available")
            return False

        # Get analytics
        success, analytics = self.run_test(
            "Get Admin Analytics",
            "GET",
            "admin/analytics",
            200,
            token=self.admin_token
        )
        if not success:
            return False

        # Get crops and mandis for adding price
        _, crops = self.run_test("Get Crops for Admin", "GET", "crops", 200, token=self.admin_token)
        _, mandis = self.run_test("Get Mandis for Admin", "GET", "mandis", 200, token=self.admin_token)
        
        if crops and mandis and len(crops) > 0 and len(mandis) > 0:
            # Add new price
            today = datetime.now().strftime("%Y-%m-%d")
            success, _ = self.run_test(
                "Add New Price",
                "POST",
                "admin/prices",
                200,
                data={
                    "crop_id": crops[0]['id'],
                    "mandi_id": mandis[0]['id'],
                    "price": 2750.0,
                    "date": today
                },
                token=self.admin_token
            )
            return success
        return True

    def test_auth_protection(self):
        """Test that protected endpoints require authentication"""
        print("\n🔒 Testing Authentication Protection...")
        
        # Test accessing protected endpoint without token
        success, _ = self.run_test(
            "Access Protected Endpoint Without Token",
            "GET",
            "crops",
            401
        )
        return success

def main():
    print("🚀 Starting Smart Kisan Price Advisor API Tests...")
    print("=" * 60)
    
    tester = SmartKisanAPITester()
    
    # Test authentication protection first
    tester.test_auth_protection()
    
    # Test farmer authentication
    if not tester.test_farmer_auth():
        print("❌ Farmer authentication failed, stopping farmer tests")
        return 1
    
    # Test admin authentication
    if not tester.test_admin_auth():
        print("❌ Admin authentication failed, stopping admin tests")
        return 1
    
    # Test all farmer APIs
    tester.test_crops_api()
    tester.test_mandis_api()
    tester.test_price_comparison()
    tester.test_recommendations()
    tester.test_alerts_api()
    tester.test_transport_calculator()
    
    # Test admin APIs
    tester.test_admin_apis()
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.failed_tests:
        print(f"\n❌ Failed Tests ({len(tester.failed_tests)}):")
        for i, test in enumerate(tester.failed_tests, 1):
            print(f"{i}. {test['test']}")
            if 'error' in test:
                print(f"   Error: {test['error']}")
            else:
                print(f"   Expected: {test['expected']}, Got: {test['actual']}")
                if test.get('response'):
                    print(f"   Response: {test['response']}")
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"\n✅ Success Rate: {success_rate:.1f}%")
    
    return 0 if success_rate >= 80 else 1

if __name__ == "__main__":
    sys.exit(main())