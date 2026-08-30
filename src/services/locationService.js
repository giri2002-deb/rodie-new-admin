const supportedRegions = [
  'Salem, Tamil Nadu',
  'Chennai, Tamil Nadu',
  'Coimbatore, Tamil Nadu',
  'Bangalore, Karnataka',
  'Madurai, Tamil Nadu',
  'Trichy, Tamil Nadu',
  'Vellore, Tamil Nadu',
  'Kochi, Kerala',
  'Hyderabad, Telangana'
];

export const LocationService = {
  autocomplete: async (query) => {
    if (!query || query.length < 2) return [];
    return supportedRegions.filter(region =>
      region.toLowerCase().includes(query.toLowerCase())
    );
  },
  getRegionId: (address) => {
    const value = (address || '').toLowerCase();
    const region = supportedRegions.find(item => value.includes(item.split(',')[0].toLowerCase()));
    return region ? region.split(',')[0].toUpperCase() : null;
  }
};
