export interface AddressMatch {
  center: [number, number];
  place_name: string;
  address?: string;
  relevance: number;
  properties?: { accuracy?: string };
}

// The Anderson street is indexed as "Ponce Deleon". With the space,
// Mapbox can drop both "501" and "Ponce" and return a different street.
export function destinationQuery(input: string) {
  const query = input.trim().replace(/\s+[-–—]\s+/g, ', ').replace(/\s+/g, ' ');
  if (/\bAnderson\b/i.test(query) || /^\d+ Ponce De Leon Dr(?:ive)?\.?$/i.test(query)) {
    return query.replace(/\bPonce De Leon\b/i, 'Ponce Deleon');
  }
  return query;
}

export function selectDestination(query: string, features: AddressMatch[]) {
  const number = query.match(/^(\d+[a-z]?)\s/i)?.[1];
  if (!number) {
    if (features[0]) return features[0];
    throw new Error('Destination not found. Check the spelling and city.');
  }

  const zip = query.match(/\b(\d{5})(?:-\d{4})?$/)?.[1];
  const match = features.find(feature =>
    feature.address?.toLowerCase() === number.toLowerCase() &&
    feature.properties?.accuracy !== 'street' &&
    feature.relevance >= 0.9 &&
    (!zip || feature.place_name.includes(' ' + zip + ',')) &&
    (!/\bAnderson\b/i.test(query) || /, Anderson, South Carolina\b/i.test(feature.place_name)) &&
    (!/\bPonce Deleon\b/i.test(query) || /\bPonce Deleon\b/i.test(feature.place_name))
  );
  if (!match) {
    throw new Error('Could not verify the house number and street. Check the address and include the city, state or ZIP. No routes calculated.');
  }
  return match;
}
