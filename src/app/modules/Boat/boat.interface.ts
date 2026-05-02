import { ApprovalStatus, BookingType } from '@prisma/client';

export type BoatPayload = {
  boatInfo: {
    paymentMethodId: string;
    userId: string;
    listingType: string;
    guests: number;
    boatType: string;
    manufacturer: string;
    description: string;
    boatLength: number;
    modelYear: number;
    approvalStatus: ApprovalStatus;
    licenceImages: string[];
    sharedBooking: boolean;
    acceptSharedCharters: boolean;
    facilities: string[];
    bookingType: BookingType;
    gearAndCrew: string[];
  };

  fishing: {
    boatId: string;
    species: string[];
    fishingLocation: string[];
    fishingTechnique: string[];
    policies: string[];
    includedPrice: string[];
  };

  photos: {
    url: string;
  }[];

  videos: {
    url: string;
  }[];

  meetingPoint: {
    boatId: string;
    street: string;
    city: string;
    country: string;
    postCode: string;
    location: any;
    direction: string;
  };

  description: {
    boatId: string;
    listingTypeTitle: string;
    listingTypeDescription: string;
  };

  trips: {
    boatId: string;
    tripName: string;
    description: string;
    duration: number;
    tripDays: string[];
    departureTime: string;
    price: number;
    bookingType: BookingType;
    species: string[];
    fishingLocation: string[];
    fishingTechnique: string[];
  }[];

  terms: {
    userId: string;
    boatId: string;
    price: number;
    paymentMethod: string;
    cardNumber: string;
    expireDate: string;
    securityCode: string;
    nameOfCard: string;
    bollingCountry: string;
    zipCode: string;
    paymentMethodId?: string;
  };
};
