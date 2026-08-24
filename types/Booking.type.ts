export interface IBookingData {
    userId: number;
    pricePerNight: number;
    bookingdates: Bookingdates;
    numberOfGuests: number;
    extraFees: number;
    totalPrice: number;
}

export interface Bookingdates {
  checkin: Date;
  checkout: Date;
}