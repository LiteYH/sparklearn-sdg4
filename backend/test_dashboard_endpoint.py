"""
Quick test script for the new dashboard endpoint.

This script demonstrates the dashboard endpoint structure and expected response.
Run this after starting the backend server with: uvicorn app.main:app --reload
"""

import requests
import json

# Configuration
API_BASE_URL = "http://localhost:8000/api/v1"
# Replace with a valid JWT token from Clerk
AUTH_TOKEN = "your_clerk_jwt_token_here"

def test_dashboard_endpoint():
    """Test the new /api/v1/users/me/dashboard endpoint."""
    
    headers = {
        "Authorization": f"Bearer {AUTH_TOKEN}",
        "Content-Type": "application/json"
    }
    
    print("🧪 Testing Dashboard Endpoint")
    print("=" * 50)
    
    try:
        response = requests.get(f"{API_BASE_URL}/users/me/dashboard", headers=headers)
        
        print(f"\n📡 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("\n✅ Success! Dashboard data retrieved:")
            print(json.dumps(data, indent=2, default=str))
            
            # Validate response structure
            print("\n🔍 Validating response structure...")
            assert "user" in data, "Missing 'user' field"
            assert "stats" in data, "Missing 'stats' field"
            assert "badges" in data, "Missing 'badges' field"
            assert "recent_quizzes" in data, "Missing 'recent_quizzes' field"
            
            # Check user fields
            assert "id" in data["user"], "Missing user.id"
            assert "username" in data["user"], "Missing user.username"
            assert "total_points" in data["user"], "Missing user.total_points"
            assert "current_streak" in data["user"], "Missing user.current_streak"
            
            # Check stats fields
            assert "total_quizzes" in data["stats"], "Missing stats.total_quizzes"
            assert "average_accuracy" in data["stats"], "Missing stats.average_accuracy"
            assert "current_level" in data["stats"], "Missing stats.current_level"
            assert "points_to_next_level" in data["stats"], "Missing stats.points_to_next_level"
            assert "total_study_time" in data["stats"], "Missing stats.total_study_time"
            
            # Check badges structure
            assert "total_earned" in data["badges"], "Missing badges.total_earned"
            assert "total_available" in data["badges"], "Missing badges.total_available"
            assert "earned_badges" in data["badges"], "Missing badges.earned_badges"
            assert "available_badges" in data["badges"], "Missing badges.available_badges"
            
            print("\n✅ All validations passed!")
            
            # Print summary
            print("\n📊 Dashboard Summary:")
            print(f"  User: {data['user']['username']}")
            print(f"  Total Points: {data['user']['total_points']}")
            print(f"  Current Streak: {data['user']['current_streak']} days")
            print(f"  Level: {data['stats']['current_level']}")
            print(f"  Total Quizzes: {data['stats']['total_quizzes']}")
            print(f"  Average Accuracy: {data['stats']['average_accuracy']}%")
            print(f"  Badges Earned: {data['badges']['total_earned']}/{data['badges']['total_available']}")
            print(f"  Recent Quizzes: {len(data['recent_quizzes'])}")
            
            if data.get('recommendations'):
                print(f"  Recommended Difficulty: {data['recommendations']['recommended_difficulty']}")
            
        elif response.status_code == 401:
            print("\n❌ Authentication failed. Please provide a valid Clerk JWT token.")
            print("   Update the AUTH_TOKEN variable in this script.")
        elif response.status_code == 404:
            print("\n❌ User profile not found. Make sure the user has created their profile.")
        else:
            print(f"\n❌ Error: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("\n❌ Connection Error: Backend server is not running.")
        print("   Start the server with: cd backend && uvicorn app.main:app --reload")
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")


def test_level_calculation():
    """Test the level calculation logic."""
    print("\n🧮 Testing Level Calculation Logic")
    print("=" * 50)
    
    test_cases = [
        (0, 1, 100),      # 0 points -> Level 1, need 100 more
        (50, 1, 50),      # 50 points -> Level 1, need 50 more
        (100, 2, 100),    # 100 points -> Level 2, need 100 more
        (250, 3, 50),     # 250 points -> Level 3, need 50 more
        (450, 5, 50),     # 450 points -> Level 5, need 50 more
        (999, 10, 1),     # 999 points -> Level 10, need 1 more
    ]
    
    for points, expected_level, expected_to_next in test_cases:
        level = (points // 100) + 1
        to_next = (level * 100) - points
        
        status = "✅" if level == expected_level and to_next == expected_to_next else "❌"
        print(f"{status} Points: {points:4d} -> Level: {level:2d}, To Next: {to_next:3d}")
        
        assert level == expected_level, f"Expected level {expected_level}, got {level}"
        assert to_next == expected_to_next, f"Expected {expected_to_next} to next, got {to_next}"
    
    print("\n✅ All level calculations correct!")


if __name__ == "__main__":
    print("\n" + "=" * 50)
    print("  Dashboard Endpoint Test Suite")
    print("=" * 50)
    
    # Test level calculation logic (doesn't require server)
    test_level_calculation()
    
    # Test endpoint (requires running server and auth token)
    print("\n" + "=" * 50)
    if AUTH_TOKEN == "your_clerk_jwt_token_here":
        print("\n⚠️  Skipping endpoint test - AUTH_TOKEN not set")
        print("   To test the endpoint:")
        print("   1. Start the backend: cd backend && uvicorn app.main:app --reload")
        print("   2. Get a Clerk JWT token from your frontend")
        print("   3. Update AUTH_TOKEN in this script")
        print("   4. Run this script again: python test_dashboard_endpoint.py")
    else:
        test_dashboard_endpoint()
    
    print("\n" + "=" * 50)
    print("  Test Complete!")
    print("=" * 50 + "\n")
