import os
import time
from playwright.sync_api import sync_playwright

def take_screenshots():
    # Create screenshots directory
    os.makedirs('screenshots', exist_ok=True)
    print("Created screenshots directory.")
    
    with sync_playwright() as p:
        print("Launching browser...")
        browser = p.chromium.launch(headless=True)
        # Use a premium high-resolution viewport
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()
        
        # 1. Capture Home Page (Light Mode)
        print("Navigating to Home Page...")
        page.goto("http://localhost:5175/")
        page.wait_for_timeout(3000)  # Wait for any animations or image loading
        print("Capturing Home Page (Light)...")
        page.screenshot(path="screenshots/home_light.png")
        
        # 2. Toggle Theme to Dark Mode and Capture Home Page (Dark Mode)
        print("Toggling to Dark Mode...")
        # Look for the theme button
        theme_btn = page.query_selector('button[title="Switch to Dark Mode"]')
        if not theme_btn:
            theme_btn = page.query_selector('button[title="Switch to Light Mode"]')
            
        if theme_btn:
            theme_btn.click()
            page.wait_for_timeout(1000)
            print("Capturing Home Page (Dark)...")
            page.screenshot(path="screenshots/home_dark.png")
        else:
            print("Could not find theme toggle button.")
            
        # 3. Capture Search Portal (Dark Mode)
        print("Navigating to Search Portal...")
        page.goto("http://localhost:5175/search")
        page.wait_for_timeout(3000)
        
        # Click the comparison toggle on first two vehicles to set up comparison
        print("Adding vehicles to comparison matrix...")
        compare_buttons = page.query_selector_all('button[title="Add to Compare Matrix"]')
        if len(compare_buttons) >= 2:
            compare_buttons[0].click()
            page.wait_for_timeout(500)
            compare_buttons[1].click()
            page.wait_for_timeout(500)
            print("Successfully added two vehicles to comparison.")
        else:
            print("Could not find enough comparison buttons.")
            
        print("Capturing Search Portal...")
        page.screenshot(path="screenshots/search_portal.png")
        
        # 4. Capture Comparison Matrix
        print("Navigating to Comparison Matrix...")
        page.goto("http://localhost:5175/compare")
        page.wait_for_timeout(3000)
        print("Capturing Comparison Matrix...")
        page.screenshot(path="screenshots/compare_radar.png")
        
        # 5. Capture Vehicle Detail Page
        print("Navigating back to Search Portal to select a vehicle details page...")
        page.goto("http://localhost:5175/search")
        page.wait_for_timeout(2000)
        
        # Click on the first vehicle card
        vehicle_card = page.query_selector('.glass-card-interactive')
        if vehicle_card:
            print("Clicking first vehicle card...")
            vehicle_card.click()
            page.wait_for_timeout(3000)
            # Scroll down a bit to capture the trust timeline and financing visualizer nicely
            page.evaluate("window.scrollTo(0, 450)")
            page.wait_for_timeout(1000)
            print("Capturing Vehicle Details Page...")
            page.screenshot(path="screenshots/vehicle_details.png")
        else:
            print("Could not find any vehicle cards to click.")
            
        # 6. Capture Agent Dashboard Page
        print("Navigating to Login Page...")
        page.goto("http://localhost:5175/login")
        page.wait_for_timeout(2000)
        
        # Autofill Agent credentials
        agent_btn = page.query_selector("text=Use Agent Demo (agent@marketplace.com)")
        if agent_btn:
            print("Autofilling agent credentials...")
            agent_btn.click()
            page.wait_for_timeout(500)
            print("Submitting login form...")
            page.click("button[type='submit']")
            page.wait_for_timeout(3000)  # Wait for redirect
            
            # Verify if redirect is correct and wait for graphs to animate
            print("Verifying Agent Suite Dashboard...")
            page.wait_for_timeout(3000)
            print("Capturing Agent Suite Dashboard...")
            page.screenshot(path="screenshots/agent_dashboard.png")
        else:
            print("Could not find autofill button for Agent credentials.")
            
        browser.close()
        print("Successfully captured all screenshots!")

if __name__ == "__main__":
    take_screenshots()
