"""
Test script for chatbot endpoints.

This script tests both streaming and non-streaming chatbot endpoints
to ensure they work correctly with LaTeX math expressions.
"""

import asyncio
import httpx
import json


BASE_URL = "http://localhost:8000/api/v1/chatbot"


async def test_health_check():
    """Test the health check endpoint."""
    print("\n" + "="*60)
    print("Testing Health Check Endpoint")
    print("="*60)
    
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{BASE_URL}/chat/health")
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.status_code == 200


async def test_streaming_chat():
    """Test the streaming chat endpoint."""
    print("\n" + "="*60)
    print("Testing Streaming Chat Endpoint")
    print("="*60)
    
    test_message = {
        "message": "What is the quadratic formula? Please explain it step by step.",
        "chat_history": []
    }
    
    print(f"\nSending message: {test_message['message']}")
    print("\nStreaming response:")
    print("-" * 60)
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        async with client.stream(
            "POST",
            f"{BASE_URL}/chat/stream",
            json=test_message,
            headers={"Content-Type": "application/json"}
        ) as response:
            print(f"Status Code: {response.status_code}")
            
            if response.status_code != 200:
                print(f"Error: {await response.aread()}")
                return False
            
            full_response = ""
            async for line in response.aiter_lines():
                if line.startswith("data: "):
                    data = json.loads(line[6:])
                    content = data.get("content", "")
                    
                    if content == "[DONE]":
                        print("\n" + "-" * 60)
                        print("Stream completed!")
                        break
                    
                    print(content, end="", flush=True)
                    full_response += content
            
            print("\n\nFull Response Length:", len(full_response))
            return len(full_response) > 0


async def test_non_streaming_chat():
    """Test the non-streaming chat endpoint."""
    print("\n" + "="*60)
    print("Testing Non-Streaming Chat Endpoint")
    print("="*60)
    
    test_message = {
        "message": "Explain the derivative of x^2 in simple terms.",
        "chat_history": [
            {
                "role": "user",
                "content": "Hello! Can you help me with calculus?"
            },
            {
                "role": "assistant",
                "content": "Hello! Of course I can help you with calculus! What would you like to learn today?"
            }
        ]
    }
    
    print(f"\nSending message: {test_message['message']}")
    print("With chat history of 2 messages")
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            f"{BASE_URL}/chat",
            json=test_message,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"\nStatus Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"\nResponse:")
            print("-" * 60)
            print(data["response"])
            print("-" * 60)
            print(f"\nSuccess: {data['success']}")
            return data["success"]
        else:
            print(f"Error: {response.text}")
            return False


async def test_math_rendering():
    """Test that LaTeX expressions are properly included in responses."""
    print("\n" + "="*60)
    print("Testing LaTeX Math Expression Rendering")
    print("="*60)
    
    test_message = {
        "message": "Show me the integration formula and give me an example with limits.",
        "chat_history": []
    }
    
    print(f"\nSending message: {test_message['message']}")
    print("\nChecking for LaTeX expressions in response...")
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            f"{BASE_URL}/chat",
            json=test_message,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            data = response.json()
            response_text = data["response"]
            
            # Check for LaTeX delimiters
            has_inline_math = "$" in response_text and response_text.count("$") >= 2
            has_display_math = "$$" in response_text
            has_backslash = "\\" in response_text  # For commands like \frac, \int
            
            print(f"\nFound inline math ($...$ ): {has_inline_math}")
            print(f"Found display math ($$...$$): {has_display_math}")
            print(f"Found LaTeX commands (\\...): {has_backslash}")
            
            print(f"\nResponse snippet:")
            print("-" * 60)
            print(response_text[:300] + "..." if len(response_text) > 300 else response_text)
            print("-" * 60)
            
            return has_inline_math or has_display_math
        else:
            print(f"Error: {response.text}")
            return False


async def main():
    """Run all tests."""
    print("\n" + "="*60)
    print("CHATBOT API ENDPOINT TESTS")
    print("="*60)
    print("\nMake sure the backend server is running on http://localhost:8000")
    print("Start it with: cd backend && uvicorn app.main:app --reload")
    
    input("\nPress Enter to start tests...")
    
    results = {
        "Health Check": False,
        "Streaming Chat": False,
        "Non-Streaming Chat": False,
        "LaTeX Math Rendering": False
    }
    
    try:
        results["Health Check"] = await test_health_check()
        results["Streaming Chat"] = await test_streaming_chat()
        results["Non-Streaming Chat"] = await test_non_streaming_chat()
        results["LaTeX Math Rendering"] = await test_math_rendering()
        
    except Exception as e:
        print(f"\n❌ Test Error: {str(e)}")
        print("\nMake sure the backend server is running!")
    
    # Print summary
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    
    for test_name, passed in results.items():
        status = "✅ PASSED" if passed else "❌ FAILED"
        print(f"{test_name:.<45} {status}")
    
    total_passed = sum(results.values())
    total_tests = len(results)
    print(f"\n{total_passed}/{total_tests} tests passed")
    
    if total_passed == total_tests:
        print("\n🎉 All tests passed!")
    else:
        print("\n⚠️ Some tests failed. Check the output above for details.")


if __name__ == "__main__":
    asyncio.run(main())
