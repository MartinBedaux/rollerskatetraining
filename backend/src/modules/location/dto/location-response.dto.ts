export class LocationResponseDto {
  id!: number;
  name!: string;
  street?: string | null;
  number?: string | null;
  postalCode?: string | null;
  city?: string | null;
  capacity?: number | null;
}
