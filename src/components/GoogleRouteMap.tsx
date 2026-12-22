export interface GoogleMapLocation {
  name: string;
  displayName: string;
  latitude: number;
  longitude: number;
  city?: string;
}

interface GoogleRouteMapProps {
  pickup: GoogleMapLocation | null;
  destination: GoogleMapLocation | null;
}

export default function GoogleRouteMap({ pickup, destination }: GoogleRouteMapProps) {
  if (!pickup || !destination) {
    return (
      <div className="card text-muted" style={{ padding: '24px', textAlign: 'center' }}>
        Select pickup and destination locations to preview the route.
      </div>
    );
  }

  const directionsUrl = new URL('https://www.google.com/maps/dir/');
  directionsUrl.searchParams.set('api', '1');
  directionsUrl.searchParams.set('origin', `${pickup.latitude},${pickup.longitude}`);
  directionsUrl.searchParams.set('destination', `${destination.latitude},${destination.longitude}`);
  const embedUrl = new URL('https://maps.google.com/maps');
  embedUrl.searchParams.set('saddr', `${pickup.latitude},${pickup.longitude}`);
  embedUrl.searchParams.set('daddr', `${destination.latitude},${destination.longitude}`);
  embedUrl.searchParams.set('output', 'embed');
  const selectedLocations = (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginTop: '12px' }}>
      {[{ label: 'Pickup', location: pickup }, { label: 'Destination', location: destination }].map(({ label, location }) => (
        <div key={label} className="card" style={{ padding: '12px' }}>
          <strong>{label}</strong>
          <div>{location.displayName}</div>
          <small className="text-muted">
            Latitude: {location.latitude}, Longitude: {location.longitude}
          </small>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      <iframe
        title={`Route from ${pickup.city || pickup.name} to ${destination.city || destination.name}`}
        src={embedUrl.toString()}
        width="100%"
        height="320"
        style={{ border: 0, borderRadius: '8px' }}
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
      {selectedLocations}
      <a href={directionsUrl.toString()} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: '12px' }}>
        Open route in Google Maps
      </a>
    </div>
  );
}
