import { expect, test } from "../../../fixtures/page-fixture.ts";

// Calculate the price details for a booking and verify that they are displayed correctly on the UI.
test.describe('Price Detail Tests', () => {
  function getRandomInt(min: number, max: number): number {
    const minCeiled = Math.ceil(min);
    const maxFloored = Math.floor(max);
    return Math.floor(Math.random() * (maxFloored - minCeiled + 1) + minCeiled);
  }
  const roomID = getRandomInt(1, 10); // Returns an integer from 1 to 10

  let pricePerNight: number;
  let numberOfNights: number;
  let cleaningFee: number;
  let displayedPriceAllNights: number;
  let displayedTotalPrice: number;

  test.beforeEach(async ({ page, roomInformationPage }) => {
    // Navigate to the room information page for the randomly selected room
    await page.goto(`https://demo5.cybersoft.edu.vn/room-detail/${roomID}`);

    // Get displayed price details from the UI
    pricePerNight = await roomInformationPage.getPricePerNight();
    numberOfNights = await roomInformationPage.getNumberOfNights();
    cleaningFee = await roomInformationPage.getCleaningFee();
    displayedPriceAllNights = await roomInformationPage.getPriceAllNights();
    displayedTotalPrice = await roomInformationPage.getTotal();
  });

  // TC_BOOKING_1: Total = price/per night * number of nights
  test('TC_BOOKING_1: should display correct price per night * number of nights', async () => {
    // Calculate the expected price for all nights
    const expectedPriceAllNights = pricePerNight * numberOfNights;

    // Verify that the displayed price for all nights matches the expected value
    await expect(displayedPriceAllNights).toEqual(expectedPriceAllNights);
  });

  // TC_BOOKING_2: Total = price/per night * number of nights + taxes and fees
  test('TC_BOOKING_2: should display correct price total with taxes and fees', async () => {
    // // Calculate the expected total price including cleaning fees
    const expectedTotal = pricePerNight * numberOfNights + cleaningFee;

    // // Verify that the displayed total price matches the expected value
    await expect(displayedTotalPrice).toEqual(expectedTotal);
  });

  // TC_BOOKING_3: Update realtime price details when the number of nights is changed
  test('TC_BOOKING_3: should update price details in real-time when number of nights is changed', async ({ page, roomInformationPage }) => {
  });
});