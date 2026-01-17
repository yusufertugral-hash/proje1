#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, List

class GeopoliticalDashboardTester:
    def __init__(self, base_url="https://mideast-crisis-hub.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.passed_tests = []

    def log_result(self, test_name: str, success: bool, details: str = ""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            self.passed_tests.append(test_name)
            print(f"✅ {test_name} - PASSED")
        else:
            self.failed_tests.append({"test": test_name, "details": details})
            print(f"❌ {test_name} - FAILED: {details}")

    def test_api_endpoint(self, endpoint: str, method: str = "GET", data: Dict = None, expected_status: int = 200) -> tuple:
        """Generic API endpoint tester"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        try:
            if method == "GET":
                response = requests.get(url, headers=headers, timeout=10)
            elif method == "POST":
                response = requests.post(url, json=data, headers=headers, timeout=10)
            else:
                return False, f"Unsupported method: {method}"

            success = response.status_code == expected_status
            if success:
                try:
                    json_data = response.json()
                    return True, json_data
                except:
                    return True, response.text
            else:
                return False, f"Status {response.status_code}, expected {expected_status}. Response: {response.text[:200]}"

        except requests.exceptions.RequestException as e:
            return False, f"Request failed: {str(e)}"
        except Exception as e:
            return False, f"Unexpected error: {str(e)}"

    def test_root_endpoint(self):
        """Test /api/ root endpoint"""
        success, result = self.test_api_endpoint("")
        if success and isinstance(result, dict):
            if "message" in result and "version" in result:
                self.log_result("Root API endpoint", True)
                return True
            else:
                self.log_result("Root API endpoint", False, "Missing required fields in response")
                return False
        else:
            self.log_result("Root API endpoint", False, str(result))
            return False

    def test_oil_prices(self):
        """Test /api/market/oil endpoint"""
        success, result = self.test_api_endpoint("market/oil")
        if success and isinstance(result, dict):
            required_fields = ["brent", "wti", "timestamp"]
            if all(field in result for field in required_fields):
                # Check brent and wti structure
                brent = result["brent"]
                wti = result["wti"]
                brent_fields = ["symbol", "price", "change", "change_percent", "timestamp"]
                if all(field in brent for field in brent_fields) and all(field in wti for field in brent_fields):
                    self.log_result("Oil prices API", True)
                    return True
                else:
                    self.log_result("Oil prices API", False, "Missing fields in brent/wti data")
                    return False
            else:
                self.log_result("Oil prices API", False, f"Missing required fields: {required_fields}")
                return False
        else:
            self.log_result("Oil prices API", False, str(result))
            return False

    def test_vix_data(self):
        """Test /api/market/vix endpoint"""
        success, result = self.test_api_endpoint("market/vix")
        if success and isinstance(result, dict):
            required_fields = ["value", "change", "change_percent", "status", "timestamp"]
            if all(field in result for field in required_fields):
                # Check status is valid
                valid_statuses = ["LOW", "MODERATE", "HIGH", "EXTREME"]
                if result["status"] in valid_statuses:
                    self.log_result("VIX data API", True)
                    return True
                else:
                    self.log_result("VIX data API", False, f"Invalid status: {result['status']}")
                    return False
            else:
                self.log_result("VIX data API", False, f"Missing required fields: {required_fields}")
                return False
        else:
            self.log_result("VIX data API", False, str(result))
            return False

    def test_exchange_rates(self):
        """Test /api/market/exchange-rates endpoint"""
        success, result = self.test_api_endpoint("market/exchange-rates")
        if success and isinstance(result, dict):
            required_fields = ["USD_TRY", "USD_IRR", "timestamp"]
            if all(field in result for field in required_fields):
                # Check USD_TRY and USD_IRR structure
                usd_try = result["USD_TRY"]
                usd_irr = result["USD_IRR"]
                rate_fields = ["pair", "rate", "change", "change_percent", "timestamp"]
                if all(field in usd_try for field in rate_fields) and all(field in usd_irr for field in rate_fields):
                    self.log_result("Exchange rates API", True)
                    return True
                else:
                    self.log_result("Exchange rates API", False, "Missing fields in exchange rate data")
                    return False
            else:
                self.log_result("Exchange rates API", False, f"Missing required fields: {required_fields}")
                return False
        else:
            self.log_result("Exchange rates API", False, str(result))
            return False

    def test_bist100(self):
        """Test /api/market/bist100 endpoint"""
        success, result = self.test_api_endpoint("market/bist100")
        if success and isinstance(result, dict):
            required_fields = ["value", "change", "change_percent", "timestamp"]
            if all(field in result for field in required_fields):
                self.log_result("BIST 100 API", True)
                return True
            else:
                self.log_result("BIST 100 API", False, f"Missing required fields: {required_fields}")
                return False
        else:
            self.log_result("BIST 100 API", False, str(result))
            return False

    def test_scenarios(self):
        """Test /api/scenarios endpoint"""
        success, result = self.test_api_endpoint("scenarios")
        if success and isinstance(result, list):
            if len(result) == 4:  # Should have 4 scenarios
                scenario_fields = ["id", "name", "name_tr", "probability", "impact_level", "oil_price_impact", "vix_impact", "description"]
                all_valid = True
                for scenario in result:
                    if not all(field in scenario for field in scenario_fields):
                        all_valid = False
                        break
                
                if all_valid:
                    # Check probabilities sum to 100
                    total_prob = sum(s["probability"] for s in result)
                    if total_prob == 100:
                        self.log_result("Scenarios API", True)
                        return True
                    else:
                        self.log_result("Scenarios API", False, f"Probabilities sum to {total_prob}, not 100")
                        return False
                else:
                    self.log_result("Scenarios API", False, "Missing fields in scenario data")
                    return False
            else:
                self.log_result("Scenarios API", False, f"Expected 4 scenarios, got {len(result)}")
                return False
        else:
            self.log_result("Scenarios API", False, str(result))
            return False

    def test_historical_oil(self):
        """Test /api/historical/oil endpoint"""
        success, result = self.test_api_endpoint("historical/oil?period=1M")
        if success and isinstance(result, dict):
            required_fields = ["symbol", "data", "period"]
            if all(field in result for field in required_fields):
                # Check data array structure
                data = result["data"]
                if isinstance(data, list) and len(data) > 0:
                    # Check first data point structure
                    point = data[0]
                    if "date" in point and "value" in point:
                        self.log_result("Historical oil API", True)
                        return True
                    else:
                        self.log_result("Historical oil API", False, "Invalid data point structure")
                        return False
                else:
                    self.log_result("Historical oil API", False, "Empty or invalid data array")
                    return False
            else:
                self.log_result("Historical oil API", False, f"Missing required fields: {required_fields}")
                return False
        else:
            self.log_result("Historical oil API", False, str(result))
            return False

    def test_map_locations(self):
        """Test /api/map/locations endpoint"""
        success, result = self.test_api_endpoint("map/locations")
        if success and isinstance(result, list):
            if len(result) > 0:
                location_fields = ["id", "name", "name_tr", "latitude", "longitude", "type", "description"]
                all_valid = True
                for location in result:
                    if not all(field in location for field in location_fields):
                        all_valid = False
                        break
                
                if all_valid:
                    self.log_result("Map locations API", True)
                    return True
                else:
                    self.log_result("Map locations API", False, "Missing fields in location data")
                    return False
            else:
                self.log_result("Map locations API", False, "No locations returned")
                return False
        else:
            self.log_result("Map locations API", False, str(result))
            return False

    def test_map_distance(self):
        """Test /api/map/distance endpoint"""
        success, result = self.test_api_endpoint("map/distance")
        if success and isinstance(result, dict):
            required_fields = ["akrotiri_to_tehran_km", "akrotiri_to_isfahan_km", "dhekelia_to_tehran_km", "missile_range_iran_km"]
            if all(field in result for field in required_fields):
                self.log_result("Map distance API", True)
                return True
            else:
                self.log_result("Map distance API", False, f"Missing required fields: {required_fields}")
                return False
        else:
            self.log_result("Map distance API", False, str(result))
            return False

    def test_economic_impact(self):
        """Test /api/economic-impact POST endpoint"""
        test_data = {
            "oil_price_change": 20,
            "scenario": "limited"
        }
        success, result = self.test_api_endpoint("economic-impact", method="POST", data=test_data)
        if success and isinstance(result, dict):
            required_fields = ["global_gdp_impact", "turkey_inflation_impact", "turkey_current_account_impact", 
                             "try_depreciation", "bist_impact", "hormuz_disruption_probability"]
            if all(field in result for field in required_fields):
                self.log_result("Economic impact API", True)
                return True
            else:
                self.log_result("Economic impact API", False, f"Missing required fields: {required_fields}")
                return False
        else:
            self.log_result("Economic impact API", False, str(result))
            return False

    def test_article_summary(self):
        """Test /api/article/summary endpoint"""
        success, result = self.test_api_endpoint("article/summary")
        if success and isinstance(result, dict):
            required_fields = ["title", "subtitle", "date", "key_points", "economic_thresholds"]
            if all(field in result for field in required_fields):
                # Check key_points structure
                key_points = result["key_points"]
                if isinstance(key_points, list) and len(key_points) > 0:
                    point = key_points[0]
                    if "title" in point and "content" in point:
                        self.log_result("Article summary API", True)
                        return True
                    else:
                        self.log_result("Article summary API", False, "Invalid key_points structure")
                        return False
                else:
                    self.log_result("Article summary API", False, "Empty or invalid key_points")
                    return False
            else:
                self.log_result("Article summary API", False, f"Missing required fields: {required_fields}")
                return False
        else:
            self.log_result("Article summary API", False, str(result))
            return False

    def run_all_tests(self):
        """Run all backend API tests"""
        print(f"🚀 Starting Geopolitical Dashboard API Tests")
        print(f"📍 Base URL: {self.base_url}")
        print("=" * 60)
        
        # Test all endpoints
        self.test_root_endpoint()
        self.test_oil_prices()
        self.test_vix_data()
        self.test_exchange_rates()
        self.test_bist100()
        self.test_scenarios()
        self.test_historical_oil()
        self.test_map_locations()
        self.test_map_distance()
        self.test_economic_impact()
        self.test_article_summary()
        
        # Print summary
        print("=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.failed_tests:
            print("\n❌ Failed Tests:")
            for failed in self.failed_tests:
                print(f"  - {failed['test']}: {failed['details']}")
        
        if self.passed_tests:
            print(f"\n✅ Passed Tests: {', '.join(self.passed_tests)}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = GeopoliticalDashboardTester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())