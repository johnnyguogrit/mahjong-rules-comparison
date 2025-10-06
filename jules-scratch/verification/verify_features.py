import os
from playwright.sync_api import sync_playwright, Page, expect

def verify_frontend_changes(page: Page):
    """
    This script verifies the frontend changes made to the Mahjong project.
    It includes waits to handle asynchronous data loading and UI updates.
    """
    # 1. Navigate to the local index.html file.
    file_path = os.path.abspath('index.html')
    page.goto(f'file://{file_path}')

    # --- Verification for Scoring Demo ---

    # Wait for the initial (default) demo content to load, confirming the app is ready.
    # This is crucial to prevent race conditions.
    expect(page.locator(".demo-explanation .alert")).to_contain_text("基本胡牌牌型", timeout=10000)

    # Scroll to the interactive demo section.
    demo_section = page.locator("#demo")
    demo_section.scroll_into_view_if_needed()

    # Select the "Scoring" option from the dropdown.
    page.locator("#demoRule").select_option("scoring")

    # Wait for the explanation to update to the "Scoring" content.
    expect(page.locator(".demo-explanation .alert")).to_contain_text("计分演示")

    # Take a screenshot of the scoring demo.
    page.screenshot(path="jules-scratch/verification/scoring_demo_verification.png")

    # --- Verification for Filtering and Export ---

    # Scroll to the rule comparison section.
    rules_section = page.locator("#rules")
    rules_section.scroll_into_view_if_needed()

    # Check that the "Export to PDF" button is visible.
    export_button = page.locator('button:has-text("导出为PDF")')
    expect(export_button).to_be_visible()

    # Select the "Basic Rules" filter.
    page.locator("#ruleTypeFilter").select_option("basic")

    # Wait for the table to update after filtering.
    # We check that a row that should be hidden is indeed not visible.
    expect(page.locator('tr[data-rule-type="special"]')).not_to_be_visible()

    # Now that we know the filtering has been applied, we can check the visible rows.
    expect(page.locator('tr[data-rule-type="basic"]')).to_be_visible()
    expect(page.locator('tr[data-rule-type="scoring"]')).not_to_be_visible()

    # Take a screenshot of the filtered table.
    rules_section.screenshot(path="jules-scratch/verification/filtering_and_export_verification.png")

# Main execution block
if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        try:
            verify_frontend_changes(page)
            print("Verification script executed successfully.")
        finally:
            browser.close()