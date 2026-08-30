export const PackageService = {
  calculatePrice: (distanceKm, weightKg, size) => {
    const basePrice = size === 'Large' ? 500 : size === 'Medium' ? 350 : 200;
    const distanceCharge = Math.round(distanceKm * 0.3);
    const weightPremium = Math.round(weightKg * 10);
    const serviceFee = 15;
    return {
      basePrice,
      distanceCharge: distanceCharge + weightPremium,
      serviceFee,
      total: basePrice + distanceCharge + weightPremium + serviceFee
    };
  }
};
