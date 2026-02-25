#!/usr/bin/env python3

import requests
import sys
from datetime import datetime

class BusRouteAPITester:
    def __init__(self, base_url="https://line-dashboard.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_base = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, expected_keys=None):
        """Run a single API test"""
        url = f"{self.api_base}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)

            print(f"Response Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                
                try:
                    response_data = response.json()
                    print(f"Response data type: {type(response_data)}")
                    if isinstance(response_data, list):
                        print(f"Response contains {len(response_data)} items")
                        if len(response_data) > 0:
                            print(f"First item keys: {list(response_data[0].keys())}")
                    else:
                        print(f"Response keys: {list(response_data.keys()) if isinstance(response_data, dict) else 'Not a dict'}")
                    
                    # Check expected keys
                    if expected_keys:
                        if isinstance(response_data, list) and len(response_data) > 0:
                            item = response_data[0]
                        else:
                            item = response_data
                            
                        missing_keys = [key for key in expected_keys if key not in item]
                        if missing_keys:
                            print(f"⚠️  Missing expected keys: {missing_keys}")
                        else:
                            print(f"✅ All expected keys present: {expected_keys}")
                            
                    return True, response_data
                except Exception as e:
                    print(f"⚠️  Could not parse JSON response: {e}")
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"Error response: {error_data}")
                except:
                    print(f"Error text: {response.text[:200]}")

            return success, {}

        except requests.RequestException as e:
            print(f"❌ Failed - Network Error: {str(e)}")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Unexpected Error: {str(e)}")
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200, expected_keys=["message"])

    def test_get_routes_list(self):
        """Test getting all bus routes"""
        success, response = self.run_test(
            "Get All Routes", 
            "GET", 
            "routes", 
            200, 
            expected_keys=["id", "code", "name"]
        )
        return success, response

    def test_search_routes(self):
        """Test searching routes with query parameter"""
        return self.run_test(
            "Search Routes (query: '1')",
            "GET",
            "routes?search=1",
            200,
            expected_keys=["id", "code", "name"]
        )

    def test_get_route_detail(self, route_id="route-1"):
        """Test getting detailed route information"""
        return self.run_test(
            f"Get Route Detail ({route_id})",
            "GET",
            f"routes/{route_id}",
            200,
            expected_keys=["id", "code", "name", "working_hours", "stops_go", "stops_return", "times_go", "times_return", "fare", "polyline_go", "polyline_return"]
        )

    def test_get_nonexistent_route(self):
        """Test getting non-existent route"""
        return self.run_test(
            "Get Non-existent Route",
            "GET",
            "routes/nonexistent-route",
            404
        )

    def run_all_tests(self):
        """Run all API tests"""
        print("🚌 Starting Balıkesir Bus Route API Tests")
        print(f"Testing against: {self.api_base}")
        print("=" * 60)

        # Test 1: API Root
        self.test_api_root()

        # Test 2: Get all routes
        success, routes_data = self.test_get_routes_list()
        
        # Test 3: Search routes
        self.test_search_routes()

        # Test 4: Get route detail (using first route if available)
        route_id = "route-1"  # Default
        if success and routes_data and len(routes_data) > 0:
            route_id = routes_data[0].get("id", "route-1")
            print(f"\nUsing route ID from API: {route_id}")
        
        self.test_get_route_detail(route_id)

        # Test 5: Non-existent route
        self.test_get_nonexistent_route()

        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 API Test Summary:")
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    tester = BusRouteAPITester()
    success = tester.run_all_tests()
    
    if success:
        print("\n✅ All API tests passed!")
        return 0
    else:
        print(f"\n❌ {tester.tests_run - tester.tests_passed} test(s) failed!")
        return 1

if __name__ == "__main__":
    sys.exit(main())